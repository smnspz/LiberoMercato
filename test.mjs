import { chromium } from "playwright";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

// Initializations

// Absolute path to the unpacked extension (this repo root)
const EXT = dirname(fileURLToPath(import.meta.url));

// Snapshot script evaluated in-page: reports what the extension should have hidden/redirected
const SANITY = `({
  url: location.href,
  sponsoredVisible: [...document.querySelectorAll('.box_prod_label_sponsored')].filter(e => e.offsetParent).length,
  admgnrVisible: [...document.querySelectorAll('div.sm-admgnr-unit')].filter(e => e.offsetParent).length,
  newTabHidden: !document.querySelector('#search_tabs_elastic li.group2')?.offsetParent,
  skinRemoved: !document.body.classList.contains('mmv_skin'),
})`;

let ctx;

test.before(async () => {

  // Get a persistent Chromium context with the extension loaded; MV3 extensions need headed mode
  ctx = await chromium.launchPersistentContext("", {
    headless: false,
    args: [
      `--disable-extensions-except=${EXT}`,
      `--load-extension=${EXT}`,
    ],
  });
});

test.after(async () => {

  await ctx.close();
});

/**
 * Opens a URL in a fresh page, evaluates the sanity snapshot, closes the page.
 * @param {string} url - The URL to navigate to.
 * @returns {Promise<object>} Snapshot with url + hidden/visible counts + booleans.
 */
async function check(url) {

  // Get a fresh page so no state leaks between tests
  const page = await ctx.newPage();

  await page.goto(url, { waitUntil: "load" });

  // Get the in-page sanity snapshot
  const r = await page.evaluate(SANITY);

  await page.close();

  // Return the snapshot to the caller for assertions
  return r;
}

test("redirects kw-only search to gp=2 and hides ads", async () => {

  const r = await check("https://www.mercatinomusicale.com/ann/search.asp?kw=stratocaster");

  assert.match(r.url, /[?&]gp=2/, "should be redirected to gp=2");
  assert.equal(r.sponsoredVisible, 0, "no sponsored cards visible");
  assert.equal(r.admgnrVisible, 0, "no house ad units visible");
  assert.equal(r.newTabHidden, true, "Nuovo/Ex-Demo tab hidden by default");
  assert.equal(r.skinRemoved, true, "mmv_skin body class stripped");
});

test("respects explicit gp choice and still hides ads", async () => {

  const r = await check("https://www.mercatinomusicale.com/ann/search.asp?kw=stratocaster&gp=1");

  assert.doesNotMatch(r.url, /gp=2/, "should NOT redirect when gp is already set");
  assert.match(r.url, /gp=1/);
  assert.equal(r.sponsoredVisible, 0);
  assert.equal(r.admgnrVisible, 0);
});

test("landing page: hides sponsored + strips skin", async () => {

  const r = await check("https://www.mercatinomusicale.com/cerca/fender-stratocaster.html");

  assert.equal(r.sponsoredVisible, 0);
  assert.equal(r.admgnrVisible, 0);
  assert.equal(r.skinRemoved, true);
});
