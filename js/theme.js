/* Turns a design state into CSS variables, preview CSS and the export for WordPress. */
(function (PG) {
  'use strict';

  var Color = PG.Color;
  var Fonts = PG.Fonts;

  /** The CSS variables (name → value) that describe a state. Order is the order of the export. */
  function variables(state) {
    var c = state.colors;
    return [
      ['--sn-font-heading', Fonts.stack(state.fonts.heading)],
      ['--sn-font-body', Fonts.stack(state.fonts.body)],
      ['--sn-font-button', Fonts.stack(state.fonts.button)],

      ['--sn-heading-scale', String(state.sizes.heading / 100)],
      ['--sn-body-scale', String(state.sizes.body / 100)],
      ['--sn-button-scale', String(state.sizes.button / 100)],

      ['--sn-heading-weight', String(state.weights.heading)],
      ['--sn-body-weight', String(state.weights.body)],
      ['--sn-button-weight', String(state.weights.button)],

      ['--sn-heading-line-height', String(state.lineHeights.heading)],
      ['--sn-body-line-height', String(state.lineHeights.body)],

      ['--sn-bg', c.bg],
      ['--sn-fg', c.text],
      ['--sn-btn-bg', c.button],
      ['--sn-btn-fg', Color.readableOn(c.button, [c.bg])],
      ['--sn-night', c.night],
      ['--sn-night-top', Color.nightSkyTop(c.night)],
      ['--sn-accent', c.accent],
    ];
  }

  function declarations(vars, indent) {
    return vars.map(function (pair) { return indent + pair[0] + ': ' + pair[1] + ';'; }).join('\n');
  }

  /** What the preview iframe receives. */
  function previewCss(state) {
    return ':root {\n' + declarations(variables(state), '  ') + '\n}';
  }

  /** The Google Fonts stylesheet for the three chosen families. */
  function fontsUrl(state) {
    return Fonts.stylesheetUrl([state.fonts.heading, state.fonts.body, state.fonts.button]);
  }

  var RULES = [
    "/* Connect the variables to the theme (uses the theme's own font-size presets). */",
    'body {',
    '  background-color: var(--sn-bg);',
    '  color: var(--sn-fg);',
    '  font-family: var(--sn-font-body);',
    '  font-size: calc(var(--wp--preset--font-size--base) * var(--sn-body-scale));',
    '  font-weight: var(--sn-body-weight);',
    '  line-height: var(--sn-body-line-height);',
    '}',
    '',
    'h1, h2, h3, h5, h6 {',
    '  font-family: var(--sn-font-heading);',
    '  font-weight: var(--sn-heading-weight);',
    '  line-height: var(--sn-heading-line-height);',
    '}',
    'h1 { font-size: calc(var(--wp--preset--font-size--huge) * var(--sn-heading-scale)); }',
    'h2 { font-size: calc(var(--wp--preset--font-size--x-large) * var(--sn-heading-scale)); }',
    'h3 { font-size: calc(var(--wp--preset--font-size--large) * var(--sn-heading-scale)); }',
    '',
    'h4,',
    '.wp-block-navigation {',
    '  font-family: var(--sn-font-body);',
    '}',
    '',
    '.wp-element-button,',
    '.wp-block-button__link {',
    '  background-color: var(--sn-btn-bg);',
    '  color: var(--sn-btn-fg);',
    '  font-family: var(--sn-font-button);',
    '  font-size: calc(var(--wp--preset--font-size--small) * var(--sn-button-scale));',
    '  font-weight: var(--sn-button-weight);',
    '}',
    '',
    'a:hover { color: var(--sn-accent); }',
  ].join('\n');

  /**
   * The text that gets copied. Always contains the font import and the variables;
   * the rules that connect them to the theme are optional.
   */
  function exportCss(state, options) {
    var parts = [
      '/* Studio Nova — design settings from the Design Playground.',
      '   Paste into WordPress: Appearance → Customize → Additional CSS. */',
      '',
      "@import url('" + fontsUrl(state) + "');",
      '',
      ':root {',
      declarations(variables(state), '  '),
      '}',
    ];
    if (options && options.withRules) parts.push('', RULES);
    return parts.join('\n') + '\n';
  }

  PG.Theme = {
    previewCss: previewCss,
    fontsUrl: fontsUrl,
    exportCss: exportCss,
  };
})((window.PG = window.PG || {}));
