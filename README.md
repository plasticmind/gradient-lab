# Gradient Lab

Build grainy, banded gradient compositions in the browser, with no image files. Color comes from CSS gradients, shapes from plain `div` elements, and texture from one inline SVG filter. You can shape a gradient into pills, columns, circles, or rings, copy the CSS, save a piece to a link, or download an iPhone or Mac wallpaper.

**Try it:** [plasticmind.com/labs/gradient-lab](https://plasticmind.com/labs/gradient-lab/)

![Gradient Lab, with rounded grainy columns on a black ground next to the controls](preview.webp)

Built by [Plasticmind](https://plasticmind.com/) + [Claude](https://claude.ai/). Part of [Plasticmind Labs](https://plasticmind.com/labs/).

## What it does

- **Library.** 49 gradients, each named for a place in New York. Sort them by hue, warmth, lightness, boldness, or their spot on the Thruway from Buffalo to Montauk. Add, duplicate, rename, reorder, and edit their color stops.
- **Shape.** Set the gradient as one full-bleed field or as rows of pills, columns, circles, or rings, with gaps, stagger, roundness, and blend modes.
- **Texture.** Grain, scatter, stipple, dot screens, and fine lines, all from one SVG filter that's applied to each shape.
- **Surprise me.** Rolls a new shape, palette, and texture. The odds lean toward warm, saturated print colors.
- **Export.** Copy the CSS for a gradient, the SVG filter, the composition as HTML, or the whole library as CSS variables. Download a wallpaper for iPhone (1320 × 2868) or Mac (5120 × 2880), with the lock screen or menu bar outlined so you can place the art around them.
- **Save to link.** Puts the whole piece in the URL, so opening the link brings it back.

Your library and settings stay in your browser's local storage. Nothing is sent anywhere.

## Run it locally

The whole lab is `index.html`, with its fonts in `fonts/`. There's no build step. Serve the folder with any static server, then open the page:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/`. Opening the file directly from disk also works, but some browsers block clipboard access on `file://` pages.

## Browser support

Tested in Chrome and in WebKit (the engine behind Safari) at desktop and phone widths. Wallpaper export works in both. Safari applies the grain at 1x before it scales the image up, so its wallpapers have slightly softer grain than Chrome's.

## Publish

The lab is served at <https://plasticmind.com/labs/gradient-lab/> by a Cloudflare Worker with static assets. `wrangler.jsonc` sets its route. To publish a change, commit it, then run:

```bash
scripts/deploy-lab.sh </dev/null
```

Add `--dry-run` to stage the files in `.deploy/` without publishing. The script writes `lab.json` with the date of the latest commit that changes the lab itself; commits whose subject starts with `Labs:` don't count.

## Credits

- Fonts: [Newsreader](https://github.com/productiontype/Newsreader), [Instrument Sans](https://github.com/Instrument/instrument-sans), and [Roboto Mono](https://github.com/googlefonts/robotomono), under the SIL Open Font License. Their licenses are in `fonts/`.
- The PMD mark is from [plas.tc](https://plas.tc/).
