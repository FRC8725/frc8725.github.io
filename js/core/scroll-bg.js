/* =====================================================================
   core/scroll-bg.js — scroll-driven background animation.
   A fixed layer behind every page: faint gears that turn as you scroll
   (meshing gears turn opposite ways) and an orange "circuit" trace that
   draws itself as you go down the page. Kept very low contrast so it
   never competes with the content. Static when reduced motion is on.
   ===================================================================== */

const NS = "http://www.w3.org/2000/svg";

/** SVG path for a gear centred on 0,0. */
function gearPath(teeth, rOuter, rInner, rHole) {
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const w = step * 0.22;
    pts.push([a - step / 2 + w, rInner], [a - w, rOuter], [a + w, rOuter], [a + step / 2 - w, rInner]);
  }
  const d = pts
    .map(([a, r], i) => `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`)
    .join(" ");
  // hole as a second subpath (even-odd fill)
  return `${d} Z M${rHole} 0 A${rHole} ${rHole} 0 1 0 ${-rHole} 0 A${rHole} ${rHole} 0 1 0 ${rHole} 0 Z`;
}

const GEARS = [
  // x, y in % of viewport; size in px; teeth; speed (deg per px scrolled)
  { x: 92, y: 18, r: 170, teeth: 18, speed: 0.12 },
  { x: 92 - 14.5, y: 18 + 21, r: 100, teeth: 11, speed: -0.2 },
  { x: 6, y: 72, r: 210, teeth: 22, speed: -0.09 },
  { x: 6 + 13, y: 72 - 24, r: 90, teeth: 10, speed: 0.21 },
];

export function startScrollBackground() {
  const layer = document.createElement("div");
  layer.className = "scroll-bg";
  layer.setAttribute("aria-hidden", "true");

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "scroll-bg__svg");
  svg.setAttribute("preserveAspectRatio", "none");
  layer.append(svg);

  const gears = GEARS.map((g) => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", gearPath(g.teeth, g.r, g.r * 0.84, g.r * 0.3));
    p.setAttribute("class", "scroll-bg__gear");
    p.setAttribute("fill-rule", "evenodd");
    svg.append(p);
    return { ...g, el: p };
  });

  // Circuit trace: a right-angled line down the left/right edges.
  const trace = document.createElementNS(NS, "path");
  trace.setAttribute("class", "scroll-bg__trace");
  svg.append(trace);
  const nodes = document.createElementNS(NS, "g");
  nodes.setAttribute("class", "scroll-bg__nodes");
  svg.append(nodes);

  document.body.prepend(layer);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0;
  let h = 0;
  let traceLen = 0;

  const layout = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const x1 = w * 0.035;
    const x2 = w * 0.965;
    const d = [
      `M${x1} -10`,
      `L${x1} ${h * 0.3}`,
      `L${x1 + 40} ${h * 0.36}`,
      `L${x1 + 40} ${h * 0.55}`,
      `L${x1} ${h * 0.6}`,
      `L${x1} ${h + 10}`,
      `M${x2} -10`,
      `L${x2} ${h * 0.45}`,
      `L${x2 - 40} ${h * 0.5}`,
      `L${x2 - 40} ${h * 0.8}`,
      `L${x2} ${h * 0.85}`,
      `L${x2} ${h + 10}`,
    ].join(" ");
    trace.setAttribute("d", d);
    traceLen = trace.getTotalLength();
    trace.style.strokeDasharray = `${traceLen}`;
    nodes.replaceChildren(
      ...[
        [x1 + 40, h * 0.36],
        [x1, h * 0.6],
        [x2 - 40, h * 0.5],
        [x2, h * 0.85],
      ].map(([cx, cy]) => {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", cx);
        c.setAttribute("cy", cy);
        c.setAttribute("r", 4);
        return c;
      })
    );
    update();
  };

  let queued = false;
  function update() {
    queued = false;
    const y = reduce.matches ? 0 : window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - h);
    const p = reduce.matches ? 1 : Math.min(1, y / max);
    for (const g of gears) {
      // gears drift up a little slower than the page (parallax) and turn
      const gx = (g.x / 100) * w;
      const gy = (g.y / 100) * h - y * 0.08;
      g.el.setAttribute("transform", `translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${(y * g.speed).toFixed(2)})`);
    }
    trace.style.strokeDashoffset = String(traceLen * (1 - p));
    layer.style.setProperty("--bg-p", p.toFixed(3));
  }
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", layout);
  reduce.addEventListener("change", update);
  // Page height changes after each route render.
  window.addEventListener("hashchange", () => setTimeout(update, 400));
  layout();
}
