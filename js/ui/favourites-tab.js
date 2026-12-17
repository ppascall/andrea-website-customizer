/* "Favourites" tab: save the current look under a name and bring it back later. */
(function (PG) {
  'use strict';

  var h = PG.h;

  function FavouritesTab(ctx) {
    var input = h('input', {
      class: 'text-input',
      type: 'text',
      id: 'favourite-name',
      maxlength: '40',
      placeholder: 'e.g. Soft & elegant',
      autocomplete: 'off',
    });

    var form = h('form', {
      class: 'save-form',
      onsubmit: function (event) {
        event.preventDefault();
        if (ctx.saveFavourite(input.value)) input.value = '';
      },
    },
      h('label', { class: 'group__title', for: 'favourite-name', text: 'Save this combination' }),
      h('p', { class: 'group__hint', text: 'Give your current fonts and colours a name so you can compare them later.' }),
      h('div', { class: 'save-form__row' },
        input,
        h('button', { class: 'btn btn--primary btn--small', type: 'submit' },
          PG.icon('M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.9a4.3 4.3 0 0 1 7.5 2.6c0 5.4-7.5 10-7.5 10z'),
          'Save')));

    var list = h('ul', { class: 'favourites' });
    var empty = h('p', { class: 'empty', text: 'Nothing saved yet. Your favourite combinations will appear here.' });
    var heading = h('h3', { class: 'group__title', text: 'Your favourites' });

    var el = h('div', { class: 'stack' }, form, h('section', { class: 'group' }, heading, empty, list));

    function formatSavedDate(timestamp) {
      if (!timestamp) return '';
      return new Date(timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    }

    function card(item) {
      var s = item.state;

      return h('li', { class: 'favourite' },
        h('button', {
          class: 'favourite__main',
          type: 'button',
          'aria-label': 'Apply ' + item.name,
          onclick: function () { ctx.applyFavourite(item.id); },
        },
          h('span', { class: 'favourite__swatches' }, PG.Config.COLOR_FIELDS.map(function (field) {
            return h('span', { style: 'background:' + s.colors[field.id] });
          })),
          h('span', { class: 'favourite__text' },
            h('span', { class: 'favourite__name', text: item.name }),
            h('span', { class: 'favourite__fonts', text: s.fonts.heading + ' · ' + s.fonts.body }),
            h('span', { class: 'favourite__date', text: formatSavedDate(item.savedAt) }))),
        h('button', {
          class: 'icon-btn favourite__delete',
          type: 'button',
          'aria-label': 'Delete ' + item.name,
          title: 'Delete',
          onclick: function () { ctx.removeFavourite(item.id); },
        }, PG.icon('M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12')));
    }

    function render(favourites) {
      list.textContent = '';
      favourites.forEach(function (item) { list.appendChild(card(item)); });
      empty.hidden = favourites.length > 0;
    }

    return { el: el, render: render };
  }

  PG.FavouritesTab = FavouritesTab;
})((window.PG = window.PG || {}));
