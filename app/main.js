// DealHunt: routing and live filtering. The list page re-renders from the
// filter state on every control change and keeps the state in the URL hash,
// so a filtered view is a link you can share. A deal page lives at
// #/deal/<id>.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, boardStats, stateFromHash, stateToHash } from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function renderList() {
  const state = stateFromHash();
  const shown = applyFilters(deals, state);
  const stats = boardStats(deals);
  app.innerHTML = listPage(shown, state, stats);
  wireFilters(state);
}

function wireFilters(state) {
  const q = document.getElementById("f-q");
  const cat = document.getElementById("f-cat");
  const store = document.getElementById("f-store");
  const min = document.getElementById("f-min");
  const sort = document.getElementById("f-sort");
  const push = () => {
    const next = {
      q: q.value,
      category: cat.value,
      store: store.value,
      minOff: Number(min.value),
      sort: sort.value,
    };
    const hash = stateToHash(next);
    if (location.hash !== hash) history.replaceState(null, "", hash);
    // Re-render the whole list from the new state; wireFilters re-focuses
    // the search box so typing never loses the caret.
    renderList();
  };
  q.addEventListener("input", push);
  cat.addEventListener("change", push);
  store.addEventListener("change", push);
  min.addEventListener("change", push);
  sort.addEventListener("change", push);
  q.focus();
  const end = q.value.length;
  q.setSelectionRange(end, end);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealHunt`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "DealHunt — Black Friday 2026 deals, checked";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
