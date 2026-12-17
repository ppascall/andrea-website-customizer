/* Playground settings: the original design values, colour palettes and font pairings. */
(function (PG) {
  'use strict';

  /** The original Studio Nova styling. "Reset" restores exactly this. */
  var DEFAULTS = {
    fonts: { heading: 'Jost', body: 'Inter', button: 'Inter' },
    weights: { heading: 400, body: 300, button: 500 },
    sizes: { heading: 100, body: 100, button: 100 },      // percent of the original size
    lineHeights: { heading: 1.08, body: 1.75 },
    colors: {
      bg: '#f6f1ea',
      text: '#02054f',
      button: '#02054f',
      night: '#02054f',
      accent: '#af8c0e',
    },
  };

  /** Slider limits, shared by the interface and by validation of saved data. */
  var LIMITS = {
    size: { min: 70, max: 160, step: 5 },
    lineHeight: {
      heading: { min: 0.9, max: 1.8, step: 0.01 },
      body: { min: 1.2, max: 2.2, step: 0.05 },
    },
  };

  /** The three kinds of text a visitor can restyle. */
  var ROLES = [
    {
      id: 'heading',
      title: 'Headings',
      hint: 'Page titles and section titles',
      sample: 'Find your best self',
      lineHeight: true,
    },
    {
      id: 'body',
      title: 'Body text',
      hint: 'Paragraphs, menu and small labels',
      sample: 'Invest in yourself and live in the joy of self care.',
      lineHeight: true,
    },
    {
      id: 'button',
      title: 'Buttons',
      hint: 'Text inside the buttons',
      sample: 'Meet Andrea',
      lineHeight: false,
    },
  ];

  var COLOR_FIELDS = [
    { id: 'bg', label: 'Background', hint: 'The page background' },
    { id: 'text', label: 'Text', hint: 'Headings and paragraphs' },
    { id: 'button', label: 'Buttons', hint: 'Button fill colour' },
    { id: 'night', label: 'Night sky', hint: 'The page background after sunset' },
    { id: 'accent', label: 'Accent', hint: 'The sun, links on hover and highlights' },
  ];

  var PALETTES = [
    { name: 'Original', colors: DEFAULTS.colors },
    { name: 'Sage', colors: { bg: '#eef0e6', text: '#2f3b2f', button: '#4a5d46', night: '#1d2b24', accent: '#b86f50' } },
    { name: 'Blush', colors: { bg: '#faf0ee', text: '#3b2430', button: '#7a3b4d', night: '#2a1620', accent: '#c08a5a' } },
    { name: 'Ocean', colors: { bg: '#eef4f6', text: '#0f2c3a', button: '#14506b', night: '#08202e', accent: '#d9a441' } },
    { name: 'Terracotta', colors: { bg: '#f4ebdd', text: '#3d2b1f', button: '#a4492c', night: '#2b1d16', accent: '#c8963e' } },
    { name: 'Lavender', colors: { bg: '#f3eff8', text: '#2b2250', button: '#5b4b9a', night: '#1c1740', accent: '#d0a24c' } },
    { name: 'Monochrome', colors: { bg: '#f5f5f3', text: '#111111', button: '#111111', night: '#0c0c0e', accent: '#8a7f6a' } },
    { name: 'Slate', colors: { bg: '#eceef0', text: '#1f2933', button: '#3e4c59', night: '#12171c', accent: '#e0a84a' } },
    { name: 'Sunrise', colors: { bg: '#fbf1e6', text: '#3a2a2a', button: '#c4552d', night: '#2a1a24', accent: '#e39b3d' } },
  ];

  /** Heading + body (+ button) combinations that tend to look good together. */
  var PAIRINGS = [
    { name: 'Original', fonts: { heading: 'Jost', body: 'Inter', button: 'Inter' } },
    { name: 'Classic', fonts: { heading: 'Playfair Display', body: 'Lato', button: 'Lato' } },
    { name: 'Elegant', fonts: { heading: 'Cormorant Garamond', body: 'Montserrat', button: 'Montserrat' } },
    { name: 'Modern', fonts: { heading: 'Poppins', body: 'Open Sans', button: 'Poppins' } },
    { name: 'Editorial', fonts: { heading: 'DM Serif Display', body: 'DM Sans', button: 'DM Sans' } },
    { name: 'Calm', fonts: { heading: 'Marcellus', body: 'Karla', button: 'Karla' } },
    { name: 'Warm', fonts: { heading: 'Lora', body: 'Nunito', button: 'Nunito' } },
  ];

  PG.Config = {
    DEFAULTS: DEFAULTS,
    LIMITS: LIMITS,
    ROLES: ROLES,
    COLOR_FIELDS: COLOR_FIELDS,
    PALETTES: PALETTES,
    PAIRINGS: PAIRINGS,
    STORAGE_PREFIX: 'studionova.playground.',
    MAX_FAVOURITES: 30,
  };
})((window.PG = window.PG || {}));
