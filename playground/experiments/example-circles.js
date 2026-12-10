import * as d3 from "d3";

/**
 * Example experiment. Any file in playground/experiments/ shows up in the playground.
 *
 * Export:
 *   default  graphic factory: (container) => ({ update(step, index), resize?() })
 *   steps    array of step objects to drive it (optional; defaults to one empty step)
 *   title    label in the sidebar (optional; defaults to the file name)
 *
 * When it's ready for the story, move it to src/graphics/ and register it there.
 */
export const title = "Example: circles";

export const steps = [
  { text: "Scattered", layout: "random" },
  { text: "Grid", layout: "grid" },
  { text: "Circle", layout: "ring" },
];

export default function circles(container) {
  const svg = container.append("svg").attr("class", "graphic-svg");
  const n = 40;
  const nodes = d3.range(n).map((i) => ({ i, rx: Math.random(), ry: Math.random() }));
  let layout = "random";

  function positions(width, height) {
    const cols = Math.ceil(Math.sqrt(n));
    const r = Math.min(width, height) * 0.35;
    return nodes.map((d) => {
      if (layout === "grid") {
        return [((d.i % cols) + 0.5) * (width / cols), (Math.floor(d.i / cols) + 0.5) * (height / cols)];
      }
      if (layout === "ring") {
        const a = (d.i / n) * 2 * Math.PI;
        return [width / 2 + r * Math.cos(a), height / 2 + r * Math.sin(a)];
      }
      return [d.rx * width, d.ry * height];
    });
  }

  function render(duration = 750) {
    const { width, height } = container.node().getBoundingClientRect();
    svg.attr("width", width).attr("height", height);
    const pos = positions(width, height);
    svg
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 6)
      .attr("fill", "var(--accent)")
      .transition()
      .duration(duration)
      .attr("cx", (d) => pos[d.i][0])
      .attr("cy", (d) => pos[d.i][1]);
  }

  render(0);

  return {
    update(step) {
      layout = step.layout ?? "random";
      render();
    },
    resize() {
      render(0);
    },
  };
}
