// Initializations

// Marker class read by hide.css to activate the Nuovo/Ex-Demo tab-hiding rule
const HIDE_NEW_CLASS = "lm-hide-new";

/**
 * Toggles the `lm-hide-new` marker class on `<html>` so the CSS rule
 * that hides the Nuovo / Ex-Demo tabs can activate.
 * @param {boolean} on - true to hide the tabs, false to reveal them.
 */
function setHideNew(on) {

  // Flip the class on the root element; coerced to boolean so any truthy value works
  document.documentElement.classList.toggle(HIDE_NEW_CLASS, !!on);
}

// Get the persisted hideNew preference (defaults to true) and apply it on load
chrome.storage.sync.get({ hideNew: true }, (v) => setHideNew(v.hideNew));

// Keep the page in sync when the option is flipped from the Options UI without a reload
chrome.storage.onChanged.addListener((changes, area) => {

  // Ignore unrelated storage areas and unrelated keys
  if (area === "sync" && changes.hideNew) setHideNew(changes.hideNew.newValue);
});

// Body doesn't exist at document_start, so wait until parsed to strip the skin class
document.addEventListener("DOMContentLoaded", () => {

  // Drop the body class that paints the sponsored page-wide skin background
  document.body.classList.remove("mmv_skin");
});
