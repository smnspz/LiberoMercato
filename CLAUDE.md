# Libero Mercato

Chrome extension (Manifest V3) that de-clutters search results on
`https://www.mercatinomusicale.com`:

1. Redirects every search to the **Annunci Usato** tab (`gp=2`) instead of the
   default "Tutti i risultati" tab, which mixes in new/ex-demo results.
2. Hides **sponsored** result cards from external retailers.
3. Hides house ad units (banners, skin, leaderboard) served by the site's own
   ad manager.
4. Optional (user-toggleable): also hide the **Nuovo / Ex-Demo** tab and any
   remaining new-item promo blocks.

## Project status

Greenfield. Only `.vscode/` and this file exist so far. No manifest, no
build system, no source yet. Add tooling only when a concrete need appears
(YAGNI). Vanilla JS + a `manifest.json` is enough for the initial cut — no
bundler, no framework.

## Target site anatomy

Everything below was verified by fetching the live site on 2026-07-22.
Selectors are stable enough to key off directly; re-verify if the site
redesigns.

### URLs

- Search endpoint: `/ann/search.asp?kw=<query>[&gp=<group>]`
- Category landing pages: `/cerca/<slug>.html` (SEO landing, shows only
  "most clicked" — not the primary target).
- Search-form action on every page: `/ann/search.asp` (GET). The header form
  is `form[name="formHeaderSearch"]`; the landing-page form is
  `form[name="ann_FormRicerca"]`.

### `gp` query parameter (tab selector)

| value    | tab                              |
| -------- | -------------------------------- |
| *(none)* | Tutti i risultati (default, mixes new + used + sponsored) |
| `1`      | Nuovo / Ex-Demo                  |
| `1pc`    | Nuovo — privati (private "new")  |
| `2`      | Annunci Usato                    |

The extension's redirect rule: if a navigation goes to `/ann/search.asp`
with a `kw` param and no `gp` param, rewrite to add `gp=2`. Preserve every
other query param. Do not touch requests that already carry a `gp` (the
user explicitly picked a tab).

Note: even on `gp=2` the site still injects a couple of sponsored cards
from external retailers, so the content-script hiding must run on every
tab — the redirect alone is not enough.

### Tab bar in the DOM

`#search_tabs_elastic ul li.group1|group2|group3|group4` — the active tab
has class `sel`. Hiding the "Nuovo/Ex-Demo" tab means hiding
`li.group2` and `li.group3`.

### Result cards

- Results container: `#search_result.search_result.list > .search_result_inner`
- Card group wrapper: `.box_prod_group`
- Individual card: `div.box_prod` (ids like `box_prod_1`, `box_prod_2` …)
- Sponsored card marker: a child `span.box_prod_label_sponsored`
  (text "Sponsorizzato"). The card also contains an outbound
  `a.btn_online.cta` linking to the retailer (e.g. `strumentimusicali.net`).
  Hide sponsored cards with `.box_prod:has(.box_prod_label_sponsored)`.
- Used-shop marker: `.cond.cond_5` + `.icon.icon-usato_2` inside the card
  ("USATO NEGOZIO"). Used-private uses `.cond.cond_6`. Do **not** hide
  these — they are the results we want to keep.

### First-party ad slots

- Ad unit tag: `div.sm-admgnr-unit` (data-appid / data-adunitid attributes).
- Common wrappers to hide along with the unit:
  `.mmv.mmv_mainbox`, `.mmv.mmv_leaderboard`, `.mmv_list_spacer`.
- Page skin: `body.mmv_skin` — remove the class to drop the skin styling.

## Extension architecture (target)

Keep it small:

- `manifest.json` — MV3, `host_permissions` limited to
  `https://*.mercatinomusicale.com/*`.
- `rules.json` — `declarativeNetRequest` static rule that redirects
  `search.asp?kw=…` (no `gp`) → same URL + `gp=2`. Prefer this over a
  webRequest listener; it runs before the page loads.
- `content.js` — runs at `document_start` with `run_at: document_start`
  and injects a `<style>` block that hides sponsored cards and ad slots
  (CSS-only hiding avoids the pre-paint flicker of DOM removal). A tiny
  `MutationObserver` handles cards inserted by lazy-loading.
- `options.html` + `options.js` — one checkbox for "also hide Nuovo /
  Ex-Demo section". Persist via `chrome.storage.sync`.
- `popup.html` — optional; not required for v1.

## Conventions

- Vanilla JS, no build step, no dependencies unless justified.
- Group all CSS selectors in one place (e.g. `selectors.js` or top of
  `content.js`) so a site redesign only touches one file.
- Follow the global comment/commit conventions from `~/.claude/CLAUDE.md`
  (Conventional Commits, no top-of-file banners, no stale comments).
- Keep the README in sync when install/load steps or the feature set change.
