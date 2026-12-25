/* =====================================================================
   core/article-list.js — expandable article list shared by News & STEM.
   Each entry shows a thumbnail, date, title and excerpt; clicking the
   title lazily loads its Markdown file and renders it inline.
   ===================================================================== */

import { el } from "./dom.js";
import { fetchText } from "./data.js";
import { renderMarkdown } from "./markdown.js";
import { hydrateIcons, iconSpan } from "./icons.js";

/** Format an ISO date (YYYY-MM-DD) for display; fall back to raw string. */
export function formatDate(iso) {
  // "YYYY-MM-DD" is parsed as UTC by Date(); build a local date instead
  // so visitors west of UTC do not see the previous day.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("zh-Hant", { year: "numeric", month: "long", day: "numeric" });
}

function thumb(item) {
  if (item.thumbnail) {
    return el("div.disclosure__thumb", {}, [
      el("img", { src: item.thumbnail, alt: "", loading: "lazy" }),
    ]);
  }
  return el("div.disclosure__thumb", {}, [
    el("span.media-fallback", { text: "FRC 8725" }),
  ]);
}

function articleItem(item, index) {
  const panelId = `article-panel-${index}`;
  const panel = el("div.disclosure__panel", { id: panelId });
  const panelInner = el("div.disclosure__panel-inner.prose");
  panel.append(panelInner);

  let loaded = false;
  const summary = el(
    "button.disclosure__summary",
    {
      type: "button",
      "aria-expanded": "false",
      "aria-controls": panelId,
    },
    [
      thumb(item),
      el("div.disclosure__meta", {}, [
        item.date ? el("span.disclosure__date", { text: formatDate(item.date) }) : null,
        el("span.disclosure__title", { text: item.title }),
        item.excerpt ? el("p.disclosure__excerpt", { text: item.excerpt }) : null,
      ]),
      el("span.disclosure__chevron.icon", { "aria-hidden": "true" }, [iconSpan("chevron-down")]),
    ]
  );

  summary.addEventListener("click", async () => {
    const open = panel.classList.toggle("is-open");
    summary.setAttribute("aria-expanded", String(open));
    if (open && !loaded) {
      loaded = true;
      if (!item.content) {
        panelInner.append(el("p", { text: "此項目尚無詳細內容。" }));
        return;
      }
      panelInner.append(el("div.state", {}, [el("div.spinner", { "aria-label": "載入中" })]));
      try {
        const md = await fetchText(item.content);
        panelInner.innerHTML = renderMarkdown(md);
        if (item.source) {
          panelInner.append(
            el("p.article-source", {}, [
              el("a", { href: item.source, target: "_blank", rel: "noopener noreferrer" }, [
                iconSpan("instagram"),
                el("span", { text: "在 Instagram 看原文與照片" }),
              ]),
            ])
          );
        }
        hydrateIcons(panelInner);
      } catch (err) {
        panelInner.innerHTML = "";
        panelInner.append(
          el("p", { text: `無法載入內容：${err.message}` })
        );
        loaded = false; // allow retry on next open
      }
    }
  });

  return el("article.disclosure.reveal", {}, [summary, panel]);
}

/**
 * Build a full article list.
 * @param {object} opts
 * @param {Array} opts.items - already sorted; each { title, date, excerpt, thumbnail, content }
 * @param {object} [opts.empty] - { title, text } shown when there are no items
 */
export function buildArticleList({ items, empty }) {
  if (!items?.length) {
    return el("div.state", {}, [
      el("h2.state__title", { text: empty?.title || "目前沒有內容" }),
      el("p", { text: empty?.text || "請稍後再回來查看。" }),
    ]);
  }
  return el(
    "div.article-list",
    {},
    items.map((item, i) => articleItem(item, i))
  );
}
