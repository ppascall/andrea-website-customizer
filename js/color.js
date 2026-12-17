/* Colour helpers: parsing, contrast and the few derived colours the design needs. */
(function (PG) {
  'use strict';

  /** Returns "#rrggbb" for "#abc", "abc", "#AABBCC"…, or null when the input is not a colour. */
  function normalizeHex(value) {
    var hex = String(value || '').trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(hex)) {
      hex = hex.split('').map(function (c) { return c + c; }).join('');
    }
    return /^[0-9a-f]{6}$/i.test(hex) ? '#' + hex.toLowerCase() : null;
  }

  function toRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function toHex(rgb) {
    return '#' + rgb.map(function (v) {
      return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    }).join('');
  }

  function toHsl(hex) {
    var rgb = toRgb(hex).map(function (v) { return v / 255; });
    var max = Math.max.apply(null, rgb);
    var min = Math.min.apply(null, rgb);
    var l = (max + min) / 2;
    var d = max - min;
    var h = 0;
    var s = 0;

    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === rgb[0]) h = ((rgb[1] - rgb[2]) / d) % 6;
      else if (max === rgb[1]) h = (rgb[2] - rgb[0]) / d + 2;
      else h = (rgb[0] - rgb[1]) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h: h, s: s, l: l };
  }

  function fromHsl(hsl) {
    var h = ((hsl.h % 360) + 360) % 360;
    var s = Math.max(0, Math.min(1, hsl.s));
    var l = Math.max(0, Math.min(1, hsl.l));
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6];
    return toHex(rgb.map(function (v) { return (v + m) * 255; }));
  }

  function luminance(hex) {
    var rgb = toRgb(hex).map(function (v) {
      var c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  /** WCAG contrast ratio, 1 (none) to 21 (black on white). */
  function contrast(a, b) {
    var la = luminance(a);
    var lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  /** The first candidate that is easy to read on `background`, otherwise black or white. */
  function readableOn(background, candidates) {
    for (var i = 0; i < candidates.length; i++) {
      if (contrast(background, candidates[i]) >= 4.5) return candidates[i];
    }
    return contrast(background, '#ffffff') >= contrast(background, '#000000') ? '#ffffff' : '#000000';
  }

  /** The lighter top of the night sky, derived from its darker bottom colour. */
  function nightSkyTop(night) {
    var hsl = toHsl(night);
    return fromHsl({ h: hsl.h + 4.9, s: hsl.s * 0.775, l: hsl.l + 0.0941 });
  }

  PG.Color = {
    normalizeHex: normalizeHex,
    contrast: contrast,
    readableOn: readableOn,
    nightSkyTop: nightSkyTop,
  };
})((window.PG = window.PG || {}));
