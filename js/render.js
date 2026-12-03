// PARALLAX — procedural pixel-art renderer for chambers and the HUD.
// Static terrain is drawn once per chamber into an offscreen layer; devices and bodies every frame.

(function () {
  var T = PX.TILE, DX = PX.DX, DY = PX.DY;
  var SCREEN_W = 320, PLAY_H = 208;

  var C = {
    floor: '#2a2d32', floorHi: '#33373d', floorLo: '#212328', rivet: '#3e434a',
    wall: '#4b4841', wallHi: '#5a564e', wallLo: '#3d3a34', wallFace: '#34312c', wallFaceLo: '#28261f',
    panel: '#c6c2b2', panelSeam: '#a29e90', panelEdge: '#8d897c', panelFace: '#96927f',
    glassEdge: '#86b4c0', glassHi: '#d6eef3',
    pit: '#060608', pitLip: ['#191a1e', '#111215', '#0b0b0d'], pitSide: '#141519',
    rust: '#4a3626', crack: '#1a1b1e', pipe: '#5f646b', pipeLo: '#3b3f45',
    amber: '#e0a43a', amberDim: '#6a4a1e', black: '#141414',
    laserGlow: '#b0161a', laserCore: '#ffd9d2',
    blue: { ring: '#3ec5ff', inner: '#0b2f47', light: '#d2f4ff' },
    orange: { ring: '#ff8a2a', inner: '#44200a', light: '#ffe2bf' },
    text: '#d8d2bc', dim: '#7b776a', green: '#8fd88f', red: '#e0503a', hud: '#0f1013', hudLine: '#2c2f35',
  };
  PX.COLORS = C;

  var ctx, world, layer, ox = 0, oy = 0;
  var particles = [], trails = [], flicker = 0, nearTerm = null, nearSince = 0;

  function hash(x, y, s) {
    var h = Math.imul((x | 0) * 374761393 + (y | 0) * 668265263 + s * 974711, 1274126177);
    h ^= h >>> 13; h = Math.imul(h, 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }

  function disc(g, cx, cy, r, c) {
    g.fillStyle = c;
    var R = Math.ceil(r);
    for (var y = -R; y < R; y++) for (var x = -R; x < R; x++) {
      if ((x + 0.5) * (x + 0.5) + (y + 0.5) * (y + 0.5) <= r * r) g.fillRect(cx + x, cy + y, 1, 1);
    }
  }

  // ---------- static terrain ----------

  function isWallAt(w, x, y) { return PX.isWall(w.tile(x, y)); }

  function drawFloor(g, px, py, x, y, wear) {
    rect(g, px, py, T, T, C.floor);
    rect(g, px, py, T, 1, C.floorHi); rect(g, px, py, 1, T, C.floorHi);
    rect(g, px, py + T - 1, T, 1, C.floorLo); rect(g, px + T - 1, py, 1, T, C.floorLo);
    rect(g, px + 2, py + 2, 1, 1, C.rivet); rect(g, px + 13, py + 2, 1, 1, C.rivet);
    rect(g, px + 2, py + 13, 1, 1, C.rivet); rect(g, px + 13, py + 13, 1, 1, C.rivet);
    for (var i = 0; i < 5; i++) rect(g, px + 1 + (hash(x, y, i) * 14 | 0), py + 1 + (hash(x, y, i + 9) * 14 | 0), 1, 1, C.floorLo);
    if (wear && hash(x, y, 50) < wear * 0.14) { // rust stain
      var sx = px + 3 + (hash(x, y, 51) * 8 | 0), sy = py + 3 + (hash(x, y, 52) * 8 | 0);
      for (var k = 0; k < 9; k++) rect(g, sx + (hash(x, y, 60 + k) * 5 | 0), sy + (hash(x, y, 70 + k) * 4 | 0), 1, 1, C.rust);
    }
    if (wear >= 2 && hash(x, y, 80) < 0.12) crack(g, px, py, x, y);
  }

  function crack(g, px, py, x, y) {
    var cx = px + 2 + (hash(x, y, 81) * 12 | 0), cy = py + 2 + (hash(x, y, 82) * 12 | 0);
    for (var k = 0; k < 7; k++) {
      rect(g, cx, cy, 1, 1, C.crack);
      cx += hash(x, y, 90 + k) < 0.5 ? 1 : -1; cy += 1;
      if (cx < px || cx >= px + T || cy >= py + T) break;
    }
  }

  function drawWall(g, w, px, py, x, y, panel) {
    var face = y + 1 < w.H && !isWallAt(w, x, y + 1);
    rect(g, px, py, T, T, panel ? C.panel : C.wall);
    if (panel) {
      rect(g, px + 7, py, 1, face ? 11 : T, C.panelSeam);
      rect(g, px, py + 7, T, 1, C.panelSeam);
      rect(g, px, py, T, 1, '#d8d4c6');
      rect(g, px, py, 1, T, C.panelEdge); rect(g, px + T - 1, py, 1, T, C.panelEdge);
    } else {
      for (var i = 0; i < 10; i++) rect(g, px + (hash(x, y, i) * 16 | 0), py + (hash(x, y, i + 20) * 16 | 0), 1, 1, i & 1 ? C.wallHi : C.wallLo);
      rect(g, px, py, T, 1, C.wallHi);
    }
    if (face) {
      rect(g, px, py + 11, T, 5, panel ? C.panelFace : C.wallFace);
      rect(g, px, py + 11, T, 1, panel ? C.panelEdge : C.wallLo);
      rect(g, px, py + 15, T, 1, C.wallFaceLo);
      if (!panel) {
        var r = hash(x, y, 40);
        if (r < 0.2) { // pipe run
          rect(g, px, py + 13, T, 1, C.pipe); rect(g, px, py + 14, T, 1, C.pipeLo);
          rect(g, px + 5, py + 12, 2, 3, C.pipeLo);
        } else if (r < 0.28) { // small status screen
          rect(g, px + 5, py + 12, 6, 3, '#0d1a10');
          rect(g, px + 6, py + 13, hash(x, y, 41) * 4 + 1 | 0, 1, '#3f8f4f');
        }
      }
    }
    if (!panel && w.level.wear >= 2 && hash(x, y, 85) < 0.15) crack(g, px, py, x, y);
  }

  function drawGlass(g, w, px, py, x, y) {
    drawFloor(g, px, py, x, y, 0);
    g.fillStyle = 'rgba(140,200,220,0.30)'; g.fillRect(px, py, T, T);
    var vert = isWallAt(w, x, y - 1) || isWallAt(w, x, y + 1);
    if (vert) { rect(g, px + 6, py, 1, T, C.glassEdge); rect(g, px + 9, py, 1, T, C.glassEdge); }
    else { rect(g, px, py + 6, T, 1, C.glassEdge); rect(g, px, py + 9, T, 1, C.glassEdge); }
    for (var i = 0; i < 4; i++) { rect(g, px + 3 + i, py + 10 - i, 1, 1, C.glassHi); rect(g, px + 9 + i, py + 7 - i, 1, 1, C.glassHi); }
  }

  function drawPit(g, w, px, py, x, y) {
    rect(g, px, py, T, T, C.pit);
    if (w.tile(x, y - 1) !== '_') for (var i = 0; i < 3; i++) rect(g, px, py + i, T, 1, C.pitLip[i]);
    if (w.tile(x - 1, y) !== '_') rect(g, px, py, 1, T, C.pitSide);
    if (w.tile(x + 1, y) !== '_') rect(g, px + T - 1, py, 1, T, C.pitSide);
    if (hash(x, y, 7) < 0.3) rect(g, px + (hash(x, y, 8) * 14 | 0) + 1, py + 5 + (hash(x, y, 9) * 9 | 0), 1, 1, '#101014');
  }

  function buildLayer(w) {
    var c = document.createElement('canvas');
    c.width = w.W * T; c.height = w.H * T;
    var g = c.getContext('2d');
    for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) {
      var t = w.tiles[y][x], px = x * T, py = y * T;
      if (t === '#') drawWall(g, w, px, py, x, y, false);
      else if (t === 'P') drawWall(g, w, px, py, x, y, true);
      else if (t === 'G') drawGlass(g, w, px, py, x, y);
      else if (t === '_') drawPit(g, w, px, py, x, y);
      else drawFloor(g, px, py, x, y, w.level.wear);
    }
    // Platform tracks: faint rails so every path is readable before it moves.
    w.ents.forEach(function (p) {
      if (p.type !== 'platform') return;
      for (var i = 0; i <= p.len; i++) {
        var tx = (p.sx + DX[p.dir] * i) * T, ty = (p.sy + DY[p.dir] * i) * T;
        if (DX[p.dir]) { rect(g, tx, ty + 4, T, 1, '#202228'); rect(g, tx, ty + 11, T, 1, '#202228'); }
        else { rect(g, tx + 4, ty, 1, T, '#202228'); rect(g, tx + 11, ty, 1, T, '#202228'); }
      }
    });
    // Start pad with the chamber number stenciled on it.
    var sx = w.spawn.x * T, sy = w.spawn.y * T;
    g.strokeStyle = '#3f434a'; g.strokeRect(sx + 1.5, sy + 1.5, 13, 13);
    PX.font.draw(g, w.level.id, sx + 2, sy + 5, '#454a52');
    return c;
  }

  // ---------- dynamic pieces ----------

  function center(b) { return [ox + (b.vx + 0.5) * T | 0, oy + (b.vy + 0.5) * T | 0]; }

  function drawButton(e) {
    var px = ox + e.x * T, py = oy + e.y * T, cx = px + 8, cy = py + 8;
    rect(ctx, px + 2, py + 2, 12, 12, '#1d1f23');
    rect(ctx, px + 3, py + 3, 10, 10, '#3a3d43');
    if (e.down) { disc(ctx, cx, cy, 3.6, '#6fd86f'); disc(ctx, cx, cy, 1.6, '#c8f5c0'); }
    else { disc(ctx, cx, cy, 3.6, '#b4372b'); disc(ctx, cx, cy, 2.4, '#2a1412'); disc(ctx, cx, cy, 1, '#d0503e'); }
  }

  function drawPad(e, tick) {
    var px = ox + e.x * T, py = oy + e.y * T;
    rect(ctx, px + 1, py + 1, 14, 14, '#4a4334');
    rect(ctx, px + 2, py + 2, 12, 12, '#2a2620');
    ctx.save();
    ctx.translate(px + 8, py + 8); ctx.rotate(e.dir * Math.PI / 2);
    for (var k = 0; k < 3; k++) {
      var lit = ((tick >> 3) + 2 - k) % 3 === 0;
      ctx.fillStyle = lit ? C.amber : C.amberDim;
      var y0 = -5 + k * 4;
      for (var i = 0; i < 4; i++) { ctx.fillRect(-i - 1, y0 + i, 1, 1); ctx.fillRect(i, y0 + i, 1, 1); }
    }
    ctx.restore();
  }

  function drawPlatform(e) {
    var c = center(e), px = c[0] - 8, py = c[1] - 8;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(px + 2, py + 3, 14, 14);
    rect(ctx, px + 1, py + 1, 14, 14, '#5c6067');
    rect(ctx, px + 1, py + 1, 14, 1, '#7a7f87'); rect(ctx, px + 1, py + 14, 14, 1, '#40434a');
    rect(ctx, px + 4, py + 4, 8, 8, '#53575e');
    [[1, 1], [13, 1], [1, 13], [13, 13]].forEach(function (o) { rect(ctx, px + o[0], py + o[1], 2, 2, C.amber); });
  }

  function hazardBox(px, py, size) {
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      if (x > 1 && y > 1 && x < size - 2 && y < size - 2) continue;
      ctx.fillStyle = ((x + y) >> 1) & 1 ? C.amber : C.black;
      ctx.fillRect(px + x, py + y, 1, 1);
    }
  }

  function drawExit(e, tick) {
    var px = ox + e.x * T, py = oy + e.y * T;
    hazardBox(px, py, 16);
    if (e.open) {
      rect(ctx, px + 2, py + 2, 12, 12, '#e6dfc0');
      var pulse = (tick >> 4) & 1;
      rect(ctx, px + 4, py + 4, 8, 8, pulse ? '#fffbe6' : '#f4eed4');
      rect(ctx, px + 7, py + 3, 2, 2, '#6fd86f');
    } else {
      rect(ctx, px + 2, py + 2, 12, 12, '#2b2d32');
      for (var i = 0; i < 4; i++) rect(ctx, px + 3, py + 4 + i * 3, 10, 1, '#45484f');
      rect(ctx, px + 7, py + 3, 2, 2, (tick >> 4) & 1 ? C.red : '#6a2018');
    }
  }

  function drawDoor(e) {
    var px = ox + e.x * T, py = oy + e.y * T;
    var slideX = PX.isWall(world.tile(e.x - 1, e.y)) || PX.isWall(world.tile(e.x + 1, e.y));
    var half = Math.round(8 * (1 - e.anim));
    if (slideX) {
      rect(ctx, px, py, 2, T, '#202227'); rect(ctx, px + 14, py, 2, T, '#202227');
      if (half) {
        rect(ctx, px, py + 2, half, 12, '#6f737a'); rect(ctx, px + 16 - half, py + 2, half, 12, '#6f737a');
        for (var y = 0; y < 12; y++) {
          ctx.fillStyle = (y >> 1) & 1 ? C.amber : C.black;
          ctx.fillRect(px + half - 1, py + 2 + y, 1, 1); ctx.fillRect(px + 16 - half, py + 2 + y, 1, 1);
        }
      }
    } else {
      rect(ctx, px, py, T, 2, '#202227'); rect(ctx, px, py + 14, T, 2, '#202227');
      if (half) {
        rect(ctx, px + 2, py, 12, half, '#6f737a'); rect(ctx, px + 2, py + 16 - half, 12, half, '#6f737a');
        for (var x = 0; x < 12; x++) {
          ctx.fillStyle = (x >> 1) & 1 ? C.amber : C.black;
          ctx.fillRect(px + 2 + x, py + half - 1, 1, 1); ctx.fillRect(px + 2 + x, py + 16 - half, 1, 1);
        }
      }
    }
    rect(ctx, px + 7, py + 7, 2, 2, e.open ? '#6fd86f' : C.red);
  }

  function drawCube(cx, cy, lit) {
    rect(ctx, cx - 6, cy - 6, 12, 12, '#17181b');
    rect(ctx, cx - 5, cy - 5, 10, 10, '#7a7f87');
    rect(ctx, cx - 5, cy - 5, 10, 1, '#a0a5ad'); rect(ctx, cx - 5, cy - 5, 1, 10, '#a0a5ad');
    rect(ctx, cx - 5, cy + 4, 10, 1, '#54575d'); rect(ctx, cx + 4, cy - 5, 1, 10, '#54575d');
    rect(ctx, cx - 3, cy - 3, 6, 6, '#5f636a');
    rect(ctx, cx - 1, cy - 1, 2, 2, lit ? '#7ee07e' : C.amber);
  }

  function drawMirror(e) {
    var c = center(e), cx = c[0], cy = c[1];
    rect(ctx, cx - 6, cy - 6, 12, 12, '#17181b');
    rect(ctx, cx - 5, cy - 5, 10, 10, '#363940');
    var s = e.orient === '/' ? -1 : 1;
    for (var i = -4; i <= 3; i++) {
      rect(ctx, cx + i, cy + s * i - (s < 0 ? 1 : 0), 2, 1, '#cdeef5');
    }
    if (e.fixed) [[-5, -5], [4, -5], [-5, 4], [4, 4]].forEach(function (o) { rect(ctx, cx + o[0], cy + o[1], 1, 1, '#9a9a9a'); });
  }

  function drawEmitter(e, tick) {
    var px = ox + e.x * T + 8, py = oy + e.y * T + 8;
    var hx = px + DX[e.dir] * 4, hy = py + DY[e.dir] * 4;
    rect(ctx, hx - 4, hy - 4, 8, 8, '#1b1b1d');
    rect(ctx, hx - 3, hy - 3, 6, 6, '#5a2a2a');
    var lens = e.on ? '#ff4a4a' : '#3a1515';
    if (!e.on && e.cycle) { // telegraph: blink before switching on
      var until = e.cycle[0] + e.cycle[1] - world.cyclePhase(e);
      if (until < 30 && (tick >> 2) & 1) lens = '#ff9a8a';
    }
    rect(ctx, hx + DX[e.dir] * 3 - 1, hy + DY[e.dir] * 3 - 1, 2, 2, lens);
  }

  function drawReceiver(e, tick) {
    var px = ox + e.x * T, py = oy + e.y * T;
    rect(ctx, px + 2, py + 2, 12, 12, '#1b1b1d');
    rect(ctx, px + 3, py + 3, 10, 10, '#2f3238');
    disc(ctx, px + 8, py + 8, 4, e.lit ? '#ff6a3a' : '#5b5f66');
    disc(ctx, px + 8, py + 8, 2.5, '#1b1b1d');
    disc(ctx, px + 8, py + 8, 1.2, e.lit ? ((tick >> 2) & 1 ? '#fff0e0' : '#ffd2b0') : '#3a3d43');
  }

  function drawTerminal(e, near, tick) {
    var px = ox + e.x * T, py = oy + e.y * T;
    rect(ctx, px + 1, py + 3, 14, 10, '#3a3f3a');
    rect(ctx, px + 2, py + 4, 12, 8, '#081208');
    var col = near ? '#7ce87c' : '#3f8f4f';
    for (var i = 0; i < 3; i++) {
      var len = 3 + (hash(e.id, i, tick >> 5) * 7 | 0);
      rect(ctx, px + 3, py + 5 + i * 2, len, 1, col);
    }
    if ((tick >> 4) & 1) rect(ctx, px + 12, py + 9, 1, 2, col);
  }

  function drawPortal(p, col, tick) {
    var pal = C[col];
    var cx = ox + p.x * T + 8 + DX[p.n] * 6, cy = oy + p.y * T + 8 + DY[p.n] * 6;
    var horiz = DY[p.n] !== 0;
    // Light spill on the floor in front.
    ctx.fillStyle = pal.ring; ctx.globalAlpha = 0.18;
    var fx = ox + (p.x + DX[p.n]) * T, fy = oy + (p.y + DY[p.n]) * T;
    for (var y = 0; y < T; y++) for (var x = 0; x < T; x++) {
      var depth = horiz ? (p.n === 2 ? y : T - 1 - y) : (p.n === 1 ? x : T - 1 - x);
      if (depth < 6 && ((x + y) & 1) === 0) ctx.fillRect(fx + x, fy + y, 1, 1);
    }
    ctx.globalAlpha = 1;
    var widths = [6, 10, 14, 14, 10, 6], inner = [0, 4, 10, 10, 4, 0];
    for (var i = 0; i < 6; i++) {
      var o = i - 3;
      if (horiz) {
        rect(ctx, cx - widths[i] / 2, cy + o, widths[i], 1, pal.ring);
        if (inner[i]) rect(ctx, cx - inner[i] / 2, cy + o, inner[i], 1, pal.inner);
      } else {
        rect(ctx, cx + o, cy - widths[i] / 2, 1, widths[i], pal.ring);
        if (inner[i]) rect(ctx, cx + o, cy - inner[i] / 2, 1, inner[i], pal.inner);
      }
    }
    for (var k = 0; k < 3; k++) { // sparkle orbiting the rim
      var a = tick * 0.12 + k * 2.1;
      var sx = Math.round(Math.cos(a) * (horiz ? 6 : 2)), sy = Math.round(Math.sin(a) * (horiz ? 2 : 6));
      rect(ctx, cx + sx, cy + sy, 1, 1, pal.light);
    }
  }

  function drawPlayer(p, tick) {
    var c = center(p), cx = c[0], cy = c[1];
    if (p.dead) {
      if ((p.dead >> 1) & 1) return;
      var s = Math.max(1, p.dead / PX.DEATH_TICKS * 5 | 0);
      rect(ctx, cx - s, cy - s, s * 2, s * 2, '#ffd0c0');
      return;
    }
    var bob = p.moveT > 0 && (p.moveT >> 2) & 1 ? 1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(cx - 4, cy + 4, 8, 2);
    if (p.moveT > 0) { rect(ctx, cx - 3, cy + 4 - bob, 2, 2, '#2a2722'); rect(ctx, cx + 1, cy + 3 + bob, 2, 2, '#2a2722'); }
    rect(ctx, cx - 5, cy - 4, 10, 9, '#1c1a17');
    rect(ctx, cx - 4, cy - 3, 8, 7, '#d8d3c3');
    rect(ctx, cx - 4, cy + 1, 8, 1, '#c26a2c');
    // head: hair on the back, face toward where we're looking
    rect(ctx, cx - 3, cy - 5, 6, 5, '#1c1a17');
    rect(ctx, cx - 2, cy - 4, 4, 3, '#e0b88e');
    var d = p.dir;
    if (d === 0) rect(ctx, cx - 2, cy - 4, 4, 3, '#3b2a1e');
    else if (d === 1) rect(ctx, cx - 2, cy - 4, 2, 3, '#3b2a1e');
    else if (d === 3) rect(ctx, cx, cy - 4, 2, 3, '#3b2a1e');
    else rect(ctx, cx - 2, cy - 4, 4, 1, '#3b2a1e');
    // portal device
    var gx = cx + DX[d] * 5, gy = cy + 1 + DY[d] * 5;
    rect(ctx, gx - 1, gy - 1, 3, 3, '#1c1a17');
    rect(ctx, gx, gy, 1, 1, p.gun ? C[p.gun].ring : '#9aa0a8');
    if (world.level.portals) rect(ctx, cx - 1 + DX[d] * 2, cy + DY[d] * 2, 2, 2, '#8d929a');
    if (p.carry) drawCube(cx, cy - 7, false);
  }

  function drawBeams(tick) {
    var glow = 0.45 + ((tick >> 1) & 1) * 0.25;
    world.beams.forEach(function (s) {
      var x1 = ox + s[0] * T, y1 = oy + s[1] * T, x2 = ox + s[2] * T, y2 = oy + s[3] * T;
      var x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      ctx.globalAlpha = glow;
      if (w >= h) rect(ctx, x, y - 1, w, 3, C.laserGlow); else rect(ctx, x - 1, y, 3, h, C.laserGlow);
      ctx.globalAlpha = 1;
      if (w >= h) rect(ctx, x, y, w, 1, C.laserCore); else rect(ctx, x, y, 1, h, C.laserCore);
      rect(ctx, x2 - 1, y2 - 1, 2, 2, '#ffffff');
    });
  }

  // ---------- particles ----------

  function burst(x, y, n, colors, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * (speed || 1);
      particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 14 + Math.random() * 14 | 0, c: colors[i % colors.length] });
    }
  }

  function tileCenter(x, y) { return [ox + (x + 0.5) * T, oy + (y + 0.5) * T]; }

  // ---------- public API ----------

  PX.render = {
    init: function (context) { ctx = context; ctx.imageSmoothingEnabled = false; },

    setWorld: function (w) {
      world = w;
      layer = buildLayer(w);
      ox = (SCREEN_W - w.W * T) >> 1;
      oy = (PLAY_H - w.H * T) >> 1;
      particles = []; trails = [];
      [w.player].concat(w.ents).forEach(function (b) { b.vx = b.x; b.vy = b.y; });
    },

    // Called once per simulation tick so smoothing is frame-rate independent.
    tick: function (w) {
      function lerp(b, fast) {
        if (b.vx === undefined || b.pending) { b.vx = b.x; b.vy = b.y; return; }
        var dx = b.x - b.vx, dy = b.y - b.vy, sp = fast ? 0.25 : 0.125;
        if (Math.abs(dx) > 2.5 || Math.abs(dy) > 2.5) { b.vx = b.x; b.vy = b.y; return; }
        b.vx += Math.sign(dx) * Math.min(Math.abs(dx), sp);
        b.vy += Math.sign(dy) * Math.min(Math.abs(dy), sp);
      }
      lerp(w.player, w.player.fly >= 0);
      w.ents.forEach(function (e) { if (e.type === 'cube' || e.type === 'mirror' || e.type === 'platform') lerp(e, e.fly >= 0); });
      particles = particles.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92; return --p.life > 0; });
      trails = trails.filter(function (t) { return --t.life > 0; });
      if (flicker > 0) flicker--;
      else if (w.level.wear >= 2 && Math.random() < 0.004 * w.level.wear) flicker = 3 + (Math.random() * 6 | 0);
    },

    event: function (ev) {
      var p;
      switch (ev.type) {
        case 'tp': ev.body.vx = ev.x; ev.body.vy = ev.y;
          p = tileCenter(ev.x, ev.y); burst(p[0], p[1], 10, [C[ev.color].ring, C[ev.color].light]); break;
        case 'respawn': case 'spawn': ev.body.vx = ev.body.x; ev.body.vy = ev.body.y;
          p = tileCenter(ev.body.x, ev.body.y); burst(p[0], p[1], 8, ['#d2f4ff', '#ffffff']); break;
        case 'portal': case 'portalFail':
          var a = tileCenter(ev.x0, ev.y0), b = tileCenter(ev.x, ev.y);
          if (ev.type === 'portal') { b[0] += DX[ev.n] * 6; b[1] += DY[ev.n] * 6; }
          trails.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], c: C[ev.color].ring, life: 8 });
          burst(b[0], b[1], ev.type === 'portal' ? 10 : 6, ev.type === 'portal' ? [C[ev.color].ring, C[ev.color].light] : ['#8a8a8a', '#e05a3a'], 0.8);
          break;
        case 'death': p = tileCenter(ev.x, ev.y); burst(p[0], p[1], 18, ev.reason === 'laser' ? ['#ff5a4a', '#ffd9d2'] : ['#8d929a', '#3a3d43'], 1.4); break;
        case 'fizzle': p = tileCenter(ev.x, ev.y); burst(p[0], p[1], 14, ['#d2f4ff', '#ffffff', '#3ec5ff']); break;
        case 'launch': p = tileCenter(ev.x, ev.y); burst(p[0], p[1], 8, [C.amber, '#fff0c0'], 1.2); break;
        case 'press': case 'drop': p = tileCenter(ev.x, ev.y); burst(p[0], p[1] + 4, 4, ['#5a5e66'], 0.6); break;
      }
    },

    // opts: { msg, msgColor, debug, label }
    draw: function (opts) {
      var w = world, tick = w.tick, p = w.player;
      rect(ctx, 0, 0, SCREEN_W, 240, '#08080a');
      ctx.drawImage(layer, ox, oy);

      var near = null;
      w.ents.forEach(function (e) {
        if (e.type === 'launch') drawPad(e, tick);
        else if (e.type === 'button') drawButton(e);
        else if (e.type === 'exit') drawExit(e, tick);
        else if (e.type === 'door') drawDoor(e);
      });
      w.ents.forEach(function (e) { if (e.type === 'platform') drawPlatform(e); });
      drawBeams(tick);

      var bodies = w.ents.filter(function (e) { return (e.type === 'cube' && !e.held || e.type === 'mirror') && !e.pending; });
      bodies.push(p);
      bodies.sort(function (a, b) { return a.vy - b.vy; });
      bodies.forEach(function (b) {
        if (b === p) drawPlayer(p, tick);
        else if (b.type === 'cube') { var c = center(b); drawCube(c[0], c[1], w.entAt(b.x, b.y, 'button')); }
        else drawMirror(b);
      });

      w.ents.forEach(function (e) {
        if (e.type === 'emitter') drawEmitter(e, tick);
        else if (e.type === 'receiver') drawReceiver(e, tick);
        else if (e.type === 'terminal') {
          var isNear = !p.dead && Math.abs(p.x - e.x) + Math.abs(p.y - e.y) === 1;
          if (isNear) near = e;
          drawTerminal(e, isNear, tick);
        }
      });
      if (w.portals.blue) drawPortal(w.portals.blue, 'blue', tick);
      if (w.portals.orange) drawPortal(w.portals.orange, 'orange', tick);

      trails.forEach(function (t) {
        ctx.globalAlpha = t.life / 8; ctx.fillStyle = t.c;
        var n = Math.max(Math.abs(t.x1 - t.x0), Math.abs(t.y1 - t.y0)) / 3 | 0;
        for (var i = 0; i <= n; i++) if ((i + t.life) % 2) ctx.fillRect(t.x0 + (t.x1 - t.x0) * i / n | 0, t.y0 + (t.y1 - t.y0) * i / n | 0, 1, 1);
      });
      ctx.globalAlpha = 1;
      particles.forEach(function (q) { rect(ctx, q.x | 0, q.y | 0, 1, 1, q.c); });

      // Decay: flickering lights, and in the worst chambers a torn scanline.
      if (flicker > 0) { ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(0, 0, SCREEN_W, PLAY_H); }
      if (w.level.wear >= 3 && Math.random() < 0.02) {
        var gy = Math.random() * (PLAY_H - 6) | 0;
        ctx.drawImage(ctx.canvas, 0, gy, SCREEN_W, 4, (Math.random() * 8 | 0) - 4, gy, SCREEN_W, 4);
      }

      this.hud(opts, near);
      if (opts.debug) this.debug(opts);
    },

    hud: function (opts, near) {
      var w = world, lv = w.level;
      rect(ctx, 0, PLAY_H, SCREEN_W, 32, C.hud);
      rect(ctx, 0, PLAY_H, SCREEN_W, 1, C.hudLine);
      var name = lv.name;
      if (lv.wear >= 3 && Math.random() < 0.06) { // corrupted label
        var i = Math.random() * name.length | 0;
        name = name.slice(0, i) + '#%@&'[Math.random() * 4 | 0] + name.slice(i + 1);
      }
      PX.font.draw(ctx, 'CHAMBER ' + lv.id, 4, PLAY_H + 5, C.amber);
      PX.font.draw(ctx, name, 70, PLAY_H + 5, C.text);
      PX.font.draw(ctx, PX.fmtTime(w.time), SCREEN_W - 4, PLAY_H + 5, C.dim, 1, 'right');

      if (near !== nearTerm) { nearTerm = near; nearSince = w.tick; }
      var msg = near ? near.text.slice(0, w.tick - nearSince) : opts.msg;
      if (msg) PX.font.draw(ctx, msg.slice(0, lv.portals ? 44 : 52), 4, PLAY_H + 18, near ? C.green : (opts.msgColor || C.dim));
      if (lv.portals) {
        ['blue', 'orange'].forEach(function (c, i) {
          var x = SCREEN_W - 40 + i * 20, y = PLAY_H + 17;
          PX.font.draw(ctx, i ? 'E' : 'Q', x, y + 1, C.dim);
          var placed = w.portals[c];
          rect(ctx, x + 8, y, 6, 9, C[c].ring);
          if (!placed) rect(ctx, x + 9, y + 1, 4, 7, C.hud);
        });
      }
    },

    debug: function (opts) {
      var w = world;
      ctx.globalAlpha = 0.6;
      for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) {
        var t = w.tile(x, y), px = ox + x * T, py = oy + y * T;
        ctx.strokeStyle = t === 'P' ? '#40ff60' : (PX.isWall(t) || w.solidEnt(x, y)) ? '#ff4040' : '#30343a';
        ctx.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
      }
      ctx.globalAlpha = 1;
      w.ents.forEach(function (e) { if (!e.pending && !e.held) PX.font.draw(ctx, String(e.id), ox + e.x * T + 1, oy + e.y * T + 1, '#ffff60'); });
      var sig = Object.keys(w.signals).join('') || '-';
      PX.font.draw(ctx, 'DBG SIG:' + sig + (w.player.invuln ? ' INVULN' : '') + ' ' + w.player.x + ',' + w.player.y, 4, 2, '#ffff60');
    },
  };

  PX.fmtTime = function (ticks) {
    var s = ticks / 60, m = Math.floor(s / 60);
    s = s - m * 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  };
})();
