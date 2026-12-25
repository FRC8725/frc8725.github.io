/* =====================================================================
   main.js — application bootstrap: routes, navigation, footer, router.
   ===================================================================== */

import { el, mount } from "./core/dom.js";
import { fetchJSON } from "./core/data.js";
import { hydrateIcons, iconSpan } from "./core/icons.js";
import { Router } from "./core/router.js";
import { startScrollBackground } from "./core/scroll-bg.js";

import renderHome from "./pages/home.js";
import renderSponsors from "./pages/sponsors.js";
import renderNews from "./pages/news.js";
import renderRobots from "./pages/robots.js";
import renderApps from "./pages/apps.js";
import renderStem from "./pages/stem.js";
import renderAbout from "./pages/about.js";

/* Route table — order defines nav order; first route is the default.
   `group` splits the nav with dividers: Home | content | tools. */
const routes = [
  { path: "home", label: "Home", group: "home", page: renderHome,
    description: "FRC 8725 MISTYPANTHER — 新北市立南山高中 FRC 機器人團隊。Keep Going And Dream It." },
  { path: "about", label: "Team", group: "content", page: renderAbout,
    description: "認識 FRC 8725 MISTYPANTHER：隊伍故事、歷年賽季時間軸與分組介紹。" },
  { path: "sponsors", label: "Sponsors", group: "content", page: renderSponsors,
    description: "支持 FRC 8725 的贊助夥伴，以及成為贊助商的方式。" },
  { path: "news", label: "News", group: "content", page: renderNews,
    description: "FRC 8725 最新消息：比賽成果、團隊交流與重要里程碑。" },
  { path: "robots", label: "Robots", group: "content", page: renderRobots,
    description: "FRC 8725 歷屆機器人、比賽影片、賽季戰績、獎項與機器人程式。" },
  { path: "stem", label: "STEM", group: "content", page: renderStem,
    description: "FRC 8725 的 STEM 教育推廣與社區活動紀錄。" },
  { path: "apps", label: "MistApps", group: "tools", page: renderApps,
    description: "FRC 8725 自行開發的 Mist 系列網頁工具：偵察、任務、加工、文件與庫存管理。" },
];

/* ---- Build primary navigation links ---- */
const navList = document.getElementById("nav-list");
const navLinks = new Map();
let lastGroup = routes[0].group;
for (const route of routes) {
  if (route.group !== lastGroup) navList.append(el("li.nav-divider", { "aria-hidden": "true" }));
  lastGroup = route.group;
  const link = el("a.nav-link", { href: `#/${route.path}`, text: route.label });
  navLinks.set(route.path, link);
  navList.append(el("li", {}, [link]));
}

/* ---- Mobile nav toggle ---- */
const nav = document.getElementById("site-nav");
const toggle = document.getElementById("nav-toggle");
const mobileNav = window.matchMedia("(max-width: 860px)");
// A collapsed mobile menu is taken out of the tab order and a11y tree.
const syncNavInert = () => {
  nav.inert = mobileNav.matches && !nav.classList.contains("is-open");
};
const closeNav = ({ restoreFocus = false } = {}) => {
  const wasOpen = nav.classList.contains("is-open");
  nav.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "開啟選單");
  syncNavInert();
  if (wasOpen && restoreFocus) toggle.focus();
};
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "關閉選單" : "開啟選單");
  syncNavInert();
});
navList.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeNav();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeNav({ restoreFocus: true });
});
mobileNav.addEventListener("change", syncNavInert);
syncNavInert();

/* ---- Skip link: move focus to <main> without touching the route ---- */
document.querySelector(".skip-link").addEventListener("click", (e) => {
  e.preventDefault();
  const main = document.getElementById("app-content");
  main.focus({ preventScroll: true });
  main.scrollIntoView();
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
startScrollBackground();
hydrateIcons(document); // header icons (hamburger)
buildFooter();
router.start();
