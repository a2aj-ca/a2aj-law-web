/* A2AJ Legal Data Search — shared i18n + helpers */
"use strict";

const API_BASE = "https://api.a2aj.ca";
const BENCH_API_BASE = "https://bench-06-26-api.a2aj.ca"; // data frozen 2026-06-15 for A2AJ Benchmark
let USE_BENCH = false;

function apiBase() {
  return USE_BENCH ? BENCH_API_BASE : API_BASE;
}

const I18N = {
  en: {
    tagline: "Search Canadian court and tribunal decisions, statutes and regulations — free and open to everyone.",
    hero_title: 'Search Canadian<br><span class="accent">Legal Data</span>',
    tab_cases: "Case Law",
    tab_laws: "Legislation",
    label_text: "Document text",
    label_name: "Name or citation",
    ph_text: 'e.g. duty of care AND negligence',
    ph_name_cases: "e.g. Vavilov — or a citation: 2020 SCC 5",
    ph_name_laws: "e.g. Criminal Code — or a citation: RSC 1985, c C-46",
    label_dataset: "Dataset",
    all_datasets_cases: "All courts & tribunals",
    all_datasets_laws: "All statutes & regulations",
    from: "From",
    to: "To",
    sort_default: "Most relevant",
    sort_newest: "Newest first",
    sort_oldest: "Oldest first",
    search: "Search",
    syntax_tip: 'Search tips: <code>AND</code>, <code>OR</code>, <code>NOT</code>, <code>"exact phrase"</code>, <code>wildcard*</code>, <code>"words nearby"~5</code>',
    searching: "Searching…",
    n_results: (n) => `${n.toLocaleString("en-CA")} result${n === 1 ? "" : "s"}`,
    no_results: "No results found. Try different terms, or check the coverage list below — not every court or year is included yet.",
    name_filtered: "Results matching document text, filtered by name",
    direct_match: "Exact citation match",
    citations: (n) => `${n.toLocaleString("en-CA")} ${n === 1 ? "Citation" : "Citations"}`,
    citations_na: "No citation count",
    official: "Official source",
    coverage_title: "What's included? Coverage & datasets",
    coverage_note: "This list is generated live from the A2AJ database and updates automatically as datasets grow.",
    cov_dataset: "Dataset",
    cov_description: "Description",
    cov_earliest: "Earliest",
    cov_latest: "Latest",
    cov_count: "Documents",
    back: "← Back to search",
    load_more: "Load more",
    loading_doc: "Loading document…",
    not_found: "No document found for this citation.",
    no_text_lang: "This document is not available in English. Try switching the language above.",
    error_generic: "Something went wrong while contacting the database. Please try again.",
    error_rate: "Rate limit reached (1,000 requests/hour). Please wait a moment and try again.",
    unofficial: "Unofficial reproduction",
    license_btn: "Licence",
    license_label: "Licence for this document:",
    bench_tip: "Select for data frozen as of June 15 2026 for developing A2AJ Benchmark materials",
    footer_credit: 'A project of <a href="https://a2aj.ca">Access to Algorithmic Justice (A2AJ)</a> — making Canadian legal data accessible to all.',
    footer_api: "API",
    footer_bulk: "Bulk data",
    footer_privacy: "Privacy policy",
    footer_terms: "Terms & data licences",
    footer_contact: "Contact",
    disclaimer: "Documents are unofficial reproductions provided for research and education, without any affiliation with the courts, tribunals, or governments that produce the documents. Always verify against the official source before citing.",
  },
  fr: {
    tagline: "Recherchez les décisions des cours et tribunaux canadiens, les lois et les règlements — un accès libre et gratuit pour tous.",
    hero_title: 'Recherchez des <span class="accent">données juridiques</span> canadiennes',
    tab_cases: "Jurisprudence",
    tab_laws: "Législation",
    label_text: "Texte du document",
    label_name: "Intitulé ou référence",
    ph_text: "p. ex. obligation de diligence ET négligence",
    ph_name_cases: "p. ex. Vavilov — ou une référence : 2020 CSC 5",
    ph_name_laws: "p. ex. Code criminel — ou une référence : LRC 1985, c C-46",
    label_dataset: "Collection",
    all_datasets_cases: "Toutes les cours et tous les tribunaux",
    all_datasets_laws: "Toutes les lois et tous les règlements",
    from: "Du",
    to: "Au",
    sort_default: "Pertinence",
    sort_newest: "Plus récents d’abord",
    sort_oldest: "Plus anciens d’abord",
    search: "Rechercher",
    syntax_tip: 'Astuces : <code>ET</code>, <code>OU</code>, <code>NON</code>, <code>« expression exacte »</code>, <code>troncature*</code>, <code>EXACT(…)</code>, <code>"mots rapprochés"~5</code>',
    searching: "Recherche en cours…",
    n_results: (n) => `${n.toLocaleString("fr-CA")} résultat${n === 1 ? "" : "s"}`,
    no_results: "Aucun résultat. Essayez d’autres termes ou consultez la liste des collections ci-dessous — certaines cours ou années ne sont pas encore incluses.",
    name_filtered: "Résultats correspondant au texte, filtrés par intitulé",
    direct_match: "Correspondance exacte de la référence",
    citations: (n) => `${n.toLocaleString("fr-CA")} citation${n === 1 ? "" : "s"}`,
    citations_na: "Nombre de citations indisponible",
    official: "Source officielle",
    coverage_title: "Contenu : couverture et collections",
    coverage_note: "Cette liste est générée en direct à partir de la base de données A2AJ et se met à jour automatiquement.",
    cov_dataset: "Collection",
    cov_description: "Description",
    cov_earliest: "Premier document",
    cov_latest: "Dernier document",
    cov_count: "Documents",
    back: "← Retour à la recherche",
    load_more: "Afficher la suite",
    loading_doc: "Chargement du document…",
    not_found: "Aucun document trouvé pour cette référence.",
    no_text_lang: "Ce document n’est pas disponible en français. Essayez de changer la langue ci-dessus.",
    error_generic: "Une erreur est survenue lors de la communication avec la base de données. Veuillez réessayer.",
    error_rate: "Limite de requêtes atteinte (1 000 par heure). Veuillez patienter un moment et réessayer.",
    unofficial: "Reproduction non officielle",
    license_btn: "Licence",
    license_label: "Licence de ce document :",
    bench_tip: "Sélectionnez pour utiliser les données figées au 15 juin 2026, destinées à l’élaboration du banc d’essai A2AJ (A2AJ Benchmark)",
    footer_credit: 'Un projet d’<a href="https://a2aj.ca">Access to Algorithmic Justice (A2AJ)</a> — des données juridiques canadiennes accessibles à tous.',
    footer_api: "API",
    footer_bulk: "Données en bloc",
    footer_privacy: "Politique de confidentialité",
    footer_terms: "Conditions et licences des données",
    footer_contact: "Nous joindre",
    disclaimer: "Les documents sont des reproductions non officielles offertes à des fins de recherche et d’enseignement, sans aucune affiliation avec les cours, les tribunaux ou les gouvernements qui produisent les documents. Vérifiez toujours la source officielle avant de citer.",
  },
};

let LANG = localStorage.getItem("a2aj-lang") ||
  ((navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en");

function t(key, ...args) {
  const v = I18N[LANG][key] ?? I18N.en[key] ?? key;
  return typeof v === "function" ? v(...args) : v;
}

function applyI18n() {
  document.documentElement.lang = LANG;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  const toggle = document.getElementById("lang-toggle");
  if (toggle) toggle.textContent = LANG === "en" ? "FR" : "EN";
}

function initLangToggle(onChange) {
  const toggle = document.getElementById("lang-toggle");
  toggle.addEventListener("click", () => {
    LANG = LANG === "en" ? "fr" : "en";
    localStorage.setItem("a2aj-lang", LANG);
    applyI18n();
    if (onChange) onChange();
  });
}

/* ---------- shared utilities ---------- */

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Pasted citations (e.g. "[1990] 1 SCR 282" copied from a PDF or court site) often
   carry invisible Unicode control characters that make an exact lookup silently fail:
   bidirectional marks/overrides (LRM/RLM, LRE…RLO, isolates, and the U+202C POP
   DIRECTIONAL FORMATTING / U+202D LEFT-TO-RIGHT OVERRIDE pair users have reported) and
   zero-width characters/BOM. Strip those, fold exotic spaces (NBSP, etc.) to a plain
   space, and fold the Unicode dash family (en/em dash, minus sign, non-breaking and
   fullwidth hyphens, etc.) to a plain ASCII hyphen: the API matches IRB docket numbers
   like "MB7-15824" exactly and rejects a pasted en-dash, so a docket copied from a PDF
   would otherwise silently fail. The query becomes regular ASCII-friendly text. */
function cleanQuery(s) {
  return String(s ?? "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g, "")
    .replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-")
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ");
}

function fmtDate(iso) {
  return iso ? String(iso).slice(0, 10) : "";
}

function localeNum(n) {
  return Number(n || 0).toLocaleString(LANG === "fr" ? "fr-CA" : "en-CA");
}

/* Pick a bilingual field in the current language, falling back to the other. */
function pick(doc, base) {
  return doc[`${base}_${LANG}`] ?? doc[`${base}_${LANG === "en" ? "fr" : "en"}`] ?? null;
}

/* Inbound-citation count chip for a case. Cases only (laws never carry it).
   A numeric value — including 0 — is a real count; a missing field means the
   dataset has no citation data collected (e.g. no neutral citations). */
function citationCountHtml(doc, docType) {
  if (docType !== "cases") return "";
  const n = doc.citing_cases_count;
  return typeof n === "number"
    ? `<span class="badge badge-count">${t("citations", n)}</span>`
    : `<span class="cite-na">${t("citations_na")}</span>`;
}

async function apiGet(path, params) {
  const url = new URL(apiBase() + path);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") url.searchParams.set(k, v);
  });
  const res = await fetch(url);
  if (res.status === 429) throw new Error(t("error_rate"));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || t("error_generic"));
  return data;
}
