# Style Guide

- Primary font 

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;1,100;1,200;1,300;1,400;1,500;1,600;1,700&family=Quicksand:wght@300..700&display=swap" rel="stylesheet">
```
- Under the hood font: **JetBrains Mono** (the dialog and the "Under the hood" button)

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;1,100;1,200;1,300;1,400;1,500;1,600;1,700&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Quicksand:wght@300..700&display=swap" rel="stylesheet">
```

How they are used (CSS variables in `src/styles/main.css`):

| Variable | Font | Used for |
| --- | --- | --- |
| `--font-body` | Quicksand | body text, headings, step cards, transitions |
| `--font-ui` | IBM Plex Mono | kicker, chapter numbers, nav, labels, captions, graph labels |
| `--font-hood` | JetBrains Mono | everything inside the under-the-hood dialog, and its button |

## Colour

The palette comes from the townscape (roofs, walls, sky) and the ink of the illustrations. All colours are CSS variables in `src/styles/main.css`.

| Variable | Hex | Used for |
| --- | --- | --- |
| `--ink` | `#221e1f` | text, outlines, sticker borders and shadows, footer |
| `--cream` | `#fff8ec` | page background (with a faint dot grid) |
| `--paper` | `#ffffff` | cards, transition stickers |
| `--sun` | `#ffc83d` | hero, "Under the hood" button, highlights |
| `--tomato` | `#e8553e` | hero mark, landfill/sink nodes |
| `--sky`, `--sage`, `--lavender`, `--orange`, `--pink`, `--teal` | | chapter colours |

Each chapter gets its own colour as `--accent` (set in `src/main.js`, cycling tomato, sky, sun, sage, lavender, orange, pink, teal). It tints the chapter panel and colours its number badge, title underline, card shadows, placeholder stripes, graph nodes, nav dot and its "Under the hood" dialog header.

Shapes follow a "sticker" style that matches the line illustrations: 2.5px ink borders, flat offset shadows (no blur), round corners and small tilts.

## Illustrations

Illustrations live in `src/assets/illustrations/` (diaper, diaper-open, mother, children, kitchen, living-room, flock, italy, italy-bins, bin, garbage-truck, car-ride, sorting, cloth-diaper, washing-machine). They follow the hand-drawn "peeps" line style of `src/assets/sample_person.svg`. Keep new ones consistent with these rules.

**Line and fill**

- One ink colour for every line: `#221e1f` (`--ink`).
- Thick strokes with round caps and joins: about 4px in scenes and 5px for single large figures, measured at the viewBox size. When a part is scaled, divide the stroke width by the scale so lines stay the same weight.
- Fills are white (`#fff`) for skin, clothes and objects, and solid ink for hair, trousers and some garments. White dots or stripes on ink shapes add pattern.
- No gradients, no blur, no drop shadows. The background is transparent, so the page colour shows through.
- A small SVG filter adds a hand-drawn wobble: `feTurbulence` (fractalNoise, baseFrequency 0.025, 2 octaves) into `feDisplacementMap` (scale 2.5). Give the filter a unique id per file (`wobble-<name>`) so several SVGs can be inlined on one page.

**Shapes**

- Faces: dot eyes, a hooked "c" nose, a curved smile, and a C-shaped ear on one side. Heads turn slightly to the right.
- Bodies are simple and slightly chunky (about four heads tall for adults). Hands are small circles.
- Strokes may stop short or leave a shape open (an arm's inner line, a loop around something) so it looks drawn by hand.

**Colour and emphasis**

- Illustrations are black and white by default.
- To point at one thing, fill only that element with a single palette colour (usually `--sun` `#ffc83d`). Keep everything else in ink and white.
- Fade the context instead of colouring it: background items at about 40% opacity.
- Use hand-drawn annotations in ink: a loose, not-quite-closed loop around the subject, curved arrows with open chevron heads, and dashed circles for a zone or range.

**Diagram sketches** (example: `flock.svg`, from the whiteboard sketch of the flock)

- Simplify the sketched object into a reusable shape and repeat it. The bird is a pointed beak, a bowl-shaped belly, a sail-like wing on a straight back, a triangle tail and a dot eye.
- Add a little variety (small rotations and different sizes) so the group doesn't look stamped.
- Put the subject in the centre: coloured, larger and circled. Arrows run from the loop to the related items (here, the 5 nearest neighbours). A dashed circle marks the neighbourhood, and the rest of the group is faded.
- The same recipe works on a map (`italy.svg`): the outline is drawn from rough coastline coordinates, smoothed into curves, with a white fill, a thicker 5px line and a few small ink waves in the sea. Icons (simple houses) sit on land, and the emphasised one (near Bergamo) uses the loop, arrows and dashed circle. The map can be exaggerated where needed so the icons have room.
- Product drawings (`diaper.svg`, `diaper-open.svg`) take their structure from a reference photo but keep the line style: no colour, with details shown as ink marks (zigzag tab ends, elastic ticks, ruffled cuffs, dashed stitching) and a black star-and-heart print on the outside.
- Objects from whiteboard sketches (`bin.svg`, `garbage-truck.svg`) keep the sketch's silhouette and its loose marks: the bin's crosshatched mesh is clipped to its tapered body, and the truck's bags are solid ink blobs heaped above the container. A small ink symbol, such as the recycling arrows on the truck, can say what an object is for.
- `src/assets/townscape-sketch.svg` is a black-and-white copy of the townscape in this style. Roofs, windows, wheels, doors, poles and trunks are solid ink. Walls, trees, vehicles and the road are white with ink outlines, with ink lane dashes and crossing. The sky is transparent, and the whole drawing has the wobble filter. Window ids, classes and data attributes match `townscape.svg`, so it works with `townscape-windows.csv` and the glowing windows. The original coloured version is unchanged.
- `italy-bins.svg` is `italy.svg` with 8 small bin icons (a simplified `bin.svg`, in full ink) added. They're placed at seeded random spots on land, at least 56px from every house, 20px from the coast and 80px from each other, and outside the dashed neighbourhood circle.
- Signs and symbols (`car-ride.svg`) follow the same rules: the "no diaper" sign is a no-parking-style prohibition sign, with a tomato (`--tomato`) ring and slash over the closed diaper from `diaper.svg`, outlined in ink. It is the only colour in the picture, so it is what the eye lands on.
- Reuse drawings rather than redrawing them. `sorting.svg` puts the closed diaper (`diaper.svg`) and a crumpled paper ball over two copies of the mesh bin (`bin.svg`), with the same curved arrows and open chevron heads. Each bin copy needs its own clip-path id.
- Tell similar objects apart by their details, not by colour. `cloth-diaper.svg` keeps the disposable diaper's silhouette but has rounded snap-on wings, snap buttons, dashed stitching and a polka-dot print instead of tape tabs and stars. Drawings used small (the diapers tumbling in `washing-machine.svg`) use a simplified version with fewer, bigger marks, so they don't turn into dark clumps.
