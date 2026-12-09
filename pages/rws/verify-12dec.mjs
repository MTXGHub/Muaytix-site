/* Checks the built RWS 12 December page. Run after build-12dec.mjs:  node verify-12dec.mjs [screenshot-dir]
 * Reads the built file back (not the source), renders it, and checks the six fixes plus the house rules.
 * The booking widget lives in the site head, so it is not on this page in a file render: the price line is
 * tested against a stand-in for the availability answer. */
import pw from '/opt/node22/lib/node_modules/playwright/index.js';
const { chromium } = pw;
import { readFileSync, mkdirSync } from 'node:fs';

const frag = readFileSync('rws-2026-12-12-live.txt', 'utf8');
const shots = process.argv[2];
if (shots) mkdirSync(shots, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };

/* ---- text checks on the built file ---------------------------------------- */
ok(!/Nakamura|Samingdet|Lightweight/i.test(frag), 'no 5 December fighters left');
ok(!/2026-12-05|5 December|Sat 5 Dec|rws_2026_12_05|2026-10-03|3 October/.test(frag), 'no old date left');
ok(!/3rd Class/.test(frag), 'no "3rd Class"');
ok(!/—|&mdash;|&#8212;/.test(frag), 'no em dashes');
/* The FAQ is Jason's own copy and is not edited (instruction), so the banned-word checks look at everything
   else, and any matches inside the FAQ are listed so they stay visible. */
const q0 = frag.indexOf('id="questions"');
const q1 = frag.indexOf('</section>', q0) + '</section>'.length;
const outsideFaq = (frag.slice(0, q0) + frag.slice(q1)).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, (m) => /FAQPage/.test(m) ? '' : (/ld\+json/.test(m) ? m : '')).replace(/<script type="application\/ld\+json">\s*\{[^<]*"@type": "FAQPage"[\s\S]*?<\/script>/, '');
const BANNED = /\bsold out\b|selling fast|hurry|book your seat|unassigned|\blimited\b/i;
ok(!BANNED.test(outsideFaq), 'no "sold out", scarcity copy, "book your seat", "unassigned" or "limited" in the visible copy outside the FAQ');
const faqHits = (frag.match(new RegExp(BANNED.source, 'gi')) || []).length - (outsideFaq.match(new RegExp(BANNED.source, 'gi')) || []).length;
console.log(`NOTE  ${faqHits} banned-word matches sit inside the FAQ (his wording, left as supplied, flagged before)`);
ok(!/mtx-rws__fullnote">/.test(frag), 'hand-typed Fully booked line is gone');
ok((frag.match(/id="choose-seats"/g) || []).length === 1, 'exactly one #choose-seats anchor');
ok((frag.match(/href="#choose-seats"/g) || []).length === 2, 'both Book buttons point to #choose-seats');
ok(!/href="#booking"/.test(frag), 'no button still points to #booking');
ok(/data-event-id="rws_2026_12_12"/.test(frag), 'widget mounted on rws_2026_12_12');
ok(/Saturday 12 December bouts/.test(frag), 'bouts block titled by date');
ok((frag.match(/class="mtx-rws__bout"/g) || []).length === 7, 'seven bouts');
ok(/alt="RWS poster for Saturday 12 December 2026: Mungkornlek v Petchsila/.test(frag), 'poster alt text (verbatim)');
ok(/alt="RWS fight card for Saturday 12 December 2026 at Rajadamnern Stadium: doors 6:00 pm/.test(frag), 'fight card alt text (verbatim)');
ok(/alt="View of the ring from Third Class Section 11 at Rajadamnern Stadium, with the Third Class seating areas outlined in orange"/.test(frag), 'Third Class view alt text (verbatim)');
for (const u of ['tila3437-6165-4162-b236-323365666531/rws_muay_thai_saturd.jpg', 'tila3330-6638-4165-b532-323634373939/rajadamnern_world_se.jpg', 'tila6563-3535-4661-b333-313838633433/view_from_third_clas.jpg'])
  ok(frag.includes(u), `uses ${u.split('/')[1]}`);

const b = await chromium.launch();
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500"><rect width="100%" height="100%" fill="#bbb"/></svg>';
const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;text-align:center">${frag}</body></html>`;
const NIGHT = { classes: [
  { code: 'ringside', name: 'Ringside', status: 'fully_booked', prices: [{ currency: 'gbp', unitAmount: 5600 }, { currency: 'usd', unitAmount: 7700 }] },
  { code: 'club_class', name: 'Club Class', status: 'fully_booked', prices: [{ currency: 'gbp', unitAmount: 4000 }, { currency: 'usd', unitAmount: 5500 }] },
  { code: 'leo_section', name: 'LEO Section', status: 'fully_booked', prices: [{ currency: 'gbp', unitAmount: 3500 }, { currency: 'usd', unitAmount: 4600 }] },
  { code: 'third_class', name: 'Third Class', status: 'available', prices: [{ currency: 'gbp', unitAmount: 3000 }, { currency: 'usd', unitAmount: 3900 }, { currency: 'eur', unitAmount: 3600 }, { currency: 'aud', unitAmount: 5900 }] },
] };

async function open(width, locale, answer) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, locale });
  const p = await ctx.newPage();
  await p.route('**/static.tildacdn.com/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg }));
  await p.route('**/functions/v1/availability', r => answer
    ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(answer) })
    : r.fulfill({ status: 500, body: 'no' }));
  await p.setContent(doc, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  return { p, ctx };
}

/* ---- the "from" price line ------------------------------------------------- */
for (const [loc, want] of [['en-GB', 'Third Class from £30'], ['en-US', 'Third Class from $39'], ['de-DE', 'Third Class from 36'], ['en-AU', 'Third Class from $59'], ['ja-JP', 'Third Class from $39']]) {
  const { p, ctx } = await open(1280, loc, NIGHT);
  const txt = await p.$eval('#mtx-rws-from', n => (n.hidden ? '(hidden)' : n.textContent.replace(/\s/g, ' ')));
  ok(txt.replace(/\s/g, '').includes(want.replace(/\s/g, '')), `${loc}: "${txt}"`);
  await ctx.close();
}
{
  const { p, ctx } = await open(1280, 'en-GB', null);
  ok(await p.$eval('#mtx-rws-from', n => n.hidden && getComputedStyle(n).display === 'none'), 'answer fails: price line stays hidden');
  await ctx.close();
}
{
  const none = { classes: NIGHT.classes.map(c => ({ ...c, status: 'fully_booked' })) };
  const { p, ctx } = await open(1280, 'en-GB', none);
  ok(await p.$eval('#mtx-rws-from', n => n.hidden), 'nothing on sale: price line stays hidden');
  await ctx.close();
}

/* ---- layout at every width ------------------------------------------------- */
for (const w of [1440, 1280, 860, 620, 390, 375]) {
  const { p, ctx } = await open(w, 'en-GB', NIGHT);
  const r = await p.evaluate(() => ({
    over: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    bouts: [...document.querySelectorAll('.mtx-rws__bout')].map(e => e.scrollWidth <= e.clientWidth + 1).every(Boolean),
    jump: document.getElementById('choose-seats').getBoundingClientRect().top + scrollY,
    widget: document.querySelector('.muaytix-ticket-selector').getBoundingClientRect().top + scrollY,
  }));
  ok(r.over === 0 && r.bouts, `${String(w).padStart(5)}px  overflow ${r.over}px, bout rows fit ${r.bouts}, anchor ${Math.round(r.widget - r.jump)}px above the widget`);
  if (shots && [1280, 390].includes(w)) {
    await p.screenshot({ path: `${shots}/hero-${w}.png`, clip: { x: 0, y: 0, width: w, height: Math.min(900, w < 700 ? 1500 : 900) }, fullPage: true });
    const box = await p.$('.mtx-rws__boutwrap'); if (box) await box.screenshot({ path: `${shots}/bouts-${w}.png` });
    const seat = await p.$('#seat-map'); if (seat) await seat.screenshot({ path: `${shots}/seatmap-${w}.png` });
  }
  await ctx.close();
}

/* ---- schema ---------------------------------------------------------------- */
{
  const { p, ctx } = await open(1280, 'en-GB', NIGHT);
  const ld = (await p.$$eval('script[type="application/ld+json"]', n => n.map(x => x.textContent))).map(t => JSON.parse(t));
  const ev = ld.find(j => j['@type'] === 'Event');
  ok(!!ev, 'Event schema parses');
  ok(ev && ev.startDate === '2026-12-12T19:10:00+07:00' && ev.endDate === '2026-12-12T22:00:00+07:00' && ev.doorTime === '2026-12-12T18:00:00+07:00', 'schema times are 12 December');
  ok(ev && !('offers' in ev) && !JSON.stringify(ev).match(/InStock|price/i), 'no prices or availability in the Event schema');
  ok(ld.some(j => j['@type'] === 'FAQPage'), 'FAQ schema still there');
  await ctx.close();
}
await b.close();
console.log(fails ? `\n${fails} FAILED` : '\nall checks passed');
process.exit(fails ? 1 : 0);
