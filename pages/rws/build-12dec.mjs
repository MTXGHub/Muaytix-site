/* Builds the RWS Saturday 12 December 2026 page from the 5 December one (Jason, 9 December 2026).
 *   node build-12dec.mjs
 *
 * Small changes only, not a revamp. In order:
 *   0. the date, everywhere
 *   1. the three new pictures and their alt text (poster, fight schedule, view from Third Class)
 *   2. both Book buttons jump to #choose-seats, the anchor directly above the booking widget
 *   3. no hand-typed "Fully booked" line: the widget shows sold-out status from the live data
 *   4. a bouts block in text, titled by date, from the fight schedule he supplied
 *   5. a "from" price line near the top, read live from the same availability answer the widget uses
 *   6. the Event schema no longer carries hand-typed prices or availability
 *   7. "3rd Class" -> "Third Class"
 * Timeline, trust cards and FAQ are not edited (only their date is swapped). Every change is listed in
 * the output. Nothing is hand-edited in the generated file. */
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = 'rws-2026-12-05-live.txt';
const OUT = 'rws-2026-12-12-live.txt';
const PASTE = 'RWS-12-DEC-PASTE-INTO-TILDA.html';
const SETTINGS_SRC = 'TILDA-PAGE-SETTINGS-05-dec.txt';
const SETTINGS_OUT = 'TILDA-PAGE-SETTINGS-12-dec.txt';

let s = readFileSync(SRC, 'utf8');
const applied = [];
function sub(from, to, why, optional = false) {
  const count = s.split(from).length - 1;
  if (count === 0) {
    if (optional) return;
    throw new Error(`Nothing matched: ${from.slice(0, 80)}`);
  }
  s = s.split(from).join(to);
  applied.push(`${count}x  ${why}`);
}
function between(startMarker, endMarker, replacement, why) {
  const a = s.indexOf(startMarker);
  if (a === -1) throw new Error(`start not found: ${startMarker}`);
  const b = s.indexOf(endMarker, a);
  if (b === -1) throw new Error(`end not found: ${endMarker}`);
  s = s.slice(0, a) + replacement + s.slice(b + endMarker.length);
  applied.push(`1x  ${why}`);
}

/* ---- 0. the date --------------------------------------------------------- */
sub('rws_2026_12_05', 'rws_2026_12_12', 'booking widget event key');
sub('Saturday 5 December 2026', 'Saturday 12 December 2026', 'long date with year');
sub('Saturday 5 December', 'Saturday 12 December', 'long date, no year');
sub('Sat 5 Dec 2026', 'Sat 12 Dec 2026', 'short date');
sub('5 December', '12 December', 'bare date', true);
sub('2026-12-05', '2026-12-12', 'ISO dates (night the page drives itself from, schema times and URLs, comments)');

/* ---- 1. the three pictures ------------------------------------------------ */
const POSTER_URL = 'https://static.tildacdn.com/tila3437-6165-4162-b236-323365666531/rws_muay_thai_saturd.jpg';
const POSTER_ALT = 'RWS poster for Saturday 12 December 2026: Mungkornlek v Petchsila, Featherweight World Championship Superfight at Rajadamnern Stadium';
const SCHED_URL = 'https://static.tildacdn.com/tila3330-6638-4165-b532-323634373939/rajadamnern_world_se.jpg';
const SCHED_ALT = 'RWS fight card for Saturday 12 December 2026 at Rajadamnern Stadium: doors 6:00 pm, first fight 7:10 pm, Mungkornlek v Petchsila in bout 4';
const VIEW_URL = 'https://static.tildacdn.com/tila6563-3535-4661-b333-313838633433/view_from_third_clas.jpg';
const VIEW_ALT = 'View of the ring from Third Class Section 11 at Rajadamnern Stadium, with the Third Class seating areas outlined in orange';

between('<div class="mtx-rws__heroshot">', '</div>',
  `<div class="mtx-rws__heroshot">
          <img src="${POSTER_URL}"
               alt="${POSTER_ALT}"
               width="1080" height="1350" decoding="async">
        </div>`, 'hero poster and its alt text');
sub('"image": "https://static.tildacdn.com/tila3261-3239-4033-b836-316132326132/rws-muay-thai-superf.jpg"',
    `"image": "${POSTER_URL}"`, 'schema image');
between('<div class="mtx-rws__schedule">', '</div>',
  `<div class="mtx-rws__schedule"><img src="${SCHED_URL}" alt="${SCHED_ALT}" width="1600" height="2000" loading="lazy" decoding="async"></div>`,
  'fight schedule picture and its alt text');

/* The Third Class view goes under the seat key, in the same tap-to-enlarge frame as the seat map. */
sub(`            <span class="mtx-rws__seatsec">Section 11</span>
          </li>
        </ul>`,
`            <span class="mtx-rws__seatsec">Section 11</span>
          </li>
        </ul>

        <p class="mtx-rws__keyhead">View from Third Class, Section 11</p>
        <a class="mtx-rws__mapfig"
           href="${VIEW_URL}"
           target="_blank" rel="noopener">
          <img src="${VIEW_URL}"
               alt="${VIEW_ALT}"
               loading="lazy" decoding="async" width="1024" height="1024">
          <span class="mtx-rws__mapzoom">Tap to enlarge</span>
        </a>`, 'view from Third Class under the seat key');

/* ---- 2. Book buttons jump to the widget ---------------------------------- */
sub('href="#booking">Book Tickets for Saturday 12 December', 'href="#choose-seats">Book Tickets for Saturday 12 December',
    'both Book buttons now land on #choose-seats, directly above the widget');
sub('.mtx-rws__jump { display: block; height: 0; scroll-margin-top: 16px; }',
    '.mtx-rws__jump { display: block; height: 0; scroll-margin-top: 84px; }',
    'room above the landing point so the site menu does not cover the widget heading');

/* ---- 3. no hand-typed "Fully booked" line --------------------------------- */
sub('      <p class="mtx-rws__fullnote"><strong>Fully booked:</strong> Ringside, Club Class and LEO Section.</p>\n', '',
    'removed the hand-typed Fully booked line (the widget shows sold-out status itself)');

/* ---- 4. the bouts, in text, titled by date -------------------------------- */
const BOUTS = [
  ['Prelims', [
    ['Prelim 1 &middot; 147 lbs', 'Francesco Porcu', 'Zakaria Rouigate'],
    ['Prelim 2 &middot; 130 lbs', 'Teva', 'Boujamaa Akdahe'],
  ]],
  ['Main card', [
    ['Bout 1 &middot; 150 lbs', 'Tarzan', 'Jacques Lumumba'],
    ['Bout 2 &middot; 169 lbs', 'Tim Schlapbach', 'Mobin Radmehr'],
    ['Bout 3 &middot; 140 lbs', 'Rungkhao', 'Seyedali Daryabari'],
    ['Bout 4 &middot; Featherweight World Championship Superfight', 'Mungkornlek', 'Petchsila'],
    ['Bout 5 &middot; 115 lbs', 'Milagros Andrea Lopez', 'Petchsiam'],
  ]],
];
const row = ([label, a, b]) =>
`      <div class="mtx-rws__bout">
        <div class="mtx-rws__corner"><span class="mtx-rws__fighter">${a}</span></div>
        <div class="mtx-rws__mid"><span class="mtx-rws__boutno">${label}</span><span class="mtx-rws__vs">vs</span></div>
        <div class="mtx-rws__corner mtx-rws__corner--b"><span class="mtx-rws__fighter">${b}</span></div>
      </div>`;
const boutsBlock = `
      <div class="mtx-rws__boutwrap">
      <h3>Saturday 12 December bouts</h3>
${BOUTS.map(([title, rows]) => `      <p class="mtx-rws__title">${title}</p>\n${rows.map(row).join('\n')}`).join('\n')}
      </div>`;
{
  const note = 'may be subject to late change.</p>';
  const n = s.indexOf(note);
  if (n === -1) throw new Error('schedule note not found');
  // the note sits in .splitfig; two closing </div> end .splitfig and .split
  const d1 = s.indexOf('</div>', n);
  const d2 = s.indexOf('</div>', d1 + 6);
  const at = d2 + '</div>'.length;
  s = s.slice(0, at) + boutsBlock + s.slice(at);
  applied.push('1x  bouts block in text, titled "Saturday 12 December bouts" (7 bouts)');
}

/* Wider middle column for the bout label on screens above the phone breakpoint (860px), so
   "Prelim 1 · 147 lbs" stays on one line. Phones keep the stacked layout. */
sub('@media (max-width: 991px) {',
    `@media (min-width: 861px) {
  .mtx-rws .mtx-rws__boutwrap .mtx-rws__bout { grid-template-columns: 1fr minmax(150px, 280px) 1fr; }
}
@media (max-width: 991px) {`, 'wider middle column on the bout rows above 860px');

/* ---- 5. the "from" price line, read live ---------------------------------- */
sub('          <div class="mtx-rws__actions">',
    '          <p class="mtx-rws__from" id="mtx-rws-from" hidden></p>\n\n          <div class="mtx-rws__actions">',
    'empty "from" price line above the Book buttons (filled by the script below, hidden until it has a price)');
sub('.mtx-rws__lede {',
    `.mtx-rws__from { margin-top: 14px !important; color: #fff; font-size: 19px; font-weight: 700; }
.mtx-rws__from[hidden] { display: none !important; }
.mtx-rws__lede {`, 'style for the "from" price line');
const PRICE_SCRIPT = `
<script>
/* "Third Class from £30": the cheapest class that can be bought tonight, in the currency the booking
   widget starts in (same regions, same fallback to dollars, never baht). Read from the same availability
   answer the widget uses, so it moves with the daily price steps and never goes stale. Shows nothing if
   the answer is missing. */
(function () {
  var el = document.getElementById('mtx-rws-from');
  if (!el) return;
  var KEY = 'rws_2026_12_12';
  var API = 'https://jlwopomkqeawrxlapwpc.supabase.co/functions/v1/availability';
  var BY_REGION = { GB:'gbp', IE:'gbp', US:'usd', CA:'usd', AU:'aud', NZ:'aud',
    DE:'eur', FR:'eur', ES:'eur', IT:'eur', NL:'eur', BE:'eur', AT:'eur', PT:'eur', FI:'eur', GR:'eur',
    SK:'eur', SI:'eur', LT:'eur', LV:'eur', EE:'eur', LU:'eur', MT:'eur', CY:'eur', HR:'eur' };
  function region() {
    try {
      var loc = Intl.Locale && navigator.language ? new Intl.Locale(navigator.language) : null;
      var r = loc && (loc.region || (loc.maximize && loc.maximize().region));
      if (r) return String(r).toUpperCase();
    } catch (e) {}
    var m = String(navigator.language || '').match(/[-_]([A-Za-z]{2})\\b/);
    return m ? m[1].toUpperCase() : '';
  }
  function pickCurrency(prices) {
    var have = {};
    (prices || []).forEach(function (p) { have[p.currency] = true; });
    var want = BY_REGION[region()];
    if (want && have[want]) return want;
    if (have.usd) return 'usd';
    for (var i = 0; i < (prices || []).length; i++) if (prices[i].currency !== 'thb') return prices[i].currency;
    return prices && prices[0] ? prices[0].currency : null;
  }
  function amountIn(c, cur) {
    for (var i = 0; i < (c.prices || []).length; i++) if (c.prices[i].currency === cur) return c.prices[i].unitAmount;
    return null;
  }
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
               body: JSON.stringify({ action: 'availability', eventKey: KEY }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.classes) return;
      var open = d.classes.filter(function (c) { return c.status === 'available' || c.status === 'limited'; });
      if (!open.length) return;
      var cur = pickCurrency(open[0].prices);
      if (!cur) return;
      var best = null;
      open.forEach(function (c) {
        var a = amountIn(c, cur);
        if (a !== null && (best === null || a < best.a)) best = { a: a, n: c.name };
      });
      if (!best) return;
      var txt = new Intl.NumberFormat(undefined, { style: 'currency', currency: cur.toUpperCase(),
        currencyDisplay: 'narrowSymbol', minimumFractionDigits: best.a % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(best.a / 100);
      el.textContent = best.n + ' from ' + txt;
      el.hidden = false;
    })
    .catch(function () {});
})();
</script>
`;
{
  const end = s.lastIndexOf('\n</div>');
  if (end === -1) throw new Error('page root close not found');
  s = s.slice(0, end) + '\n' + PRICE_SCRIPT + s.slice(end);
  applied.push('1x  script for the "from" price line (reads the same availability answer as the widget)');
}

/* ---- 6. schema: no hand-typed prices or availability ---------------------- */
{
  const a = s.indexOf(',\n  "offers": [');
  if (a === -1) throw new Error('offers not found');
  const b = s.indexOf('\n  ]', a) + '\n  ]'.length;
  s = s.slice(0, a) + s.slice(b);
  applied.push('1x  removed the hand-typed offers (prices and InStock) from the Event schema');
}

/* ---- 7. Third Class wording ----------------------------------------------- */
sub('3rd Class', 'Third Class', '"3rd Class" -> "Third Class" (seat key and map description)');

writeFileSync(OUT, s);
writeFileSync(PASTE, s);

let t = readFileSync(SETTINGS_SRC, 'utf8');
t = t.split('Saturday 5 December 2026').join('Saturday 12 December 2026')
     .split('/rws/2026-12-05').join('/rws/2026-12-12')
     .replace('Same wording as the 3 October page with the date changed.', 'Same wording as the 5 December page with the date changed.');
writeFileSync(SETTINGS_OUT, t);
applied.push('Tilda settings text written for /rws/2026-12-12');

console.log(applied.join('\n'));
console.log(`\nWrote ${OUT} and ${PASTE} (${s.length} bytes) and ${SETTINGS_OUT}`);
