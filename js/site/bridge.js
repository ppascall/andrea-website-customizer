/**
 * Studio Nova preview — receives styling from the playground (index.html).
 *
 * Messages use postMessage, so it works even when the page is opened straight
 * from a folder (file://) where the iframe cannot be reached directly.
 *
 *   playground → preview  { channel: 'pg', type: 'apply', css: ':root{…}', fontsHref: 'https://…' }
 *   preview → playground  { channel: 'pg', type: 'ready' }
 */
(function () {
  'use strict';

  var overrides = document.getElementById('pg-overrides');
  var fontsLink = document.getElementById('pg-fonts');

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || data.channel !== 'pg' || data.type !== 'apply') {
      return;
    }

    if (typeof data.css === 'string') {
      overrides.textContent = data.css;
    }

    if (typeof data.fontsHref === 'string' && fontsLink.getAttribute('href') !== data.fontsHref) {
      fontsLink.setAttribute('href', data.fontsHref);
    }
  });

  if (window.parent !== window) {
    window.parent.postMessage({ channel: 'pg', type: 'ready' }, '*');
  }
})();
