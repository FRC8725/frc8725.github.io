/* =====================================================================
   core/milestones.js — "first ever" badges for a season, shared by the
   Team timeline and the Robots pages (data: robot.milestones).
   ===================================================================== */

import { el } from "./dom.js";

export function milestoneBadges(robot) {
  const m = robot.milestones;
  if (!m?.items?.length) return null;
  return el(`ul.milestones${m.major ? ".milestones--major" : ""}`, {}, m.items.map((text) => el("li.milestone", { text })));
}
