import * as d3 from "d3";
// selection.transition() is added by d3-transition as a side effect; d3 is marked side-effect free,
// so the production build drops it unless it's imported directly
import "d3-transition";
import { chapters } from "./content/chapters.js";
import { renderSection } from "./sections.js";
import { titleHtml, plainTitle } from "./richtext.js";
import { observeSteps } from "./scrolly.js";
import { renderBackdrop } from "./graphics/backdrop.js";
import "./styles/main.css";

// One colour per chapter (cycled); see the palette in src/styles/main.css
const chapterColors = ["--tomato", "--sky", "--sun", "--sage", "--lavender", "--orange", "--pink", "--teal"];
const chapterColor = (i) => `var(${chapterColors[i % chapterColors.length]})`;

const story = d3.select("#story");
const instances = [];

// ---- Render chapters & sections from config --------------------------------
chapters.forEach((chapter, i) => {
  if (chapter.transition) {
    const row = story.append("div").attr("class", "transition-row").style("--accent", chapterColor(i));
    const art = chapter.transitionArt;
    if (art) {
      row.classed(`has-art transition-row--${art.side === "right" ? "right" : "left"}`, true);
      row.append("img").attr("class", "transition-row__art").attr("src", art.src).attr("alt", "").attr("aria-hidden", "true");
    }
    row.append("p").attr("class", ["transition", chapter.transitionClass].filter(Boolean).join(" ")).text(chapter.transition);
  }

  const chapterEl = story
    .append("section")
    .attr("class", "chapter")
    .attr("id", chapter.id)
    .style("--accent", chapterColor(i));
  if (chapter.backdrop) renderBackdrop(chapterEl, chapter.backdrop);
  const header = chapterEl.append("header").attr("class", "chapter__header");
  header.append("span").attr("class", "chapter__number").text(String(i + 1).padStart(2, "0"));
  header.append("h2").attr("class", "chapter__title").html(titleHtml(chapter.title));

  chapter.sections.forEach((section) => {
    const { graphic } = renderSection(chapterEl, { hoodTitle: plainTitle(chapter.title), ...section });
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
  .attr("title", (d) => plainTitle(d.title))
  .style("--accent", (_, i) => chapterColor(i))
  .text((_, i) => i + 1);

observeSteps(d3.selectAll(".chapter").nodes(), {
  offset: 0.5,
  onEnter(_, index) {
    links.classed("is-active", (_, i) => i === index);
  },
});

// ---- Scroll progress bar ---------------------------------------------------
const progressBar = document.querySelector(".scroll-progress span");
let progressFrame;
function updateProgress() {
  progressFrame = null;
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}
addEventListener("scroll", () => (progressFrame ??= requestAnimationFrame(updateProgress)), { passive: true });
updateProgress();

// ---- Resize ---------------------------------------------------------------
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => instances.forEach((g) => g.resize?.()), 150);
});
