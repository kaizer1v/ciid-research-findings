import * as d3 from "d3";
import { md, listHtml } from "./richtext.js";
import diaperIcon from "./assets/illustrations/diaper.svg";

/**
 * "Under the hood" dialog. One shared native <dialog>, filled on open.
 *
 * Content shape (section.underTheHood):
 *   { blocks: Block[] }
 * Block, one of:
 *   { text: "..." }                       paragraph (**bold**, *italic*)
 *   { note: "..." }                       author's note / TODO (shown as a note)
 *   { list: [...], ordered? }             bullet / numbered list (nested arrays = sub-lists)
 *   { images: [Media | string, ...] }     row of images
 *   { video: Media | string }             video
 * Media: { caption, src?, alt? }  — without src a placeholder is shown.
 * A string is the name of a photo in src/assets/originals (e.g. "section_03-01", no extension);
 * any other string is shown as a placeholder with that caption.
 */
let dialog;

function ensureDialog() {
  if (dialog) return dialog;
  dialog = d3.select("body").append("dialog").attr("class", "hood").attr("aria-labelledby", "hood-title");
  const header = dialog.append("header").attr("class", "hood__header");
  header.append("span").attr("class", "hood__badge").text("Under the hood");
  header.append("h2").attr("id", "hood-title").attr("class", "hood__title");
  header
    .append("button")
    .attr("class", "hood__close")
    .attr("aria-label", "Close")
    .html("&times;")
    .on("click", () => dialog.node().close());
  dialog.append("div").attr("class", "hood__body");

  // Click on the backdrop closes the dialog
  dialog.on("click", (event) => {
    if (event.target === dialog.node()) dialog.node().close();
  });
  return dialog;
}

// Photos in src/assets/originals, by file name without extension
const originals = Object.fromEntries(
  Object.entries(
    import.meta.glob("./assets/originals/*.{jpg,jpeg,png,webp,gif}", { eager: true, query: "?url", import: "default" }),
  ).map(([path, url]) => [path.split("/").pop().replace(/\.[^.]+$/, ""), url]),
);

const asMedia = (m) => {
  if (typeof m !== "string") return m;
  return originals[m] ? { src: originals[m], alt: "" } : { caption: m };
};

function renderMedia(parent, media, kind) {
  const fig = parent.append("figure").attr("class", `hood__media hood__media--${kind}`);
  if (media.src && kind === "image") {
    fig.append("img").attr("src", media.src).attr("alt", media.alt ?? media.caption ?? "");
  } else if (media.src && kind === "video") {
    fig.append("video").attr("src", media.src).attr("controls", true);
  } else {
    fig
      .append("div")
      .attr("class", "hood__placeholder")
      .text(kind === "video" ? "▶ Video placeholder" : "Image placeholder");
  }
  if (media.caption) fig.append("figcaption").html(md(media.caption));
}

/** `opener` (optional) is the element that opened the dialog; the dialog takes its colour. */
export function openHood(title, hood, opener) {
  const dlg = ensureDialog();
  const accent = opener && getComputedStyle(opener).getPropertyValue("--accent").trim();
  dlg.style("--accent", accent || null);
  dlg.select(".hood__title").text(title ?? "");
  const body = dlg.select(".hood__body").html("");
  renderBlocks(body, hood?.blocks);

  dlg.node().showModal();
  body.node().scrollTop = 0;
}

/** Renders content blocks (see the top of this file) into a d3 selection. */
export function renderBlocks(body, blocks = []) {
  blocks.forEach((block) => {
    if (block.text) body.append("p").html(md(block.text));
    if (block.note) body.append("p").attr("class", "hood__note").html(md(block.note));
    if (block.list) body.append("div").attr("class", "hood__list").html(listHtml(block.list, block.ordered));
    if (block.images) {
      const row = body.append("div").attr("class", "hood__row");
      block.images.map(asMedia).forEach((m) => renderMedia(row, m, "image"));
    }
    if (block.video) renderMedia(body.append("div").attr("class", "hood__row"), asMedia(block.video), "video");
  });
}

/** Appends an "Under the hood" button that opens the dialog: an icon (the diaper), labelled for screen readers. */
export function hoodButton(parent, title, hood) {
  return parent
    .append("button")
    .attr("type", "button")
    .attr("class", "hood-button")
    .attr("aria-haspopup", "dialog")
    .attr("aria-label", "Under the hood")
    .attr("title", "Under the hood")
    .html(`<img src="${diaperIcon}" alt="" aria-hidden="true">`)
    .on("click", (event) => openHood(title, hood, event.currentTarget));
}
