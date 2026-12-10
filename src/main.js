import * as d3 from "d3";
import { chapters } from "./content/chapters.js";
import { renderSection } from "./sections.js";
import { observeSteps } from "./scrolly.js";
import "./styles/main.css";

const story = d3.select("#story");
const instances = [];

// ---- Render chapters & sections from config --------------------------------
chapters.forEach((chapter) => {
  const chapterEl = story.append("section").attr("class", "chapter").attr("id", chapter.id);
  chapterEl.append("h2").attr("class", "chapter__title").text(chapter.title);

  chapter.sections.forEach((section) => {
    const { graphic } = renderSection(chapterEl, section);
    if (graphic) instances.push(graphic);
  });
});

// ---- Chapter progress nav ---------------------------------------------------
const links = d3
  .select(".progress")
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
