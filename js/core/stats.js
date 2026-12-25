/* =====================================================================
   core/stats.js — team numbers derived from data/robots.json.
   Titles come from the structured `winner` field on each event
   ("regional", later maybe "district" / "championship"), not from
   matching award names.
   ===================================================================== */

export function isWin(event, level) {
  return Boolean(event.winner) && (!level || event.winner === level);
}

export function totals(robots) {
  let wins = 0, awards = 0, regionalWins = 0, events = 0;
  for (const r of robots) {
    for (const e of r.events || []) {
      events += 1;
      wins += (e.qual?.w || 0) + (e.playoff?.w || 0);
      awards += (e.awards || []).length;
      if (isWin(e, "regional")) regionalWins += 1;
    }
  }
  return { seasons: robots.length, events, wins, awards, regionalWins };
}
