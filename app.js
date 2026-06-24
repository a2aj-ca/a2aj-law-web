/* A2AJ Legal Data Search — search page */
"use strict";

const $ = (sel) => document.querySelector(sel);

let DOC_TYPE = "cases";
let COVERAGE = { cases: [], laws: [] }; // populated live from /coverage

/* Loose citation patterns — used to decide whether the name field is worth a direct /fetch.
   Cases cover both neutral ("2020 SCC 5") and older reporter-style ("[1999] 3 SCR 456",
   where a volume number precedes the reporter) citations. The reporter token allows dots
   so dotted forms ("[1990] 1 S.C.R. 282") match as well as "SCR" — the /fetch endpoint
   normalizes the punctuation itself, this only decides whether to fire it. */
const CITATION_CASES = /^\[?\d{4}\]?,?\s+(\d+\s+)?[A-Za-zÀ-ÿ.]+\s+\d+/;
/* IRB docket numbers (RPD/RAD) are the citation for those cases, which carry no name at
   all — e.g. "MB7-15824", "TC4-101510". A name search can never find them, but /fetch
   matches the docket exactly, so treat a bare docket as citation-like. (Dashes are folded
   to a plain ASCII hyphen by cleanQuery before this runs.) */
const CITATION_DOCKET = /^[A-Za-z]{2}\d{1,2}-\d{3,}$/;
const CITATION_LAWS = /^(RSC|SC|SOR|LRC|LC|DORS|RSO|SO|LRO|LO|O\s?Reg|Règl|RSBC|SBC|BC\s?Reg)\b/i;

/* The name search runs through the API's query parser, where characters like brackets,
   braces and quotes are reserved syntax — e.g. "[1999] 3 SCR 456" otherwise fails with a
   400 parse error. Names match on word tokens (punctuation is ignored on both sides), so
   neutralize the reserved characters to spaces. Full-text search keeps them: it relies on
   the AND/OR/quote/wildcard syntax. */
function sanitizeNameQuery(q) {
  return q.replace(/[-+=&|!(){}[\]^"~*?:\\\/<>]/g, " ").replace(/\s+/g, " ").trim();
}

/* ---------- coverage (live, no manual updates) ---------- */

async function loadCoverage() {
  const cacheKey = USE_BENCH ? "a2aj-coverage-bench" : "a2aj-coverage";
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) {
    COVERAGE = JSON.parse(cached);
  } else {
    const [cases, laws] = await Promise.all([
      apiGet("/coverage", { doc_type: "cases" }),
      apiGet("/coverage", { doc_type: "laws" }),
    ]);
    COVERAGE = { cases: cases.results, laws: laws.results };
    sessionStorage.setItem(cacheKey, JSON.stringify(COVERAGE));
  }
  renderDatasetSelect();
  renderCoverageTable();
}

function renderDatasetSelect() {
  const sel = $("#f-dataset");
  const current = sel.value;
  sel.innerHTML = "";
  const all = document.createElement("option");
  all.value = "";
  all.textContent = t(DOC_TYPE === "cases" ? "all_datasets_cases" : "all_datasets_laws");
  sel.appendChild(all);
  for (const d of COVERAGE[DOC_TYPE]) {
    const opt = document.createElement("option");
    opt.value = d.dataset;
    opt.textContent = `${pick(d, "description") || d.dataset} (${d.dataset})`;
    sel.appendChild(opt);
  }
  if ([...sel.options].some((o) => o.value === current)) sel.value = current;
}

function renderCoverageTable() {
  const rows = [...COVERAGE.cases, ...COVERAGE.laws];
  const head = ["cov_dataset", "cov_description", "cov_earliest", "cov_latest", "cov_count"]
    .map((k) => `<th>${t(k)}</th>`).join("");
  const body = rows.map((d) => `
    <tr>
      <td class="mono">${escapeHtml(d.dataset)}</td>
      <td>${escapeHtml(pick(d, "description") || "")}</td>
      <td class="mono">${fmtDate(d.earliest_document_date)}</td>
      <td class="mono">${fmtDate(d.latest_document_date)}</td>
      <td class="num">${localeNum(d.number_of_documents)}</td>
    </tr>`).join("");
  $("#coverage-table").innerHTML = `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
}

/* ---------- tabs ---------- */

function setDocType(type) {
  DOC_TYPE = type;
  document.querySelectorAll(".tab").forEach((b) => {
    const active = b.dataset.type === type;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", active);
  });
  $("#q-name").dataset.i18nPlaceholder = type === "cases" ? "ph_name_cases" : "ph_name_laws";
  $("#q-name").placeholder = t($("#q-name").dataset.i18nPlaceholder);
  renderDatasetSelect();
}

/* ---------- search ---------- */

function docUrl(citation) {
  return `document.html?citation=${encodeURIComponent(citation)}&doc_type=${DOC_TYPE}${USE_BENCH ? "&bench=1" : ""}`;
}

function resultCard(item, { direct = false } = {}) {
  const name = pick(item, "name") || pick(item, "citation") || "—";
  const citation = pick(item, "citation") || "";
  const citation2 = pick(item, "citation2") || "";
  const date = fmtDate(pick(item, "document_date"));
  const official = pick(item, "url");

  // Snippets come back with <em> highlight tags; escape everything else.
  const snippet = item.snippet
    ? escapeHtml(item.snippet).replace(/&lt;em&gt;/g, "<em>").replace(/&lt;\/em&gt;/g, "</em>")
    : "";

  return `
  <article class="result${direct ? " result-direct" : ""}">
    ${direct ? `<p class="direct-label">${t("direct_match")}</p>` : ""}
    <h3 class="result-name"><a href="${docUrl(citation)}">${escapeHtml(name)}</a></h3>
    <p class="result-meta">
      <span class="badge">${escapeHtml(item.dataset || "")}</span>
      ${citation ? `<span>${escapeHtml(citation)}</span>` : ""}
      ${citation2 ? `<span>${escapeHtml(citation2)}</span>` : ""}
      ${date ? `<span>${date}</span>` : ""}
      ${citationCountHtml(item, DOC_TYPE)}
      ${official ? `<a class="official-link" href="${escapeHtml(official)}" target="_blank" rel="noopener">${t("official")} ↗</a>` : ""}
    </p>
    ${snippet ? `<p class="snippet">…${snippet}…</p>` : ""}
  </article>`;
}

async function doSearch() {
  // Pasted citations often carry invisible bidi/zero-width characters; strip them in
  // place so the value the user sees, shares, and searches is plain regular text.
  $("#q-text").value = cleanQuery($("#q-text").value);
  $("#q-name").value = cleanQuery($("#q-name").value);
  const text = $("#q-text").value.trim();
  const name = $("#q-name").value.trim();
  if (!text && !name) return;

  const results = $("#results");
  results.innerHTML = `<p class="status">${t("searching")}</p>`;

  const params = {
    doc_type: DOC_TYPE,
    size: 25,
    search_language: LANG,
    sort_results: $("#f-sort").value,
    dataset: $("#f-dataset").value,
    start_date: $("#f-from").value,
    end_date: $("#f-to").value,
  };

  // Direct citation lookup (metadata only: end_char=0) when the name field looks like a citation
  const citationLike = name && (DOC_TYPE === "cases"
    ? CITATION_CASES.test(name) || CITATION_DOCKET.test(name)
    : CITATION_LAWS.test(name));
  const directPromise = citationLike
    ? apiGet("/fetch", { citation: name, doc_type: DOC_TYPE, output_language: "both", end_char: 0 })
        .then((d) => (d.results || [])[0] || null).catch(() => null)
    : Promise.resolve(null);

  // Main search: document text takes priority; otherwise search by name.
  // Name queries are sanitized so reserved characters (e.g. the brackets in
  // "[1999] 3 SCR 456") can't trip the API's query parser.
  const searchPromise = apiGet("/search", {
    ...params,
    query: text || sanitizeNameQuery(name),
    search_type: text ? "full_text" : "name",
  });

  try {
    const [direct, search] = await Promise.all([directPromise, searchPromise]);
    let items = search.results || [];
    let filteredByName = false;

    // Both fields filled: filter full-text hits by name terms, client-side
    if (text && name && !citationLike) {
      const terms = name.toLowerCase().split(/\s+/);
      items = items.filter((it) => {
        const n = (pick(it, "name") || "").toLowerCase();
        return terms.every((term) => n.includes(term));
      });
      filteredByName = true;
    }

    // Drop the search hit that duplicates the direct match
    if (direct) {
      const dc = pick(direct, "citation");
      items = items.filter((it) => pick(it, "citation") !== dc);
    }

    let html = "";
    if (direct) html += resultCard(direct, { direct: true });
    if (items.length || direct) {
      const label = filteredByName ? t("name_filtered") : t("n_results", items.length + (direct ? 1 : 0));
      html = `<p class="result-count">${label}</p>` + html + items.map((it) => resultCard(it)).join("");
    } else {
      html = `<p class="status">${t("no_results")}</p>`;
    }
    results.innerHTML = html;
  } catch (err) {
    results.innerHTML = `<p class="status error">${escapeHtml(err.message)}</p>`;
  }
}

/* ---------- shareable URLs ---------- */

function syncUrl() {
  const p = new URLSearchParams();
  p.set("type", DOC_TYPE);
  const text = cleanQuery($("#q-text").value).trim();
  const name = cleanQuery($("#q-name").value).trim();
  if (text) p.set("text", text);
  if (name) p.set("name", name);
  if ($("#f-dataset").value) p.set("dataset", $("#f-dataset").value);
  if ($("#f-from").value) p.set("from", $("#f-from").value);
  if ($("#f-to").value) p.set("to", $("#f-to").value);
  if ($("#f-sort").value !== "default") p.set("sort", $("#f-sort").value);
  if (USE_BENCH) p.set("bench", "1");
  history.replaceState(null, "", "?" + p.toString());
}

function restoreFromUrl() {
  const p = new URLSearchParams(location.search);
  if (p.get("type") === "laws") setDocType("laws");
  $("#q-text").value = p.get("text") || "";
  $("#q-name").value = p.get("name") || "";
  $("#f-from").value = p.get("from") || "";
  $("#f-to").value = p.get("to") || "";
  $("#f-sort").value = p.get("sort") || "default";
  if (p.get("dataset")) $("#f-dataset").value = p.get("dataset");
  return p.has("text") || p.has("name");
}

/* ---------- init ---------- */

function renderHero() {
  $("#hero-title").innerHTML = t("hero_title");
}

applyI18n();
renderHero();

initLangToggle(() => {
  renderHero();
  renderDatasetSelect();
  renderCoverageTable();
  setDocType(DOC_TYPE); // refresh tab-dependent placeholder
});

document.querySelectorAll(".tab").forEach((b) =>
  b.addEventListener("click", () => setDocType(b.dataset.type)));

$("#search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  syncUrl();
  doSearch();
});

// a2ajBench toggle: switch between the live API and the frozen benchmark API
$("#bench").addEventListener("change", () => {
  USE_BENCH = $("#bench").checked;
  syncUrl();
  loadCoverage();
  if ($("#q-text").value.trim() || $("#q-name").value.trim()) doSearch();
});

// apply bench mode from the URL before the first coverage load
if (new URLSearchParams(location.search).get("bench") === "1") {
  $("#bench").checked = true;
  USE_BENCH = true;
}

loadCoverage()
  .then(() => {
    const hasQuery = restoreFromUrl();
    if (hasQuery) doSearch();
  })
  .catch(() => {
    $("#results").innerHTML = `<p class="status error">${t("error_generic")}</p>`;
  });
