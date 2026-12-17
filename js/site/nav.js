/**
 * Studio Nova preview — mobile menu and demo links.
 * Links to other pages are placeholders in the playground, so they never navigate.
 */
(function () {
  'use strict';

  var panel = document.getElementById('sn-menu');
  var openButton = document.querySelector('.sn-nav__open');
  var closeButton = document.querySelector('.sn-nav__close');

  function setMenu(open) {
    panel.classList.toggle('is-open', open);
    openButton.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  openButton.addEventListener('click', function () {
    setMenu(true);
  });

  closeButton.addEventListener('click', function () {
    setMenu(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      setMenu(false);
    }
  });

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href="#"]');
    if (link) {
      event.preventDefault();
      setMenu(false);
    }
  });
})();
