/* =====================================================================
   core/section-description.js — load and render section header Markdown.
   ===================================================================== */

import { el } from "./dom.js";
import { fetchText } from "./data.js";
import { renderMarkdown } from "./markdown.js";

export async function sectionDescription(path) {
  if (!path) return null;
  const markdown = await fetchText(path);
  if (!markdown.trim()) return null;
  return el("div.section-header__description.prose", {
    html: renderMarkdown(markdown),
  });
}
