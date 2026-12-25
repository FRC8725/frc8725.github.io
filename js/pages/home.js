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

/**
 * Hero / ABOUT background. With hero.video the clip plays first and the
 * button swaps it for the rotating photos (and back); without a video the
 * button pauses the photos (WCAG 2.2.2). Reduced motion: one still photo.
 */
function heroBackground(hero) {
  // Own wrapper, so swapping it leaves the story photos in the container.
  const media = el("div");
  const container = el("div.hero__bg", { "aria-hidden": "true" }, [media]);
  let paused = false;
  const pauseBtn = el("button.hero__pause", { type: "button" });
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

  const video = hero.video
    ? el("video.hero__video", { src: hero.video, muted: true, loop: true, playsInline: true, preload: "auto" })
    : null;

  const render = () => {
    window.clearInterval(timer);
    const still = reduceMotionQuery.matches;
    pauseBtn.hidden = still;
    pauseBtn.setAttribute(
      "aria-label",
      video ? (paused ? "播放背景影片" : "暫停影片，改播照片") : paused ? "繼續背景輪播" : "暫停背景輪播"
    );
    pauseBtn.replaceChildren(iconSpan(paused ? "play" : "pause"));

    if (video && !paused && !still) {
      media.replaceChildren(video);
      video.play().catch(() => {});
      return;
    }
    video?.pause();
    if (!video && paused) return; // keep the current photo on screen

    const sources = backgroundsForDevice();
    const slides = sources.map((_, index) => el(`div.hero__slide${index === 0 ? ".is-active" : ""}`));
    // Each slide gets its photo only after it has downloaded,
    // so the carousel never fades to an empty background.
    const ready = new Map(); // index → Promise<boolean>
    const load = (i) => {
      if (ready.has(i)) return ready.get(i);
      const p = new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          slides[i].style.backgroundImage = `url("${sources[i]}")`;
          resolve(true);
        };
        img.onerror = () => resolve(false);
        img.src = sources[i];
      });
      ready.set(i, p);
      return p;
    };
    // The paused frame stays underneath until the first photo is ready.
    load(0).then(() => video?.paused && video.remove());
    if (!still && slides.length > 1) load(1);
    media.replaceChildren(...(video?.isConnected ? [video] : []), ...slides);

    if (slides.length < 2) pauseBtn.hidden = !video || still;
    else if (!still) {
      let current = 0;
      const interval = Math.max(1000, Number(hero.slideInterval) || 5000);
      timer = window.setInterval(async () => {
        if (!container.isConnected) {
          window.clearInterval(timer);
          return;
        }
        // Skip photos that failed to load; keep the current one meanwhile.
        let next = (current + 1) % slides.length;
        for (let tries = 0; tries < slides.length - 1; tries++) {
          if (await load(next)) break;
          next = (next + 1) % slides.length;
        }
        if (next === current || !(await load(next)) || !container.isConnected) return;
        slides[current].classList.remove("is-active");
        current = next;
        slides[current].classList.add("is-active");
        load((current + 1) % slides.length); // warm up the next one
      }, interval);
    }
  };

  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    render();
  });
  portraitQuery.addEventListener("change", render);
  reduceMotionQuery.addEventListener("change", render);
  render();

  const dispose = () => {
    window.clearInterval(timer);
    video?.pause();
    portraitQuery.removeEventListener("change", render);
    reduceMotionQuery.removeEventListener("change", render);
  };
  return { container, pauseBtn, dispose };
}

/**
 * The hero stage stays pinned while its headlines swap one after another.
 * Reduced motion shows them all in order instead (see home.css).
 */
function heroScroll(heroEl) {
  const stage = heroEl.querySelector(".hero__stage");
  const beats = [...heroEl.querySelectorAll(".hero__beat")];
  const storyBgs = [...heroEl.querySelectorAll(".hero__story-bg")];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const last = beats.length - 1;

  return onScrollFrame(reduce, () => {
    if (reduce.matches) {
      beats.forEach((b) => (b.style.cssText = ""));
      storyBgs.forEach((l) => (l.style.opacity = ""));
      heroEl.style.removeProperty("--story-p");
      return;
    }
    const story = ramp(window.scrollY, 0, Math.max(1, heroEl.offsetHeight - stage.offsetHeight));
    heroEl.style.setProperty("--story-p", story.toFixed(4));

    // Swap the headline: the old line lifts away, the next rises in.
    // Every beat gets an equal share of the scroll; at = 1.5 is halfway through beat 1.
    const at = story * beats.length;
    beats.forEach((beat, i) => {
      const fadeIn = i === 0 ? 1 : ramp(at, i - 0.06, i + 0.09);
      const fadeOut = 1 - (i === last ? ramp(at, i + 0.88, i + 1.03) : ramp(at, i + 0.79, i + 0.94));
      const shown = fadeIn * fadeOut;
      beat.style.opacity = shown.toFixed(3);
      beat.style.transform = `translateY(${((1 - fadeIn) * 48 - (1 - fadeOut) * 48).toFixed(1)}px)`;
      beat.style.visibility = shown < 0.01 ? "hidden" : "visible";
    });
    // A beat's photo fades in with it and stays until the next one covers it.
    storyBgs.forEach((layer) => {
      const i = Number(layer.dataset.beat);
      layer.style.opacity = ramp(at, i - 0.18, i + 0.09).toFixed(3);
    });
  });
}

/** Story beats to show; blank or "example" titles are placeholders. */
function storyBeats(hero) {
  const list = Array.isArray(hero.story) ? hero.story : [];
  return list.filter((beat) => !["", "example"].includes(String(beat?.title ?? "").trim().toLowerCase()));
}

/** Arrow button: go to the next headline, or after the last one to ABOUT
    with all of its text and the team button already showing. */
function scrollToNext(heroEl) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const about = reduce ? document.querySelector(".about") : [...document.querySelectorAll(".about__snap")].at(-1);
  const headerHeight = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  // Reduced motion lists every headline above the arrow already.
  const stops = reduce ? [] : [...heroEl.querySelectorAll(".hero__snap")];
  const next = stops.find((stop) => stop.getBoundingClientRect().top - headerHeight > 8) || about;
  next?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** 0 before a, 1 after b, linear in between. */
const ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** Run update at most once per frame on scroll / resize; returns a disposer. */
function onScrollFrame(reduce, update) {
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  reduce.addEventListener("change", queue);
  queue();
  return () => {
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
    reduce.removeEventListener("change", queue);
  };
}

/* ABOUT keeps its header and revealed paragraphs in place.
   Each fade-in is followed by a reading hold; snap where it completes. */
const ABOUT_WINDOWS = [
  [-1, 0],
  [0.32, 0.40],
  [0.64, 0.72],
];
const ABOUT_SNAPS = ABOUT_WINDOWS.map(([, inEnd]) => inEnd);
function aboutScroll(section) {
  const stage = section.querySelector(".about__stage");
  const steps = [...section.querySelectorAll(".about__step")];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  return onScrollFrame(reduce, () => {
    if (reduce.matches) {
      steps.forEach((s) => (s.style.cssText = ""));
      section.style.removeProperty("--about-bg-opacity");
      return;
    }
    const range = Math.max(1, section.offsetHeight - stage.offsetHeight);
    const scrolled = stage.getBoundingClientRect().top - section.getBoundingClientRect().top; // how far the stage has slid down
    const prog = Math.min(1, Math.max(0, scrolled / range));
    steps.forEach((s, i) => {
      const [a, b] = ABOUT_WINDOWS[i];
      const shown = a < 0 ? 1 : ramp(prog, a, b);
      s.style.opacity = shown.toFixed(3);
      s.style.transform = `translateY(${((1 - shown) * 30).toFixed(1)}px)`;
      s.style.visibility = shown === 0 ? "hidden" : "visible";
    });
    // Progress stays at zero while the stage enters, and at one after
    // it unpins: hide the photos in both cases so they never scroll in/out.
    const bgOpacity = ramp(prog, 0, 0.08) * (1 - ramp(prog, 0.92, 1));
    section.style.setProperty("--about-bg-opacity", bgOpacity.toFixed(3));
  });
}

export default async function renderHome() {
  const data = await fetchJSON("data/home.json");
  const page = el("div.page.home");

  /* ---- Hero ---- */
  const hero = data.hero;
  const story = storyBeats(hero);
  const beatCount = story.length + 1; // the intro headline comes first
  const bg = heroBackground(hero);
  page.append(
    el("section.hero", {
      "aria-labelledby": "hero-title",
      "data-tilt-area": "",
      // Without a story the hero is one plain screen, so ABOUT is right below.
      style: `--beats:${story.length ? beatCount : 0}`,
    }, [
      // Invisible snap points, one per headline (CSS scroll-snap, proximity).
      ...Array.from({ length: beatCount }, (_, i) =>
        el("div.hero__snap", { "aria-hidden": "true", style: `--at:${i && (i + 0.15) / beatCount}` })
      ),
      el("div.hero__stage", {}, [
      bg.container,
      el("div.hero__inner.container", {}, [
        el("div.hero__beat.hero__beat--intro", {}, [
          el("img.hero__logo", {
            "data-tilt": "10",
            src: hero.logo,
            alt: `${data.team || "FRC 8725"} logo`,
            width: 240,
            height: 240,
          }),
          hero.eyebrow ? el("p.hero__eyebrow", { text: hero.eyebrow }) : null,
          el("h1.hero__title", { id: "hero-title" }, tagline(hero.tagline, hero.accentWord)),
        ]),
        // Later headlines take over while the stage stays pinned.
        ...story.map((beat) =>
          el("div.hero__beat.hero__beat--story", {}, [
            el("p.hero__story-title", {}, tagline(beat.title, beat.accent)),
            beat.text ? el("p.hero__story-text", { text: beat.text }) : null,
          ])
        ),
      ]),
      // A button, not href="#about-title": the hash router would treat
      // that fragment as a route and reload Home instead of scrolling.
      el(
        "button.hero__scroll",
        {
          type: "button",
          "aria-label": story.length ? "前往下一段" : "前往關於團隊",
          on: { click: (event) => scrollToNext(event.currentTarget.closest(".hero")) },
        },
        [iconSpan("chevron-down")]
      ),
      bg.pauseBtn,
      ]),
    ])
  );

  /* ---- ABOUT OUR TEAM ---- */
  const about = data.about;
  const aboutParagraphs = about.paragraphs;
  const aboutGroups = [aboutParagraphs.slice(0, 2).join(""), aboutParagraphs[2]];
  // The original rotating hero photos now live behind ABOUT OUR TEAM.
  const aboutBg = heroBackground({ ...hero, video: null });
  aboutBg.container.classList.add("about__bg");
  aboutBg.pauseBtn.classList.add("about__pause");
  page.append(
    el("section.about", { "aria-labelledby": "about-title" }, [
      ...ABOUT_SNAPS.map((at) => el("div.about__snap", { "aria-hidden": "true", style: `--at:${at}` })),
      el("div.about__stage", {}, [
      aboutBg.container,
      aboutBg.pauseBtn,
      el("div.container.about__inner", {}, [
       el("div.about__text", {}, [
        el("div.section-header", {}, [
          el("p.section-header__eyebrow", { text: about.eyebrow }),
          el("h2.section-header__title", { id: "about-title", text: about.title }),
          el("div.section-header__rule"),
        ]),
        el(
          "div.about__body",
          {},
          [
            ...aboutGroups.map((p) => el("p.about__step", { text: p })),
            el("div.about__step", {}, [
              el("a.btn.btn--secondary.about__more", { href: "#/about" }, [
                el("span", { text: "認識我們的隊伍" }),
                iconSpan("arrow-right"),
              ]),
            ]),
          ]
        ),
       ]),
      ]),
      ]),
    ])
  );

  /* ---- FIRST ---- */
  const first = data.first;
  page.append(
    el("section.first.scene", { "aria-labelledby": "first-title" }, [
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

  // Story beats can bring their own photo; it fades in over the carousel
  // (inside .hero__bg, so it shares the zoom and blur).
  story.forEach((beat, i) => {
    if (!beat.background) return;
    const layer = el("div.hero__story-bg", { "data-beat": String(i + 1) });
    layer.style.backgroundImage = `url("${beat.background}")`;
    bg.container.append(layer);
  });

  const stopHero = story.length ? heroScroll(page.querySelector(".hero")) : () => {};
  const stopAbout = aboutScroll(page.querySelector(".about"));
  document.documentElement.classList.add("story-snap");
  page.dispose = () => {
    stopHero();
    stopAbout();
    bg.dispose();
    aboutBg.dispose();
    document.documentElement.classList.remove("story-snap");
  };
  return page;
}
