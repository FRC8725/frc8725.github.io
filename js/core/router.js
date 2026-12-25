/* =====================================================================
   core/router.js — hash-based client-side router.
   Swaps only the <main> content on navigation (no full page reload).
   Hash routing keeps the site working from static hosting and file paths.
   ===================================================================== */

import { el, mount } from "./dom.js";
import { hydrateIcons } from "./icons.js";
import { enhance, resetMotion } from "./motion.js";

export class Router {
  /**
   * @param {object} opts
   * @param {HTMLElement} opts.outlet - container that receives page content
   * @param {Array} opts.routes - [{ path, label, page: async(ctx)=>Node }]
   * @param {Function} [opts.onNavigate] - called with the active route
   */
  constructor({ outlet, routes, onNavigate }) {
    this.outlet = outlet;
    this.routes = routes;
    this.onNavigate = onNavigate;
    this._token = 0;
    window.addEventListener("hashchange", () => this.resolve());
  }

  get defaultPath() {
    return this.routes[0].path;
  }

  /** Parse "#/robots/2024" → { path: "robots", params: ["2024"] } */
  parseHash() {
    const raw = window.location.hash.replace(/^#\/?/, "");
    const [path, ...params] = raw.split("/").filter(Boolean);
    return { path: path || this.defaultPath, params };
  }

  start() {
    this.resolve();
  }

  async resolve() {
    const { path, params } = this.parseHash();
    const route = this.routes.find((r) => r.path === path) || this.routes[0];
    const token = ++this._token;

    if (this.onNavigate) this.onNavigate(route);
    document.title = `${route.label} · FRC 8725`;
    this.setDescription(route.description);

    // Let the previous page remove its window listeners and timers.
    this._dispose?.();
    this._dispose = null;

    // Loading state
    mount(
      this.outlet,
      el("div.state", {}, [
        el("div.spinner", { role: "status", "aria-label": "載入中" }),
      ])
    );

    try {
      const node = await route.page({ params, navigate: this.go.bind(this) });
      if (token !== this._token) {
        node.dispose?.(); // a newer navigation superseded this one
        return;
      }
      this._dispose = node.dispose;
      resetMotion();
      mount(this.outlet, node);
      hydrateIcons(this.outlet);
      enhance(this.outlet);
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
      this.announce();
    } catch (err) {
      if (token !== this._token) return;
      console.error(err);
      mount(
        this.outlet,
        el("div.state", {}, [
          el("h2.state__title", { text: "無法載入此頁面" }),
          el("p", { text: err.message || "發生未知錯誤，請稍後再試。" }),
          el("button.btn.btn--primary", {
            text: "重新載入",
            on: { click: () => this.resolve() },
          }),
        ])
      );
    }
  }

  /** Keep <meta name="description"> in step with the current page. */
  setDescription(text) {
    const meta = document.querySelector('meta[name="description"]');
    if (!meta) return;
    if (!this._defaultDescription) this._defaultDescription = meta.content;
    meta.content = text || this._defaultDescription;
  }

  /**
   * After a route change, move focus to the page heading so screen readers
   * read the new page, and keyboard users start from the top of it.
   * The very first load keeps focus where the browser put it.
   */
  announce() {
    if (!this._started) {
      this._started = true;
      return;
    }
    const heading = this.outlet.querySelector("h1");
    const target = heading || this.outlet;
    if (heading && !heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  /** Programmatic navigation. */
  go(path) {
    window.location.hash = `#/${path}`;
  }
}
