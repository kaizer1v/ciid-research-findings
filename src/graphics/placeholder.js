import * as d3 from "d3";

/**
 * Placeholder graphic: a bar chart with dummy data that changes per step.
 * Replace with real graphics; keep the same { update, resize } interface.
 */
const DATA = {
  a: [4, 8, 15, 16, 23],
  b: [23, 16, 15, 8, 4],
  c: [10, 10, 10, 10, 10],
};

export function placeholderGraphic(container) {
  const margin = { top: 24, right: 16, bottom: 32, left: 40 };
  const svg = container.append("svg").attr("class", "graphic-svg");
  const g = svg.append("g");
  const xAxis = g.append("g").attr("class", "axis axis--x");
  const yAxis = g.append("g").attr("class", "axis axis--y");
  const label = svg.append("text").attr("class", "graphic-label").attr("x", 12).attr("y", 18);

  let current = { step: { state: "a" }, index: 0 };

  function render(duration = 600) {
    const { width, height } = container.node().getBoundingClientRect();
    const w = Math.max(0, width - margin.left - margin.right);
    const h = Math.max(0, height - margin.top - margin.bottom);
    svg.attr("width", width).attr("height", height);
    g.attr("transform", `translate(${margin.left},${margin.top})`);

    const values = DATA[current.step.state] ?? DATA.a;
    const x = d3.scaleBand().domain(d3.range(values.length)).range([0, w]).padding(0.2);
    const y = d3.scaleLinear().domain([0, 25]).range([h, 0]);

    xAxis.attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).tickFormat((i) => `Item ${i + 1}`));
    yAxis.call(d3.axisLeft(y).ticks(5));
    label.text(`Placeholder graphic · step ${current.index + 1}`);

    g.selectAll("rect.bar")
      .data(values)
      .join("rect")
      .attr("class", "bar")
      .attr("x", (_, i) => x(i))
      .attr("width", x.bandwidth())
      .transition()
      .duration(duration)
      .attr("y", (d) => y(d))
      .attr("height", (d) => h - y(d));
  }

  render(0);

  return {
    update(step, index) {
      current = { step, index };
      render();
    },
    resize() {
      render(0);
    },
  };
}

// Optional: steps the playground uses when previewing this graphic on its own.
placeholderGraphic.demoSteps = [
  { text: "Ascending", state: "a" },
  { text: "Descending", state: "b" },
  { text: "Flat", state: "c" },
];
