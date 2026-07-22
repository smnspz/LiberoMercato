const box = document.getElementById("hideNew");

chrome.storage.sync.get({ hideNew: true }, (v) => {

  box.checked = v.hideNew;
});

box.addEventListener("change", () => {

  chrome.storage.sync.set({ hideNew: box.checked });
});
