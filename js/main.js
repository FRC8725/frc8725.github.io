/* =====================================================================
   main.js — application bootstrap: routes, navigation, footer, router.
   ===================================================================== */

import { el, mount } from "./core/dom.js";
import { fetchJSON } from "./core/data.js";
import { hydrateIcons, iconSpan } from "./core/icons.js";
import { Router } from "./core/router.js";

import renderHome from "./pages/home.js";
import renderSponsors from "./pages/sponsors.js";
import renderNews from "./pages/news.js";
import renderRobots from "./pages/robots.js";
import renderApps from "./pages/apps.js";
import renderStem from "./pages/stem.js";

/* Route table — order defines nav order; first route is the default. */
const routes = [
  { path: "home", label: "Home", page: renderHome },
  { path: "sponsors", label: "Sponsors", page: renderSponsors },
  { path: "news", label: "News", page: renderNews },
  { path: "robots", label: "Robots", page: renderRobots },
  { path: "apps", label: "MistApps", page: renderApps },
  { path: "stem", label: "STEM", page: renderStem },
];

/* ---- Build primary navigation links ---- */
const navList = document.getElementById("nav-list");
const navLinks = new Map();
for (const route of routes) {
  const link = el("a.nav-link", { href: `#/${route.path}`, text: route.label });
  navLinks.set(route.path, link);
  navList.append(el("li", {}, [link]));
}

/* ---- Mobile nav toggle ---- */
const nav = document.getElementById("site-nav");
const toggle = document.getElementById("nav-toggle");
const closeNav = () => {
  nav.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "開啟選單");
};
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "關閉選單" : "開啟選單");
});
navList.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeNav();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav();
});

/* ---- Router ---- */
const router = new Router({
  outlet: document.getElementById("app-content"),
  routes,
  onNavigate(route) {
    for (const [path, link] of navLinks) {
      if (path === route.path) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  },
});

/* ---- Footer (data-driven) ---- */
async function buildFooter() {
  const footer = document.getElementById("site-footer");
  let site;
  try {
    site = await fetchJSON("data/site.json");
  } catch {
    return; // footer is non-critical; skip silently if data missing
  }
  const { team, contact, social } = site;

  const contactItems = [
    contact.address && { icon: "location", text: contact.address },
    contact.email && {
      icon: "mail",
      text: contact.email,
      href: `mailto:${contact.email}`,
    },
    contact.phone && {
      icon: "phone",
      text: contact.phone,
      href: `tel:${contact.phone.replace(/[^+\d]/g, "")}`,
    },
  ].filter(Boolean);

  const socialIconFor = (type) =>
    ({ youtube: "youtube", instagram: "instagram", github: "github" }[type] || "external");

  mount(
    footer,
    el("div.footer__inner", {}, [
      el("div.footer__brand", {}, [
        el("a.footer__logo", { href: "#/home" }, [
          el("img", { src: "icon.ico", alt: "", width: 36, height: 36 }),
          el("span", { text: team.name }),
        ]),
        el("p.footer__tagline", { text: team.tagline }),
        social?.length
          ? el(
              "div.footer__social",
              {},
              social.map((s) =>
                el(
                  "a",
                  { href: s.url, target: "_blank", rel: "noopener noreferrer", "aria-label": s.label },
                  [iconSpan(socialIconFor(s.type), { label: s.label })]
                )
              )
            )
          : null,
      ]),
      el("div.footer__col", {}, [
        el("h3", { text: "聯絡我們" }),
        el(
          "ul.footer__list",
          {},
          contactItems.map((item) =>
            el("li.footer__item", {}, [
              iconSpan(item.icon),
              item.href
                ? el("a", { href: item.href, text: item.text })
                : el("span", { text: item.text }),
            ])
          )
        ),
      ]),
    ]),
    el("div.footer__bottom", {
      text: `© ${site.copyrightYear} ${team.name}. All rights reserved.`,
    })
  );

  hydrateIcons(footer);
}

/* ---- Boot ---- */
hydrateIcons(document); // header icons (hamburger)
buildFooter();
router.start();
