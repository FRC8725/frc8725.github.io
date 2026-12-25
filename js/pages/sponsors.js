/* =====================================================================
   pages/sponsors.js — Sponsors: "Become a Sponsor" + tiered logo wall.
   Data from data/sponsors.json. A sponsor without a logo shows its name;
   logos keep their natural aspect ratio and wrap to fill each row.
   ===================================================================== */

import { totals } from "../core/stats.js";
import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";
import { sectionDescription } from "../core/section-description.js";

const TIER_CLASS = { gold: "tier--gold", silver: "tier--silver", bronze: "tier--bronze" };

/** Cards per row: the fewest rows of at most `max`, filled as evenly as possible. */
const perRow = (count, max) => Math.ceil(count / Math.ceil(count / max));

function sponsorItem(sponsor) {
  const inner = [
    sponsor.logo
      ? el("img.sponsor__logo", { src: sponsor.logo, alt: sponsor.name, loading: "lazy" })
      : el("span.sponsor__name", { text: sponsor.name }),
    // Name label appears on hover / focus (logo already carries the alt text).
    sponsor.logo ? el("span.sponsor__label", { "aria-hidden": "true" }, [
      el("span", { text: sponsor.name }),
      sponsor.url ? iconSpan("external") : null,
    ]) : null,
  ];
  const fx = { "data-spotlight": "", "data-tilt": "6" };

  if (sponsor.url) {
    return el(
      "a.sponsor.reveal",
      {
        href: sponsor.url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `${sponsor.name}${"（另開新視窗）"}`,
        ...fx,
      },
      inner
    );
  }
  return el("div.sponsor.reveal", fx, inner);
}

/** Endless logo strip of every sponsor; pauses on hover. Decorative. */
function marquee(tiers) {
  const logos = tiers.flatMap((t) => t.sponsors || []).filter((s) => s.logo);
  if (logos.length < 3) return null;
  const track = () =>
    el("div.marquee__track", {}, logos.map((s) => el("img", { src: s.logo, alt: "", loading: "lazy" })));
  // Two copies side by side make the loop seamless.
  return el("div.marquee", { "aria-hidden": "true" }, [track(), track()]);
}

/** "What your support built" — numbers derived from robots.json. */
function impact(robots, stem) {
  const { events, wins, regionalWins: titles, awards } = totals(robots);
  const tile = (n, label) =>
    el("div.impact__item.reveal", {}, [
      el("span.impact__value", { "data-count-to": String(n), text: String(n) }),
      el("span.impact__label", { text: label }),
    ]);
  return el("section.impact", { "aria-labelledby": "impact-title" }, [
    el("div.container", {}, [
      el("h2.impact__title", { id: "impact-title", text: "您的支持，帶我們走到這裡" }),
      el("div.impact__grid", {}, [
        tile(robots.length, "個賽季"),
        tile(events, "場正式賽事"),
        tile(wins, "場勝利"),
        tile(titles, "座區域賽冠軍"),
        tile(awards, "個獎項"),
        // From the curated stem.json stats (not the number of articles).
        stem?.events ? tile(stem.events, `場 STEM 課程（${stem.period}）`) : null,
      ]),
    ]),
  ]);
}

export default async function renderSponsors() {
  const [data, robotsData, stemData, site] = await Promise.all([
    fetchJSON("data/sponsors.json"),
    fetchJSON("data/robots.json").catch(() => ({ robots: [] })),
    fetchJSON("data/stem.json").catch(() => ({ items: [] })),
    fetchJSON("data/site.json").catch(() => null),
  ]);
  const page = el("div.page.sponsors");
  const description = await sectionDescription(data.description);

  /* ---- Become a Sponsor ---- */
  page.append(
    el("section.section--tight.sponsors__cta", {}, [
      el("div.container", {}, [
        el("div.section-header.section-header--center", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow || "Support Us" }),
          el("h1.section-header__title", { text: data.headline }),
          description,
        ]),
        el(
          "a.btn.btn--primary",
          {
            href: `mailto:${site?.contact?.email || "nsshfrc@gm.nssh.ntpc.edu.tw"}?subject=${encodeURIComponent("贊助合作洽詢 — FRC 8725")}`,
            title: "寄信洽詢贊助",
          },
          [el("span", { text: data.ctaLabel || "Become a Sponsor" }), iconSpan("mail")]
        ),
      ]),
    ])
  );

  page.append(marquee(data.tiers) || "", impact(robotsData.robots || [], stemData.stats));

  /* ---- Tiers ---- */
  const tiersWrap = el("div.container.sponsors__tiers");
  for (const tier of data.tiers) {
    if (!tier.sponsors?.length) continue;
    const count = tier.sponsors.length;
    const tierSection = el(
      `section.tier.${TIER_CLASS[tier.id] || ""}`,
      { "aria-labelledby": `tier-${tier.id}` },
      [
        el("div.tier__head", {}, [
          el("span.tier__dot", { "aria-hidden": "true" }),
          el("h2.tier__title", { id: `tier-${tier.id}`, text: tier.label }),
        ]),
        el(
          "div.tier__grid",
          { style: `--per-row-wide:${perRow(count, 4)};--per-row-medium:${perRow(count, 2)}` },
          tier.sponsors.map(sponsorItem)
        ),
      ]
    );
    if (tier.color) tierSection.style.setProperty("--tier-color", tier.color);
    tiersWrap.append(tierSection);
  }
  page.append(tiersWrap);

  return page;
}
