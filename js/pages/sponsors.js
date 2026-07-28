/* =====================================================================
   pages/sponsors.js — Sponsors: "Become a Sponsor" + tiered logo wall.
   Data from data/sponsors.json. A sponsor without a logo shows its name;
   logos keep their natural aspect ratio and wrap to fill each row.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";
import { sectionDescription } from "../core/section-description.js";

const TIER_CLASS = { gold: "tier--gold", silver: "tier--silver", bronze: "tier--bronze" };

function sponsorItem(sponsor) {
  const placement = [
    ["--col", sponsor.col],
    ["--row", sponsor.row],
    ["--col-span", sponsor.colSpan],
    ["--row-span", sponsor.rowSpan],
  ]
    .filter(([, value]) => Number.isInteger(value) && value > 0)
    .map(([property, value]) => `${property}:${value}`)
    .join(";");

  const inner = sponsor.logo
    ? el("img.sponsor__logo", {
        src: sponsor.logo,
        alt: sponsor.name,
        loading: "lazy",
      })
    : el("span.sponsor__name", { text: sponsor.name });

  if (sponsor.url) {
    return el(
      "a.sponsor",
      {
        href: sponsor.url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": sponsor.name,
        style: placement || null,
      },
      [inner]
    );
  }
  return el("div.sponsor", { "aria-label": sponsor.name, style: placement || null }, [inner]);
}

export default async function renderSponsors() {
  const data = await fetchJSON("data/sponsors.json");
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
          "button.btn.btn--primary",
          {
            // Action intentionally left blank for now (per spec).
            "aria-disabled": "true",
            title: "即將開放",
          },
          [el("span", { text: data.ctaLabel || "Become a Sponsor" }), iconSpan("arrow-right")]
        ),
      ]),
    ])
  );

  /* ---- Tiers ---- */
  const tiersWrap = el("div.container.sponsors__tiers");
  for (const tier of data.tiers) {
    if (!tier.sponsors?.length) continue;
    const columns = tier.grid?.columns || 1;
    const rows = tier.grid?.rows || Math.ceil(tier.sponsors.length / columns);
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
          { style: `--cols:${columns};--rows:${rows}` },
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
