/**
 * Video visual. Fills the graphic area and only plays when the reader clicks play.
 * It pauses if the reader scrolls away while it's playing (it doesn't resume by itself).
 *
 * The steps follow the video: each step owns a part of it. While the video plays, the page
 * scrolls to the step for the current time; scrolling to a step yourself jumps the video to
 * the start of that step's part.
 *
 * Section options:
 *   video  { src, caption?, poster? }   src: an imported asset URL, e.g.
 *          import clip from "../assets/clip.mp4"
 *
 * Step options:
 *   time   seconds where this step's part of the video starts. Steps without one share the
 *          time between their neighbours equally (the whole video when none has one).
 */

/** Start time of each step's part: given times are kept, the rest are spread evenly between them. */
function stepStarts(steps, duration) {
  const starts = steps.map((s) => (Number.isFinite(s?.time) ? s.time : null));
  if (starts[0] == null) starts[0] = 0;
  for (let i = 1; i < starts.length; i++) {
    if (starts[i] != null) continue;
    let j = i;
    while (j < starts.length && starts[j] == null) j++;
    const from = starts[i - 1];
    const to = j < starts.length ? starts[j] : duration;
    const n = j - i + 1;
    for (let k = i; k < j; k++) starts[k] = from + ((to - from) * (k - i + 1)) / n;
    i = j - 1;
  }
  return starts;
}

export function videoGraphic(container, { section, stepEls = [] } = {}) {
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

  const steps = section?.steps ?? [];
  const starts = () => (Number.isFinite(el.duration) ? stepStarts(steps, el.duration) : null);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let active = -1; // step currently shown
  let autoTo = -1; // step we're scrolling to because of the video (don't seek back for it)

  // As the video plays, bring the matching step's card up
  function followVideo() {
    const s = starts();
    if (!s || el.paused || !stepEls.length) return;
    const index = s.reduce((found, t, i) => (el.currentTime >= t - 0.05 ? i : found), -1);
    if (index < 0 || index === active || index === autoTo) return;
    autoTo = index;
    const target = stepEls[index];
    // trigger line is at 60% of the viewport: put the card's top at 30%, well past it
    const top = target.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }
  el.addEventListener("timeupdate", followVideo);
  el.addEventListener("play", followVideo);

  return {
    update(step, index) {
      active = index;
      if (index === autoTo) {
        autoTo = -1; // arrived where the video sent us: keep playing from where it is
        return;
      }
      // the reader scrolled here: show this step's part of the video
      const s = starts();
      if (s && index >= 0) el.currentTime = s[index];
      else if (Number.isFinite(step?.time)) el.currentTime = step.time;
    },
    destroy() {
      observer.disconnect();
      el.removeEventListener("timeupdate", followVideo);
      el.removeEventListener("play", followVideo);
      el.pause();
    },
  };
}
