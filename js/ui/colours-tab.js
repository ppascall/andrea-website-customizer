/* "Colours" tab: ready-made palettes and a colour picker for each colour of the website. */
(function (PG) {
  'use strict';

  var h = PG.h;
  var Color = PG.Color;
  var uid = 0;

  function ColoursTab(ctx) {
    var fields = {};
    var paletteButtons = [];

    var paletteGrid = h('div', { class: 'palettes' }, PG.Config.PALETTES.map(function (palette) {
      var button = h('button', {
        class: 'palette',
        type: 'button',
        'aria-pressed': 'false',
        'aria-label': palette.name + ' palette',
        onclick: function () {
          ctx.update(function (state) { state.colors = PG.State.clone(palette.colors); });
        },
      },
        h('span', { class: 'palette__swatches' }, PG.Config.COLOR_FIELDS.map(function (field) {
          return h('span', { style: 'background:' + palette.colors[field.id] });
        })),
        h('span', { class: 'palette__name', text: palette.name }));

      paletteButtons.push({ button: button, colors: palette.colors });
      return button;
    }));

    var notice = h('p', { class: 'notice', hidden: true });

    var el = h('div', { class: 'stack' },
      h('section', { class: 'group' },
        h('h3', { class: 'group__title', text: 'Colour palettes' }),
        h('p', { class: 'group__hint', text: 'Start from a palette, then fine-tune any colour below.' }),
        paletteGrid),
      h('section', { class: 'group' },
        h('h3', { class: 'group__title', text: 'Your colours' }),
        h('div', { class: 'color-list' }, PG.Config.COLOR_FIELDS.map(buildField)),
        notice));

    function buildField(field) {
      var id = 'color-' + ++uid;

      var picker = h('input', {
        class: 'color-field__picker',
        type: 'color',
        id: id,
        'aria-label': field.label + ' colour',
        oninput: function () { commit(picker.value); },
      });

      var hex = h('input', {
        class: 'color-field__hex',
        type: 'text',
        maxlength: '7',
        spellcheck: 'false',
        autocomplete: 'off',
        'aria-label': field.label + ' colour code',
        oninput: function () {
          var value = Color.normalizeHex(hex.value);
          if (value && /^#?[0-9a-f]{6}$/i.test(hex.value.trim())) commit(value);
        },
        onblur: function () { render(ctx.get()); },
        onkeydown: function (event) {
          if (event.key === 'Enter') {
            var value = Color.normalizeHex(hex.value);
            if (value) commit(value);
            hex.blur();
          }
        },
      });

      function commit(value) {
        ctx.update(function (state) { state.colors[field.id] = value; });
      }

      fields[field.id] = { picker: picker, hex: hex };

      return h('div', { class: 'color-field' },
        h('label', { class: 'color-field__swatch', for: id, 'data-swatch': field.id }, picker),
        h('div', { class: 'color-field__text' },
          h('span', { class: 'color-field__label', text: field.label }),
          h('span', { class: 'color-field__hint', text: field.hint })),
        hex);
    }

    function readability(state) {
      var c = state.colors;
      var text = Color.contrast(c.bg, c.text);
      var button = Color.contrast(c.button, Color.readableOn(c.button, [c.bg]));
      var message = '';

      if (text < 4.5) message = 'The text may be hard to read on this background. Try colours that differ more in lightness.';
      else if (button < 4.5) message = 'The button label may be hard to read on this button colour.';

      notice.hidden = !message;
      notice.textContent = message;
    }

    function render(state) {
      PG.Config.COLOR_FIELDS.forEach(function (field) {
        var value = state.colors[field.id];
        var f = fields[field.id];
        f.picker.value = value;
        f.picker.parentNode.style.setProperty('--swatch', value);
        if (document.activeElement !== f.hex) f.hex.value = value;
      });

      paletteButtons.forEach(function (entry) {
        var active = PG.State.equals(entry.colors, state.colors);
        entry.button.classList.toggle('is-active', active);
        entry.button.setAttribute('aria-pressed', String(active));
      });

      readability(state);
    }

    return { el: el, render: render };
  }

  PG.ColoursTab = ColoursTab;
})((window.PG = window.PG || {}));
