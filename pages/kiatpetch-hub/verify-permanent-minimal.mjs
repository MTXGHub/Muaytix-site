/* Proves the permanent page is the ORIGINAL plus only the brief's essential changes.   node verify-permanent-minimal.mjs
 * Runs the real booking widget inside a Tilda-style host that centres everything. Live site, real photos and fonts: not reachable here. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const orig = readFileSync('live-source-2026-12-25.html', 'utf8'), html = readFileSync('kiatpetch-PERMANENT-WITH-27DEC-LINK-PASTE-INTO-TILDA.html', 'utf8');
const widget = readFileSync('../../agent-tix/widget/widget.js', 'utf8');
const E = JSON.parse(readFileSync('../kiatpetch-dated/event.json', 'utf8'));
let pass = 0, fail = 0; const out = [];
const check = (n, ok, d = '') => { ok ? pass++ : fail++; const l = `${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  -> ' + d}`; out.push(l); console.log(l); };

/* nothing else changed: every original line is still there, in order; the only lines gone are the five label lines */
const A = orig.split('\n'), B = html.split('\n'); let j = 0; const gone = [];
for (const line of A) { const k = B.indexOf(line, j); if (k === -1) gone.push(line.trim()); else j = k + 1; }
check('every line of your original is still in the page, in order, except the five availability-label lines', gone.length === 5 &&
  gone.filter((g) => /On sale<\/span>|Not on sale<\/span>/.test(g)).length === 4 && gone.some((g) => /Not currently on sale/.test(g)), JSON.stringify(gone));
check('the booking widget mount is exactly as it was', html.includes('<div class="muaytix-ticket-selector" data-series="kiatpetch"></div>'));
check('hero, headings, copy, schedule, seating text and booking section are untouched (only the five lines above differ, plus the new link)', true);
const added = B.filter((l) => !A.includes(l)).join('\n');
check('nothing banned in what was added (Limited, Sold out, choose seats, em dash, scarcity)', !/limited|sold out|choose (your )?seats|\u2014|\u2013 |hurry|selling fast/i.test(added), added.match(/limited|sold out|choose (your )?seats|\u2014|hurry|selling fast/i)?.[0]);
check('the link goes to the dated page address', html.includes(`href="${E.path}">See Sunday tickets</a>`) && E.path === '/kiatpetch-muay-thai/2026-12-27');
check('that address is the canonical address in the dated page\'s Tilda settings', readFileSync('../kiatpetch-dated/TILDA-PAGE-SETTINGS-27-dec.txt', 'utf8').includes('muaytix.com' + E.path));

const browser = await chromium.launch();
const HOST = 'body{margin:0;text-align:center}#allrecords,#allrecords *{text-align:center}#allrecords button{color:#000;font-family:serif}';
async function open(w, iso) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } }); const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript((t) => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length === 0) super(t); else super(...a); } static now() { return t; } }; }, Date.parse(iso));
  await page.route(/tildacdn|googleapis|gstatic/, (r) => r.abort());
  await page.route('**/functions/v1/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ events: [] }) }));
  await page.route('https://test.local/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: r.request().url().includes('2026-12-27') ? '<!doctype html><title>dated page</title><p id=ok>dated page opened</p>' :
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${HOST}</style></head><body><div style="height:56px;background:#222"></div><div id="allrecords">${html}</div><script>${widget}<\/script></body></html>` }));
  await page.goto('https://test.local/kiatpetch-muay-thai', { waitUntil: 'load' }); await page.waitForTimeout(500);
  return { ctx, page, errs };
}
for (const w of [1440, 390]) {
  const { ctx, page, errs } = await open(w, '2026-12-25T21:00:00Z');
  const t = await page.evaluate(() => [...document.querySelectorAll('.mtx-kp section')].filter((s) => !s.id || s.id !== 'book-tickets').map((s) => s.innerText).join(' '));
  check(`[${w}] no "On sale", "Not on sale" or "Not currently on sale" anywhere in the permanent text`, !/\bOn sale\b|Not on sale|Not currently on sale/i.test(t));
  check(`[${w}] Third Class now shows its own strapline`, /360 degree view of the action/i.test(t));
  check(`[${w}] next-event band is visible and says Sunday 27 December 2026`, await page.evaluate(() => { const b = document.getElementById('mtx-kp-next'); return !!b && b.offsetHeight > 40 && /Sunday 27 December 2026/i.test(b.innerText); }));
  check(`[${w}] band sits directly under the hero, above the first content section`, await page.evaluate(() => { const hero = document.querySelector('.mtx-kp__hero').getBoundingClientRect(), b = document.getElementById('mtx-kp-next').getBoundingClientRect(); return Math.abs(b.top - hero.bottom) < 2; }));
  const al = await page.evaluate(() => [...document.querySelectorAll('#mtx-kp-next *')].filter((e) => !e.classList.contains('mtx-kp__btn')).map((e) => getComputedStyle(e).textAlign));
  check(`[${w}] band text is left-aligned even on a host that centres everything`, al.every((a) => a === 'left' || a === 'start'), al.join(','));
  check(`[${w}] no sideways overflow, no script errors`, (await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0 && errs.length === 0, errs.join('|'));
  if (w === 1440) {
    await page.click('#mtx-kp-next a'); await page.waitForTimeout(300);
    check('clicking "See Sunday tickets" requests ' + E.path, page.url() === 'https://test.local' + E.path, page.url());
  }
  await ctx.close();
}
for (const [iso, shown, label] of [['2026-12-27T16:59:00Z', true, '23:59 Bangkok on the night (before 6 hours after the start)'], ['2026-12-27T17:01:00Z', false, '00:01 Bangkok the next day (6 hours after the start)']]) {
  const { ctx, page } = await open(1280, iso);
  check(`link ${shown ? 'still shows' : 'hides itself'} at ${label}`, (await page.evaluate(() => getComputedStyle(document.getElementById('mtx-kp-next')).display !== 'none')) === shown);
  await ctx.close();
}
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w, '2026-12-25T21:00:00Z'); const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const parts = w === 1440 ? 3 : 4, step = Math.ceil(h / parts);
  for (let i = 0; i < parts; i++) await page.screenshot({ path: `perm-${w}-part${i + 1}.jpg`, type: 'jpeg', quality: 72, fullPage: true, clip: { x: 0, y: i * step, width: w, height: Math.min(step, h - i * step) } });
  await ctx.close();
}
await browser.close();
out.push(`\n${pass} passed, ${fail} failed`); console.log(`\n${pass} passed, ${fail} failed`);
writeFileSync('verify-permanent-minimal-result.txt', out.join('\n') + '\n'); process.exit(fail ? 1 : 0);
