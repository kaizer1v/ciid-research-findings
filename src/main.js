import * as d3 from "d3";
import { chapters } from "./content/chapters.js";
import { graphics } from "./graphics/index.js";
import { observeSteps } from "./scrolly.js";
import "./styles/main.css";

const story = d3.select("#story");
const instances = [];

// ---- Render chapters & sections from config --------------------------------
chapters.forEach((chapter) => {
  const chapterEl = story.append("section").attr("class", "chapter").attr("id", chapter.id);
  chapterEl.append("h2").attr("class", "chapter__title").text(chapter.title);

  chapter.sections.forEach((section) => {
    if (section.type === "text") renderText(chapterEl, section);
    else if (section.type === "scrolly") renderScrolly(chapterEl, section);
    else console.warn(`Unknown section type "${section.type}" in ${section.id}`);
  });
});

function renderText(parent, section) {
  const el = parent.append("div").attr("class", "section section--text").attr("id", section.id);
  if (section.heading) el.append("h3").text(section.heading);
  el.selectAll("p").data(section.paragraphs ?? []).join("p").text((d) => d);
}

function renderScrolly(parent, section) {
  const el = parent.append("div").attr("class", "section scrolly").attr("id", section.id);
  const graphicEl = el.append("figure").attr("class", "scrolly__graphic");
  const stepsEl = el.append("div").attr("class", "scrolly__steps");

  const steps = stepsEl
    .selectAll(".step")
    .data(section.steps)
    .join("div")
    .attr("class", "step")
    .attr("data-index", (_, i) => i);
  steps.append("div").attr("class", "step__card").text((d) => d.text);

  const factory = graphics[section.graphic];
  if (!factory) {
    graphicEl.append("p").text(`Missing graphic: "${section.graphic}"`);
    return;
  }
  const graphic = factory(graphicEl);
  instances.push(graphic);

  observeSteps(steps.nodes(), {
    offset: 0.6,
    onEnter(node, index) {
      steps.classed("is-active", (_, i) => i === index);
      graphic.update(section.steps[index], index);
    },
  });
}

// ---- Chapter progress nav ---------------------------------------------------
const nav = d3.select(".progress");
const links = nav
  .selectAll("a")
  .data(chapters)
  .join("a")
  .attr("href", (d) => `#${d.id}`)
  .attr("title", (d) => d.title)
  .text((_, i) => i + 1);

observeSteps(d3.selectAll(".chapter").nodes(), {
  offset: 0.5,
  onEnter(_, index) {
    links.classed("is-active", (_, i) => i === index);
  },
});

// ---- Resize ---------------------------------------------------------------
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => instances.forEach((g) => g.resize?.()), 150);
});
