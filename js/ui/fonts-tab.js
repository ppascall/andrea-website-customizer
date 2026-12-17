/* "Fonts" tab: font pairings plus font, size, weight and line height for headings, body text and buttons. */
(function (PG) {
  'use strict';

  var h = PG.h;
  var LIMITS = PG.Config.LIMITS;

  function weightLabel(weight) {
    return (PG.Fonts.WEIGHT_NAMES[weight] || 'Weight') + ' · ' + weight;
  }

  function FontsTab(ctx) {
    var controls = {};

    var pairings = PG.Config.PAIRINGS.filter(function (pairing) {
      return ['heading', 'body', 'button'].every(function (role) { return PG.Fonts.find(pairing.fonts[role]); });
    });

    var pairingRow = h('div', { class: 'chip-row' }, pairings.map(function (pairing) {
      return h('button', {
        class: 'chip chip--pairing',
        type: 'button',
        title: pairing.fonts.heading + ' + ' + pairing.fonts.body,
        onclick: function () {
          ctx.update(function (state) {
            state.fonts = PG.State.clone(pairing.fonts);
          });
        },
      }, h('span', { text: pairing.name }));
    }));

    var el = h('div', { class: 'stack' },
      h('section', { class: 'group' },
        h('h3', { class: 'group__title', text: 'Quick pairings' }),
        h('p', { class: 'group__hint', text: 'A heading font and a body font that look good together.' }),
        pairingRow),
      PG.Config.ROLES.map(buildRole));

    function buildRole(role) {
      var weights = [400];

      var picker = PG.FontPicker({
        label: role.title,
        onSelect: function (family) {
          ctx.update(function (state) { state.fonts[role.id] = family; });
        },
      });

      var size = PG.Slider({
        label: 'Size',
        min: LIMITS.size.min,
        max: LIMITS.size.max,
        step: LIMITS.size.step,
        format: function (value) { return value + '%'; },
        onInput: function (value) {
          ctx.update(function (state) { state.sizes[role.id] = value; });
        },
      });

      var weight = PG.Slider({
        label: 'Weight',
        min: 0,
        max: 1,
        step: 1,
        format: function (index) { return weightLabel(weights[index] || weights[0]); },
        onInput: function (index) {
          ctx.update(function (state) { state.weights[role.id] = weights[index]; });
        },
      });

      var lineHeight = null;
      if (role.lineHeight) {
        var limit = LIMITS.lineHeight[role.id];
        lineHeight = PG.Slider({
          label: 'Line height',
          min: limit.min,
          max: limit.max,
          step: limit.step,
          format: function (value) { return value.toFixed(2); },
          onInput: function (value) {
            ctx.update(function (state) { state.lineHeights[role.id] = value; });
          },
        });
      }

      controls[role.id] = {
        picker: picker,
        size: size,
        weight: weight,
        lineHeight: lineHeight,
        setWeights: function (list) { weights = list; },
      };

      return h('section', { class: 'group card' },
        h('h3', { class: 'group__title', text: role.title }),
        h('p', { class: 'group__hint', text: role.hint }),
        picker.el,
        h('div', { class: 'card__sliders' }, size.el, weight.el, lineHeight && lineHeight.el));
    }

    function render(state) {
      PG.Config.ROLES.forEach(function (role) {
        var c = controls[role.id];
        var family = state.fonts[role.id];
        var weights = PG.Fonts.weightsOf(family);

        c.picker.set(family);
        c.size.set(state.sizes[role.id]);

        c.setWeights(weights);
        c.weight.configure({ min: 0, max: Math.max(weights.length - 1, 1), disabled: weights.length < 2 });
        c.weight.set(Math.max(weights.indexOf(state.weights[role.id]), 0));

        if (c.lineHeight) c.lineHeight.set(state.lineHeights[role.id]);
      });
    }

    return { el: el, render: render };
  }

  PG.FontsTab = FontsTab;
})((window.PG = window.PG || {}));
