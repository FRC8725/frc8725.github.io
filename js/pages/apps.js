/* =====================================================================
   pages/apps.js — Apps: an explicit CSS grid of in-house apps.
   Each app declares its cell (col/row) and how many columns/rows it
   spans in data/apps.json. Cards are clickable; the description only
   appears on hover/focus. No separate button.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { sectionDescription } from "../core/section-description.js";

function appCard(app) {
  const media = app.thumbnail
    ? el("img.app-card__img", { src: app.thumbnail, alt: `${app.name} 畫面`, loading: "lazy" })
    : el("span.media-fallback", { text: app.name });

  // PRIVATE: needs a team sign-in (Cloudflare Access or an admin password).
  const access = app.access
    ? el(`span.app-card__access.app-card__access--${app.access}`, {
        text: app.access === "public" ? "PUBLIC" : "PRIVATE",
        title: app.access === "public" ? "公開，不用登入" : "需要隊員登入",
      })
    : null;

  const overlay = el("div.app-card__overlay", {}, [
    el("div.app-card__head", {}, [
      el("h2.app-card__name", { text: app.name }),
      app.tag ? el("span.badge.app-card__tag", { text: app.tag }) : null,
    ]),
    app.description ? el("p.app-card__desc", { text: app.description }) : null,
  ]);

  // Inline custom properties drive placement; media queries can still
  // override grid-column / grid-row because those aren't set inline.
  const style =
    `--col:${app.col};--row:${app.row};` +
    `--col-span:${app.colSpan || 1};--row-span:${app.rowSpan || 1}`;

  const children = [media, access, overlay];
  if (app.url) {
    return el(
      "a.app-card.reveal",
      {
        href: app.url,
        style,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `${app.name}（在新分頁開啟）`,
      },
      children
    );
  }
  return el("div.app-card.app-card--static.reveal", { style, "aria-label": app.name }, children);
}

export default async function renderApps() {
  const data = await fetchJSON("data/apps.json");
  const apps = data.apps || [];
  const cols = data.grid?.columns || 4;
  const rows = data.grid?.rows || Math.ceil(apps.length / cols);
  const description = await sectionDescription(data.description);

  return el("div.page.apps", {}, [
    el("section.section--tight", {}, [
      el("div.container", {}, [
        el("div.section-header.section-header--center", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow || "In-house Tools" }),
          el("h1.section-header__title", { text: data.title || "Apps" }),
          description,
        ]),
        apps.length
          ? el(
              "div.apps__grid",
              { style: `--cols:${cols};--rows:${rows}` },
              apps.map(appCard)
            )
          : el("div.state", {}, [
              el("h2.state__title", { text: "尚未發布應用程式" }),
              el("p", { text: "我們正在開發中，敬請期待。" }),
            ]),
      ]),
    ]),
  ]);
}
