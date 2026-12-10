import { graphics } from "./graphics/index.js";
import { observeSteps } from "./scrolly.js";
import { md, stepHtml } from "./richtext.js";
import { hoodButton } from "./hood.js";

/**
 * Section renderers, shared by the main story (src/main.js) and the playground.
 * Each returns { graphic?, destroy() }.
 */

export function renderText(parent, section) {
  const el = parent.append("div").attr("class", "section section--text").attr("id", section.id);
  if (section.heading) el.append("h3").text(section.heading);
  el.selectAll("p").data(section.paragraphs ?? []).join("p").html((d) => md(d));
  if (section.underTheHood) hoodButton(el, section.hoodTitle ?? section.heading, section.underTheHood);
  return { destroy: () => el.remove() };
}

/**
 * @param parent   d3 selection to append into
 * @param section  { id, graphic, visual?, steps, underTheHood?, hoodTitle? }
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
  steps
    .append("div")
    .attr("class", (d) => `step__card${d.note ? " step__card--note" : ""}`)
    .html(stepHtml);

  // "Under the hood" button sits on the pinned graphic, so it's reachable throughout the section
  if (section.underTheHood) {
    hoodButton(graphicEl.append("div").attr("class", "scrolly__hood"), section.hoodTitle, section.underTheHood);
  }

  const vizEl = graphicEl.append("div").attr("class", "scrolly__viz");
  if (!factory) {
    vizEl.append("p").text(`Missing graphic: "${section.graphic}"`);
    return { destroy: () => el.remove() };
  }

  const graphic = factory(vizEl, { section, key: section.graphic });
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

/**
 * Full-width graphic with no step cards.
 * @param section  { id, graphic, aspectRatio?, mobileAspectRatio?, underTheHood?, hoodTitle?, ...graphic options }
 */
export function renderFigure(parent, section, factory = graphics[section.graphic]) {
  const el = parent.append("div").attr("class", "section figure-section").attr("id", section.id);
  const figureEl = el
    .append("figure")
    .attr("class", "figure-section__graphic")
    .style("--ar", section.aspectRatio ?? null)
    .style("--ar-mobile", section.mobileAspectRatio ?? null);

  if (section.underTheHood) {
    hoodButton(figureEl.append("div").attr("class", "scrolly__hood"), section.hoodTitle, section.underTheHood);
  }

  const vizEl = figureEl.append("div").attr("class", "scrolly__viz");
  if (!factory) {
    vizEl.append("p").text(`Missing graphic: "${section.graphic}"`);
    return { destroy: () => el.remove() };
  }

  const graphic = factory(vizEl, { section, key: section.graphic });
  graphic.update?.(section.steps?.[0] ?? {}, 0);
  return { graphic, destroy: () => el.remove() };
}

export function renderSection(parent, section) {
  if (section.type === "text") return renderText(parent, section);
  if (section.type === "scrolly") return renderScrolly(parent, section);
  if (section.type === "figure") return renderFigure(parent, section);
  console.warn(`Unknown section type "${section.type}" in ${section.id}`);
  return { destroy() {} };
}
