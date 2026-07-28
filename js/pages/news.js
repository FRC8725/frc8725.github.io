/* =====================================================================
   pages/news.js — News: latest team news, newest first.
   Metadata from data/news.json; full body from each item's Markdown file.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { buildArticleList } from "../core/article-list.js";
import { sectionDescription } from "../core/section-description.js";

export default async function renderNews() {
  const data = await fetchJSON("data/news.json");
  const items = [...(data.items || [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const description = await sectionDescription(data.description);

  return el("div.page.news", {}, [
    el("section.section--tight", {}, [
      el("div.container", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow || "Latest" }),
          el("h1.section-header__title", { text: data.title || "News" }),
          el("div.section-header__rule"),
          description,
        ]),
        buildArticleList({
          items,
          empty: { title: "目前沒有新聞", text: "有新消息時會在這裡公布。" },
        }),
      ]),
    ]),
  ]);
}
