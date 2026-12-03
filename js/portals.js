// PARALLAX — portal placement and the one step resolver every mover and beam goes through.

(function () {
  var DX = PX.DX, DY = PX.DY;

  Object.assign(PX.World.prototype, {
    // Color of the portal on wall (x, y) whose mouth faces direction n, if any.
    portalAt(x, y, n) {
      var b = this.portals.blue, o = this.portals.orange;
      if (b && b.x === x && b.y === y && b.n === n) return 'blue';
      if (o && o.x === x && o.y === y && o.n === n) return 'orange';
      return null;
    },

    otherPortal(color) { return this.portals[color === 'blue' ? 'orange' : 'blue']; },

    // Where does one step from (x, y) heading d land? Walking into a linked portal mouth
    // comes out of the other one, heading away from its wall.
    next(x, y, d) {
      var nx = x + DX[d], ny = y + DY[d];
      var c = this.portalAt(nx, ny, PX.opp(d));
      var o = c && this.otherPortal(c);
      if (o) return { x: o.x + DX[o.n], y: o.y + DY[o.n], d: o.n, via: c, wx: o.x, wy: o.y };
      return { x: nx, y: ny, d: d, via: null };
    },

    // Fire a portal along the facing direction. Returns true if it was placed.
    shoot(color) {
      var p = this.player;
      if (!this.level.portals || p.dead || p.fly >= 0 || this.done) return false;
      var d = p.dir, x = p.x, y = p.y;
      p.gun = color;
      for (var i = 0; i < 64; i++) {
        x += DX[d]; y += DY[d];
        var t = this.tile(x, y);
        if (t === 'G') continue; // glass: portals can't stick to it, but shots pass through
        if (t === 'P') {
          var n = PX.opp(d), here = this.portalAt(x, y, n);
          if (here && here !== color) break;
          this.portals[color] = { x: x, y: y, n: n };
          this.emit('portal', { color: color, x0: p.x, y0: p.y, x: x, y: y, n: n });
          return true;
        }
        if (!this.inBounds(x, y) || t === '#' || this.solidEnt(x, y)) break;
      }
      this.emit('portalFail', { color: color, x0: p.x, y0: p.y, x: x, y: y, d: d });
      return false;
    },
  });
})();
