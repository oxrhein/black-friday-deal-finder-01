// HTML for the list page and the deal page. Every value is escaped before
// it goes into the page. A deal card always shows the product, the store,
// the sale price, the usual price, the discount, the honest-deal signal,
// when the price was checked and where it was read.

import { checkTime, escape, percentOff, saved, SIGNAL_LABEL, usd } from "./format.js";
import { SORTS } from "./filters.js";
import { categories, stores } from "./data.js";

function signalChip(d) {
  return `<span class="signal signal-${escape(d.signal)}">${escape(SIGNAL_LABEL[d.signal])}</span>`;
}

function dealCard(d) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="cat">${escape(d.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="prices"><span class="sale">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s>
  <span class="off">−${percentOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="signal-row">${signalChip(d)}</p>
  <p class="checked">Checked ${checkTime(d.checked)} · ${escape(d.source)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

function option(value, label, selected) {
  return `<option value="${escape(value)}"${value === selected ? " selected" : ""}>${escape(label)}</option>`;
}

export function listPage(deals, state, stats) {
  const cards = deals.map(dealCard).join("\n");
  const empty =
    deals.length === 0
      ? '<p class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</p>'
      : "";
  return `<section class="hero">
  <h1>Black Friday, checked deal by deal.</h1>
  <p class="lede">33 real deals from 7 stores, each price read on 27 Nov 2026 and given an
  honest verdict — a true new low, a strong price, a routine sale, or an inflated list price.</p>
  <ul class="stats">
    <li><strong>${stats.total}</strong> deals</li>
    <li><strong>${stats.newLows}</strong> new lows</li>
    <li><strong>${stats.avgOff}%</strong> average discount</li>
    <li><strong>${usd(stats.biggest ? saved(stats.biggest) : 0)}</strong> biggest saving</li>
  </ul>
</section>
<form class="filters" id="filters" onsubmit="return false">
  <label class="search">Search
    <input type="search" id="f-q" value="${escape(state.q)}" placeholder="Try “airpods”, “TV”, “LEGO”…">
  </label>
  <label>Category
    <select id="f-cat">${option("All", "All categories", state.category)}${categories
      .map((c) => option(c, c, state.category))
      .join("")}</select>
  </label>
  <label>Store
    <select id="f-store">${option("All", "All stores", state.store)}${stores
      .map((s) => option(s, s, state.store))
      .join("")}</select>
  </label>
  <label>Min. discount
    <select id="f-min">
      ${option(0, "Any discount", state.minOff)}
      ${option(20, "20% off or more", state.minOff)}
      ${option(30, "30% off or more", state.minOff)}
      ${option(40, "40% off or more", state.minOff)}
      ${option(50, "50% off or more", state.minOff)}
    </select>
  </label>
  <label>Sort by
    <select id="f-sort">${Object.entries(SORTS)
      .map(([v, l]) => option(v, l, state.sort))
      .join("")}</select>
  </label>
</form>
<p class="count" id="count">${deals.length} deal${deals.length === 1 ? "" : "s"} shown — sorted by ${escape(
    SORTS[state.sort],
  ).toLowerCase()}</p>
<div class="grid" id="grid">
${cards}
</div>
${empty}
<section class="method">
  <h2>How the verdicts work</h2>
  <p><strong>New low</strong> — the lowest price tracked for that product this season.
  <strong>Strong price</strong> — a deep, genuine cut on a fairly priced list.
  <strong>Routine sale</strong> — a standard sale price, worth buying only if you need it.
  <strong>Inflated list</strong> — the “was” price is an inflated anchor; judge the sale price, not the percentage.
  Every price on this page was read on 27 Nov 2026 from the source named on its card, and every card links to the product at its store so you can check it yourself.</p>
</section>`;
}

function compareRows(d) {
  if (!d.alsoAt || d.alsoAt.length === 0) return "";
  const rows = [{ store: d.store, price: d.price }, ...d.alsoAt]
    .sort((a, b) => a.price - b.price)
    .map(
      (r, i) =>
        `<tr${i === 0 ? ' class="cheapest"' : ""}><td>${escape(r.store)}</td><td>${usd(r.price)}</td><td>${
          i === 0 ? "Cheapest" : "+" + usd(r.price - Math.min(...[d.price, ...d.alsoAt.map((x) => x.price)]))
        }</td></tr>`,
    )
    .join("\n");
  return `<h2>Same product, other stores</h2>
<table class="compare">
  <thead><tr><th>Store</th><th>Price</th><th>Difference</th></tr></thead>
  <tbody>${rows}</tbody>
</table>`;
}

export function dealPage(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-head">
    <p class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(
      d.category,
    )}</span></p>
    <h1>${escape(d.title)}</h1>
    <p class="prices big"><span class="sale">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s>
    <span class="off">−${percentOff(d)}%</span></p>
    <p class="save">You save ${usd(saved(d))} off the usual price.</p>
    <p>${signalChip(d)}</p>
  </div>
  <div class="verdict">
    <h2>Is it really a deal?</h2>
    <p>${escape(d.evidence)}</p>
  </div>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — save ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${checkTime(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${compareRows(d)}
  <p class="actions"><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(
    d.store,
  )} ↗</a></p>
  <p class="note">Prices change fast on Black Friday — the store page is the final word. This price was read on 27 Nov 2026 from the source above.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
