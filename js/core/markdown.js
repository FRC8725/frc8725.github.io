/* =====================================================================
   core/markdown.js — minimal, dependency-free Markdown → HTML renderer.
   Supports: headings, bold/italic, inline code, links, images, ordered &
   unordered lists, blockquotes, fenced code, horizontal rules, paragraphs.
   Output is escaped before formatting, so raw HTML in source is not run.
   ===================================================================== */

import { escapeHtml } from "./dom.js";

/** Strip an optional leading YAML front-matter block (--- ... ---). */
export function stripFrontMatter(src) {
  const match = src.match(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return match ? src.slice(match[0].length) : src;
}

/**
 * Only allow safe link targets: http(s), mailto, tel, in-page/route
 * hashes and relative paths. Anything with another scheme
 * (javascript:, data:, vbscript: …) becomes "#".
 */
export function safeUrl(url) {
  const u = url.trim();
  const scheme = u.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!scheme) return u; // relative path or #hash
  return /^(https?|mailto|tel)$/i.test(scheme[1]) ? u : "#";
}

function inline(text) {
  let out = escapeHtml(text);
  // Code, images and links become placeholders first so the bold/italic
  // pass cannot touch their URLs or contents.
  const tokens = [];
  const keep = (html) => `\u0000${tokens.push(html) - 1}\u0000`;
  out = out.replace(/`([^`]+)`/g, (_, code) => keep(`<code>${code}</code>`));
  // images: ![alt](url)
  out = out.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, alt, url, title) =>
      keep(`<img src="${safeUrl(url)}" alt="${alt}"${title ? ` title="${title}"` : ""} loading="lazy" />`)
  );
  // links: [text](url)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const href = safeUrl(url);
    const external = /^https?:/i.test(href);
    const rel = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return keep(`<a href="${href}"${rel}>${label}</a>`);
  });
  // bold then italic
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
}

/** Render a Markdown string to an HTML string. */
export function renderMarkdown(source) {
  const src = stripFrontMatter(source).replace(/\r\n/g, "\n");
  const lines = src.split("\n");
  const html = [];
  let i = 0;

  const flushList = (ordered, items) => {
    const tag = ordered ? "ol" : "ul";
    html.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</${tag}>`);
  };

  while (i < lines.length) {
    const line = lines[i];

    // fenced code block
    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; // skip closing fence
      html.push(`<pre><code>${escapeHtml(buf.join("\n"))}</code></pre>`);
      continue;
    }

    // blank line
    if (/^\s*$/.test(line)) {
      i++;
      continue;
    }

    // horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      html.push("<hr />");
      i++;
      continue;
    }

    // heading
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // blockquote (consume consecutive)
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      html.push(`<blockquote>${inline(buf.join(" "))}</blockquote>`);
      continue;
    }

    // unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i]))
        items.push(lines[i++].replace(/^\s*[-*+]\s+/, ""));
      flushList(false, items);
      continue;
    }

    // ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i]))
        items.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
      flushList(true, items);
      continue;
    }

    // paragraph (consume consecutive non-blank, non-structural lines)
    const buf = [];
    while (
      i < lines.length &&
      !/^\s*$/.test(lines[i]) &&
      !/^(#{1,6}\s|>\s?|```|\s*[-*+]\s+|\s*\d+\.\s+)/.test(lines[i]) &&
      !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])
    ) {
      buf.push(lines[i++]);
    }
    html.push(`<p>${inline(buf.join(" "))}</p>`);
  }

  return html.join("\n");
}
