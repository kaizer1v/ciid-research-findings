import * as d3 from "d3";

/**
 * Subtle backdrop for a whole chapter: images scattered faintly at random behind its content.
 * Set on a chapter in src/content/chapters.js:
 *
 *   backdrop: [{ src, width? }]
 *     src    image URL (import it, e.g. `import map from "../assets/illustrations/italy.svg"`)
 *     width  share of the chapter's width (0–1), default 0.3
 *
 * Each image gets its own band of the chapter's height, and the images alternate sides from a
 * random start, so they spread out instead of piling up. Positions are in % of the chapter,
 * so they follow resizes; they change on every page load.
 */
export function renderBackdrop(chapterEl, images) {
  chapterEl.classed("has-backdrop", true);
  const layer = chapterEl.insert("div", ":first-child").attr("class", "backdrop").attr("aria-hidden", "true");
  const n = images.length;
  const firstSide = Math.random() < 0.5 ? 0 : 1;
  const rand = (a, b) => a + Math.random() * (b - a);

  layer
    .selectAll(".backdrop__frame")
    .data(images)
    .join("figure")
    .attr("class", "backdrop__frame")
    .each(function (d, i) {
      const width = (d.width ?? 0.3) * 100;
      const onLeft = (i + firstSide) % 2 === 0;
      const inset = rand(2, 10); // from the left or the right edge, so narrow screens don't overflow
      const top = ((i + rand(0.1, 0.55)) / n) * 100;
      d3.select(this)
        .style(onLeft ? "left" : "right", `${inset.toFixed(1)}%`)
        .style("top", `${top.toFixed(1)}%`)
        .style("width", `${width}%`)
        .style("--tilt", `${rand(-7, 7).toFixed(1)}deg`)
        .append("img")
        .attr("src", d.src)
        .attr("alt", "");
    });
}
