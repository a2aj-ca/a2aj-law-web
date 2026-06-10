# A2AJ — Canadian Legal Data Search

A simple, bilingual (EN/FR) web interface for searching Canadian case law and legislation,
built for law students. Live at **[law.a2aj.ca](https://law.a2aj.ca)**.

A project of [Access to Algorithmic Justice (A2AJ)](https://a2aj.ca) — making Canadian legal
data accessible to all. All data comes from the public [A2AJ API](https://api.a2aj.ca/docs) —
this site is a pure static frontend with no backend of its own.

## Features

- **Case law & legislation** search (full text or name/citation), with highlighted snippets
- **Exact citation lookup** — type `2019 SCC 65` or `RSC 1985, c C-46` in the name field
- **Filters** — court/tribunal or statute/regulation collection, date range, sort order
- **In-app reader** with link to the official source; long statutes load in chunks
- **Bilingual** interface and documents (English/French toggle, persisted)
- **Self-updating coverage** — dataset lists and the coverage table are fetched live from
  the API's `/coverage` endpoint, so new datasets appear automatically
- **Shareable URLs** — searches and documents are linkable
- Advanced syntax passthrough: `AND/OR/NOT` (`ET/OU/NON`), `"phrases"`, `wildcard*`,
  proximity (`"a b"~5`), `EXACT()` in French

## Stack

Plain static HTML/CSS/JS — no framework, no build step, no dependencies.

| File | Purpose |
|---|---|
| `index.html` + `app.js` | Search page |
| `document.html` + `document.js` | Document reader |
| `i18n.js` | Shared translations + API helper |
| `styles.css` | Styles (adapted from the a2aj.ca design system) |

## Local development

Any static file server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deployment (Cloudflare Pages)

1. Push this repo to GitHub.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, select the repo.
3. Build settings: **no build command**, output directory `/` (root).
4. Add the custom domain `law.a2aj.ca` under the project's **Custom domains** tab
   (Cloudflare creates the DNS record automatically if the zone is on Cloudflare).

Every push to the default branch deploys automatically.

## Licensing

The code for this web app, the code used to create the dataset by the A2AJ, and any work on the
dataset undertaken by the A2AJ are subject to an open source [MIT license](LICENSE). Users must
also comply with upstream licenses found in the `upstream_license` field in the dataset for each
document, which reflects the licenses through which the A2AJ obtained the document. These upstream
licenses may include limits on commercial use, as well as other limitations. The A2AJ is committed
to open source methodologies, and we are actively working to obtain more permissive licenses for
all data we collect.

## Acknowledgements

This web app's code was generated with the assistance of [Claude Code](https://claude.com/claude-code). 

This research output was supported in part by the Law Foundation of Ontario, the Social Sciences and Humanities Research Council of Canada, and the Digital Research Alliance of Canada.


