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

/** Step card content: { text?, list?, ordered? } */
export function stepHtml(step) {
  let html = "";
  if (step.text) html += `<p>${md(step.text)}</p>`;
  if (step.list) html += listHtml(step.list, step.ordered);
  return html;
}
