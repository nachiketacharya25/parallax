// PARALLAX — main loop, keyboard input and the screen state machine.

(function () {
  var DEBUG = /[?&]debug\b/.test(location.search);
  var canvas = document.getElementById('screen'), frame = document.getElementById('frame');
  var ctx = canvas.getContext('2d');
  PX.render.init(ctx);
  PX.ui.init(ctx);
  PX.save.load();
  var settings = PX.save.data.settings;
  PX.audio.sfx = settings.sfx;
  PX.audio.music = settings.music;

  var MENU = ['START TEST', 'CHAMBERS', 'OPTIONS', 'QUIT'];
  var PAUSE = ['RESUME', 'RESTART CHAMBER', 'CHAMBER SELECT', 'MAIN MENU'];

  var state = 'menu', sel = 0, t = 0, stateT = 0;
  var world = null, levelIdx = 0, clearInfo = null, confirmErase = false, endingDone = false;
  var dbgOverlay = false, invuln = false, lastBump = 0;

  // ---------- input ----------
  var DIRKEY = { KeyW: 0, ArrowUp: 0, KeyD: 1, ArrowRight: 1, KeyS: 2, ArrowDown: 2, KeyA: 3, ArrowLeft: 3 };
  var held = [], presses = [];
  var turnWait = 0, idleFor = 0, buffered = -1, pendingAct = false;

  window.addEventListener('keydown', function (e) {
    PX.audio.unlock();
    if (/^Arrow|^Space$/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    var d = DIRKEY[e.code];
    if (d !== undefined && held.indexOf(d) < 0) held.push(d);
    presses.push({ code: e.code, shift: e.shiftKey });
  });
  window.addEventListener('keyup', function (e) {
    var d = DIRKEY[e.code];
    if (d !== undefined) held.splice(held.indexOf(d) >>> 0, 1);
  });
  window.addEventListener('blur', function () { held = []; });

  // ---------- state changes ----------
  function go(s) { state = s; sel = 0; stateT = 0; confirmErase = false; }

  function startLevel(i) {
    levelIdx = i;
    world = new PX.World(PX.LEVELS[i]);
    world.player.invuln = invuln;
    PX.render.setWorld(world);
    held = []; buffered = -1; pendingAct = false; turnWait = 0; idleFor = 0;
    go('play');
  }

  function applySettings() {
    PX.audio.sfx = settings.sfx;
    PX.audio.music = settings.music;
    PX.audio.apply();
    frame.classList.toggle('crt', settings.crt);
    PX.save.write();
  }

  // ---------- per-state ticks ----------
  function menuNav(code, n) {
    if (code === 'ArrowUp' || code === 'KeyW') { sel = (sel + n - 1) % n; PX.audio.play('menu'); }
    if (code === 'ArrowDown' || code === 'KeyS') { sel = (sel + 1) % n; PX.audio.play('menu'); }
    return code === 'Enter' || code === 'Space';
  }

  function tickMenu(code) {
    if (!menuNav(code, MENU.length)) return;
    PX.audio.play('select');
    if (sel === 0) startLevel(Math.min(PX.save.data.unlocked, PX.LEVELS.length) - 1);
    else if (sel === 1) { go('chambers'); sel = PX.save.data.unlocked - 1; }
    else if (sel === 2) go('options');
    else go('quit');
  }

  function tickChambers(code) {
    if (code === 'Escape') { PX.audio.play('back'); go('menu'); sel = 1; return; }
    if (!menuNav(code, PX.LEVELS.length)) return;
    if (sel < PX.save.data.unlocked) { PX.audio.play('select'); startLevel(sel); }
    else PX.audio.play('portalFail');
  }

  function optionItems() {
    var on = function (v) { return v ? 'ON ' : 'OFF'; };
    return ['SOUND EFFECTS  ' + on(settings.sfx), 'MUSIC + HUM    ' + on(settings.music),
            'CRT FILTER     ' + on(settings.crt), 'ERASE PROGRESS', 'BACK'];
  }

  function tickOptions(code) {
    if (code === 'Escape') { PX.audio.play('back'); go('menu'); sel = 2; return; }
    var before = sel;
    if (!menuNav(code, 5)) { if (sel !== before) confirmErase = false; return; }
    if (sel === 0) settings.sfx = !settings.sfx;
    else if (sel === 1) settings.music = !settings.music;
    else if (sel === 2) settings.crt = !settings.crt;
    else if (sel === 3) {
      if (confirmErase) { PX.save.erase(); confirmErase = false; PX.audio.play('fizzle'); return; }
      confirmErase = true;
    } else { go('menu'); sel = 2; }
    applySettings();
    PX.audio.play('select');
  }

  function tickPause(code) {
    if (code === 'Escape') { go('play'); return; }
    if (!menuNav(code, PAUSE.length)) return;
    PX.audio.play('select');
    if (sel === 0) go('play');
    else if (sel === 1) startLevel(levelIdx);
    else if (sel === 2) { go('chambers'); sel = levelIdx; }
    else go('menu');
  }

  function tickPlay(list) {
    var w = world, p = w.player, newDir = -1;
    for (var i = 0; i < list.length; i++) {
      var k = list[i], code = k.code, d = DIRKEY[code];
      if (code === 'Escape') { PX.audio.play('back'); state = 'pause'; sel = 0; return; }
      if (code === 'KeyR') { startLevel(levelIdx); return; }
      if (code === 'KeyQ') w.shoot('blue');
      if (code === 'KeyE') w.shoot('orange');
      if (code === 'Space') pendingAct = true;
      if (DEBUG) {
        if (code === 'Digit1') dbgOverlay = !dbgOverlay;
        if (code === 'Digit2') { invuln = !invuln; p.invuln = invuln; }
        if (code === 'Digit3') { w.complete(); }
        if (code === 'Digit4') { startLevel(levelIdx); return; }
        if (d !== undefined && k.shift) { // noclip one tile
          var nx = p.x + PX.DX[d], ny = p.y + PX.DY[d];
          if (w.inBounds(nx, ny)) { p.x = nx; p.y = ny; p.dir = d; }
          held.splice(held.indexOf(d) >>> 0, 1);
          continue;
        }
      }
      if (d !== undefined) { newDir = d; if (!w.idle()) buffered = d; }
    }

    if (w.idle()) {
      idleFor++;
      var h = held.length ? held[held.length - 1] : -1;
      if (pendingAct) { pendingAct = false; w.interact(); }
      else if (newDir >= 0) { // from standstill a tap in a new direction only turns; otherwise it steps
        if (newDir !== p.dir && idleFor > 2) { w.face(newDir); turnWait = 7; }
        else w.tryMove(newDir);
      }
      else if (buffered >= 0) { w.tryMove(buffered); buffered = -1; }
      else if (h >= 0 && turnWait <= 0) w.tryMove(h);
    } else idleFor = 0;
    turnWait--;

    w.update();
    PX.render.tick(w);
    dispatch(w);
  }

  function dispatch(w) {
    for (var i = 0; i < w.events.length; i++) {
      var ev = w.events[i];
      PX.render.event(ev);
      if (ev.type === 'portal') PX.audio.play('portal_' + ev.color);
      else if (ev.type === 'bump') { if (w.tick - lastBump > 14) { lastBump = w.tick; PX.audio.play('bump'); } }
      else PX.audio.play(ev.type);
      if (ev.type === 'complete') onComplete(w);
    }
    w.events.length = 0;
  }

  function onComplete(w) {
    var id = w.level.id, newBest = PX.save.record(levelIdx, id, w.time);
    clearInfo = { id: id, time: w.time, best: PX.save.data.best[id], newBest: newBest };
    state = 'clearing'; stateT = 0;
  }

  function tickClear(code) {
    if (code === 'KeyR') { startLevel(levelIdx); return; }
    if (code !== 'Enter' && code !== 'Space') return;
    PX.audio.play('select');
    if (levelIdx + 1 >= PX.LEVELS.length) go('final');
    else startLevel(levelIdx + 1);
  }

  function tick() {
    t++; stateT++;
    var list = presses.splice(0);
    if (state === 'play') { tickPlay(list); return; }
    if (state === 'clearing') { // let the exit moment breathe before the card
      world.update(); PX.render.tick(world); dispatch(world);
      if (stateT > 40) go('clear');
      return;
    }
    if (state === 'clear' || state === 'pause') { PX.render.tick(world); world.events.length = 0; }
    for (var i = 0; i < list.length; i++) {
      var code = list[i].code;
      if (state === 'menu') tickMenu(code);
      else if (state === 'chambers') tickChambers(code);
      else if (state === 'options') tickOptions(code);
      else if (state === 'pause') tickPause(code);
      else if (state === 'clear') tickClear(code);
      else if (state === 'final' && stateT > 120 && code === 'Enter') { go('ending'); endingDone = false; }
      else if (state === 'ending' && endingDone && code === 'Enter') go('menu');
      else if (state === 'quit' && stateT > 30) go('menu');
      if (state === 'play') break; // a level just started: leave the rest for it
    }
  }

  // ---------- drawing ----------
  function hudMessage(w) {
    var lv = w.level;
    if (w.time < 420) return { msg: lv.intro.slice(0, w.time >> 1), msgColor: PX.COLORS.text };
    return { msg: lv.hint || '', msgColor: PX.COLORS.dim };
  }

  function draw() {
    switch (state) {
      case 'menu': PX.ui.menu(MENU, sel, t); break;
      case 'chambers': PX.ui.chambers(sel, t); break;
      case 'options': PX.ui.options(optionItems(), sel, t, confirmErase); break;
      case 'final': PX.ui.final(stateT); break;
      case 'ending': endingDone = PX.ui.ending(stateT); break;
      case 'quit': PX.ui.quit(stateT); break;
      default: {
        var m = hudMessage(world);
        m.debug = DEBUG && dbgOverlay;
        PX.render.draw(m);
        if (state === 'pause') PX.ui.pause(PAUSE, sel, t);
        if (state === 'clear') PX.ui.clear(clearInfo, stateT);
      }
    }
    PX.audio.update(state === 'play' || state === 'clearing', state === 'play' && world && world.beams.length > 0);
  }

  // ---------- loop + scaling ----------
  function fit() {
    var s = Math.max(1, Math.floor(Math.min(innerWidth / 320, innerHeight / 240)));
    canvas.style.width = 320 * s + 'px';
    canvas.style.height = 240 * s + 'px';
  }
  window.addEventListener('resize', fit);
  fit();
  frame.classList.toggle('crt', settings.crt);

  var STEP = 1000 / 60, acc = 0, last = performance.now();
  function loop(now) {
    acc += Math.min(250, now - last);
    last = now;
    while (acc >= STEP) { tick(); acc -= STEP; }
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
