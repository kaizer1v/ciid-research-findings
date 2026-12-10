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
  graphics/placeholder.js  example d3 graphic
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