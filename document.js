/* A2AJ Legal Data Search — document reader */
"use strict";

const CHUNK = 200000; // characters per /fetch request

const params = new URLSearchParams(location.search);
const CITATION = cleanQuery(params.get("citation") || "");
const DOC_TYPE = params.get("doc_type") === "laws" ? "laws" : "cases";
USE_BENCH = params.get("bench") === "1";

let offset = 0;
let meta = null;
let rawText = "";

function textField() {
  return `unofficial_text_${LANG}`;
}

/* Legislation text arrives as light markdown (# headings, *emphasis*).
   Render it minimally; case law stays as plain pre-wrapped text. */
function renderLawText(text) {
  const blocks = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const h = line.match(/^(#{1,5})\s+(.*)/);
    if (h) {
      const level = Math.min(h[1].length + 1, 6);
      blocks.push(`<h${level} class="law-h">${escapeHtml(h[2])}</h${level}>`);
    } else {
      const html = escapeHtml(line).replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
      blocks.push(`<p>${html}</p>`);
    }
  }
  return blocks.join("");
}

function renderText() {
  const article = document.getElementById("doc-text");
  if (DOC_TYPE === "laws") {
    article.classList.add("law");
    article.innerHTML = renderLawText(rawText);
  } else {
    article.textContent = rawText;
  }
}

function renderMeta(doc) {
  const name = pick(doc, "name") || pick(doc, "citation") || CITATION;
  const citation = pick(doc, "citation") || "";
  const citation2 = pick(doc, "citation2") || "";
  const date = fmtDate(pick(doc, "document_date"));
  const official = pick(doc, "url");

  const license = (doc.upstream_license || "").trim();
  const licenseHtml = escapeHtml(license).replace(
    /https?:\/\/[^\s<]+[^\s<.,;:)]/g,
    (url) => `<a href="${url}" target="_blank" rel="noopener">${url}</a>`
  );

  document.title = `${name} — A2AJ`;
  document.getElementById("doc-meta").innerHTML = `
    <h1 class="doc-title">${escapeHtml(name)}</h1>
    <p class="result-meta">
      <span class="badge">${escapeHtml(doc.dataset || "")}</span>
      ${citation ? `<span>${escapeHtml(citation)}</span>` : ""}
      ${citation2 ? `<span>${escapeHtml(citation2)}</span>` : ""}
      ${date ? `<span>${date}</span>` : ""}
      ${citationCountHtml(doc, DOC_TYPE)}
      <span class="badge badge-soft">${t("unofficial")}</span>
    </p>
    <p class="doc-actions">
      ${official ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(official)}" target="_blank" rel="noopener">${t("official")} ↗</a>` : ""}
      ${license ? `<button id="license-toggle" class="btn btn-outline btn-sm" type="button" aria-expanded="false" aria-controls="license-box">${t("license_btn")}</button>` : ""}
    </p>
    ${license ? `<div id="license-box" class="license-box" hidden><strong>${t("license_label")}</strong> ${licenseHtml}</div>` : ""}
  `;

  const toggle = document.getElementById("license-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const box = document.getElementById("license-box");
      box.hidden = !box.hidden;
      toggle.setAttribute("aria-expanded", String(!box.hidden));
    });
  }
}

async function loadChunk() {
  const btn = document.getElementById("load-more");
  btn.hidden = true;
  const article = document.getElementById("doc-text");
  if (offset === 0) article.textContent = t("loading_doc");

  try {
    const data = await apiGet("/fetch", {
      citation: CITATION,
      doc_type: DOC_TYPE,
      output_language: LANG,
      start_char: offset,
      // one char past the chunk so a full chunk means there is truly more to load
      end_char: offset + CHUNK + 1,
    });
    const doc = (data.results || [])[0];
    if (!doc) {
      article.textContent = t("not_found");
      return;
    }
    if (!meta) {
      meta = doc;
      renderMeta(doc);
    }

    const text = doc[textField()] || "";
    if (offset === 0 && !text) {
      article.textContent = t("no_text_lang");
      return;
    }
    rawText += text;
    renderText();
    offset += text.length;
    if (text.length > CHUNK) btn.hidden = false;
  } catch (err) {
    article.textContent = err.message;
  }
}

function reload() {
  offset = 0;
  meta = null;
  rawText = "";
  document.getElementById("doc-text").textContent = "";
  loadChunk();
}

applyI18n();
initLangToggle(reload);
document.getElementById("load-more").addEventListener("click", loadChunk);

// Preserve search results when the user arrived from the search page
document.getElementById("back-link").addEventListener("click", (e) => {
  if (document.referrer.startsWith(location.origin)) {
    e.preventDefault();
    history.back();
  }
});

if (CITATION) {
  reload();
} else {
  document.getElementById("doc-text").textContent = t("not_found");
}
