# CIID Research Findings

A single-page scrollytelling site built with [d3.js](https://d3js.org) and [Vite](https://vite.dev).

## Getting started

```sh
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
npm run preview  # serve the build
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
  styles/main.css
public/data/               data files (fetch with d3.csv("/data/file.csv"))
```

## Adding content

1. **Chapters and sections**: edit `src/content/chapters.js`. A section is either
   `type: "text"` (heading and paragraphs) or `type: "scrolly"` (a pinned graphic with steps that scroll past).
2. **Graphics**: create `src/graphics/<name>.js` that exports `(container) => ({ update(step, index), resize() })`,
   register it in `src/graphics/index.js`, and set `graphic: "<name>"` on a scrolly section.
3. **Data**: put files in `public/data/` and load them inside a graphic with `d3.csv` / `d3.json`.
