/* =====================================================================
   core/motion.js — small, progressive interaction layer.
   - .reveal          : fades/slides in when scrolled into view (staggered)
   - [data-count-to]  : number counts up when it scrolls into view
   - [data-progress]  : sets --progress (0–1) while the element scrolls by
   - [data-tilt]      : follows the pointer with a gentle 3D tilt
   Everything is skipped when the user prefers reduced motion; content is
   always visible without JS (the hidden state needs html.motion-ready).
   ===================================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let revealObserver;
function getRevealObserver() {
  if (revealObserver) return revealObserver;
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.1 }
  );
  return revealObserver;
}

/*
 * Blocks that pop in on scroll site-wide, without each page having to
 * add .reveal by hand. The hero stays put so the first screen is instant.
 */
const AUTO_REVEAL = [
  ".section-header > *",
  ".tier__head",
  ".impact__title",
  ".robot-detail__intro > *",
  ".robot-detail__media",
  ".stat",
  ".robot-detail__h2",
  ".robot-nav__link",
  ".about-intro__text > *",
  ".about-intro__badge",
  ".about-cta",
  ".prose > *",
].join(",");

/*
 * Fallback alongside the observer: on scroll, show anything already in
 * view, and everything once the page bottom is reached (so short last
 * blocks never stay hidden).
 */
let revealCheckQueued = false;
function revealCheck() {
  revealCheckQueued = false;
  const pending = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!pending.length) return;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  for (const n of pending) {
    if (atBottom || n.getBoundingClientRect().top < window.innerHeight * 0.9) n.classList.add("is-visible");
  }
}
window.addEventListener(
  "scroll",
  () => {
    if (revealCheckQueued) return;
    revealCheckQueued = true;
    requestAnimationFrame(revealCheck);
  },
  { passive: true }
);

/** Called by the router before a new page mounts. */
export function resetMotion() {
  revealObserver?.disconnect();
}

/* Keyboard users: anything that receives focus is shown immediately. */
document.addEventListener("focusin", (e) => {
  e.target.closest?.(".reveal:not(.is-visible)")?.classList.add("is-visible");
});

function setupReveal(root) {
  root.querySelectorAll(AUTO_REVEAL).forEach((n) => {
    if (!n.closest(".hero")) n.classList.add("reveal");
  });
  root.querySelectorAll(".scene").forEach((n) => n.classList.add("reveal", "reveal--scene"));
  // One animation per visual group: drop .reveal from anything already
  // inside another revealing block (scenes animate their own parts, so they
  // do not count).
  root.querySelectorAll(".reveal .reveal").forEach((n) => {
    const outer = n.parentElement.closest(".reveal");
    if (outer && !outer.matches(".reveal--scene")) n.classList.remove("reveal");
  });
  const items = root.querySelectorAll(".reveal:not(.is-visible)");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    items.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  // Stagger siblings that share a parent (cards in a grid, rows in a list).
  const counts = new Map();
  items.forEach((n) => {
    const i = counts.get(n.parentElement) || 0;
    counts.set(n.parentElement, i + 1);
    n.style.setProperty("--reveal-delay", `${Math.min(i, 6) * 70}ms`);
    getRevealObserver().observe(n);
  });
}

function formatNumber(n, decimals) {
  return n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function setupCounters(root) {
  const nodes = root.querySelectorAll("[data-count-to]");
  if (!nodes.length) return;
  const finish = (n) => {
    const to = Number(n.dataset.countTo);
    n.textContent = formatNumber(to, Number(n.dataset.decimals || 0));
  };
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    nodes.forEach(finish);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        const node = entry.target;
        const to = Number(node.dataset.countTo);
        const decimals = Number(node.dataset.decimals || 0);
        const duration = 1200;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          node.textContent = formatNumber(to * eased, decimals);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        // Safety net: rAF pauses in background tabs; never leave a 0 behind.
        setTimeout(() => finish(node), duration + 400);
      }
    },
    { threshold: 0.4 }
  );
  nodes.forEach((n) => {
    n.textContent = formatNumber(0, Number(n.dataset.decimals || 0));
    io.observe(n);
  });
}

/* ---- Scroll progress: one shared rAF-throttled listener ---- */
const progressNodes = new Set();
let progressTicking = false;
function updateProgress() {
  progressTicking = false;
  const vh = window.innerHeight;
  for (const node of progressNodes) {
    if (!node.isConnected) {
      progressNodes.delete(node);
      continue;
    }
    const rect = node.getBoundingClientRect();
    // 0 when the top reaches 70% of the viewport, 1 when the bottom does.
    const p = (vh * 0.7 - rect.top) / Math.max(1, rect.height);
    node.style.setProperty("--progress", Math.max(0, Math.min(1, p)).toFixed(4));
  }
}
function requestProgress() {
  if (progressTicking) return;
  progressTicking = true;
  requestAnimationFrame(updateProgress);
}
window.addEventListener("scroll", requestProgress, { passive: true });
window.addEventListener("resize", requestProgress);

function setupProgress(root) {
  root.querySelectorAll("[data-progress]").forEach((n) => progressNodes.add(n));
  requestProgress();
}

function setupTilt(root) {
  if (reduceMotion.matches || !window.matchMedia("(hover: hover)").matches) return;
  root.querySelectorAll("[data-tilt]").forEach((node) => {
    const max = Number(node.dataset.tilt) || 8;
    let frame;
    const area = node.closest("[data-tilt-area]") || node;
    area.addEventListener("pointermove", (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = area.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        node.style.setProperty("--tilt-x", `${(-y * max).toFixed(2)}deg`);
        node.style.setProperty("--tilt-y", `${(x * max).toFixed(2)}deg`);
      });
    });
    area.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      node.style.setProperty("--tilt-x", "0deg");
      node.style.setProperty("--tilt-y", "0deg");
    });
  });
}

/* Pointer-following highlight: sets --mx / --my (px) on [data-spotlight]. */
function setupSpotlight(root) {
  if (!window.matchMedia("(hover: hover)").matches) return;
  root.querySelectorAll("[data-spotlight]").forEach((node) => {
    node.addEventListener("pointermove", (e) => {
      const r = node.getBoundingClientRect();
      node.style.setProperty("--mx", `${e.clientX - r.left}px`);
      node.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/** Wire up every motion feature inside `root` (call after each render). */
export function enhance(root = document) {
  document.documentElement.classList.add("motion-ready");
  setupReveal(root);
  setupCounters(root);
  setupProgress(root);
  setupTilt(root);
  setupSpotlight(root);
}
