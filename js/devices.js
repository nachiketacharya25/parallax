// PARALLAX — buttons, receivers (as signal sources), doors, exit, emitter power.

(function () {
  Object.assign(PX.World.prototype, {
    weighted(x, y) {
      var p = this.player;
      if (!p.dead && p.fly < 0 && p.x === x && p.y === y) return true;
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if ((e.type === 'cube' || e.type === 'mirror') && !e.held && !e.pending && e.fly < 0 && e.x === x && e.y === y) return true;
      }
      return false;
    },

    // Channels a-d are on while any button/receiver on that channel is active.
    // Receivers use last tick's beams; one tick of latency keeps the order deterministic.
    updateSignals() {
      var s = {};
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if (e.type === 'button') {
          var down = this.weighted(e.x, e.y);
          if (down !== !!e.down) { e.down = down; this.emit(down ? 'press' : 'release', { x: e.x, y: e.y }); }
          if (down) s[e.ch] = true;
        } else if (e.type === 'receiver' && e.lit) s[e.ch] = true;
      }
      this.signals = s;
    },

    updateDevices() {
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if (e.type === 'door') {
          // A door never closes on something standing in it.
          var open = this.active(e.need) || (e.open && (this.playerAt(e.x, e.y) || this.solidOccupant(e)));
          if (open !== e.open) { e.open = open; this.emit(open ? 'doorOpen' : 'doorClose', { x: e.x, y: e.y }); }
          e.anim = Math.max(0, Math.min(1, e.anim + (e.open ? 0.125 : -0.125)));
        } else if (e.type === 'exit') {
          var unlocked = this.active(e.need);
          if (unlocked !== e.open) { e.open = unlocked; this.emit(unlocked ? 'unlock' : 'lock', { x: e.x, y: e.y }); }
        } else if (e.type === 'emitter') {
          var on = !e.need || this.active(e.need);
          if (e.invert) on = !on;
          if (e.cycle) on = on && this.cyclePhase(e) < e.cycle[0];
          e.on = on;
        }
      }
    },

    cyclePhase(e) { return (this.tick + (e.phase || 0)) % (e.cycle[0] + e.cycle[1]); },

    solidOccupant(door) {
      for (var i = 0; i < this.ents.length; i++) {
        var e = this.ents[i];
        if (e !== door && e.x === door.x && e.y === door.y && !e.held && !e.pending) return true;
      }
      return false;
    },
  });
})();
