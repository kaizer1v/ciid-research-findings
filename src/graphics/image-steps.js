/**
 * Shows one image per step, cross-fading between them as the reader scrolls.
 *
 * Step options:
 *   image  URL of the image for that step (import it in chapters.js), or { src, alt }.
 *          A step without an image keeps showing the previous step's image.
 * Images are decorative by default (alt=""): the step text carries the meaning.
 */
export function imageStepsGraphic(container, { section } = {}) {
  const steps = section?.steps ?? [];
  const asImage = (img) => (typeof img === "string" ? { src: img, alt: "" } : img);

  // One frame per distinct image, all stacked; only the active one is visible
  const images = [];
  const stepToImage = [];
  let current = -1;
  steps.forEach((step) => {
    if (step.image) {
      const img = asImage(step.image);
      let i = images.findIndex((d) => d.src === img.src);
      if (i < 0) i = images.push(img) - 1;
      current = i;
    }
    stepToImage.push(current);
  });

  const root = container.append("div").attr("class", "image-steps");
  const frames = root
    .selectAll("figure")
    .data(images)
    .join("figure")
    .attr("class", "image-steps__frame");
  frames
    .append("img")
    .attr("src", (d) => d.src)
    .attr("alt", (d) => d.alt ?? "")
    .attr("decoding", "async");

  return {
    update(step, index) {
      const active = stepToImage[index] ?? -1;
      frames.classed("is-active", (_, i) => i === active).attr("aria-hidden", (_, i) => (i === active ? null : "true"));
    },
  };
}

imageStepsGraphic.demoSteps = [{ text: "No image yet" }];
