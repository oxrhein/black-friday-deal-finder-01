// Filtering and sorting for the deal list. State comes from the controls
// (and from the URL hash, so a filtered view can be shared) and is applied
// in one place, so the list, the count line and the stats always agree.

import { percentOff } from "./format.js";

export const SORTS = {
  discount: "Biggest discount",
  saving: "Biggest saving ($)",
  priceLow: "Lowest price",
  priceHigh: "Highest price",
  newest: "Newest lows first",
};

export function defaultState() {
  return { q: "", category: "All", store: "All", minOff: 0, sort: "discount" };
}

export function stateFromHash() {
  const state = defaultState();
  const hash = location.hash;
  const qi = hash.indexOf("?");
  if (qi === -1) return state;
  const p = new URLSearchParams(hash.slice(qi + 1));
  if (p.get("q")) state.q = p.get("q");
  if (p.get("cat")) state.category = p.get("cat");
  if (p.get("store")) state.store = p.get("store");
  if (p.get("min")) state.minOff = Number(p.get("min")) || 0;
  if (p.get("sort") && SORTS[p.get("sort")]) state.sort = p.get("sort");
  return state;
}

export function stateToHash(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.category !== "All") p.set("cat", state.category);
  if (state.store !== "All") p.set("store", state.store);
  if (state.minOff) p.set("min", String(state.minOff));
  if (state.sort !== "discount") p.set("sort", state.sort);
  const qs = p.toString();
  return `#/${qs ? "?" + qs : ""}`;
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  const kept = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || savedDesc(a, b),
    saving: (a, b) => savedDesc(a, b),
    priceLow: (a, b) => a.price - b.price,
    priceHigh: (a, b) => b.price - a.price,
    newest: (a, b) => signalRank(a) - signalRank(b) || percentOff(b) - percentOff(a),
  };
  return kept.sort(by[state.sort] || by.discount);
}

function savedDesc(a, b) {
  return b.was - b.price - (a.was - a.price);
}

const SIGNAL_ORDER = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };
function signalRank(d) {
  return SIGNAL_ORDER[d.signal] ?? 2;
}

export function boardStats(deals) {
  // Board totals for the hero strip: deal count, average discount, the
  // biggest single saving and how many deals are new lows.
  const total = deals.length;
  const avgOff =
    total === 0 ? 0 : Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / total);
  const biggest = deals.reduce(
    (best, d) => (savedOf(d) > savedOf(best) ? d : best),
    deals[0],
  );
  const newLows = deals.filter((d) => d.signal === "new-low").length;
  return { total, avgOff, biggest, newLows };
}

function savedOf(d) {
  return d.was - d.price;
}
