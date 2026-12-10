/**
 * Video visual. Fills the graphic area and only plays when the reader clicks play.
 * It pauses if the reader scrolls away while it's playing (it doesn't resume by itself).
 *
 * Section options:
 *   video  { src, caption?, poster? }   src: an imported asset URL, e.g.
 *          import clip from "../assets/clip.mp4"
 *
 * Step options:
 *   time   optional seconds to jump to when this step becomes active
 */
export function videoGraphic(container, { section } = {}) {
  const opts = section?.video ?? {};
  const root = container.append("div").attr("class", "video-viz");

  if (!opts.src) {
    root.append("p").attr("class", "video-viz__missing").text("No video set (section.video.src)");
    return { update() {} };
  }

  const video = root
    .append("video")
    .attr("src", opts.src)
    .attr("poster", opts.poster ?? null)
    .attr("preload", "metadata")
    .attr("playsinline", true)
    .attr("controls", true)
    .attr("aria-label", opts.caption ?? "Video");
  const el = video.node();

  if (opts.caption) root.append("p").attr("class", "video-viz__caption").text(opts.caption);

  // Pause when scrolled out of view, so it doesn't keep playing off screen
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting && !el.paused) el.pause();
    },
    { threshold: 0.25 }
  );
  observer.observe(el);

  return {
    update(step) {
      if (typeof step?.time === "number" && Number.isFinite(step.time)) el.currentTime = step.time;
    },
    destroy() {
      observer.disconnect();
      el.pause();
    },
  };
}
