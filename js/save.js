// PARALLAX — local save: unlocked chambers, best times (ticks), settings. No accounts, no network.

(function () {
  var KEY = 'parallax.save.v1';

  PX.save = {
    data: { unlocked: 1, best: {}, settings: { sfx: true, music: true, crt: true } },

    load: function () {
      try {
        var d = JSON.parse(localStorage.getItem(KEY));
        if (d && typeof d.unlocked === 'number') {
          this.data.unlocked = d.unlocked;
          this.data.best = d.best || {};
          Object.assign(this.data.settings, d.settings || {});
        }
      } catch (e) { /* private mode or corrupt save: play with defaults */ }
    },

    write: function () {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* storage unavailable */ }
    },

    // Record a clear. Returns true if it was a new best.
    record: function (index, id, ticks) {
      var d = this.data, best = d.best[id] === undefined || ticks < d.best[id];
      if (best) d.best[id] = ticks;
      d.unlocked = Math.max(d.unlocked, Math.min(PX.LEVELS.length, index + 2));
      this.write();
      return best;
    },

    erase: function () {
      this.data.unlocked = 1;
      this.data.best = {};
      this.write();
    },
  };
})();
