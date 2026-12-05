# Islet logo

The mark is a small cluster of pink stars with no background: a big four-point sparkle, a
small one beside it and a dot. The dot of the "i" in the name is a sparkle too.

`islet-logo-overview.png` shows everything on one picture.

## Which file to use

| For | File |
|---|---|
| Most things (light backgrounds) | `islet-lockup.svg` |
| Dark backgrounds | `islet-lockup-on-dark.svg` |
| Just the symbol | `islet-symbol.svg` |
| One colour only (print, stamps, engraving) | `islet-symbol-black.svg`, `islet-symbol-white.svg`, `islet-lockup-black.svg`, `islet-lockup-white.svg` |
| Very small sizes (under about 24 px) | `islet-symbol-small.svg` (two fatter stars, no dot) |
| Big and decorative (posters, a splash picture) | `islet-symbol-outline.svg` (stars drawn as outlines, like a pen sketch; not for small sizes) |
| Just the name | `islet-wordmark.svg` |
| Somewhere that won't take SVG | the PNG files in `png\` |
| The Windows app's icon | `islet-app.ico` (pink stars, see-through background; not wired into the app yet) |

The website's own icons live in `web\` and are already copied next to the pages:
`favicon.ico`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`,
`icon-512.png`, `icon-maskable-512.png`, `site.webmanifest`. The two phone icons
(`apple-touch-icon.png` and `icon-maskable-512.png`) sit on the site's dark grey, because
phone home screens can't show a see-through icon.

## Colours

- Pink `#FF7A9C`
- Black `#000000`
- Site background (graphite) `#141415`
- White `#FFFFFF` for the name on dark backgrounds

## A few rules

- Leave empty space around the logo at least as wide as the small star.
- Smallest sizes: symbol 16 px (use the small-size file), lockup 80 px wide.
- Stars are pink, or all black, or all white. No gradients, shadows or boxes behind them.
- Pink stars are faint on white paper; on a white page use the black version when it needs to stand out.
- Don't stretch it or tilt it, and keep the stars in their places.
- The name is always lower-case "islet" in the lockup, drawn as shapes (no font is needed).

## Changing the drawing

Every SVG here is written by `build_logo.py`, so the sizes live in one place. Change a number
there, then run `python build_logo.py` in this folder. The PNG and ICO files have to be
rendered again afterwards.

The nav logo and the Download page's app icon are drawn in `css\styles.css` (`.brand-mark`
and `.app-icon`) with the same proportions, so the big star can twinkle when you point at it.

`concepts\` keeps the three first ideas (A, B, C), and `old-island-i\` and `old-star-tile\` keep the two
earlier versions of the logo (the "i" on a pink tile, and the stars on a pink tile), in case you
want to go back.

## Worth knowing

Nobody has checked whether "Islet" or this mark is free to use as a trademark. Before
publishing widely, search the trademark databases for your country and do a reverse image
search of the symbol.
