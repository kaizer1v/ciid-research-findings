import "d3-transition"; // see src/main.js: keeps selection.transition() in production builds
/**
 * Graphic registry. A scrolly section's `graphic` key picks a factory here.
 *
 * A graphic factory has the shape:
 *   (container: d3.Selection<HTMLElement>, context: { section?, key? }) => {
 *     update(step, index): void   // called when a step becomes active
 *     resize?(): void             // called on window resize
 *   }
 *
 * Every story section has its own key. They all point at the placeholder for now:
 * to build one, create src/graphics/<key>.js and swap it in below.
 */
import { placeholderGraphic } from "./placeholder.js";
import { visualPlaceholder } from "./visual-placeholder.js";
import { townscapeGraphic } from "./townscape.js";
import { networkGraphic } from "./network.js";
import { videoGraphic } from "./video.js";
import { diaperAnatomyGraphic } from "./diaper-anatomy.js";
import { imageStepsGraphic } from "./image-steps.js";

export const graphics = {
  // Story sections (in order)
  "diaper-benefits": diaperAnatomyGraphic,
  "diaper-disadvantages": visualPlaceholder,
  "bergamo-circular-economy": visualPlaceholder,
  "recycling-programme": networkGraphic,
  "evaluating-recycling": townscapeGraphic, // speech bubbles from windows (step.windows); imageStepsGraphic shows step.image instead
  "convenience-priority": townscapeGraphic,
  "convenience-vs-env": videoGraphic,

  // Examples
  "example-bars": placeholderGraphic,
};
