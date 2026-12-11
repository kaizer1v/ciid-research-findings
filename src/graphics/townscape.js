import * as d3 from "d3";
import svgRaw from "../assets/townscape.svg?raw";
import windowsCsv from "../assets/townscape-windows.csv?raw";
import { openHood, renderBlocks } from "../hood.js";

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
 *
 * In a scrolly section whose steps have `windows` (same entry shape, two per step works best),
 * the graphic switches to speech bubbles: the active step's windows light up and each pops a
 * bubble with its content. Random windows for a step are picked one per half of the picture,
 * so the two bubbles don't cover each other.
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
  root.style("--ar", `${vw} / ${vh}`);
  const EDGE = 40;
  const inView = (w) =>
    w.center_x > vx + EDGE && w.center_x < vx + vw - EDGE && w.center_y > vy + EDGE && w.center_y < vy + vh - EDGE;

  if (section?.steps?.some((st) => st.windows?.length)) {
    return bubbleMode({ root, svg, steps: section.steps, exists, inView, mid: vx + vw / 2 });
  }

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

/**
 * Step mode: each step's `windows` light up together and each pops a speech bubble.
 * Window picks are made once, so a step shows the same windows every time it comes back.
 */
function bubbleMode({ root, svg, steps, exists, inView, mid }) {
  root.classed("townscape--bubbles", true);
  const taken = new Set(steps.flatMap((st) => (st.windows ?? []).map((e) => e.window)).filter(Boolean));
  const free = (w) => exists(w.window_id) && inView(w) && !taken.has(w.window_id);
  // Two pools, left and right half, so a step's bubbles sit on opposite sides
  const pools = [
    d3.shuffle(allWindows.filter((w) => free(w) && w.center_x < mid)),
    d3.shuffle(allWindows.filter((w) => free(w) && w.center_x >= mid)),
  ];

  const layer = root.append("div").attr("class", "townscape__bubbles");
  const stepBubbles = steps.map((st, si) =>
    (st.windows ?? []).map((entry, k) => {
      if (entry.window && !exists(entry.window)) console.warn(`townscape: no window "${entry.window}"`);
      const w = entry.window && exists(entry.window) ? byId.get(entry.window) : pools[k % 2].shift() ?? pools[(k + 1) % 2].shift();
      if (!w) return null;
      const el = layer
        .append("div")
        .attr("class", "window-bubble")
        .attr("data-step", si)
        .attr("aria-hidden", "true")
        .style("--d", `${k * 0.18}s`);
      if (entry.title) el.append("p").attr("class", "window-bubble__title").text(entry.title);
      renderBlocks(el.append("div").attr("class", "window-bubble__body"), entry.blocks);
      return { el, rect: svg.select(`#${w.window_id}`) };
    }).filter(Boolean)
  );

  const rings = svg.append("g").attr("class", "townscape__rings").attr("aria-hidden", "true");
  let active = -1;

  // Bubble sits above its window (below if there's no room), kept inside the frame;
  // the tail stays over the window. If it would cover a bubble already placed, it tries the
  // other side of its window, then moves clear of that bubble.
  function place() {
    const box = root.node().getBoundingClientRect();
    const PAD = 10;
    const GAP = 18;
    const placed = [];
    const QUOTE = 26; // the quotation mark sticks out above each bubble
    const hits = (b) =>
      placed.find(
        (o) => b.left < o.left + o.w + 6 && o.left < b.left + b.w + 6 && b.top - QUOTE < o.top + o.h + 6 && o.top - QUOTE < b.top + b.h + 6
      );
    (stepBubbles[active] ?? []).forEach(({ el, rect }) => {
      const r = rect.node().getBoundingClientRect();
      const cx = r.left + r.width / 2 - box.left;
      const node = el.node();
      const bw = node.offsetWidth;
      const bh = node.offsetHeight;
      const left = Math.max(PAD, Math.min(cx - bw / 2, box.width - bw - PAD));
      const above = r.top - box.top - GAP - bh;
      const under = r.bottom - box.top + GAP;
      let below = above < PAD;
      let top = below ? under : above;
      const b = { left, top, w: bw, h: bh };
      let other = hits(b);
      if (other) {
        b.top = below ? above : under;
        if (b.top >= PAD && !hits(b)) {
          below = !below;
          top = b.top;
        } else {
          // move off the other bubble, on the side away from it
          top = below ? other.top + other.h + QUOTE + 8 : Math.max(PAD, other.top - bh - QUOTE - 8);
          b.top = top;
          if (hits(b)) top = other.top + other.h + QUOTE + 8;
        }
      }
      placed.push({ left, top, w: bw, h: bh });
      el.classed("is-below", below)
        .style("left", `${left}px`)
        .style("top", `${top}px`)
        .style("--tail", `${Math.max(22, Math.min(cx - left, bw - 22))}px`);
    });
  }

  function update(step, index) {
    if (index === active) return;
    active = index;
    layer.selectAll(".window-bubble").classed("is-shown", false).attr("aria-hidden", "true");
    svg.selectAll(".window.is-hood").classed("is-hood", false);
    rings.selectAll("*").remove();

    (stepBubbles[index] ?? []).forEach(({ el, rect }) => {
      el.classed("is-shown", true).attr("aria-hidden", null);
      rect.classed("is-hood", true);
      const b = rect.node().getBBox();
      rings
        .append("circle")
        .attr("class", "townscape__ring")
        .attr("cx", b.x + b.width / 2)
        .attr("cy", b.y + b.height / 2)
        .attr("r", Math.max(b.width, b.height) * 0.9);
    });
    place();
  }

  const ro = new ResizeObserver(place);
  ro.observe(root.node());

  return {
    update,
    resize: place,
    destroy() {
      ro.disconnect();
    },
  };
}
