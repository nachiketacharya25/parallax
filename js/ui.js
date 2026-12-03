// PARALLAX — menus and full-screen states, drawn like old DOS-era software.

(function () {
  var C = PX.COLORS, F = PX.font, W = 320, H = 240;
  var ctx;

  function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  function rule(y) { F.draw(ctx, '='.repeat(40), W / 2, y, '#34373d', 1, 'center'); }

  // Two dot fields drifting at different speeds: the menu's only motion.
  function backdrop(t) {
    rect(0, 0, W, H, '#08080a');
    var a = (t * 0.15) % 16, b = (t * 0.4) % 24;
    for (var y = -16; y < H; y += 16) for (var x = -16; x < W; x += 16) rect(x + a | 0, y + 8, 1, 1, '#1c1f24');
    for (y = -24; y < H; y += 24) for (x = -24; x < W; x += 24) rect(x + b | 0, y + 3, 1, 1, '#2b2f36');
  }

  function logo(y, t, scale) {
    var d = Math.round(Math.sin(t * 0.025) * 1.5) + 2;
    F.draw(ctx, 'PARALLAX', W / 2 + d, y + 1, C.orange.ring, scale, 'center');
    F.draw(ctx, 'PARALLAX', W / 2 - d, y - 1, C.blue.ring, scale, 'center');
    F.draw(ctx, 'PARALLAX', W / 2, y, '#ece6d2', scale, 'center');
  }

  function list(items, sel, y, t, gap) {
    items.forEach(function (it, i) {
      var on = i === sel;
      var label = '[ ' + it + ' ]';
      F.draw(ctx, label, W / 2, y + i * (gap || 16), on ? C.amber : C.dim, 1, 'center');
      if (on && (t >> 4) & 1) F.draw(ctx, '>', W / 2 - F.width(label) / 2 - 10, y + i * (gap || 16), C.amber);
    });
  }

  function box(x, y, w, h) {
    rect(x, y, w, h, '#0c0d10');
    ctx.strokeStyle = '#5a564e'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.strokeStyle = '#2c2f35'; ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
  }

  function dim() { ctx.fillStyle = 'rgba(4,4,6,0.72)'; ctx.fillRect(0, 0, W, H); }

  var ENDING = [
    'TEST SEQUENCE COMPLETE.',
    'SUBJECT 07: ALL CHAMBERS RESOLVED.',
    '',
    'THERE IS NO CHAMBER 13.',
    'THERE WAS NEVER A SUBJECT 06.',
    '',
    'YOU WERE NOT MOVING THROUGH THE ROOMS.',
    'THE ROOMS WERE MOVING AROUND YOU.',
    '',
    'THANK YOU FOR OBSERVING.',
  ];

  PX.ui = {
    init: function (context) { ctx = context; },

    menu: function (items, sel, t) {
      backdrop(t);
      rule(36);
      logo(62, t, 4);
      F.draw(ctx, 'AN EXPERIMENT IN SPATIAL DISPLACEMENT', W / 2, 98, C.dim, 1, 'center');
      list(items, sel, 124, t);
      rule(196);
      F.draw(ctx, 'ARROWS SELECT   ENTER CONFIRM', W / 2, 208, '#4a4d54', 1, 'center');
      F.draw(ctx, '(C) 1999 HALDANE APPLIED OPTICS  BUILD 0712', W / 2, 224, '#34373d', 1, 'center');
    },

    chambers: function (sel, t) {
      backdrop(t);
      F.draw(ctx, 'SELECT CHAMBER', W / 2, 12, C.amber, 1, 'center');
      rule(22);
      var save = PX.save.data;
      PX.LEVELS.forEach(function (lv, i) {
        var y = 34 + i * 14, open = i < save.unlocked, on = i === sel;
        if (on) rect(24, y - 3, W - 48, 13, '#1a1c21');
        var col = !open ? '#3a3d43' : on ? C.amber : C.text;
        F.draw(ctx, lv.id, 32, y, col);
        F.draw(ctx, open ? lv.name : '--------', 56, y, col);
        var best = save.best[lv.id];
        F.draw(ctx, !open ? 'LOCKED' : best !== undefined ? PX.fmtTime(best) : '--:--.-', W - 32, y, open ? C.dim : '#3a3d43', 1, 'right');
      });
      F.draw(ctx, 'ENTER START   ESC BACK', W / 2, 212, '#4a4d54', 1, 'center');
    },

    options: function (items, sel, t, confirm) {
      backdrop(t);
      F.draw(ctx, 'OPTIONS', W / 2, 40, C.amber, 1, 'center');
      rule(52);
      list(items, sel, 76, t, 18);
      if (confirm) F.draw(ctx, 'PRESS ENTER AGAIN TO ERASE ALL PROGRESS', W / 2, 186, C.red, 1, 'center');
      F.draw(ctx, 'ENTER TOGGLE   ESC BACK', W / 2, 212, '#4a4d54', 1, 'center');
    },

    pause: function (items, sel, t) {
      dim();
      box(80, 64, 160, 104);
      F.draw(ctx, 'PAUSED', W / 2, 76, C.amber, 1, 'center');
      list(items, sel, 98, t, 14);
    },

    clear: function (info, t) {
      dim();
      box(60, 70, 200, 92);
      F.draw(ctx, 'CHAMBER ' + info.id + ' CLEAR', W / 2, 82, C.amber, 1, 'center');
      F.draw(ctx, 'TIME  ' + PX.fmtTime(info.time), W / 2, 102, C.text, 1, 'center');
      F.draw(ctx, 'BEST  ' + PX.fmtTime(info.best), W / 2, 114, C.dim, 1, 'center');
      if (info.newBest && (t >> 4) & 1) F.draw(ctx, 'NEW RECORD', W / 2, 126, C.green, 1, 'center');
      F.draw(ctx, 'ENTER CONTINUE   R RETRY', W / 2, 146, '#6a6d74', 1, 'center');
    },

    final: function (t) {
      rect(0, 0, W, H, '#050506');
      logo(84, t, 4);
      if (t > 40) F.draw(ctx, 'COMPLETE', W / 2, 124, C.text, 2, 'center');
      if (t > 120 && (t >> 4) & 1) F.draw(ctx, 'PRESS ENTER', W / 2, 190, C.dim, 1, 'center');
    },

    // Returns true once every line has finished typing.
    ending: function (t) {
      rect(0, 0, W, H, '#050506');
      var chars = t >> 1, y = 44;
      for (var i = 0; i < ENDING.length; i++) {
        var line = ENDING[i];
        if (chars <= 0) break;
        F.draw(ctx, line.slice(0, chars), 24, y, i >= 9 ? C.amber : C.green);
        chars -= line.length + 12; // short pause between lines
        y += 14;
      }
      var done = chars > 0;
      if (done && (t >> 4) & 1) F.draw(ctx, '█', 24, y, C.green);
      if (done && Math.random() < 0.03) logo(208, t, 1);
      return done;
    },

    quit: function (t) {
      rect(0, 0, W, H, '#000');
      F.draw(ctx, "IT'S NOW SAFE TO TURN OFF", W / 2, 104, C.amber, 1, 'center');
      F.draw(ctx, 'YOUR COMPUTER.', W / 2, 118, C.amber, 1, 'center');
      if (t > 90) F.draw(ctx, 'PRESS ANY KEY', W / 2, 200, '#3a3d43', 1, 'center');
    },
  };
})();
