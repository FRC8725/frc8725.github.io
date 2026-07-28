/* =====================================================================
   core/icons.js — load SVG icon files and inline them so they can be
   styled with `currentColor`. Icons live as individual .svg files under
   assets/icons/.
   ===================================================================== */

import { fetchText } from "./data.js";

const BASE = "assets/icons/";

/** Fetch a single icon's SVG markup (cached via data.js). */
export function getIcon(name) {
  return fetchText(`${BASE}${name}.svg`).catch(() => "");
}

/** Inject an icon into a single host element (e.g. a <span data-icon>). */
export async function injectIcon(host, name) {
  const svg = await getIcon(name);
  if (svg) host.innerHTML = svg;
}

/**
 * Find every element with [data-icon] inside `root` and inline its icon.
 * Safe to call repeatedly; already-filled hosts are skipped.
 */
export async function hydrateIcons(root = document) {
  const hosts = root.querySelectorAll("[data-icon]:empty");
  await Promise.all(
    [...hosts].map((host) => injectIcon(host, host.dataset.icon))
  );
}

/** Convenience: build a filled icon <span> element. */
export function iconSpan(name, { className = "icon", label } = {}) {
  const span = document.createElement("span");
  span.className = className;
  if (label) span.setAttribute("aria-label", label);
  else span.setAttribute("aria-hidden", "true");
  injectIcon(span, name);
  return span;
}
