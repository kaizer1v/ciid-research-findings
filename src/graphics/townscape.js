import * as d3 from "d3";
import svgRaw from "../assets/townscape.svg?raw";
import windowsCsv from "../assets/townscape-windows.csv?raw";
import { openHood } from "../hood.js";

/**
 * Townscape visual: the hillside SVG with some windows highlighted. Each highlighted window
 * opens a dialog with its own content.
 *
 * Section options:
 *   windows  [{ window?, title?, blocks }]  one entry per highlighted window.
 *            `window` pins it to a window id from townscape-windows.csv; without it a
 *            random window is used. `blocks` is the dialog content (see src/hood.js).
 *   Fallback when `windows` is absent: `hoodWindowCount` random windows (default 5)
 *   that all open the section's `underTheHood`.
 */
const DEFAULT_COUNT = 5;

// Drop the SVG's own pin script, and scope its <style> rules to this graphic
// (inline SVG styles otherwise apply to the whole page).
const svgMarkup = svgRaw
  .replace(/<script[\s\S]*?<\/script>/g, "")
  .replace(/<style>([\s\S]*?)<\/style>/, (_, css) =>
    `<style>${css.replace(/(^|\})\s*([^{}]+)\{/g, (m, brace, sel) =>
      `${brace}${sel.split(",").map((s) => `.townscape ${s.trim()}`).join(",")}{`
    )}</style>`
  );

const allWindows = d3.csvParse(windowsCsv, d3.autoType);
const byId = new Map(allWindows.map((w) => [w.window_id, w]));

/** Pair each content entry with a window: its fixed one, else a random unused one. */
function assignWindows(entries, exists, inView) {
  const used = new Set(entries.map((e) => e.window).filter(Boolean));
  const pool = d3.shuffle(allWindows.filter((w) => exists(w.window_id) && inView(w) && !used.has(w.window_id)));
  return entries.map((entry) => {
    if (entry.window && !exists(entry.window)) console.warn(`townscape: no window "${entry.window}"`);
    const w = entry.window && exists(entry.window) ? byId.get(entry.window) : pool.shift();
    return { entry, w };
  });
}

export function townscapeGraphic(container, { section } = {}) {
  const root = container.append("div").attr("class", "townscape").html(svgMarkup);
  const svg = root.select("svg").attr("width", null).attr("height", null).attr("preserveAspectRatio", "xMidYMid meet");
  const exists = (id) => byId.has(id) && !svg.select(`#${id}`).empty();
  // Some houses run past the edges of the drawing and get clipped: random picks stay well inside
  const [vx, vy, vw, vh] = (svg.attr("viewBox") ?? "0 0 1e9 1e9").split(/[\s,]+/).map(Number);
  const EDGE = 40;
  const inView = (w) =>
    w.center_x > vx + EDGE && w.center_x < vx + vw - EDGE && w.center_y > vy + EDGE && w.center_y < vy + vh - EDGE;

  const entries =
    section?.windows ??
    (section?.underTheHood
      ? d3.range(section.hoodWindowCount ?? DEFAULT_COUNT).map(() => ({ ...section.underTheHood }))
      : []);
  const fallbackTitle = section?.hoodTitle ?? "";

  const assigned = assignWindows(entries, exists, inView).filter((d) => d.w);

  assigned.forEach(({ entry, w }) => {
    const title = entry.title ?? fallbackTitle;
    const open = (event) => openHood(title, entry, event?.currentTarget);
    const rect = svg.select(`#${w.window_id}`);
    rect.select("title").text(title || "Under the hood");
    rect
      .classed("is-hood", true)
      .attr("data-hood-title", title)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", `Under the hood: ${title || `window ${w.window} on floor ${w.floor} of ${w.residence}`}`)
      .on("click", open)
      .on("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open(event);
        }
      });
  });

  // Pulsing ring around each highlighted window so they stand out at small sizes
  const rings = svg.append("g").attr("class", "townscape__rings").attr("aria-hidden", "true");
  svg.selectAll(".window.is-hood").each(function () {
    const b = this.getBBox();
    rings
      .append("circle")
      .attr("class", "townscape__ring")
      .attr("cx", b.x + b.width / 2)
      .attr("cy", b.y + b.height / 2)
      .attr("r", Math.max(b.width, b.height) * 0.9);
  });

  if (assigned.length) {
    root.append("p").attr("class", "townscape__hint").text("Click a glowing window to look under the hood");
  }

  return {
    update() {},
    /** window id → content entry, e.g. for steps that want to point at them */
    assigned: assigned.map(({ entry, w }) => ({ window: w.window_id, title: entry.title })),
  };
}
