/**
 * Studio Nova preview — sky behaviour.
 *
 * 1. The sun glides from the hero into the header logo as you start scrolling.
 * 2. Further down, the sky fades from day to night around the `.sn-dusk` section.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var sun = document.querySelector('[data-sn-sun]');
  var ticking = false;
  var last = '';
  var geo = null;

  root.classList.add('sn-js');

  function clamp(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function setVar(name, value) {
    root.style.setProperty(name, value.toFixed(3));
  }

  /* ---- Sun → logo ---------------------------------------------------- */

  function measureSun() {
    var logo = document.querySelector('.sn-header .sn-site-logo img');
    if (!sun || !logo) {
      geo = null;
      root.classList.remove('sn-sun-ready');
      return;
    }

    sun.style.transform = 'none';
    var a = sun.getBoundingClientRect();
    var b = logo.getBoundingClientRect();
    if (!b.width) {
      geo = null;
      root.classList.remove('sn-sun-ready');
      return;
    }

    geo = {
      dx: b.left + b.width / 2 - (a.left + a.width / 2),
      dy: b.top + b.height / 2 - (a.top + a.height / 2),
      scale: (b.height * 0.85) / a.width,
    };
    root.classList.add('sn-sun-ready');
  }

  function updateSun() {
    if (!geo) {
      return;
    }

    var t = clamp(window.scrollY / (window.innerHeight * 0.6));
    var e = ease(t);

    sun.style.transform =
      'translate3d(' + (geo.dx * e).toFixed(1) + 'px,' + (geo.dy * e).toFixed(1) + 'px,0) scale(' + (1 + (geo.scale - 1) * e).toFixed(3) + ')';
    sun.style.opacity = (1 - clamp((t - 0.72) / 0.28)).toFixed(3);
    setVar('--sn-logo', clamp((t - 0.7) / 0.3));
  }

  /* ---- Day → night --------------------------------------------------- */

  function measureSky() {
    var vh = window.innerHeight;
    var dusk = document.querySelector('.sn-dusk');

    if (dusk) {
      var r = dusk.getBoundingClientRect();
      return clamp((vh * 0.6 - r.top) / (r.height + vh * 0.2));
    }

    var max = root.scrollHeight - vh;
    return max > 0 ? clamp(window.scrollY / max) : 0;
  }

  function updateSky() {
    var p = measureSky();
    var key = p.toFixed(3);

    if (key === last) {
      return;
    }
    last = key;

    setVar('--sn-day', 1 - clamp(p / 0.5));
    setVar('--sn-moon', ease(clamp((p - 0.45) / 0.4)));
    setVar('--sn-stars', clamp((p - 0.55) / 0.35));
    setVar('--sn-textfade', clamp((Math.abs(p - 0.5) - 0.07) / 0.12));

    var phase = p >= 0.5 ? 'night' : 'day';
    if (root.getAttribute('data-sky') !== phase) {
      root.setAttribute('data-sky', phase);
    }
  }

  function update() {
    ticking = false;
    updateSun();
    updateSky();
  }

  function request() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  function onResize() {
    measureSun();
    last = '';
    request();
  }

  function buildStars() {
    var holder = document.querySelector('[data-sn-stars]');
    if (!holder) {
      return;
    }

    var count = window.innerWidth < 700 ? 22 : 42;
    var frag = document.createDocumentFragment();

    for (var i = 0; i < count; i++) {
      var star = document.createElement('span');
      var size = Math.random() < 0.5 ? 3 : 2;
      star.className = 'sn-star';
      star.style.left = (Math.random() * 100).toFixed(2) + '%';
      star.style.top = (Math.random() * 78).toFixed(2) + '%';
      star.style.width = size + 'px';
      star.style.height = size + 'px';
      star.style.opacity = (0.35 + Math.random() * 0.65).toFixed(2);
      frag.appendChild(star);
    }

    holder.appendChild(frag);
  }

  buildStars();
  measureSun();
  update();

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', onResize);
})();
