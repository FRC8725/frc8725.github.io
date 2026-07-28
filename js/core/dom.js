/* =====================================================================
   core/dom.js — tiny DOM construction helpers (no framework)
   ===================================================================== */

/**
 * Create an element.
 * @param {string} tag - e.g. "div", "a.card.card--interactive"
 * @param {object} [attrs] - attributes; `class`, `text`, `html`, `dataset`,
 *   `on` (event map) and any DOM/HTML attribute are supported.
 * @param {(Node|string)[]} [children]
 */
export function el(tag, attrs = {}, children = []) {
  const [tagName, ...classParts] = tag.split(".");
  const node = document.createElement(tagName || "div");
  const classes = classParts.filter(Boolean); // ignore empty segments from "a.b."
  if (classes.length) node.classList.add(...classes);

  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = [node.className, value].join(" ").trim();
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key === "on") {
      for (const [evt, handler] of Object.entries(value)) node.addEventListener(evt, handler);
    } else if (key in node && key !== "list") {
      try {
        node[key] = value;
      } catch {
        node.setAttribute(key, value);
      }
    } else {
      node.setAttribute(key, value);
    }
  }

  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** Remove all children of a node. */
export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

/** Replace the content of a node with new children. */
export function mount(node, ...children) {
  clear(node);
  node.append(...children.filter(Boolean));
  return node;
}

/** Escape a string for safe insertion as text inside HTML. */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
