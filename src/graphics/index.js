/**
 * Graphic registry. A scrolly section's `graphic` key picks a factory here.
 *
 * A graphic factory has the shape:
 *   (container: d3.Selection<HTMLElement>) => {
 *     update(step, index): void   // called when a step becomes active
 *     resize?(): void             // called on window resize
 *   }
 *
 * To add a graphic: create src/graphics/my-chart.js and register it below.
 */
import { placeholderGraphic } from "./placeholder.js";

export const graphics = {
  placeholder: placeholderGraphic,
};
