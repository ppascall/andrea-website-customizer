/* Tiny DOM helper so the interface code reads like markup. */
(function (PG) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * h('button', { class: 'btn', onclick: fn, 'aria-label': 'Close' }, 'Text', childElement)
   * Properties starting with "on" become event listeners, `text` sets textContent.
   */
  function h(tag, props) {
    var el = document.createElement(tag);

    Object.keys(props || {}).forEach(function (key) {
      var value = props[key];
      if (value === false || value == null) return;

      if (key === 'class') el.className = value;
      else if (key === 'text') el.textContent = value;
      else if (key.slice(0, 2) === 'on') el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? '' : value);
    });

    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }

  function append(el, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(el, c); });
    else el.appendChild(child.nodeType ? child : document.createTextNode(child));
  }

  /** Builds a 24×24 stroke icon from SVG path data. */
  function icon(pathData, className) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathData);
    svg.appendChild(path);
    return svg;
  }

  PG.h = h;
  PG.icon = icon;
})((window.PG = window.PG || {}));
