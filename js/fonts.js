/* Google Fonts helpers: lookups, weights, CSS stacks and the stylesheet URLs. */
(function (PG) {
  'use strict';

  var API = 'https://fonts.googleapis.com/css2';
  var CATEGORY_LABELS = { sans: 'Sans serif', serif: 'Serif', display: 'Display', script: 'Handwriting', mono: 'Monospace' };
  var GENERIC = { sans: 'sans-serif', serif: 'serif', display: 'sans-serif', script: 'cursive', mono: 'monospace' };
  var WEIGHT_NAMES = {
    100: 'Thin', 200: 'Extra light', 300: 'Light', 400: 'Regular', 500: 'Medium',
    600: 'Semi bold', 700: 'Bold', 800: 'Extra bold', 900: 'Black',
  };

  var byName = {};
  PG.FONTS.forEach(function (font) { byName[font.f] = font; });

  function find(family) {
    return byName[family] || null;
  }

  function weightsOf(family) {
    var font = find(family);
    return font ? font.w : [400];
  }

  /** The available weight closest to the one asked for. */
  function snapWeight(family, weight) {
    return weightsOf(family).reduce(function (best, w) {
      return Math.abs(w - weight) < Math.abs(best - weight) ? w : best;
    });
  }

  /** CSS font-family value, e.g. 'Jost', sans-serif */
  function stack(family) {
    var font = find(family);
    return "'" + family + "', " + GENERIC[font ? font.c : 'sans'];
  }

  function familyParam(font) {
    var name = encodeURIComponent(font.f).replace(/%20/g, '+');
    var weights = font.w;
    if (weights.length === 1) return name + ':wght@' + weights[0];
    if (font.r) return name + ':wght@' + weights[0] + '..' + weights[weights.length - 1];
    return name + ':wght@' + weights.join(';');
  }

  /** One stylesheet URL with every weight of the given families, so changing weight needs no new download. */
  function stylesheetUrl(families) {
    var unique = families.filter(function (name, i) { return families.indexOf(name) === i && find(name); });
    var params = unique.map(function (name) { return 'family=' + familyParam(find(name)); });
    return API + '?' + params.join('&') + '&display=swap';
  }

  /** Small stylesheets that only contain the letters of each font's own name, used to draw the font list. */
  function previewUrls() {
    var chunks = [];
    for (var i = 0; i < PG.FONTS.length; i += 40) chunks.push(PG.FONTS.slice(i, i + 40));

    return chunks.map(function (chunk) {
      var letters = {};
      chunk.forEach(function (font) { font.f.split('').forEach(function (c) { letters[c] = true; }); });
      var params = chunk.map(function (font) {
        return 'family=' + encodeURIComponent(font.f).replace(/%20/g, '+') + ':wght@' + (font.w.indexOf(400) > -1 ? 400 : font.w[0]);
      });
      return API + '?' + params.join('&') + '&text=' + encodeURIComponent(Object.keys(letters).join('')) + '&display=swap';
    });
  }

  function loadStylesheet(url, id) {
    var link = document.getElementById(id);
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.getAttribute('href') !== url) link.setAttribute('href', url);
  }

  PG.Fonts = {
    CATEGORY_LABELS: CATEGORY_LABELS,
    WEIGHT_NAMES: WEIGHT_NAMES,
    find: find,
    weightsOf: weightsOf,
    snapWeight: snapWeight,
    stack: stack,
    stylesheetUrl: stylesheetUrl,
    previewUrls: previewUrls,
    loadStylesheet: loadStylesheet,
  };
})((window.PG = window.PG || {}));
