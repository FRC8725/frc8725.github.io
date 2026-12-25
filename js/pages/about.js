/* =====================================================================
   pages/about.js — About / Team: who we are, season-by-season timeline,
   subteams and a call to action.
   Copy from data/about.json; numbers and timeline are derived from
   data/robots.json so they never drift from the Robots page.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";
import { milestoneBadges } from "../core/milestones.js";
import { robotName } from "../core/robot-name.js";
import { totals } from "../core/stats.js";

function counter(value, label) {
  return el("div.about-stat.reveal", {}, [
    el("span.about-stat__value", { "data-count-to": String(value), text: String(value) }),
    el("span.about-stat__label", { text: label }),
  ]);
}

/** One season on the timeline, with its best result highlighted. */
function seasonItem(robot) {
  const events = robot.events || [];
  const awards = events.flatMap((e) => e.awards || []);
  const bestRank = events.reduce((b, e) => (e.qual?.rank && (b === null || e.qual.rank < b) ? e.qual.rank : b), null);
  const highlight = awards.length
    ? awards.join("・")
    : bestRank
      ? `最佳資格賽排名第 ${bestRank} 名`
      : null;

  return el(`li.timeline__item.reveal${robot.milestones?.major ? ".timeline__item--major" : ""}`, {}, [
    el("span.timeline__dot", { "aria-hidden": "true" }),
    el("div.timeline__year", { text: robot.year }),
    el("a.timeline__card", { href: `#/robots/${robot.year}` }, [
      el("div.timeline__card-head", {}, [
        el("span.timeline__game", { text: robot.game || "" }),
        iconSpan("arrow-right"),
      ]),
      el("h3.timeline__robot", {}, robotName(robot)),
      milestoneBadges(robot),
      events.length
        ? el("p.timeline__events", { text: events.map((e) => e.name).join("、") })
        : null,
      highlight ? el("p.timeline__highlight", { text: highlight }) : null,
    ]),
  ]);
}

export default async function renderAbout() {
  const [data, robotsData] = await Promise.all([
    fetchJSON("data/about.json"),
    fetchJSON("data/robots.json"),
  ]);
  const robots = [...(robotsData.robots || [])].sort((a, b) => (a.year < b.year ? -1 : 1));
  const sum = totals(robots);

  return el("div.page.about-page", {}, [
    /* ---- Intro ---- */
    el("section.section--tight", {}, [
      el("div.container.about-intro", { "data-tilt-area": "" }, [
        el("div.about-intro__text", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow }),
          el("h1.section-header__title", { text: data.title }),
          el("div.section-header__rule"),
          el("p.about-intro__lead", { text: data.lead }),
          ...(data.story || []).map((p) => el("p.about-intro__p", { text: p })),
        ]),
        el("div.about-intro__badge", { "aria-hidden": "true" }, [
          el("img.about-intro__logo", { src: "icon.ico", alt: "", width: 220, height: 220, "data-tilt": "14" }),
        ]),
      ]),
    ]),

    /* ---- Numbers ---- */
    el("section.about-stats", { "aria-label": "隊伍數據" }, [
      el("div.container.about-stats__grid", {}, [
        counter(sum.seasons, "個賽季"),
        counter(sum.events, "場正式賽事"),
        counter(sum.wins, "場勝利"),
        counter(sum.regionalWins, "座區域賽冠軍"),
        counter(sum.awards, "個獎項"),
      ]),
    ]),

    /* ---- Timeline ---- */
    el("section.section", { "aria-labelledby": "timeline-title" }, [
      el("div.container", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: "Our Journey" }),
          el("h2.section-header__title", { id: "timeline-title", text: "一路走來" }),
          el("div.section-header__rule"),
        ]),
        el("ol.timeline", { "data-progress": "" }, [
          el("li.timeline__item.timeline__item--start.reveal", {}, [
            el("span.timeline__dot", { "aria-hidden": "true" }),
            el("div.timeline__year", { text: "2021" }),
            el("div.timeline__card", {}, [
              el("h3.timeline__robot", { text: data.founded.label }),
              el("p.timeline__events", { text: data.founded.text }),
            ]),
          ]),
          ...robots.map(seasonItem),
        ]),
      ]),
    ]),

    /* ---- Subteams ---- */
    el("section.section--tight", { "aria-labelledby": "subteams-title" }, [
      el("div.container", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: "Subteams" }),
          el("h2.section-header__title", { id: "subteams-title", text: "我們的分組" }),
          el("div.section-header__rule"),
        ]),
        el(
          "div.subteams",
          {},
          (data.subteams || []).map((s) =>
            el("article.subteam.reveal", {}, [
              el("span.subteam__en", { text: s.en }),
              el("h3.subteam__name", { text: s.name }),
              el("p.subteam__text", { text: s.text }),
              s.link
                ? el("a.subteam__link", { href: s.link.href }, [el("span", { text: s.link.label }), iconSpan("arrow-right")])
                : null,
            ])
          )
        ),
      ]),
    ]),

    /* ---- CTA ---- */
    el("section.section--tight", {}, [
      el("div.container", {}, [
        el("div.about-cta.reveal", {}, [
          el("div", {}, [
            el("h2.about-cta__title", { text: data.cta.title }),
            el("p.about-cta__text", { text: data.cta.text }),
          ]),
          el("div.about-cta__actions", {}, [
            el("a.btn.btn--primary", { href: data.cta.primary.href }, [el("span", { text: data.cta.primary.label }), iconSpan("arrow-right")]),
            el(
              "a.btn.btn--secondary",
              { href: data.cta.secondary.href, target: "_blank", rel: "noopener noreferrer" },
              [iconSpan("instagram"), el("span", { text: data.cta.secondary.label })]
            ),
          ]),
        ]),
      ]),
    ]),
  ]);
}
