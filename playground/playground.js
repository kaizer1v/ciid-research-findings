import * as d3 from "d3";
import { chapters } from "../src/content/chapters.js";
import { graphics } from "../src/graphics/index.js";
import { renderScrolly, renderFigure } from "../src/sections.js";
import { hoodButton } from "../src/hood.js";
import { stepHtml, plainTitle } from "../src/richtext.js";
import "../src/styles/main.css";
import "./playground.css";

// ---- Collect everything that can be previewed ------------------------------
const experimentModules = import.meta.glob("./experiments/*.js", { eager: true });

const entries = [
  // Scrolly sections exactly as defined in the story config
  ...chapters.flatMap((ch, i) =>
    ch.sections
      .filter((s) => s.type === "scrolly" || s.type === "figure")
      .map((s) => ({
        id: `section:${s.id}`,
        group: "Sections",
        label: `${i + 1}. ${plainTitle(ch.title)}`,
        key: s.graphic,
        factory: graphics[s.graphic],
        steps: s.steps?.length ? s.steps : [{}],
        section: { hoodTitle: plainTitle(ch.title), ...s },
      }))
  ),
  // Every registered graphic, with its optional demoSteps
  ...Object.entries(graphics).map(([key, factory]) => ({
    id: `graphic:${key}`,
    group: "Graphics",
    label: key,
    key,
    factory,
    steps: factory.demoSteps ?? [{ text: "Default" }],
  })),
  // Scratch experiments in playground/experiments/
  ...Object.entries(experimentModules).map(([path, mod]) => {
    const name = path.split("/").pop().replace(/\.js$/, "");
    return {
      id: `experiment:${name}`,
      group: "Experiments",
      label: mod.title ?? name,
      key: name,
      factory: mod.default,
      steps: mod.steps ?? [{ text: "Default" }],
    };
  }),
];

// ---- State (kept in the URL hash so reloads/HMR keep your place) -----------
const params = new URLSearchParams(location.hash.slice(1));
const state = {
  id: entries.some((e) => e.id === params.get("id")) ? params.get("id") : entries[0]?.id,
  step: Number(params.get("step")) || 0,
  mode: params.get("mode") === "scroll" ? "scroll" : "step",
  size: params.get("size") || "960x600",
};

function saveState() {
  const p = new URLSearchParams({ id: state.id, step: state.step, mode: state.mode, size: state.size });
  history.replaceState(null, "", `#${p}`);
}

// ---- Sidebar ---------------------------------------------------------------
const list = d3.select("#pg-list");
d3.groups(entries, (e) => e.group).forEach(([group, items]) => {
  list.append("h2").attr("class", "pg-list__group").text(group);
  list
    .append("ul")
    .selectAll("li")
    .data(items)
    .join("li")
    .append("a")
    .attr("href", "#")
    .attr("data-id", (d) => d.id)
    .text((d) => d.label)
    .on("click", (event, d) => {
      event.preventDefault();
      state.id = d.id;
      state.step = 0;
      mount();
    });
});

// ---- Mounting --------------------------------------------------------------
const stage = d3.select("#pg-stage");
const scrollHost = d3.select("#pg-scroll");
let current = null; // { entry, graphic, destroy }

function entry() {
  return entries.find((e) => e.id === state.id);
}

function mount() {
  current?.destroy();
  current = null;
  stage.html("");
  scrollHost.html("");
  d3.select("#pg-hood").html("");

  const e = entry();
  d3.select("body").attr("data-mode", state.mode);
  d3.selectAll("[data-mode]").classed("is-active", function () {
    return this.dataset.mode === state.mode;
  });
  list.selectAll("a").classed("is-active", (d) => d.id === state.id);
  if (!e) return;

  if (!e.factory) {
    stage.append("p").attr("class", "pg-error").text(`No graphic factory found for ${e.label}`);
    return;
  }

  try {
    if (state.mode === "scroll") {
      const section = e.section ?? { graphic: e.key, steps: e.steps };
      const render = section.type === "figure" ? renderFigure : renderScrolly;
      current = render(scrollHost, { ...section, id: "pg-scrolly" }, e.factory);
    } else {
      applySize();
      const graphic = e.factory(stage, { section: e.section, key: e.key });
      if (e.section?.underTheHood) hoodButton(d3.select("#pg-hood"), e.section.hoodTitle, e.section.underTheHood);
      current = { graphic, destroy: () => stage.html("") };
      state.step = Math.min(state.step, e.steps.length - 1);
      renderStepControls();
      goTo(state.step);
    }
  } catch (err) {
    console.error(err);
    (state.mode === "scroll" ? scrollHost : stage).append("pre").attr("class", "pg-error").text(err.stack);
  }
  saveState();
}

// ---- Step mode -------------------------------------------------------------
function renderStepControls() {
  const e = entry();
  d3.select("#pg-steps")
    .selectAll("button")
    .data(e.steps)
    .join("button")
    .attr("title", (d) => d.text ?? "")
    .text((_, i) => i + 1)
    .on("click", (_, d) => goTo(e.steps.indexOf(d)));
}

function goTo(index) {
  const e = entry();
  if (!current?.graphic || !e) return;
  state.step = Math.max(0, Math.min(index, e.steps.length - 1));
  const step = e.steps[state.step];
  try {
    current.graphic.update(step, state.step);
  } catch (err) {
    console.error(err);
  }
  d3.select("#pg-steps").selectAll("button").classed("is-active", (_, i) => i === state.step);
  d3.select("#pg-step-text").html(stepHtml(step));
  d3.select("#pg-step-json").text(JSON.stringify(step, null, 2));
  saveState();
}

function applySize() {
  const [w, h] = state.size.split("x").map(Number);
  stage.style("width", `${w}px`).style("height", `${h}px`);
  d3.selectAll("[data-size]").classed("is-active", function () {
    return this.dataset.size === state.size;
  });
}

// The stage is user-resizable (drag the corner); tell the graphic when it changes.
let resizeTimer;
new ResizeObserver(([obs]) => {
  const { width, height } = obs.contentRect;
  d3.select("#pg-size").text(`${Math.round(width)} × ${Math.round(height)}`);
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => current?.graphic?.resize?.(), 100);
}).observe(stage.node());

// ---- Toolbar & keyboard ----------------------------------------------------
d3.selectAll("[data-mode]").on("click", function () {
  state.mode = this.dataset.mode;
  mount();
});
d3.selectAll("[data-size]").on("click", function () {
  state.size = this.dataset.size;
  applySize();
  saveState();
});
d3.select("#pg-prev").on("click", () => goTo(state.step - 1));
d3.select("#pg-next").on("click", () => goTo(state.step + 1));
d3.select("#pg-replay").on("click", () => {
  state.step = 0;
  mount();
});

window.addEventListener("keydown", (event) => {
  if (state.mode !== "step" || event.target.closest("input, textarea")) return;
  if (event.key === "ArrowRight") goTo(state.step + 1);
  else if (event.key === "ArrowLeft") goTo(state.step - 1);
  else if (event.key.toLowerCase() === "r") {
    state.step = 0;
    mount();
  }
});

mount();
