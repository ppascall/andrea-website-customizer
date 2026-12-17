# Studio Nova · Design Playground

An interactive playground where the owner of the Studio Nova website can try out fonts and colours and see the result instantly — no technical knowledge needed. It is 100% static (HTML, CSS and vanilla JavaScript), so it runs on GitHub Pages without a backend or database.

## What it does

- **Live preview** of the Studio Nova homepage (day-to-night scroll, sun and moon included), with Desktop / Tablet / Phone sizes.
- **Fonts** – independent Google Fonts for headings, body text and buttons, plus size, weight and line height. Quick font pairings are included.
- **Colours** – background, text, button, night sky and accent pickers, plus ready-made palettes. A hint appears when text becomes hard to read.
- **Favourites** – save the current combination under a name (stored in `localStorage`), apply or delete it later.
- **Copy CSS variables** – copies the chosen styling as CSS custom properties (and the Google Fonts `@import`) for WordPress. *View code* shows the text and can add optional rules that connect the variables to the theme.
- **Reset** – restores the original styling (with Undo).
- The current design is remembered in the browser, so a refresh does not lose it.

## Run locally

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000   # then visit http://localhost:8000
```

An internet connection is needed for Google Fonts.

## Deploy to GitHub Pages

Push the repository, then choose **Settings → Pages → Deploy from a branch → `main` / root**. All paths are relative, so it also works from a project sub-path.

## Project structure

```
index.html            Playground shell (preview iframe + customisation panel)
site.html             The Studio Nova website, shown inside the preview
css/site.css          Website styles — all editable values are CSS variables
css/playground.css    Playground interface styles
js/site/              Scripts that run inside the preview (sky, menu, message bridge)
js/*.js, js/ui/*.js   Playground logic: state, fonts, colours, theme export, UI components
js/fonts-data.js      Generated list of Google Fonts (see below)
assets/images/        Photographs and logo
reference/            The original saved WordPress page, kept for comparison
tools/build-fonts.mjs Regenerates js/fonts-data.js
```

The panel talks to the preview with `postMessage`: it sends a `:root { … }` block of CSS variables and the Google Fonts stylesheet URL, and the preview applies them.

## CSS variables

| Variable | Controls |
| --- | --- |
| `--sn-font-heading`, `--sn-font-body`, `--sn-font-button` | Font families |
| `--sn-heading-scale`, `--sn-body-scale`, `--sn-button-scale` | Text size (1 = original) |
| `--sn-heading-weight`, `--sn-body-weight`, `--sn-button-weight` | Font weight |
| `--sn-heading-line-height`, `--sn-body-line-height` | Line height |
| `--sn-bg`, `--sn-fg` | Page background and text colour |
| `--sn-btn-bg`, `--sn-btn-fg` | Button fill and label (label colour is chosen automatically for readability) |
| `--sn-night`, `--sn-night-top` | Bottom and top of the night sky |
| `--sn-accent` | Sun, hover links and highlights |

The original values live at the top of `css/site.css` and in `DEFAULTS` in `js/config.js`.

## Updating the font list

```sh
node tools/build-fonts.mjs
```

This downloads the public Google Fonts metadata and rewrites `js/fonts-data.js` with a curated set of popular families and their available weights.
