# Gradient Lab

Build grainy, banded gradient compositions in the browser, with no image files. Color comes from CSS gradients, shapes from plain `div` elements, and texture from one inline SVG filter. You can shape a gradient into pills, columns, circles, or rings, copy the CSS, save a piece to a link, or download an iPhone or Mac wallpaper.

**Try it:** [plasticmind.com/labs/gradient-lab](https://plasticmind.com/labs/gradient-lab/)

![Gradient Lab, with rounded grainy columns on a black ground next to the controls](https://raw.githubusercontent.com/plasticmind/gradient-lab/main/preview.webp)

Built by [Plasticmind](https://plasticmind.com/) + [Claude](https://claude.ai/). Part of [Plasticmind Labs](https://plasticmind.com/labs/).

## What it does

- **Library.** 49 gradients, each named for a place in New York. Sort them by hue, warmth, lightness, boldness, or their spot on the Thruway from Buffalo to Montauk. Add, duplicate, rename, reorder, and edit their color stops.
- **Shape.** Set the gradient as one full-bleed field or as rows of pills, columns, circles, or rings, with gaps, stagger, roundness, and blend modes.
- **Texture.** Grain, scatter, stipple, dot screens, and fine lines, all from one SVG filter that's applied to each shape.
- **Surprise me.** Rolls a new shape, palette, and texture. The odds lean toward warm, saturated print colors.
- **Export.** Copy the CSS for a gradient, the SVG filter, the composition as HTML, or the whole library as CSS variables. Download a wallpaper for iPhone (1320 × 2868) or Mac (5120 × 2880), with the lock screen or menu bar outlined so you can place the art around them.
- **Save to link.** Puts the whole piece in the URL, so opening the link brings it back.

Your library and settings stay in your browser's local storage. Nothing is sent anywhere.

## Use it in your own code

The gradients, the grain, the shapes, and the Save to link format are a package, `@plasticmind/gradient-lab`. It's plain JavaScript modules with no dependencies and no build step:

```bash
npm install @plasticmind/gradient-lab
```

### Draw a saved link

To redraw a piece from a Gradient Lab link, decode the hash, put the grain filter in the page once, and compose the piece into a positioned element with a size:

```js
import { decodeLink, grainFilter, compose } from '@plasticmind/gradient-lab';

const piece = decodeLink(new URL(link).hash);  // null if it isn't a Gradient Lab link
if (piece) {
  document.body.insertAdjacentHTML('beforeend', grainFilter(piece.tex));
  compose(document.querySelector('#art'), { shape: piece.shape, tex: piece.tex, colors: piece.colors });
}
```

`compose()` fills in defaults for any setting the link leaves out. It draws the Plasticmind mark only when you pass `mark: true`. The element needs `position: relative` (or any other position but `static`) and a width and height.

### Add grain to your own element

The grain is one SVG filter. Any element with a background can use it:

```js
import { stops, gradientCss, grainFilter } from '@plasticmind/gradient-lab';

document.body.insertAdjacentHTML('beforeend', grainFilter({ grain: 0.5, scatter: 30 }, { id: 'paper' }));
const card = document.querySelector('.card');
card.style.background = gradientCss(stops('#ff7a2e', 0, '#1f5fe0', 100));
card.style.filter = 'url(#paper)';
```

### What it exports

You can import everything from `@plasticmind/gradient-lab`, or one module from a subpath such as `@plasticmind/gradient-lab/link`. A gradient is an array of stops, each `{ c: '#rrggbb', p: 0 to 100 }`. Shape and texture settings are plain objects; the defaults list every key.

- **`/link`**, the Save to link format:
  - `decodeLink(hash)` returns `{ shape, tex, gradients, colors, view, mark, wall }`, or `null`. It accepts the hash with or without `#`. A value that the lab's controls wouldn't accept is left out, and numbers are clamped to their control's range, so merge the result over your own settings.
  - `encodeLink({ shape, tex, colors, view, mark, wall })` returns the hash the lab's Save to link button makes, without `#`.
  - `packStops(gradient)` and `unpackStops(string)` convert one gradient to and from the compact form a link carries.
- **`/grain`**, the texture:
  - `grainFilter(tex, { id = 'grain', scale = 1 })` returns the filter as a hidden `<svg>` string. `scale` multiplies the scatter, for drawing a piece larger than you designed it.
  - `screenMasks({ shape, tex })` returns the mask layers for the fine-line screen and the fade to ground.
  - `dotScreenStyle(tex)` returns the styles for the dot screen layer.
- **`/shapes`**, the composition:
  - `compose(element, { shape, tex, colors, mark = false, filterId = 'grain' }, room)` replaces the element's contents with the piece. `colors` holds one gradient per shape; shapes past the end of the list reuse it from the start. `room` is for wallpapers; leave it out to fill the element.
  - `shapeCount(shape)` says how many shapes, so how many gradients, a composition uses.
  - `circleDims(shape)`, `ASPECT`, and `SQUIRCLE` describe circle grids, proportions, and squircle support.
- **`/gradients`**, the library and its CSS:
  - `defaultGradients()` returns a fresh copy of the 49 defaults, named in the same order by `GRADIENT_NAMES`. `gridGradients()`, `posterGradients()`, and `printGradients()` return the three sets they're made of, and `PRINT_COLORS` holds the print palette.
  - `stops(color, position, ...)` builds a gradient from pairs, and `sortStops(gradient)` sorts one by position.
  - `gradientCss(gradient, { direction = 'to bottom', space = 'srgb' })` returns a `linear-gradient()`.
  - `fillStyle(gradient, { shape, tex }, i, n)` returns the background styles for shape `i` of `n`, with the shape's fill type, color shift, and conic seam.
- **`/settings`**, the settings themselves:
  - `SHAPE_DEFAULTS`, `TEXTURE_DEFAULTS`, and `WALL_DEFAULTS` hold every setting's default.
  - `TEXTURE_PRESETS` holds the five texture buttons: scatter, stipple, dots, lines, and smooth.
  - `SHAPE_FIELDS`, `COLOR_FIELDS`, and `TEXTURE_FIELDS` describe each setting's control: its label, type, and limits or options. `BLENDS` lists the blend modes.

`compose()` needs a browser. Everything else also runs in Node.js.

## Run it locally

The lab itself isn't in the npm package. To run it, clone [the repository](https://github.com/plasticmind/gradient-lab). The lab is `index.html`, which imports its drawing code from `src/` as JavaScript modules, with its fonts in `fonts/`. There's no build step. Serve the folder with any static server, then open the page:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/`. Browsers don't load modules from `file://` pages, so opening `index.html` straight from disk shows the page without the art.

## Test it

In a clone of the repository, run:

```bash
npm ci
npm test                 # the modules and the Save to link format, in Node.js
npm run test:browser     # opens old saved links in the lab, in headless Chromium
```

The browser test needs Playwright's Chromium: `npx playwright-core install chromium-headless-shell`. Set `PW_SINGLE_PROCESS=1` where a sandbox stops Chromium from starting its helper processes.

`test/fixtures/links.json` holds 20 Save to link URLs made by the lab before its code moved into `src/`, with the piece each one opened to. To check that a change leaves the lab looking the same, compare it with an earlier copy. The script screenshots both at desktop and phone widths, and compares the Export tab's code and wallpaper files:

```bash
git worktree add ../gradient-lab-before main
npm run compare -- ../gradient-lab-before . .shots
```

## Browser support

Tested in Chrome and in WebKit (the engine behind Safari) at desktop and phone widths. Wallpaper export works in both. Safari applies the grain at 1x before it scales the image up, so its wallpapers have slightly softer grain than Chrome's.

## Publish the lab

The lab is served at <https://plasticmind.com/labs/gradient-lab/> by a Cloudflare Worker with static assets. `wrangler.jsonc` sets its route. To publish a change, commit it, then run:

```bash
scripts/deploy-lab.sh </dev/null
```

Add `--dry-run` to stage the files in `.deploy/` without publishing. The script writes `lab.json` with the date of the latest commit that changes the lab itself; commits whose subject starts with `Labs:` don't count.

## Credits

- Fonts: [Newsreader](https://github.com/productiontype/Newsreader), [Instrument Sans](https://github.com/Instrument/instrument-sans), and [Roboto Mono](https://github.com/googlefonts/robotomono), under the SIL Open Font License. Their licenses are in the repository's [`fonts/` folder](https://github.com/plasticmind/gradient-lab/tree/main/fonts).
- The PMD mark is from [plas.tc](https://plas.tc/).
