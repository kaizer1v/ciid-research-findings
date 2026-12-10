import { graphics } from "./graphics/index.js";
import { observeSteps } from "./scrolly.js";

/**
 * Section renderers, shared by the main story (src/main.js) and the playground.
 * Each returns { graphic?, destroy() }.
 */

export function renderText(parent, section) {
  const el = parent.append("div").attr("class", "section section--text").attr("id", section.id);
  if (section.heading) el.append("h3").text(section.heading);
  el.selectAll("p").data(section.paragraphs ?? []).join("p").text((d) => d);
  return { destroy: () => el.remove() };
}

/**
 * @param parent   d3 selection to append into
 * @param section  { id, graphic, steps }
 * @param factory  optional graphic factory; defaults to graphics[section.graphic]
 */
export function renderScrolly(parent, section, factory = graphics[section.graphic]) {
  const el = parent.append("div").attr("class", "section scrolly").attr("id", section.id);
  const graphicEl = el.append("figure").attr("class", "scrolly__graphic");
  const stepsEl = el.append("div").attr("class", "scrolly__steps");

  const steps = stepsEl
    .selectAll(".step")
    .data(section.steps)
    .join("div")
    .attr("class", "step")
    .attr("data-index", (_, i) => i);
  steps.append("div").attr("class", "step__card").text((d) => d.text ?? "");

  if (!factory) {
    graphicEl.append("p").text(`Missing graphic: "${section.graphic}"`);
    return { destroy: () => el.remove() };
  }

  const graphic = factory(graphicEl);
  const stopObserving = observeSteps(steps.nodes(), {
    offset: 0.6,
    onEnter(_, index) {
      steps.classed("is-active", (_, i) => i === index);
      graphic.update(section.steps[index], index);
    },
  });

  return {
    graphic,
    destroy() {
      stopObserving();
      el.remove();
    },
  };
}

export function renderSection(parent, section) {
  if (section.type === "text") return renderText(parent, section);
  if (section.type === "scrolly") return renderScrolly(parent, section);
  console.warn(`Unknown section type "${section.type}" in ${section.id}`);
  return { destroy() {} };
}
