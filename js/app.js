/* The Design Playground: wires the state, the preview iframe and the customisation panel together. */
(function (PG) {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var app = $('app');
  var frame = $('preview');

  var state = PG.State.loadCurrent();
  var favourites = PG.State.loadFavourites();
  var previewReady = false;
  var frameRequest = 0;
  var saveTimer = 0;
  var storageWarned = false;

  /* ---- State ---------------------------------------------------------- */

  var ctx = {
    get: function () { return PG.State.clone(state); },

    /** Change the design: `mutate` receives a copy of the state and edits it. */
    update: function (mutate) {
      var next = PG.State.clone(state);
      mutate(next);
      replace(PG.State.sanitize(next));
    },
  };

  function replace(next) {
    if (PG.State.equals(state, next)) return;
    state = next;
    render();
    queuePreview();
    queueSave();
  }

  /* ---- Panels --------------------------------------------------------- */

  var fontsTab = PG.FontsTab(ctx);
  var coloursTab = PG.ColoursTab(ctx);
  var favouritesTab = PG.FavouritesTab({
    saveFavourite: saveFavourite,
    applyFavourite: applyFavourite,
    removeFavourite: removeFavourite,
  });

  $('tabpanel-fonts').appendChild(fontsTab.el);
  $('tabpanel-colours').appendChild(coloursTab.el);
  $('tabpanel-favourites').appendChild(favouritesTab.el);

  function render() {
    fontsTab.render(state);
    coloursTab.render(state);
  }

  function renderFavourites() {
    favouritesTab.render(favourites);
    var count = $('favourites-count');
    count.hidden = !favourites.length;
    count.textContent = favourites.length;
  }

  /* ---- Live preview --------------------------------------------------- */

  function queuePreview() {
    if (frameRequest) return;
    frameRequest = window.requestAnimationFrame(function () {
      frameRequest = 0;
      pushPreview();
    });
  }

  function pushPreview() {
    if (!previewReady || !frame.contentWindow) return;
    frame.contentWindow.postMessage({
      channel: 'pg',
      type: 'apply',
      css: PG.Theme.previewCss(state),
      fontsHref: PG.Theme.fontsUrl(state),
    }, '*');
  }

  window.addEventListener('message', function (event) {
    if (event.source === frame.contentWindow && event.data && event.data.channel === 'pg' && event.data.type === 'ready') {
      previewReady = true;
      pushPreview();
    }
  });

  frame.addEventListener('load', function () {
    previewReady = true;
    pushPreview();
  });

  /* ---- Saving the current design -------------------------------------- */

  function warnAboutStorage() {
    if (storageWarned) return;
    storageWarned = true;
    PG.Toast.show('Your browser is not allowing this page to save anything, so changes will be lost on refresh.');
  }

  function queueSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      if (!PG.State.saveCurrent(state)) warnAboutStorage();
    }, 250);
  }

  /* ---- Favourites ----------------------------------------------------- */

  function persistFavourites() {
    if (!PG.State.saveFavourites(favourites)) warnAboutStorage();
    renderFavourites();
  }

  function saveFavourite(rawName) {
    var name = rawName.trim();
    if (!name) {
      PG.Toast.show('Please give your combination a name first.');
      return false;
    }

    var existing = favourites.filter(function (item) { return item.name.toLowerCase() === name.toLowerCase(); })[0];

    if (existing) {
      existing.state = PG.State.clone(state);
      existing.savedAt = Date.now();
    } else if (favourites.length >= PG.Config.MAX_FAVOURITES) {
      PG.Toast.show('You can keep up to ' + PG.Config.MAX_FAVOURITES + ' favourites. Delete one to make room.');
      return false;
    } else {
      favourites.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: name,
        savedAt: Date.now(),
        state: PG.State.clone(state),
      });
    }

    persistFavourites();
    PG.Toast.show(existing ? 'Updated “' + name + '”.' : 'Saved “' + name + '” to your favourites.');
    return true;
  }

  function applyFavourite(id) {
    var item = favourites.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return;
    replace(PG.State.clone(item.state));
    PG.Toast.show('Showing “' + item.name + '”.');
  }

  function removeFavourite(id) {
    var index = favourites.map(function (entry) { return entry.id; }).indexOf(id);
    if (index < 0) return;

    var removed = favourites.splice(index, 1)[0];
    persistFavourites();
    PG.Toast.show('Deleted “' + removed.name + '”.', {
      actionLabel: 'Undo',
      onAction: function () {
        favourites.splice(index, 0, removed);
        persistFavourites();
      },
    });
  }

  /* ---- Reset ---------------------------------------------------------- */

  $('reset-btn').addEventListener('click', function () {
    var original = PG.State.sanitize(PG.Config.DEFAULTS);
    if (PG.State.equals(state, original)) {
      PG.Toast.show('The website already has its original styling.');
      return;
    }

    var before = PG.State.clone(state);
    replace(original);
    PG.Toast.show('Original styling restored.', {
      actionLabel: 'Undo',
      onAction: function () { replace(before); },
    });
  });

  /* ---- Copy CSS ------------------------------------------------------- */

  var dialog = $('code-dialog');
  var codeOutput = $('code-output');
  var rulesToggle = $('code-rules');

  function currentCss() {
    return PG.Theme.exportCss(state, { withRules: rulesToggle.checked });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  /** Fallback for pages opened from a folder or old browsers. */
  function legacyCopy(text) {
    var area = PG.h('textarea', { 'aria-hidden': 'true', style: 'position:fixed;top:0;left:0;opacity:0' });
    area.value = text;
    document.body.appendChild(area);
    area.select();
    var done = false;
    try { done = document.execCommand('copy'); } catch (error) { done = false; }
    area.remove();
    return done;
  }

  function copyCss() {
    copyText(currentCss()).then(function (copied) {
      if (copied) PG.Toast.show('Copied! Paste it into WordPress under Additional CSS.');
      else PG.Toast.show('Copying was blocked. Use “View code” and copy the text by hand.');
    });
  }

  $('copy-btn').addEventListener('click', copyCss);
  $('dialog-copy').addEventListener('click', copyCss);

  $('code-btn').addEventListener('click', function () {
    codeOutput.value = currentCss();
    dialog.showModal();
  });

  rulesToggle.addEventListener('change', function () {
    codeOutput.value = currentCss();
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });

  /* ---- Tabs ----------------------------------------------------------- */

  var tabs = [].slice.call(document.querySelectorAll('.tabs__tab'));

  function selectTab(tab, focus) {
    tabs.forEach(function (other) {
      var active = other === tab;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-selected', String(active));
      other.tabIndex = active ? 0 : -1;
      $(other.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (event) {
      var offset = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (offset) {
        event.preventDefault();
        selectTab(tabs[(index + offset + tabs.length) % tabs.length], true);
      }
    });
  });

  /* ---- Preview size and panel visibility ------------------------------ */

  [].forEach.call(document.querySelectorAll('.devices__btn'), function (button) {
    button.addEventListener('click', function () {
      app.dataset.device = button.dataset.device;
      [].forEach.call(document.querySelectorAll('.devices__btn'), function (other) {
        var active = other === button;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });

  var panelToggle = $('panel-toggle');

  function setPanel(open) {
    app.dataset.panel = open ? 'open' : 'closed';
    panelToggle.setAttribute('aria-expanded', String(open));
    panelToggle.querySelector('.panel-toggle__label').textContent = open ? 'Hide panel' : 'Customise';
  }

  panelToggle.addEventListener('click', function () {
    setPanel(app.dataset.panel !== 'open');
  });

  /* ---- Start ---------------------------------------------------------- */

  PG.Fonts.previewUrls().forEach(function (url, index) {
    PG.Fonts.loadStylesheet(url, 'pg-font-preview-' + index);
  });

  setPanel(window.matchMedia('(min-width: 960px)').matches);
  render();
  renderFavourites();
})((window.PG = window.PG || {}));
