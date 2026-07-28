/* =====================================================================
   core/data.js — data loading helpers (JSON + text/Markdown)
   Results are cached so navigating between pages does not refetch.
   ===================================================================== */

const cache = new Map();

async function request(url, parse) {
  if (cache.has(url)) return cache.get(url);
  const promise = (async () => {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(`無法載入 ${url}（HTTP ${res.status}）`);
    return parse(res);
  })();
  cache.set(url, promise);
  try {
    return await promise;
  } catch (err) {
    cache.delete(url); // allow retry on failure
    throw err;
  }
}

/** Fetch and parse a JSON file. */
export function fetchJSON(url) {
  return request(url, (res) => res.json());
}

/** Fetch a text file (e.g. Markdown). */
export function fetchText(url) {
  return request(url, (res) => res.text());
}
