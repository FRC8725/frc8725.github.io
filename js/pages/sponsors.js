/* =====================================================================
   pages/sponsors.js — Sponsors: "Become a Sponsor" + tiered logo wall.
   Data from data/sponsors.json. A sponsor without a logo shows its name;
   logos keep their natural aspect ratio and wrap to fill each row.
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";

const TIER_CLASS = { gold: "tier--gold", silver: "tier--silver", bronze: "tier--bronze" };

function sponsorItem(sponsor) {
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
      },
      [inner]
    );
  }
  return el("div.sponsor", { "aria-label": sponsor.name }, [inner]);
}

export default async function renderSponsors() {
  const data = await fetchJSON("data/sponsors.json");
  const page = el("div.page.sponsors");

  /* ---- Become a Sponsor ---- */
  page.append(
    el("section.section--tight.sponsors__cta", {}, [
      el("div.container", {}, [
        el("div.section-header.section-header--center", {}, [
          el("p.section-header__eyebrow", { text: data.eyebrow || "Support Us" }),
          el("h1.section-header__title", { text: data.headline }),
          data.description
            ? el("p.section-header__description", { text: data.description })
            : null,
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
    tiersWrap.append(
      el(`section.tier.${TIER_CLASS[tier.id] || ""}`, { "aria-labelledby": `tier-${tier.id}` }, [
        el("div.tier__head", {}, [
          el("span.tier__dot", { "aria-hidden": "true" }),
          el("h2.tier__title", { id: `tier-${tier.id}`, text: tier.label }),
        ]),
        el(
          "div.tier__grid",
          {},
          tier.sponsors.map(sponsorItem)
        ),
      ])
    );
  }
  page.append(tiersWrap);

  return page;
}
