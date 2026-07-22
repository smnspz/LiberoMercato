# Libero Mercato

Chrome extension (Manifest V3) that de-clutters
[mercatinomusicale.com](https://www.mercatinomusicale.com) search results.

## Features

- Redirects every search to the **Annunci Usato** tab (`gp=2`), skipping the
  default "Tutti i risultati" tab that mixes in new/ex-demo results.
- Hides **sponsored** result cards from external retailers.
- Hides the site's own ad units (banners, skin, leaderboard).
- Hides the **Nuovo / Ex-Demo** tab (toggleable in Options — on by default).

Preserves whatever tab you explicitly click (a URL that already carries `gp=`
is left alone).

## Install (developer mode)

1. Clone / download this repo.
2. Open `chrome://extensions` and enable **Developer mode** (top-right).
3. Click **Load unpacked** and select the repo folder.
4. Optional: right-click the extension icon → **Options** to toggle the
   Nuovo / Ex-Demo tab visibility.

## Testing

End-to-end tests use Playwright to load the unpacked extension into a real
Chromium instance and hit the live site.

```
npm install
npx playwright install chromium
npm test
```

Requires Node.js 20+ (uses `node --test`). Runs headed by default because
MV3 extensions need a real browser process. Three checks: kw-only search
redirects to `gp=2`, an explicit `gp=1` URL is left alone, landing pages
have sponsors/skin stripped.

## Files

- `manifest.json` — MV3 manifest.
- `rules.json` — `declarativeNetRequest` redirect ruleset.
- `content.js` + `hide.css` — DOM/CSS hiding, runs at `document_start`.
- `options.html` + `options.js` — single-checkbox settings page.
- `test.mjs` — Playwright end-to-end tests.
