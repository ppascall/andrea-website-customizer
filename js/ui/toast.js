/* Small messages at the bottom of the screen, optionally with an action such as "Undo". */
(function (PG) {
  'use strict';

  var timer = null;

  function show(message, options) {
    var settings = options || {};
    var host = document.getElementById('toasts');
    host.textContent = '';
    window.clearTimeout(timer);

    var toast = PG.h('div', { class: 'toast' }, PG.h('span', { text: message }));

    if (settings.actionLabel) {
      toast.appendChild(PG.h('button', {
        class: 'toast__action',
        type: 'button',
        text: settings.actionLabel,
        onclick: function () {
          host.textContent = '';
          settings.onAction();
        },
      }));
    }

    host.appendChild(toast);
    timer = window.setTimeout(function () { host.textContent = ''; }, settings.actionLabel ? 7000 : 3200);
  }

  PG.Toast = { show: show };
})((window.PG = window.PG || {}));
