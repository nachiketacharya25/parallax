// PARALLAX — laser beams: straight lines, mirrors turn them, portals relay them, receivers catch them.

(function () {
  var DX = PX.DX, DY = PX.DY;

  Object.assign(PX.World.prototype, {
    computeBeams() {
      var segs = [];
      this.playerHit = false;
      for (var i = 0; i < this.ents.length; i++) if (this.ents[i].type === 'receiver') this.ents[i].lit = false;

      for (var k = 0; k < this.ents.length; k++) {
        var em = this.ents[k];
        if (em.type !== 'emitter' || !em.on) continue;
        var x = em.x, y = em.y, d = em.dir;
        var sx = x + 0.5 + DX[d] * 0.5, sy = y + 0.5 + DY[d] * 0.5;

        for (var steps = 0; steps < 400; steps++) {
          var n = this.next(x, y, d);
          // Edge of the tile being entered, seen from the beam's side.
          var ex = x + 0.5 + DX[d] * 0.5, ey = y + 0.5 + DY[d] * 0.5;
          if (n.via) { // relay through the portal pair
            segs.push([sx, sy, ex, ey]);
            sx = n.wx + 0.5 + DX[n.d] * 0.5; sy = n.wy + 0.5 + DY[n.d] * 0.5;
            ex = sx; ey = sy;
          }
          x = n.x; y = n.y; d = n.d;
          var t = this.tile(x, y), e = this.solidEnt(x, y); // receivers/emitters sit in wall tiles
          if (!e && (!this.inBounds(x, y) || t === '#' || t === 'P')) { segs.push([sx, sy, ex, ey]); break; }
          if (this.playerAt(x, y)) { this.playerHit = true; segs.push([sx, sy, x + 0.5, y + 0.5]); break; }
          if (e && e.type === 'mirror') {
            segs.push([sx, sy, x + 0.5, y + 0.5]);
            sx = x + 0.5; sy = y + 0.5;
            d = PX.MIRROR[e.orient][d];
            continue;
          }
          if (e) {
            if (e.type === 'receiver') e.lit = true;
            segs.push([sx, sy, ex, ey]);
            break;
          }
        }
      }
      this.beams = segs;
    },
  });
})();
