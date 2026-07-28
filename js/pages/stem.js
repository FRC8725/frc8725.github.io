/* =====================================================================
   pages/stem.js — STEM: outreach & education activities, newest first.
   Metadata from data/stem.json; full body from each item's Markdown file.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { buildArticleList } from "../core/article-list.js";
import { sectionDescription } from "../core/section-description.js";

export default async function renderStem() {
  const data = await fetchJSON("data/stem.json");
  const items = [...(data.items || [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const description = await sectionDescription(data.description);

  return el("div.page.stem", {}, [
    el("section.section--tight", {}, [
      el("div.container", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow || "Outreach" }),
          el("h1.section-header__title", { text: data.title || "STEM" }),
          el("div.section-header__rule"),
          description,
        ]),
        buildArticleList({
          items,
          empty: { title: "目前沒有活動", text: "有新的 STEM 活動時會在這裡公布。" },
        }),
      ]),
    ]),
  ]);
}
