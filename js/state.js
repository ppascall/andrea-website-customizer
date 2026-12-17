/* The design state: validation, cloning and browser storage (localStorage). */
(function (PG) {
  'use strict';

  var D = PG.Config.DEFAULTS;
  var L = PG.Config.LIMITS;
  var KEYS = {
    current: PG.Config.STORAGE_PREFIX + 'current.v1',
    favourites: PG.Config.STORAGE_PREFIX + 'favourites.v1',
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function number(value, fallback, min, max, step) {
    var n = parseFloat(value);
    if (!isFinite(n)) return fallback;
    n = Math.min(max, Math.max(min, n));
    return step ? Math.round(n / step) * step : n;
  }

  /** Turns anything (old saves, hand-edited storage…) into a complete, valid state. */
  function sanitize(input) {
    var source = input && typeof input === 'object' ? input : {};
    var state = clone(D);

    ['heading', 'body', 'button'].forEach(function (role) {
      var family = source.fonts && source.fonts[role];
      if (PG.Fonts.find(family)) state.fonts[role] = family;

      state.weights[role] = PG.Fonts.snapWeight(state.fonts[role], number(source.weights && source.weights[role], D.weights[role], 100, 900));
      state.sizes[role] = number(source.sizes && source.sizes[role], D.sizes[role], L.size.min, L.size.max, L.size.step);
    });

    ['heading', 'body'].forEach(function (role) {
      var limit = L.lineHeight[role];
      var value = number(source.lineHeights && source.lineHeights[role], D.lineHeights[role], limit.min, limit.max);
      state.lineHeights[role] = Math.round(value * 100) / 100;
    });

    Object.keys(D.colors).forEach(function (key) {
      state.colors[key] = PG.Color.normalizeHex(source.colors && source.colors[key]) || D.colors[key];
    });

    return state;
  }

  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  /** Returns false when the browser refuses to store data (private mode, full storage…). */
  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function loadCurrent() {
    return sanitize(read(KEYS.current, null));
  }

  function saveCurrent(state) {
    return write(KEYS.current, state);
  }

  function loadFavourites() {
    var list = read(KEYS.favourites, []);
    if (!Array.isArray(list)) return [];

    return list
      .filter(function (item) { return item && typeof item.name === 'string'; })
      .map(function (item) {
        return { id: String(item.id || item.name), name: item.name, savedAt: item.savedAt || 0, state: sanitize(item.state) };
      });
  }

  function saveFavourites(list) {
    return write(KEYS.favourites, list);
  }

  PG.State = {
    clone: clone,
    sanitize: sanitize,
    equals: function (a, b) { return JSON.stringify(a) === JSON.stringify(b); },
    loadCurrent: loadCurrent,
    saveCurrent: saveCurrent,
    loadFavourites: loadFavourites,
    saveFavourites: saveFavourites,
  };
})((window.PG = window.PG || {}));
