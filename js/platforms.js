// PARALLAX — moving platforms on fixed straight paths over pits.
// mode 'loop': ping-pong forever, pausing `dwell` ticks at each end.
// mode 'button': slides toward its end while `need` is on, back toward its start when off.

(function () {
  var DX = PX.DX, DY = PX.DY;

  Object.assign(PX.World.prototype, {
    updatePlatforms() {
      for (var i = 0; i < this.ents.length; i++) {
        var p = this.ents[i];
        if (p.type !== 'platform' || --p.timer > 0) continue;
        var to;
        if (p.mode === 'button') {
          to = this.active(p.need) ? Math.min(p.len, p.idx + 1) : Math.max(0, p.idx - 1);
        } else {
          if (p.idx === p.len) p.fwd = false;
          else if (p.idx === 0) p.fwd = true;
          to = p.idx + (p.fwd ? 1 : -1);
        }
        if (to === p.idx) { p.timer = 1; continue; }
        this.shiftPlatform(p, to);
        p.timer = (p.mode !== 'button' && (to === 0 || to === p.len)) ? p.dwell : p.period;
      }
    },

    shiftPlatform(p, idx) {
      var nx = p.sx + DX[p.dir] * idx, ny = p.sy + DY[p.dir] * idx;
      var pl = this.player;
      var carryPlayer = !pl.dead && pl.fly < 0 && pl.x === p.x && pl.y === p.y;
      for (var i = 0; i < this.ents.length; i++) {
        var r = this.ents[i];
        if (r !== p && !r.held && !r.pending && r.fly < 0 && r.x === p.x && r.y === p.y) { r.x = nx; r.y = ny; }
      }
      p.x = nx; p.y = ny; p.idx = idx;
      if (carryPlayer) { pl.x = nx; pl.y = ny; }
      this.emit('platform', { x: nx, y: ny });
    },
  });
})();
