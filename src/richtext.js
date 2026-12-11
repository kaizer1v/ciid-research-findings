/**
 * Tiny text helpers for content strings.
 * Supports **bold** and *italic*; everything else is escaped.
 */
const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function md(s) {
  return escape(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

/**
 * Titles: ==word== becomes a highlighted sticker (<span class="hero__mark">), like the hero's "circular".
 * titleHtml() for headings; plainTitle() wherever the title is used as plain text (tooltips, dialogs).
 */
export function titleHtml(s) {
  // Punctuation right after the sticker stays glued to it, so a lone "," never starts a line.
  return escape(s).replace(
    /==(.+?)==([,.;:!?]*)/g,
    '<span class="nowrap"><span class="hero__mark">$1</span>$2</span>'
  );
}
export const plainTitle = (s) => String(s ?? "").replace(/==(.+?)==/g, "$1");

/**
 * List items are strings; an array right after an item becomes its nested sub-list.
 *   ["item 1", ["sub a", "sub b"], "item 2"]
 */
export function listHtml(items, ordered = false, depth = 0) {
  const lis = [];
  items.forEach((item) => {
    if (Array.isArray(item) && lis.length) {
      lis[lis.length - 1] += listHtml(item, ordered, depth + 1);
    } else {
      lis.push(md(item));
    }
  });
  const tag = ordered ? "ol" : "ul";
  const type = ordered && depth > 0 ? ' type="a"' : ""; // nested ordered lists use letters
  return `<${tag}${type}>${lis.map((li) => `<li>${li}</li>`).join("")}</${tag}>`;
}

/** Step card content: { text?, list?, ordered?, author?, icon? }. With `author` the text is shown as a quote. */
export function stepHtml(step) {
  // icon: small illustration stuck on the card's corner, like a sticker
  let html = step.icon ? `<img class="step__icon" src="${escape(step.icon)}" alt="" aria-hidden="true">` : "";
  if (step.text) html += `<p>${md(step.text)}</p>`;
  if (step.list) html += listHtml(step.list, step.ordered);
  if (step.author) {
    html = `<figure class="quote"><blockquote>${html}</blockquote><figcaption>— ${escape(step.author)}</figcaption></figure>`;
  }
  return html;
}
