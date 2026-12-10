/**
 * Minimal scroll-step engine built on IntersectionObserver.
 * Fires onEnter(stepEl, index) when a step crosses the trigger line
 * (`offset` = fraction of viewport height from the top).
 */
export function observeSteps(stepEls, { offset = 0.5, onEnter }) {
  const margin = `-${offset * 100}% 0px -${(1 - offset) * 100}% 0px`;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onEnter(entry.target, stepEls.indexOf(entry.target));
        }
      });
    },
    { rootMargin: margin, threshold: 0 }
  );
  stepEls.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
