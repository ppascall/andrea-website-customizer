/* A labelled range slider that shows its current value. */
(function (PG) {
  'use strict';

  var counter = 0;

  /**
   * options: label, min, max, step, format(value) → text, onInput(value)
   * returns: { el, set(value), configure({ min, max, disabled }) }
   */
  function Slider(options) {
    var id = 'slider-' + ++counter;
    var output = PG.h('output', { class: 'slider__value', for: id });
    var input = PG.h('input', {
      class: 'slider__input',
      id: id,
      type: 'range',
      min: options.min,
      max: options.max,
      step: options.step,
    });

    function paint() {
      var span = input.max - input.min;
      var fill = span > 0 ? ((input.value - input.min) / span) * 100 : 0;
      input.style.setProperty('--fill', fill + '%');
      output.textContent = options.format(parseFloat(input.value));
    }

    input.addEventListener('input', function () {
      paint();
      options.onInput(parseFloat(input.value));
    });

    var el = PG.h('div', { class: 'slider' },
      PG.h('div', { class: 'slider__row' },
        PG.h('label', { class: 'slider__label', for: id, text: options.label }),
        output),
      input);

    return {
      el: el,
      set: function (value) {
        input.value = value;
        paint();
      },
      configure: function (config) {
        if (config.min != null) input.min = config.min;
        if (config.max != null) input.max = config.max;
        input.disabled = !!config.disabled;
        el.classList.toggle('is-disabled', !!config.disabled);
      },
    };
  }

  PG.Slider = Slider;
})((window.PG = window.PG || {}));
