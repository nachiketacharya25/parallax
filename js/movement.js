// PARALLAX — player movement, pushing, carrying, momentum, falling, death and respawn.

(function () {
  function pushable(e) { return e && (e.type === 'cube' || (e.type === 'mirror' && !e.fixed)) && e.fly < 0; }

  Object.assign(PX.World.prototype, {
    idle() {
      var p = this.player;
      return !p.dead && p.moveT === 0 && p.fly < 0 && !this.done;
    },

    face(d) {
      if (this.player.dead || this.done) return false;
      this.player.dir = d;
      return true;
    },

    // Move body one step (through portals). The player may push one cube/mirror ahead.
    advance(b, d, canPush) {
      var n = this.next(b.x, b.y, d);
      if (canPush) {
        var e = this.solidEnt(n.x, n.y);
        if (pushable(e)) {
          if (!this.advance(e, n.d, false)) return null;
          this.emit('push', { x: e.x, y: e.y });
          this.land(e);
        }
      }
      if (!this.free(n.x, n.y, b)) return null;
      b.x = n.x; b.y = n.y;
      if (n.via) this.emit('tp', { body: b, x: n.wx, y: n.wy, color: n.via });
      return n;
    },

    tryMove(d) {
      if (!this.idle()) return false;
      var p = this.player;
      p.dir = d;
      var n = this.advance(p, d, true);
      if (!n) { this.emit('bump'); return false; }
      p.dir = n.d;
      p.moveT = PX.MOVE_TICKS;
      this.emit('step');
      return true;
    },

    // SPACE: pick up / drop a cube, or rotate a mirror. Returns true if something happened.
    interact() {
      if (!this.idle()) return false;
      var p = this.player, n = this.next(p.x, p.y, p.dir);
      if (p.carry) {
        var c = p.carry;
        if (!this.free(n.x, n.y, c)) { this.emit('bump'); return false; }
        c.held = false; c.x = n.x; c.y = n.y;
        p.carry = null;
        this.emit('drop', { x: c.x, y: c.y });
        if (n.via) this.emit('tp', { body: c, x: n.wx, y: n.wy, color: n.via });
        this.land(c);
        return true;
      }
      var e = this.solidEnt(n.x, n.y);
      if (e && e.type === 'cube' && e.fly < 0) {
        e.held = true; p.carry = e;
        this.emit('pickup', { x: e.x, y: e.y });
        return true;
      }
      if (e && e.type === 'mirror' && !e.fixed) {
        e.orient = e.orient === '/' ? '\\' : '/';
        this.emit('rotate', { x: e.x, y: e.y });
        return true;
      }
      this.emit('bump');
      return false;
    },

    padAt(x, y) { return this.entAt(x, y, 'launch'); },

    // A body just came to rest on its tile.
    land(b) {
      var pad = this.padAt(b.x, b.y);
      if (pad) { b.fly = pad.dir; b.flyT = PX.FLY_TICKS; this.emit('launch', { x: b.x, y: b.y }); return; }
      if (b === this.player) {
        var ex = this.entAt(b.x, b.y, 'exit');
        if (ex && ex.open) this.complete();
      } else if (this.overPit(b)) this.fall(b);
    },

    flyStep(b) {
      if (--b.flyT > 0) return;
      b.flyT = PX.FLY_TICKS;
      var n = this.advance(b, b.fly, false);
      if (!n) { // blocked: momentum spent
        b.fly = -1;
        if (this.overPit(b)) b === this.player ? this.kill('fall') : this.fall(b);
        return;
      }
      b.fly = n.d;
      var pad = this.padAt(b.x, b.y);
      if (pad) b.fly = pad.dir;
      if (b === this.player) {
        var ex = this.entAt(b.x, b.y, 'exit');
        if (ex && ex.open) { b.fly = -1; this.complete(); }
      }
    },

    // An object dropped into a pit dissolves and reappears where it started.
    fall(e) {
      this.emit('fizzle', { x: e.x, y: e.y });
      e.fly = -1; e.held = false; e.pending = true;
      e.x = -100; e.y = -100;
    },

    kill(reason) {
      var p = this.player;
      if (p.dead || p.invuln || this.done) return;
      this.emit('death', { reason: reason, x: p.x, y: p.y });
      p.dead = PX.DEATH_TICKS; p.fly = -1; p.moveT = 0;
      this.deaths++;
      if (p.carry) { var c = p.carry; p.carry = null; this.fall(c); }
    },

    respawn() {
      var p = this.player, s = this.spawn;
      var blocker = this.solidEnt(s.x, s.y);
      if (pushable(blocker)) this.fall(blocker);
      p.x = s.x; p.y = s.y; p.dir = this.startDir;
      this.emit('respawn', { body: p });
    },

    updateBodies() {
      var p = this.player;
      if (p.dead > 0) {
        if (--p.dead === 0) this.respawn();
      } else {
        if (p.moveT > 0 && --p.moveT === 0) this.land(p);
        if (p.fly >= 0) this.flyStep(p);
        else if (p.moveT === 0 && !p.dead && this.overPit(p)) this.kill('fall');
      }
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if (e.pending) {
          if (this.free(e.ox, e.oy, e)) {
            e.x = e.ox; e.y = e.oy; e.pending = false;
            this.emit('spawn', { body: e });
          }
        } else if (e.fly >= 0) this.flyStep(e);
        else if ((e.type === 'cube' || e.type === 'mirror') && !e.held && this.overPit(e)) this.fall(e);
      }
    },
  });
})();
