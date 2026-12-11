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

  // stepEls lets a graphic bring a step into view itself (e.g. the video, as it plays)
  const graphic = factory(vizEl, { section, key: section.graphic, stepEls: steps.nodes() });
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

/**
 * All step cards side by side (no graphic). The cards slide in when the section comes into view:
 * by default the first from the left, the last from the right and the ones between from the bottom.
 * A step can choose its own with `enter: "left" | "right" | "bottom"`.
 * @param section  { id, steps, underTheHood?, hoodTitle? }
 */
export function renderCards(parent, section) {
  const bubbles = section.layout === "bubbles";
  const el = parent
    .append("div")
    .attr("class", `section cards-section${bubbles ? " cards-section--bubbles" : ""}`)
    .attr("id", section.id);
  const n = section.steps.length;
  // Bubbles alternate sides like a conversation, so each one slides in from its own side
  const enterFrom = (d, i) =>
    d.enter ?? (bubbles ? (i % 2 ? "right" : "left") : i === 0 ? "left" : i === n - 1 && n > 1 ? "right" : "bottom");

  const cards = el
    .append("ol")
    .attr("class", "cards")
    .selectAll("li")
    .data(section.steps)
    .join("li")
    .attr("class", (d, i) => `cards__item cards__item--from-${enterFrom(d, i)}${bubbles && d.image ? " has-art" : ""}`)
    .style("--i", (_, i) => i);
  cards
    .append("div")
    .attr("class", (d) => `step__card${d.note ? " step__card--note" : ""}`)
    .html((d, i) => (bubbles ? "" : `<span class="cards__number" aria-hidden="true">${i + 1}</span>`) + stepHtml(d));

  // Bubbles: a step's `image` sits in the open space beside its bubble (decorative)
  if (bubbles) {
    cards
      .filter((d) => d.image)
      .append("img")
      .attr("class", "cards__art")
      .attr("src", (d) => d.image.src ?? d.image)
      .attr("alt", (d) => d.image.alt ?? "")
      .attr("loading", "lazy");
  }

  if (section.underTheHood) {
    hoodButton(el.append("div").attr("class", "cards__hood"), section.hoodTitle, section.underTheHood);
  }

  // Slide in on arrival; reset once the section is fully out of view so it plays again next time
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) el.classed("is-in", true);
        else if (!e.isIntersecting) el.classed("is-in", false);
      });
    },
    { threshold: [0, 0.35] }
  );
  io.observe(el.node());

  return {
    destroy() {
      io.disconnect();
      el.remove();
    },
  };
}

export function renderSection(parent, section) {
  if (section.type === "cards") return renderCards(parent, section);
  if (section.type === "text") return renderText(parent, section);
  if (section.type === "scrolly") return renderScrolly(parent, section);
  if (section.type === "figure") return renderFigure(parent, section);
  console.warn(`Unknown section type "${section.type}" in ${section.id}`);
  return { destroy() {} };
}
