/* A searchable font list where every font is shown in its own typeface. */
(function (PG) {
  'use strict';

  var h = PG.h;
  var counter = 0;

  var CATEGORY_ORDER = ['all', 'sans', 'serif', 'display', 'script', 'mono'];
  var CATEGORY_CHIPS = { all: 'All', sans: 'Sans', serif: 'Serif', display: 'Display', script: 'Script', mono: 'Mono' };

  /**
   * options: label, onSelect(family)
   * returns: { el, set(family) }
   */
  function FontPicker(options) {
    var uid = 'font-picker-' + ++counter;
    var current = '';
    var category = 'all';
    var optionEls = {};

    var nameEl = h('span', { class: 'font-picker__name' });
    var metaEl = h('span', { class: 'font-picker__meta' });
    var button = h('button', {
      class: 'font-picker__button',
      type: 'button',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-controls': uid + '-popover',
      'aria-label': options.label + ': choose a font',
      onclick: toggle,
    }, nameEl, metaEl, PG.icon('M6 9l6 6 6-6', 'font-picker__chevron'));

    var search = h('input', {
      class: 'font-picker__search',
      type: 'search',
      placeholder: 'Search ' + PG.FONTS.length + ' Google fonts…',
      'aria-label': 'Search fonts',
      autocomplete: 'off',
      oninput: filter,
      onkeydown: function (event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          focusOption(0);
        }
      },
    });

    var chips = h('div', { class: 'font-picker__chips' }, CATEGORY_ORDER.map(function (key) {
      return h('button', {
        class: 'chip' + (key === category ? ' is-active' : ''),
        type: 'button',
        'data-category': key,
        text: CATEGORY_CHIPS[key],
        onclick: function () {
          category = key;
          markActiveChip();
          filter();
        },
      });
    }));

    var empty = h('p', { class: 'font-picker__empty', text: 'No fonts found. Try another word.', hidden: true });

    var list = h('ul', { class: 'font-picker__list', role: 'listbox', 'aria-label': options.label + ' fonts' },
      PG.FONTS.map(function (font) {
        var item = h('li', {
          class: 'font-picker__option',
          role: 'option',
          tabindex: '-1',
          'aria-selected': 'false',
          'data-family': font.f,
          onclick: function () { choose(font.f); },
        },
          h('span', { class: 'font-picker__option-name', text: font.f, style: "font-family: '" + font.f + "', sans-serif" }),
          h('span', { class: 'font-picker__option-meta', text: PG.Fonts.CATEGORY_LABELS[font.c] }));
        optionEls[font.f] = item;
        return item;
      }));

    var popover = h('div', { class: 'font-picker__popover', id: uid + '-popover', hidden: true }, search, chips, list, empty);

    popover.addEventListener('keydown', function (event) {
      var visible = visibleOptions();
      var index = visible.indexOf(document.activeElement);

      if (event.key === 'Escape') {
        event.stopPropagation();
        close(true);
      } else if (index > -1 && event.key === 'ArrowDown') {
        event.preventDefault();
        focusOption(Math.min(index + 1, visible.length - 1));
      } else if (index > -1 && event.key === 'ArrowUp') {
        event.preventDefault();
        if (index === 0) search.focus();
        else focusOption(index - 1);
      } else if (index > -1 && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        choose(document.activeElement.getAttribute('data-family'));
      }
    });

    var el = h('div', { class: 'font-picker' }, button, popover);

    function markActiveChip() {
      [].forEach.call(chips.children, function (chip) {
        chip.classList.toggle('is-active', chip.getAttribute('data-category') === category);
      });
    }

    function visibleOptions() {
      return [].filter.call(list.children, function (item) { return !item.hidden; });
    }

    function focusOption(index) {
      var item = visibleOptions()[index];
      if (item) {
        item.focus();
        item.scrollIntoView({ block: 'nearest' });
      }
    }

    function filter() {
      var query = search.value.trim().toLowerCase();
      var shown = 0;
      PG.FONTS.forEach(function (font) {
        var match = (category === 'all' || font.c === category) && font.f.toLowerCase().indexOf(query) > -1;
        optionEls[font.f].hidden = !match;
        if (match) shown++;
      });
      empty.hidden = shown > 0;
    }

    function open() {
      popover.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      el.classList.add('is-open');
      search.value = '';
      category = 'all';
      markActiveChip();
      filter();
      if (optionEls[current]) list.scrollTop = Math.max(0, optionEls[current].offsetTop - 80);
      document.addEventListener('pointerdown', onOutside, true);
      search.focus({ preventScroll: true });
      popover.scrollIntoView({ block: 'nearest' });
    }

    function close(returnFocus) {
      popover.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      el.classList.remove('is-open');
      document.removeEventListener('pointerdown', onOutside, true);
      if (returnFocus) button.focus();
    }

    function toggle() {
      if (popover.hidden) open();
      else close(false);
    }

    function onOutside(event) {
      if (!el.contains(event.target)) close(false);
    }

    function choose(family) {
      close(true);
      options.onSelect(family);
    }

    return {
      el: el,
      set: function (family) {
        current = family;
        var font = PG.Fonts.find(family);
        nameEl.textContent = family;
        nameEl.style.fontFamily = "'" + family + "', sans-serif";
        metaEl.textContent = font ? PG.Fonts.CATEGORY_LABELS[font.c] : '';
        Object.keys(optionEls).forEach(function (name) {
          optionEls[name].setAttribute('aria-selected', String(name === family));
        });
      },
    };
  }

  PG.FontPicker = FontPicker;
})((window.PG = window.PG || {}));
