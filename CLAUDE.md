# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A bilingual (EN/FR) static web UI for law students to search Canadian case law and legislation, hosted at **law.a2aj.ca** via GitHub → Cloudflare Pages. It is a pure frontend over the public A2AJ API (`https://api.a2aj.ca`) — no backend, no framework, no build step, no npm. Keep it that way: the owner explicitly wants simple, minimal, static code.

## Commands

```sh
# serve locally (any static server)
python3 -m http.server 8000

# visual/functional testing — playwright lives in the project venv
.venv/bin/python /tmp/shot.py <url> <out.png>   # write ad-hoc playwright scripts as needed
```

There is no build, lint, or unit-test tooling. Verification = serve + drive with headless Chromium (installed in `.venv` via `playwright install chromium`), checking for `pageerror` events and screenshotting.

## Architecture

Six source files plus a logo asset, all deployed from the repo root:

- `index.html` + `app.js` — search page: Case Law / Legislation tabs, two query fields (document text → `search_type=full_text`; name/citation → `search_type=name`), dataset/date/sort filters, an a2ajBench toggle, results with highlighted snippets and inbound-citation counts, coverage table.
- `document.html` + `document.js` — reader: fetches by `?citation=…&doc_type=…` (`&bench=1` in bench mode), loads text in 200k-char chunks (`start_char`/`end_char`) with a Load-more button. Renders metadata, a collapsible `upstream_license` box (URLs auto-linked), then the text. Legislation text arrives as light markdown and is rendered by `renderLawText()`; case text is plain pre-wrapped.
- `i18n.js` — loaded first on both pages; defines the `I18N` dict, `LANG` (persisted in `localStorage["a2aj-lang"]`), `t()`/`applyI18n()` (driven by `data-i18n*` attributes), the API bases (`API_BASE`, `BENCH_API_BASE`, the `USE_BENCH` flag and `apiBase()` selector), and shared helpers: `escapeHtml`, `pick()` (bilingual `_en`/`_fr` field fallback), `citationCountHtml()`, `cleanQuery()` (strips invisible bidi/zero-width characters from pasted queries), `apiGet()` (throws localized errors, special-cases HTTP 429).
- `styles.css` — design tokens copied from a2aj.ca's design system (red `#E31837` accent, turquoise links, DM Serif Display headings, IBM Plex Sans body, JetBrains Mono labels, pill buttons). Match these tokens for any new UI.
- `assets/logo.png` — brand mark used in both page headers and as the favicon.

Key behaviors that aren't obvious from one file:

- **No manual dataset updates.** Dataset `<select>` options and the coverage table are built live from `/coverage` (both doc_types, cached in `sessionStorage`). Never hard-code dataset lists.
- **Citation fast-path:** if the name field matches `CITATION_CASES`/`CITATION_LAWS` regexes, `app.js` fires a parallel `/fetch` with `end_char=0` (metadata-only) and renders an "exact citation match" card above search results, deduped from them.
- **a2ajBench toggle:** a checkbox switches every API call between the live API (`API_BASE`) and a frozen benchmark mirror (`BENCH_API_BASE`, currently `https://bench-06-26-api.a2aj.ca`, data frozen 2026-06-15) via `apiBase()`. The mode syncs to the URL (`bench=1`), is carried into the document-reader links, and keys the coverage `sessionStorage` cache separately.
- **Inbound-citation counts:** `citationCountHtml()` renders a `citing_cases_count` chip on case results and documents (cases only — laws never carry it). A numeric `0` is a real count; a missing field shows a "no citation count" note.
- **Both query fields filled:** runs full-text search, then filters results client-side by name terms (the API can't combine the two search types in one request).
- **Language toggle re-renders/re-fetches:** UI language also sets `search_language`/`output_language`, so toggling re-runs the current view via the `initLangToggle(onChange)` callback.
- **Shareable URLs:** search state syncs to the query string (`history.replaceState`) and is restored+executed on load.
- **Pasted-citation hygiene:** `cleanQuery()` strips invisible bidirectional/zero-width control characters (LTR/RTL overrides incl. U+202C/U+202D, LRM/RLM, isolates, ZWSP, BOM) and folds exotic spaces to plain spaces. `app.js` applies it to both query fields in place and to shared URLs; `document.js` applies it to the `?citation=` param — otherwise a citation like `[1990] 1 SCR 282` pasted from a PDF silently fails to match.
- All user-facing strings go through the `I18N` dict in both languages; all API-sourced strings get `escapeHtml()` (snippets re-allow only `<em>` after escaping).

## API notes

- Endpoints: `/search`, `/fetch`, `/coverage`; everything is scoped by `doc_type=cases|laws` and bilingual `_en`/`_fr` fields. Results include `url_en`/`url_fr` (official source links) and `upstream_license`.
- Open CORS; rate limit 1,000 req/hr per IP (handle 429); unknown query params are rejected with 400; `/fetch` miss returns `{}` with HTTP 200 (not 404).

## Deployment

Cloudflare Pages from the GitHub repo: no build command, output dir `/`. Pushing to the default branch deploys. Custom domain: law.a2aj.ca.
