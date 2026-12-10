# CIID Research Findings

A single-page scrollytelling site built with [d3.js](https://d3js.org) and [Vite](https://vite.dev).

## Getting started

```sh
npm install
npm run dev        # local dev server (the story)
npm run playground # component playground at /playground/
npm run build      # production build to dist/
npm run preview    # serve the build
```

## Structure

```
index.html                 hero, chapter nav, footer
src/
  main.js                  renders chapters from config, wires steps to graphics
  scrolly.js               IntersectionObserver step trigger
  content/chapters.js      ← story content: chapters, sections, steps
  graphics/index.js        graphic registry (key → factory)
  graphics/placeholder.js  example d3 graphic (example-bars)
  graphics/visual-placeholder.js  stand-in visual for each story section
  hood.js                  "Under the hood" dialog
  richtext.js              **bold**/*italic* and list rendering for content
  sections.js              section renderers (shared by story + playground)
  styles/main.css
playground/                dev-only workbench (not part of the build)
  experiments/*.js         scratch graphics, auto-listed in the playground
public/data/               data files (fetch with d3.csv("/data/file.csv"))
```

## Adding content

1. **Chapters and sections**: edit `src/content/chapters.js`. A section is either
   `type: "text"` (heading and paragraphs) or `type: "scrolly"` (a pinned graphic with steps that scroll past).
2. **Graphics**: create `src/graphics/<name>.js` that exports `(container) => ({ update(step, index), resize() })`,
   register it in `src/graphics/index.js`, and set `graphic: "<name>"` on a scrolly section.
3. **Data**: put files in `public/data/` and load them inside a graphic with `d3.csv` / `d3.json`.
   A section can also be `type: "figure"`: one full-width graphic with no step cards. Set `aspectRatio` to match the graphic.
4. **Transitions**: set `transition` on a chapter (for example "but ...") to show a lead-in line before it.
5. **Under the hood**: set `underTheHood: { blocks: [...] }` on a section. A button then opens a dialog with
   `{ text }`, `{ note }`, `{ images: [...] }` and `{ video }` blocks. Images and videos show a placeholder
   until you give them a `src`, for example `{ caption: "Systems map", src: "/images/systems-map.jpg" }`
   with the file in `public/images/`.

Each story section has its own graphic key (`diaper-benefits`, `recycling-programme`, …), and all of them point to
`visual-placeholder.js` for now. To build one, create `src/graphics/<key>.js` and swap it in `src/graphics/index.js`.

## Playground

`npm run playground` opens a page for developing graphics on their own. The sidebar lists:

- **Sections**: every scrolly section in `chapters.js`, with its real steps.
- **Graphics**: every graphic registered in `src/graphics/index.js`. These use the graphic's optional `demoSteps`.
- **Experiments**: every file in `playground/experiments/`, picked up automatically.

**Step** mode mounts the graphic in a resizable frame. Move between steps with the buttons or the ← and → keys, and press R to replay from the first step. Choose a Mobile, Tablet or Desktop size, or drag the frame's corner, to test `resize()`.
**Scroll** mode renders the section as it scrolls on the real page.
Your selection is kept in the URL, so the page stays on it when it reloads after you save a file.

To start an experiment, copy `playground/experiments/example-circles.js`. Export a default graphic factory, plus `steps` and `title` if you want them.
When it's ready for the story, move it to `src/graphics/` and register it there.


-----

## Playground

I've added a playground page where you can build and test graphics on their own. Run npm run playground and it opens at /playground/. I checked it in headless Chrome: step mode, scroll mode and the main site all render correctly, and the build still works.

What's in the sidebar:

Sections: every scrolly section in chapters.js, using its real steps.
Graphics: every graphic registered in src/graphics/index.js. Each uses its own sample steps, set in an optional demoSteps field; I added some to placeholder.js.
Experiments: any .js file you put in playground/experiments/ shows up here automatically. example-circles.js is a starter to copy: export the graphic as the default export, plus optional steps and title.
Two ways to view a graphic:

Step mode shows the graphic in a frame you can resize by dragging its corner, or with Mobile, Tablet and Desktop size buttons. You move through steps with the buttons or the ← and → keys, and press R to replay from the first step. Below the frame it shows the current step's text and data.
Scroll mode shows the section exactly as it scrolls on the real page.
Your current selection, step and mode are saved in the URL, so the page stays where you were when it reloads after you save a file.

Changes to existing files:

I moved the code that builds sections out of main.js into a new file, src/sections.js, so the story and the playground use the same code. The story itself works as before.
I added a playground script to package.json and a Playground section to the README.
The playground isn't part of the production build, so it won't be in the published site. When an experiment is ready for the story, move it to src/graphics/ and register it there.

Nothing is committed yet.

## System network (section 04)

Section 04 is a scrolly section with 2 cards beside `src/graphics/network.js`, a directed d3 graph built from `chains`:

```js
chains: [
  ["raw materials", "diaper manufacturers", "retail stores", "parents"],
  ["parents", "babies", "diapers", "bins", "landfills"],
  ["older adults", "diapers"],
]
```

Each card's `highlight: ["diapers", "bins", ...]` sets which nodes (and the links between them) the graph emphasises
while that card is active. A card's `addChains` adds nodes and links when that card becomes active. They fade in, stay
for later cards, and go away when you scroll back up. Card 2 uses this to add the diaper recycling facility. Add a third
card by adding another step.

`center: "diapers"` puts diapers in the middle of the graph. Everything that leads to diapers sits on one side and
everything that comes after it on the other, each node one column per link away from diapers. A link that closes a loop
(diaper recycling facility → diaper manufacturers) is drawn as an arc around the outside of the graph. Consecutive names in a chain are linked. A node's place along the flow comes from the links. Its row comes from the
optional `rows` list (node names per row, top to bottom), or otherwise from the first chain it appears in. A start node
(one with no incoming links) sits next to what it feeds: one column before it in the same row, or directly
above or below it in another row. Wide containers show the flow left to right and tall ones
(such as phones) show it top to bottom. You can drag nodes, and hovering or focusing a node highlights its connections.
Any section can use the same graphic by registering it under another key.

## Diaper anatomy (section 01)

Section 01's visual is `src/graphics/diaper-anatomy.js`. It shows `src/assets/illustrations/diaper-open.svg` with five
one-word labels (Refastenable, Stretchy, Absorbent, Leakproof, Soft), each joined by a leader line to the part it
describes. A step's `features` list brings those labels forward and fades the rest; a step without `features` shows
them all:

```js
{ text: "they are leak proof", features: ["leakproof"] },
```

The labels and their anchor points (in the diaper SVG's 460×470 coordinates) are in `FEATURES` at the top of the file,
and a section can override them with its own `features` list. There are three layouts (wide, square and tall), chosen
from the shape of the graphic area.

## Image per step (section 03)

Section 03's visual is `src/graphics/image-steps.js`. Give each step an `image` (import the file at the top of
`chapters.js`), and the visual cross-fades to it when that step becomes active. A step without an `image` keeps showing
the previous one.

```js
import kitchen from "../assets/illustrations/kitchen.svg";
// ...
{ text: "Parents ... were too busy to even consider it", image: kitchen },
```

Use `image: { src, alt }` if the picture carries meaning the step text doesn't; otherwise it's treated as decorative.

## Townscape (section 06)

Section 06 is a full-width `figure` that uses `src/graphics/townscape.js`. Each entry in the section's `windows`
list highlights one window in `src/assets/townscape.svg`, and clicking that window opens its own dialog:

```js
windows: [
  { title: "Motherhood is time consuming", blocks: [{ text: "..." }, { images: ["..."] }] },
  { window: "R07-F2-W1", title: "Fixed window", blocks: [...] }, // `window` fixes the position (ids in townscape-windows.csv)
]
```

Entries without a `window` id get a random window on each page load. Add or remove entries to change how many windows glow.

The SVG is 1600×1300 and has a street along the bottom: a sidewalk, a two-lane road with traffic, and a second
sidewalk with trees, lamps and a bench. Four front-row houses (R58, R60, R63, R67) were removed and trees put in their
place, and their rows were removed from `townscape-windows.csv` too. The untouched files are in `src/assets/originals/`.
If you change the SVG's size, update the section's `aspectRatio` to match its viewBox.

## Video (section 07)

Section 07's visual is `src/graphics/video.js`. Import the file in `chapters.js` and set it on the section:

```js
import evaluativePrototype from "../assets/evaluative-prototype.mp4";
// ...
video: { src: evaluativePrototype, caption: "...", poster: "/images/poster.jpg" /* optional */ },
```

The video only plays when the reader clicks play. If it's playing when they scroll away it pauses, and it doesn't
start again by itself. Setting `time` (in seconds) on a step jumps the video to that point.

