/* =====================================================================
   pages/robots.js — Robots: a compact card grid. Each card shows a
   YouTube embed or photo, plus year, robot name and season name.
   Data from data/robots.json.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";
import { sectionDescription } from "../core/section-description.js";

/** Media block: click-to-load YouTube, else photo, else name fallback. */
function robotMedia(robot) {
  if (robot.youtube) {
    const media = el("div.robot-card__media.robot-card__media--video");
    const poster = robot.image || `https://img.youtube.com/vi/${robot.youtube}/hqdefault.jpg`;
    const btn = el(
      "button.robot-card__play",
      {
        type: "button",
        "aria-label": `播放 ${robot.name} 影片`,
        style: `background-image:url('${poster}')`,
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
          loading: "lazy",
        })
      );
    });
    media.append(btn);
    return media;
  }
  if (robot.image) {
    return el("div.robot-card__media", {}, [
      el("img", { src: robot.image, alt: robot.name, loading: "lazy" }),
    ]);
  }
  return el("div.robot-card__media", {}, [el("span.media-fallback", { text: robot.name })]);
}

function robotCard(robot) {
  return el("div.robot-card", {}, [
    robotMedia(robot),
    el("div.robot-card__info", {}, [
      el("div.robot-card__meta", {}, [
        el("span.badge.badge--primary", { text: robot.year }),
        robot.game ? el("span.robot-card__game", { text: robot.game }) : null,
      ]),
      el("h2.robot-card__name", { text: robot.name }),
    ]),
  ]);
}

export default async function renderRobots() {
  const data = await fetchJSON("data/robots.json");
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
