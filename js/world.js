// PARALLAX — World: parses a level and owns all chamber state.
// Systems (portals, movement, devices, lasers, platforms) extend World.prototype in their own files.

(function () {
  // Terrain characters. Anything else in a map is looked up in the level key.
  var TERRAIN = { '#': '#', 'P': 'P', 'G': 'G', '_': '_', '.': '.' };

  // Tile underneath an entity, by type.
  var UNDER = { emitter: '#', receiver: '#', terminal: '#', platform: '_' };

  PX.DEFAULT_KEY = {
    S: { type: 'spawn' },
    o: { type: 'cube' },
    a: { type: 'button', ch: 'a' }, b: { type: 'button', ch: 'b' },
    c: { type: 'button', ch: 'c' }, d: { type: 'button', ch: 'd' },
    A: { type: 'door', need: 'a' }, B: { type: 'door', need: 'b' },
    C: { type: 'door', need: 'c' }, D: { type: 'door', need: 'd' },
    X: { type: 'exit', need: '' },
    '/': { type: 'mirror', orient: '/' }, '\\': { type: 'mirror', orient: '\\' },
    '^': { type: 'emitter', dir: 'U' }, '>': { type: 'emitter', dir: 'R' },
    'v': { type: 'emitter', dir: 'D' }, '<': { type: 'emitter', dir: 'L' },
  };

  PX.World = class World {
    constructor(level) {
      this.level = level;
      var rows = level.map.split('\n').filter(function (r) { return r.trim().length; })
        .map(function (r) { return r.trim(); });
      this.H = rows.length;
      this.W = rows[0].length;
      rows.forEach(function (r, y) {
        if (r.length !== rows[0].length) throw new Error('chamber ' + level.id + ': row ' + y + ' is ' + r.length + ' wide, expected ' + rows[0].length);
      });

      this.tiles = [];
      this.ents = [];
      this.nid = 1;
      this.portals = { blue: null, orange: null };
      this.signals = {};
      this.beams = [];
      this.events = [];
      this.tick = 0;
      this.time = 0;
      this.deaths = 0;
      this.done = false;

      var key = Object.assign({}, PX.DEFAULT_KEY, level.key || {});
      for (var y = 0; y < this.H; y++) {
        this.tiles.push([]);
        for (var x = 0; x < this.W; x++) {
          var c = rows[y][x];
          if (TERRAIN[c]) { this.tiles[y].push(c); continue; }
          var spec = key[c];
          if (!spec) throw new Error('chamber ' + level.id + ": unknown map char '" + c + "' at " + x + ',' + y);
          this.tiles[y].push(spec.under || UNDER[spec.type] || '.');
          if (spec.type === 'spawn') { this.spawn = { x: x, y: y }; continue; }
          this.addEnt(spec, x, y);
          if (spec.rider) this.addEnt(spec.rider, x, y);
        }
      }
      if (!this.spawn) throw new Error('chamber ' + level.id + ': no spawn');

      this.startDir = PX.DIR[level.facing || 'R'];
      this.player = {
        x: this.spawn.x, y: this.spawn.y, dir: this.startDir,
        moveT: 0, fly: -1, flyT: 0, carry: null, dead: 0, invuln: false, gun: null,
      };
    }

    addEnt(spec, x, y) {
      var e = Object.assign({ id: this.nid++, x: x, y: y, ox: x, oy: y, fly: -1, flyT: 0 }, spec);
      if (typeof e.need === 'string') e.need = e.need.split('');
      if (typeof e.dir === 'string') e.dir = PX.DIR[e.dir];
      if (e.type === 'door') { e.open = false; e.anim = 0; }
      if (e.type === 'exit') e.open = e.need.length === 0;
      if (e.type === 'emitter') e.on = true;
      if (e.type === 'platform') {
        e.sx = x; e.sy = y; e.idx = 0; e.fwd = true;
        e.period = e.period || 30; e.dwell = e.dwell || 60; e.timer = e.period;
      }
      this.ents.push(e);
      return e;
    }

    emit(type, data) { this.events.push(Object.assign({ type: type }, data)); }

    inBounds(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
    tile(x, y) { return this.inBounds(x, y) ? this.tiles[y][x] : '#'; }

    entAt(x, y, type) {
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if (e.x === x && e.y === y && !e.held && !e.pending && (!type || e.type === type)) return e;
      }
      return null;
    }

    isSolid(e) {
      switch (e.type) {
        case 'cube': case 'mirror': case 'emitter': case 'receiver': case 'terminal': return true;
        case 'door': case 'exit': return !e.open;
        default: return false;
      }
    }

    solidEnt(x, y) {
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if (e.x === x && e.y === y && !e.held && !e.pending && this.isSolid(e)) return e;
      }
      return null;
    }

    playerAt(x, y) { var p = this.player; return !p.dead && p.x === x && p.y === y; }

    // Can `self` (player or an entity) occupy (x, y)? Pits count as enterable: you fall after.
    free(x, y, self) {
      if (!this.inBounds(x, y) || PX.isWall(this.tile(x, y))) return false;
      if (this.solidEnt(x, y)) return false;
      if (self !== this.player) {
        if (this.playerAt(x, y)) return false;
        if (this.entAt(x, y, 'exit')) return false; // objects never block the exit hatch
      }
      return true;
    }

    overPit(b) { return this.tile(b.x, b.y) === '_' && !this.entAt(b.x, b.y, 'platform'); }

    active(need) {
      for (var i = 0; i < need.length; i++) if (!this.signals[need[i]]) return false;
      return true;
    }

    complete() {
      if (this.done) return;
      this.done = true;
      this.emit('complete');
    }

    update() {
      this.tick++;
      if (this.done) return;
      this.time++;
      this.updateSignals();   // devices.js
      this.updateDevices();   // devices.js
      this.updatePlatforms(); // platforms.js
      this.updateBodies();    // movement.js
      this.computeBeams();    // lasers.js
      if (this.playerHit) this.kill('laser');
    }
  };
})();
