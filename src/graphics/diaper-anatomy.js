import * as d3 from "d3";
import diaperSvg from "../assets/illustrations/diaper-open.svg?raw";

/**
 * Open diaper with one-word labels pointing at its features.
 *
 * Section options:
 *   features  [{ id, label, at: [x, y] }]  `at` is a point in diaper-open.svg's coordinates
 *             (viewBox 0 0 460 470). Defaults to FEATURES below.
 * Step options:
 *   features  ids to bring forward at that step; omit to show every label equally.
 */
const FEATURES = [
  { id: "super-convenient", label: "Super Convenient", at: [46, 115] },
  { id: "comfortable", label: "Comfortable", at: [322, 101] },
  { id: "absorbent", label: "Absorbent", at: [258, 230] },
  { id: "leakproof", label: "Leakproof", at: [147, 290] },
  { id: "soft", label: "Soft", at: [150, 420] },
];

const DIAPER = { w: 460, h: 470 };

// Where the diaper and each label go, for wide and for tall containers
const LAYOUTS = {
  wide: {
    view: [1000, 600],
    diaper: { x: 226, y: 20, s: 1.19 },
    font: 26,
    labels: {
      refastenable: [130, 140],
      leakproof: [120, 340],
      soft: [140, 520],
      stretchy: [870, 150],
      absorbent: [880, 360],
    },
  },
  square: {
    view: [840, 780],
    diaper: { x: 132, y: 92, s: 1.25 },
    font: 28,
    labels: {
      refastenable: [150, 52],
      stretchy: [740, 200],
      leakproof: [110, 440],
      absorbent: [730, 470],
      soft: [230, 735],
    },
  },
  tall: {
    view: [600, 820],
    diaper: { x: 24, y: 130, s: 1.2 },
    font: 30,
    labels: {
      refastenable: [130, 60],
      stretchy: [470, 60],
      leakproof: [100, 770],
      soft: [300, 790],
      absorbent: [500, 770],
    },
  },
};

const diaperMarkup = diaperSvg.replace(/<\?xml[^>]*>\s*/, "");

export function diaperAnatomyGraphic(container, { section } = {}) {
  const features = section?.features ?? FEATURES;
  const svg = container
    .append("svg")
    .attr("class", "anatomy")
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .attr("aria-label", `An open diaper. Features: ${features.map((f) => f.label).join(", ")}`);

  const diaperG = svg.append("g").attr("class", "anatomy__diaper");
  diaperG.html(diaperMarkup);
  const inner = diaperG.select("svg").attr("width", DIAPER.w).attr("height", DIAPER.h).attr("aria-hidden", "true");
  const leadersG = svg.append("g").attr("class", "anatomy__leaders");
  const labelsG = svg.append("g").attr("class", "anatomy__labels");

  let layoutKey;
  let active = null;

  function draw() {
    const { width, height } = container.node().getBoundingClientRect();
    const ratio = width > 0 && height > 0 ? width / height : 1.6;
    const key = ratio < 0.8 ? "tall" : ratio < 1.35 ? "square" : "wide";
    if (key === layoutKey) return;
    layoutKey = key;
    const L = LAYOUTS[key];
    svg.attr("viewBox", `0 0 ${L.view[0]} ${L.view[1]}`);
    inner.attr("x", L.diaper.x).attr("y", L.diaper.y).attr("width", DIAPER.w * L.diaper.s).attr("height", DIAPER.h * L.diaper.s);

    const anchor = (f) => [L.diaper.x + f.at[0] * L.diaper.s, L.diaper.y + f.at[1] * L.diaper.s];

    // Labels first, so the leader lines can stop at their edges
    const labels = labelsG
      .selectAll("g")
      .data(features, (f) => f.id)
      .join((enter) => {
        const g = enter.append("g").attr("class", "anatomy__label");
        g.append("rect");
        g.append("text").attr("text-anchor", "middle").attr("dominant-baseline", "central");
        return g;
      })
      .attr("transform", (f) => `translate(${L.labels[f.id] ?? anchor(f)})`);
    labels.select("text").style("font-size", `${L.font}px`).text((f) => f.label);
    labels.each(function (f) {
      const g = d3.select(this);
      const text = g.select("text").node();
      let w;
      try {
        w = text.getComputedTextLength();
      } catch {
        w = 0;
      }
      if (!w) w = f.label.length * L.font * 0.58;
      f._box = { w: w + L.font * 1.1, h: L.font * 1.7 };
      g.select("rect")
        .attr("x", -f._box.w / 2)
        .attr("y", -f._box.h / 2)
        .attr("width", f._box.w)
        .attr("height", f._box.h)
        .attr("rx", f._box.h / 2);
    });

    leadersG
      .selectAll("g")
      .data(features, (f) => f.id)
      .join((enter) => {
        const g = enter.append("g").attr("class", "anatomy__leader");
        g.append("path");
        g.append("circle").attr("r", 7);
        return g;
      })
      .each(function (f) {
        const [lx, ly] = L.labels[f.id] ?? anchor(f);
        const [ax, ay] = anchor(f);
        // leave the label from the side that faces the anchor
        const dx = ax - lx;
        const dy = ay - ly;
        const horizontal = Math.abs(dx) / (f._box.w / 2) > Math.abs(dy) / (f._box.h / 2);
        const sx = horizontal ? lx + Math.sign(dx) * (f._box.w / 2 + 4) : lx;
        const sy = horizontal ? ly : ly + Math.sign(dy) * (f._box.h / 2 + 4);
        // a gentle hand-drawn bow
        const mx = (sx + ax) / 2 - (ay - sy) * 0.15;
        const my = (sy + ay) / 2 + (ax - sx) * 0.15;
        const g = d3.select(this);
        g.select("path").attr("d", `M${sx},${sy} Q${mx},${my} ${ax},${ay}`);
        g.select("circle").attr("cx", ax).attr("cy", ay);
      });

    applyActive();
  }

  function applyActive() {
    const on = (f) => !active || active.has(f.id);
    svg.classed("is-focused", !!active);
    labelsG.selectAll(".anatomy__label").classed("is-active", on);
    leadersG.selectAll(".anatomy__leader").classed("is-active", on);
  }

  draw();
  // the container may not have its final size yet on the first call
  requestAnimationFrame(() => {
    layoutKey = null;
    draw();
  });

  return {
    update(step) {
      active = step?.features?.length ? new Set(step.features) : null;
      applyActive();
    },
    resize() {
      draw();
    },
  };
}

diaperAnatomyGraphic.demoSteps = [
  { text: "All features" },
  { text: "Absorbent", features: ["absorbent"] },
  { text: "Comfort", features: ["stretchy", "soft", "refastenable"] },
  { text: "Leakproof", features: ["leakproof"] },
];
