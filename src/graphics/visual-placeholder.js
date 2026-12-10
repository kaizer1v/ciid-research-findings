/**
 * Stand-in for a section's visualisation until the real d3 graphic is built.
 * Shows what the visual should be (section.visual) and the active step's hint (step.visual).
 */
export function visualPlaceholder(container, { section, key } = {}) {
  const box = container.append("div").attr("class", "viz-placeholder");
  box.append("span").attr("class", "viz-placeholder__tag").text(`Visualisation · ${key ?? section?.graphic ?? ""}`);
  box.append("p").attr("class", "viz-placeholder__desc").text(section?.visual ?? "Visual to be added.");
  const stepLine = box.append("p").attr("class", "viz-placeholder__step");

  return {
    update(step, index) {
      stepLine.text(`Step ${index + 1}${step.visual ? ` — ${step.visual}` : ""}`);
    },
  };
}

visualPlaceholder.demoSteps = [{ text: "Step one" }, { text: "Step two", visual: "a per-step hint" }];
