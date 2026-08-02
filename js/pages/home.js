/* =====================================================================
   pages/home.js — Home: hero, ABOUT OUR TEAM, FIRST.
   All copy comes from data/home.json (nothing hard-coded in HTML).
   ===================================================================== */

import { el } from "../core/dom.js";
import { fetchJSON } from "../core/data.js";
import { iconSpan } from "../core/icons.js";

/**
 * Build tagline nodes: "\n" becomes a line break and the accent word is
 * colored differently. Accent is matched at most once per line.
 */
function tagline(text, accent) {
  const nodes = [];
  text.split("\n").forEach((line, i) => {
    if (i > 0) nodes.push(el("br"));
    if (accent && line.includes(accent)) {
      const [before, after] = line.split(accent);
      if (before) nodes.push(document.createTextNode(before));
      nodes.push(el("span.text-accent", { text: accent }));
      if (after) nodes.push(document.createTextNode(after));
    } else {
      nodes.push(document.createTextNode(line));
    }
  });
  return nodes;
}

function heroBackground(hero) {
  const container = el("div.hero__bg", { "aria-hidden": "true" });
  const portraitQuery = window.matchMedia("(orientation: portrait)");
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timer;

  const backgroundsForDevice = () => {
    const configured = hero.backgrounds;
    if (Array.isArray(configured)) return configured.filter(Boolean);

    const preferred = portraitQuery.matches ? configured?.vertical : configured?.horizontal;
    const fallback = portraitQuery.matches ? configured?.horizontal : configured?.vertical;
    return (preferred?.length ? preferred : fallback || []).filter(Boolean);
  };

  const renderSlides = () => {
    window.clearInterval(timer);
    container.replaceChildren();

    const slides = backgroundsForDevice().map((src, index) => {
      const slide = el(`div.hero__slide${index === 0 ? ".is-active" : ""}`);
      slide.style.backgroundImage = `url("${src}")`;
      return slide;
    });
    container.append(...slides);

    if (slides.length > 1 && !reduceMotionQuery.matches) {
      let current = 0;
      const interval = Math.max(1000, Number(hero.slideInterval) || 5000);
      timer = window.setInterval(() => {
        if (!container.isConnected) {
          window.clearInterval(timer);
          return;
        }
        slides[current].classList.remove("is-active");
        current = (current + 1) % slides.length;
        slides[current].classList.add("is-active");
      }, interval);
    }
  };

  portraitQuery.addEventListener("change", renderSlides);
  reduceMotionQuery.addEventListener("change", renderSlides);
  renderSlides();

  return container;
}

export default async function renderHome() {
  const data = await fetchJSON("data/home.json");
  const page = el("div.page.home");

  /* ---- Hero ---- */
  const hero = data.hero;
  page.append(
    el("section.hero", { "aria-labelledby": "hero-title" }, [
      heroBackground(hero),
      el("div.hero__inner.container", {}, [
        el("img.hero__logo", {
          src: hero.logo,
          alt: `${data.team || "FRC 8725"} logo`,
          width: 240,
          height: 240,
        }),
        el("h1.hero__title", { id: "hero-title" }, tagline(hero.tagline, hero.accentWord)),
      ]),
      el("a.hero__scroll", { href: "#about-title", "aria-label": "前往關於團隊" }, [
        iconSpan("chevron-down"),
      ]),
    ])
  );

  /* ---- ABOUT OUR TEAM ---- */
  const about = data.about;
  page.append(
    el("section.section.about", { "aria-labelledby": "about-title" }, [
      el("div.about__stripes", { "aria-hidden": "true" }),
      el("div.container.about__inner", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: about.eyebrow }),
          el("h2.section-header__title", { id: "about-title", text: about.title }),
          el("div.section-header__rule"),
        ]),
        el(
          "div.about__body",
          {},
          about.paragraphs.map((p) => el("p", { text: p }))
        ),
      ]),
    ])
  );

  /* ---- FIRST ---- */
  const first = data.first;
  page.append(
    el("section.first", { "aria-labelledby": "first-title" }, [
      el("div.first__content", {}, [
        el("div.first__text", {}, [
          el("h2.first__title", { id: "first-title", text: first.title }),
          el("div.section-header__rule"),
          ...first.paragraphs.map((p) => el("p.first__paragraph", { text: p })),
          el(
            "a.btn.btn--ghost.first__cta",
            { href: first.cta.url, target: "_blank", rel: "noopener noreferrer" },
            [el("span", { text: first.cta.label }), iconSpan("external")]
          ),
        ]),
      ]),
      el("div.first__media", {}, [
        el("img", {
          src: first.image,
          alt: first.imageAlt || "",
          loading: "lazy",
        }),
      ]),
    ])
  );

  return page;
}
