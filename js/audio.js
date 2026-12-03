// PARALLAX — synthesized sound. No audio files: every sound is a few oscillators or a noise burst.

(function () {
  var ac = null, master = null, sfxBus = null, musicBus = null, humGain = null, laserGain = null;
  var noiseBuf = null, nextNote = 0;
  var SCALE = [110, 130.81, 146.83, 164.81, 196, 220, 261.63]; // A minor pentatonic-ish, low

  function tone(f0, f1, dur, type, vol, delay, bus) {
    if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq, type, delay) {
    if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf;
    f.type = type || 'lowpass'; f.frequency.value = freq || 1200;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    s.start(t); s.stop(t + dur + 0.02);
  }

  var SFX = {
    step: function () { noise(0.03, 0.05, 2400, 'highpass'); },
    bump: function () { tone(110, 80, 0.06, 'square', 0.04); },
    portal_blue: function () { tone(440, 990, 0.1, 'square', 0.05); tone(880, 1320, 0.08, 'triangle', 0.04, 0.03); },
    portal_orange: function () { tone(260, 620, 0.1, 'square', 0.05); tone(520, 780, 0.08, 'triangle', 0.04, 0.03); },
    portalFail: function () { tone(150, 140, 0.07, 'sawtooth', 0.05); tone(110, 100, 0.09, 'sawtooth', 0.05, 0.07); },
    tp: function () { tone(1200, 180, 0.18, 'sine', 0.08); noise(0.15, 0.04, 3000, 'bandpass'); },
    pickup: function () { tone(330, 660, 0.07, 'square', 0.04); },
    drop: function () { tone(420, 200, 0.07, 'square', 0.04); noise(0.05, 0.05, 600); },
    push: function () { noise(0.06, 0.04, 500); },
    rotate: function () { tone(900, 900, 0.03, 'square', 0.04); tone(600, 600, 0.03, 'square', 0.04, 0.04); },
    press: function () { tone(220, 220, 0.05, 'triangle', 0.08); noise(0.03, 0.05, 1500); },
    release: function () { tone(170, 170, 0.05, 'triangle', 0.06); },
    doorOpen: function () { noise(0.3, 0.07, 400); tone(60, 95, 0.3, 'sawtooth', 0.03); },
    doorClose: function () { noise(0.25, 0.07, 350); tone(95, 55, 0.25, 'sawtooth', 0.03); },
    unlock: function () { tone(440, 440, 0.08, 'square', 0.05); tone(660, 660, 0.12, 'square', 0.05, 0.09); },
    lock: function () { tone(330, 220, 0.12, 'square', 0.04); },
    launch: function () { tone(180, 900, 0.22, 'sawtooth', 0.05); noise(0.2, 0.05, 1800, 'bandpass'); },
    death: function () { tone(420, 50, 0.35, 'square', 0.06); noise(0.2, 0.06, 900); },
    fizzle: function () { noise(0.25, 0.06, 4000, 'highpass'); tone(1600, 400, 0.2, 'sine', 0.03); },
    spawn: function () { tone(500, 1000, 0.08, 'sine', 0.04); },
    platform: function () { noise(0.05, 0.015, 300); },
    complete: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, f, 0.12, 'square', 0.05, i * 0.08); }); },
    menu: function () { tone(660, 660, 0.03, 'square', 0.035); },
    select: function () { tone(660, 990, 0.07, 'square', 0.045); },
    back: function () { tone(500, 300, 0.06, 'square', 0.04); },
  };

  PX.audio = {
    sfx: true, music: true,

    // Browsers only allow audio after a user gesture; call on first keydown.
    unlock: function () {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.connect(master);
      musicBus = ac.createGain(); musicBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

      // Electrical hum bed and a laser buzz we fade in while beams are live.
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.connect(musicBus);
      humGain = ac.createGain(); humGain.gain.value = 0; humGain.connect(lp);
      [55, 110.5].forEach(function (f, i) {
        var o = ac.createOscillator(); o.type = i ? 'square' : 'sine'; o.frequency.value = f;
        var g = ac.createGain(); g.gain.value = i ? 0.15 : 1; o.connect(g); g.connect(humGain); o.start();
      });
      laserGain = ac.createGain(); laserGain.gain.value = 0; laserGain.connect(sfxBus);
      var lo = ac.createOscillator(); lo.type = 'sawtooth'; lo.frequency.value = 118;
      var lf = ac.createBiquadFilter(); lf.type = 'bandpass'; lf.frequency.value = 900;
      lo.connect(lf); lf.connect(laserGain); lo.start();
      this.apply();
    },

    apply: function () {
      if (!ac) return;
      sfxBus.gain.value = this.sfx ? 1 : 0;
      musicBus.gain.value = this.music ? 1 : 0;
    },

    play: function (name) { if (ac && this.sfx && SFX[name]) SFX[name](); },

    // Per-frame: ambience on during play, laser buzz while beams exist, sparse low notes.
    update: function (playing, beams) {
      if (!ac) return;
      var t = ac.currentTime;
      humGain.gain.setTargetAtTime(playing ? 0.03 : 0.012, t, 0.3);
      laserGain.gain.setTargetAtTime(playing && beams ? 0.012 : 0, t, 0.08);
      if (this.music && t > nextNote) {
        var f = SCALE[Math.random() * SCALE.length | 0];
        tone(f, f, 2.6, 'triangle', 0.035, 0, musicBus);
        if (Math.random() < 0.4) tone(f * 1.5, f * 1.5, 2.2, 'sine', 0.015, 0.4, musicBus);
        nextNote = t + 2.5 + Math.random() * 4;
      }
    },
  };
})();
