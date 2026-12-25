/* =====================================================================
   pages/robots.js — Robots
   - #robots        : card grid, newest first. Each card links to detail.
   - #robots/<year> : detail page — video, season stats, events & awards,
                       links to the robot code on GitHub, prev / next robot.
   Data from data/robots.json.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";
import { milestoneBadges } from "../core/milestones.js";
import { robotName } from "../core/robot-name.js";
import { sectionDescription } from "../core/section-description.js";

// `poster` when set; YouTube's hqdefault is 4:3 with letterbox bars,
// which .is-letterbox crops away.
const posterFor = (robot) =>
  robot.image || robot.poster || (robot.youtube ? `https://img.youtube.com/vi/${robot.youtube}/hqdefault.jpg` : null);
const isLetterbox = (robot) => !robot.image && !robot.poster && !!robot.youtube;

/** Click-to-load YouTube player (keeps third-party iframes off until asked). */
function videoPlayer(robot) {
  const media = el(`div.robot-detail__media.robot-card__media--video${isLetterbox(robot) ? ".is-letterbox" : ""}`);
  const btn = el(
    "button.robot-card__play",
    {
      type: "button",
      "aria-label": `播放 ${robot.name} 影片`,
      style: `background-image:url('${posterFor(robot)}')`,
    },
    [el("span.robot-card__play-icon", { "aria-hidden": "true" }, [iconSpan("play")])]
  );
  btn.addEventListener("click", () => {
    media.replaceChildren(
      el("iframe", {
        src: `https://www.youtube-nocookie.com/embed/${robot.youtube}?autoplay=1&rel=0`,
        title: `${robot.name} 影片`,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        allowfullscreen: true,
      })
    );
  });
  media.append(btn);
  return media;
}

function detailMedia(robot) {
  if (robot.youtube) return videoPlayer(robot);
  if (robot.image) {
    return el("div.robot-detail__media", {}, [el("img", { src: robot.image, alt: robot.name })]);
  }
  return el("div.robot-detail__media", {}, [el("span.media-fallback", { text: robot.name })]);
}

/* ---- Season numbers derived from events ---- */
function seasonStats(robot) {
  const events = robot.events || [];
  let w = 0, l = 0, t = 0, best = null, awards = 0;
  for (const e of events) {
    for (const part of [e.qual, e.playoff]) {
      if (!part) continue;
      w += part.w || 0;
      l += part.l || 0;
      t += part.t || 0;
    }
    if (e.qual?.rank && (best === null || e.qual.rank < best)) best = e.qual.rank;
    awards += (e.awards || []).length;
  }
  return { events: events.length, w, l, t, best, awards };
}

const recordText = (r) => (r ? `${r.w}-${r.l}${r.t ? `-${r.t}` : ""}` : "—");

/* ---- List ---- */
function robotCard(robot) {
  const poster = posterFor(robot);
  const awards = (robot.events || []).flatMap((e) => e.awards || []);
  const won = (robot.events || []).filter((e) => e.winner).length;

  return el(
    `a.robot-card.reveal${robot.milestones?.major ? ".robot-card--major" : ""}`,
    { href: `#/robots/${robot.year}`, "aria-label": `${robot.year} ${robot.name}：查看機器人介紹` },
    [
      el("div.robot-card__media", {}, [
        poster
          ? el(`img${isLetterbox(robot) ? ".is-letterbox" : ""}`, { src: poster, alt: "", loading: "lazy" })
          : el("span.media-fallback", { text: robot.name }),
        won ? el("span.robot-card__ribbon", { text: `${won}× Regional Winner` }) : null,
      ]),
      el("div.robot-card__info", {}, [
        el("div.robot-card__meta", {}, [
          el("span.badge.badge--primary", { text: robot.year }),
          robot.game ? el("span.robot-card__game", { text: robot.game }) : null,
        ]),
        el("h2.robot-card__name", {}, robotName(robot)),
        milestoneBadges(robot),
        robot.events?.length
          ? el("p.robot-card__events", { text: robot.events.map((e) => e.name).join("、") })
          : null,
        robot.events?.length
          ? el("dl.robot-card__stats", {}, [
              el("div", {}, [el("dt", { text: "戰績" }), el("dd", { text: recordText(seasonStats(robot)) })]),
              el("div", {}, [el("dt", { text: "最佳排名" }), el("dd", { text: String(seasonStats(robot).best ?? "—") })]),
              el("div", {}, [el("dt", { text: "獎項" }), el("dd", { text: String(awards.length) })]),
            ])
          : null,
        el("span.robot-card__more", {}, [el("span", { text: "查看介紹" }), iconSpan("arrow-right")]),
      ]),
    ]
  );
}

async function renderList(data) {
  const robots = [...(data.robots || [])].sort((a, b) => (a.year < b.year ? 1 : -1));
  const description = await sectionDescription(data.description);

  return el("div.page.robots", {}, [
    el("section.section--tight", {}, [
      el("div.container", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow || "Our Machines" }),
          el("h1.section-header__title", { text: data.title || "Robots" }),
          el("div.section-header__rule"),
          description,
        ]),
        robots.length
          ? el("div.robots__grid", {}, robots.map(robotCard))
          : el("div.state", {}, [
              el("h2.state__title", { text: "尚未有機器人資料" }),
              el("p", { text: "賽季開始後會在這裡展示我們的機器人。" }),
            ]),
      ]),
    ]),
  ]);
}

/* ---- Detail ---- */
function photoGrid(photos) {
  if (!photos?.length) return null;
  return el(
    "div.winner-photos",
    {},
    photos.map((ph, i) =>
      el(
        `a.winner-photos__item.reveal${i === 0 ? ".winner-photos__item--wide" : ""}`,
        { href: ph.src, target: "_blank", rel: "noopener noreferrer", "aria-label": `${ph.alt}（在新分頁開啟）` },
        [el("img", { src: ph.src, alt: "", loading: "lazy" })]
      )
    )
  );
}

function statTile(value, label) {
  return el("div.stat", {}, [
    el("span.stat__value", { text: String(value) }),
    el("span.stat__label", { text: label }),
  ]);
}

function eventRow(e) {
  return el("li.event-row.reveal", {}, [
    el("div.event-row__head", {}, [
      el("div", {}, [
        el("h3.event-row__name", { text: e.name }),
        e.week ? el("span.event-row__week", { text: e.week }) : null,
      ]),
      e.result
        ? el(`span.badge${e.result === "冠軍" ? ".badge--primary" : ""}`, { text: e.result })
        : null,
    ]),
    el("dl.event-row__stats", {}, [
      el("div", {}, [el("dt", { text: "資格賽排名" }), el("dd", { text: e.qual ? `${e.qual.rank} / ${e.qual.teams}` : "—" })]),
      el("div", {}, [el("dt", { text: "資格賽戰績" }), el("dd", { text: recordText(e.qual) })]),
      el("div", {}, [el("dt", { text: "季後賽戰績" }), el("dd", { text: recordText(e.playoff) })]),
    ]),
    e.awards?.length
      ? el(
          "ul.event-row__awards",
          { "aria-label": "獲得獎項" },
          e.awards.map((a) => el("li.award", {}, [iconSpan("check"), el("span", { text: a })]))
        )
      : null,
  ]);
}

function robotNavLink(robot, dir) {
  if (!robot) return el("span");
  return el(`a.robot-nav__link.robot-nav__link--${dir}`, { href: `#/robots/${robot.year}` }, [
    dir === "prev" ? iconSpan("arrow-right", { className: "icon icon--flip" }) : null,
    el("span", {}, [
      el("small", { text: dir === "prev" ? "較新" : "較早" }),
      el("strong", {}, [`${robot.year} `, ...robotName(robot)]),
    ]),
    dir === "next" ? iconSpan("arrow-right") : null,
  ]);
}

function renderDetail(data, year) {
  const robots = [...(data.robots || [])].sort((a, b) => (a.year < b.year ? 1 : -1));
  const index = robots.findIndex((r) => r.year === year);
  const robot = robots[index];

  if (!robot) {
    return el("div.page", {}, [
      el("div.state", {}, [
        el("h1.state__title", { text: `找不到 ${year} 年的機器人` }),
        el("a.btn.btn--secondary", { href: "#/robots" }, [el("span", { text: "回到機器人列表" })]),
      ]),
    ]);
  }

  document.title = `${robot.year} ${robot.name} · FRC 8725`;
  const s = seasonStats(robot);
  const links = [
    robot.repo && { label: `${robot.year} 機器人程式`, url: robot.repo },
    ...(robot.extraRepos || []),
  ].filter(Boolean);

  return el("div.page.robot-detail", {}, [
    el("section.section--tight", {}, [
      el("div.container", {}, [
        el("a.back-link", { href: "#/robots" }, [
          iconSpan("arrow-right", { className: "icon icon--flip" }),
          el("span", { text: "所有機器人" }),
        ]),
        el("div.robot-detail__hero", {}, [
          el("div.robot-detail__intro", {}, [
            el("p.section-header__eyebrow", { text: `${robot.year} · ${robot.game || "FRC"}` }),
            el("h1.robot-detail__name", {}, robotName(robot)),
            milestoneBadges(robot),
            el("div.section-header__rule"),
            links.length
              ? el(
                  "div.robot-detail__links",
                  {},
                  links.map((lnk, i) =>
                    el(
                      `a.btn.${i === 0 ? "btn--primary" : "btn--secondary"}`,
                      { href: lnk.url, target: "_blank", rel: "noopener noreferrer" },
                      [iconSpan("github"), el("span", { text: lnk.label }), el("span.visually-hidden", { text: "（另開新視窗）" })]
                    )
                  )
                )
              : null,
          ]),
          detailMedia(robot),
        ]),

        s.events
          ? el("div.stats.reveal", { "aria-label": `${robot.year} 賽季數據` }, [
              statTile(s.events, "參加賽事"),
              statTile(recordText(s), "總戰績（勝-敗）"),
              statTile(s.best ?? "—", "最佳資格賽排名"),
              statTile(s.awards, "獲得獎項"),
            ])
          : null,

        robot.events?.length
          ? el("section.robot-detail__events", { "aria-labelledby": "events-title" }, [
              photoGrid(robot.photos),
              el("h2.robot-detail__h2", { id: "events-title", text: "賽季戰績" }),
              el("ol.event-list", {}, robot.events.map(eventRow)),
              data.recordSource
                ? el("p.robot-detail__source", {}, [
                    "資料來源：",
                    el("a", { href: data.recordSource.url, target: "_blank", rel: "noopener noreferrer", text: data.recordSource.label }),
                  ])
                : null,
            ])
          : null,

        el("nav.robot-nav", { "aria-label": "其他機器人" }, [
          robotNavLink(robots[index - 1], "prev"),
          robotNavLink(robots[index + 1], "next"),
        ]),
      ]),
    ]),
  ]);
}

export default async function renderRobots({ params = [] } = {}) {
  const data = await fetchJSON("data/robots.json");
  return params[0] ? renderDetail(data, params[0]) : renderList(data);
}
