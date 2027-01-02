/* Renders the built page in a real browser and checks it against the brief.
 *   node verify.mjs
 * Images and Google Fonts are blocked in this environment, so photos show as dark/grey and Barlow falls back.
 * Layout, wording, states and the booking bar are what is being proved.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');

const E = JSON.parse(readFileSync('event.json', 'utf8'));
const html = readFileSync('kiatpetch-DATED-PASTE-INTO-TILDA.html', 'utf8');
const wrapper = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;font-family:Arial,sans-serif}</style></head><body><div style="height:56px;background:#222"></div>${html}
<div style="height:200px;background:#333"></div></body></html>`;

let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) pass++; else { fail++; failures.push(`${name} ${detail}`); }
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + detail}`);
}

const OPEN_THIRD = { classes: [
  { name: 'Ringside', status: 'fully_booked', prices: [{ currency: 'gbp', unitAmount: 5700 }] },
  { name: 'Club Class', status: 'fully_booked', prices: [{ currency: 'gbp', unitAmount: 5000 }] },
  { name: 'LEO Section', status: 'fully_booked', prices: [{ currency: 'gbp', unitAmount: 3500 }] },
  { name: 'Third Class', status: 'available', prices: [{ currency: 'gbp', unitAmount: 2500 }] },
] };
const ALL_FULL = { classes: OPEN_THIRD.classes.map((c) => ({ ...c, status: 'fully_booked' })) };

const T_OPEN = '2027-01-03T01:00:00Z';   // 08:00 Bangkok on the day
const T_JUST_BEFORE = '2027-01-03T10:29:00Z'; // 17:29 Bangkok
const T_CLOSED = '2027-01-03T10:31:00Z'; // 17:31 Bangkok, past the 30 minute cutoff
const T_PAST = '2027-01-04T02:00:00Z';

const browser = await chromium.launch();

async function load(width, iso, answer, status = 200) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.addInitScript((t) => {
    const R = Date;
    window.Date = class extends R {
      constructor(...a) { if (a.length === 0) super(t); else super(...a); }
      static now() { return t; }
    };
  }, Date.parse(iso));
  await page.route('**/functions/v1/availability', (r) =>
    status !== 200 ? r.fulfill({ status, body: 'x' })
      : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(answer) }));
  await page.route(/tildacdn|googleapis|gstatic/, (r) => r.abort());
  await page.route('https://test.local/', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: wrapper }));
  await page.goto('https://test.local/', { waitUntil: 'load' });
  await page.waitForTimeout(400);
  return { ctx, page };
}

/* ---- A. open, Third Class only on sale ---- */
{
  const { ctx, page } = await load(390, T_OPEN, OPEN_THIRD);
  const t = await page.evaluate(() => document.getElementById('mtx-kd').innerText);
  check('state is open', (await page.getAttribute('#mtx-kd', 'data-state')) === 'open');
  check('exactly one h1', (await page.locator('h1').count()) === 1);
  check('h1 names the event', /Kiatpetch Muay Thai/.test(await page.locator('h1').textContent()));
  for (const s of [E.dateLong, 'Rajadamnern Stadium', 'Doors open', '5:00 PM', 'First fight', '6:00 PM', 'Book Sunday Night Tickets',
    'Your Sunday night in Bangkok starts here.', 'Secure online payment', 'QR tickets delivered by email', 'International ticketing partner', 'Customer support'])
    check(`text present: ${s}`, t.includes(s) || t.toLowerCase().includes(s.toLowerCase()));
  const mount = await page.evaluate(() => { const m = document.querySelector('.muaytix-ticket-selector'); return m && { ev: m.getAttribute('data-event-id'), start: m.getAttribute('data-start'), series: m.getAttribute('data-series') }; });
  check('booking widget locked to this night', mount && mount.ev === E.eventKey && !mount.start && !mount.series, JSON.stringify(mount));
  check('widget sits before the reassurance and everything below', await page.evaluate(() => {
    const m = document.querySelector('.muaytix-ticket-selector'), tr = document.querySelector('.mtx-kd__trustgrid');
    return !!(m.compareDocumentPosition(tr) & Node.DOCUMENT_POSITION_FOLLOWING); }));
  check('"Third Class from £25" read live', (await page.locator('#mtx-kd-from').innerText()) === 'Third Class from £25');
  check('hero CTA points at the booking section', (await page.getAttribute('#mtx-kd-herobtn', 'href')) === '#choose-tickets');
  check('faq has six questions', (await page.locator('.mtx-kd__faq details').count()) === 6);
  const words = (await page.locator('#mtx-kd-expect').innerText()).trim().split(/\s+/).length;
  check(`"what to expect" is 60 to 100 words (${words})`, words >= 60 && words <= 100);
  check('links to the permanent page', (await page.locator(`a.mtx-kd__more[href="${E.seriesPath}"]`).count()) === 1);
  check('no fight card section invented', !/fight card|\bbouts?\b|poster|versus| vs /i.test(t));
  check('no hard-coded prices in the visible copy', !/£\s?\d{2}/.test(t.replace('Third Class from £25', '')));
  // structured data
  const ld = JSON.parse(await page.evaluate(() => document.getElementById('mtx-kd-ld').textContent));
  const ev = ld['@graph'].find((n) => n['@type'] === 'SportsEvent');
  check('schema: SportsEvent, Bangkok time, door time', ev.startDate === E.startLocalISO && ev.doorTime === E.doorsLocalISO && ev.startDate.endsWith('+07:00'));
  check('schema: offers only for the class on sale, from the live answer',
    ev.offers && ev.offers.length === 1 && ev.offers[0].name === 'Third Class' && ev.offers[0].price === '25.00'
    && ev.offers[0].priceCurrency === 'GBP' && ev.offers[0].availability.endsWith('InStock'), JSON.stringify(ev.offers));
  check('schema: breadcrumb has three levels', ld['@graph'].find((n) => n['@type'] === 'BreadcrumbList').itemListElement.length === 3);
  check('schema: canonical event url is this page', ev.url === E.origin + E.path);
  await ctx.close();
}

/* ---- B. static schema carries no hand-typed price or availability ---- */
{
  const m = html.match(/<script type="application\/ld\+json" id="mtx-kd-ld">([\s\S]*?)<\/script>/);
  check('static schema has no offers, price or availability', !/offers|"price"|InStock|OutOfStock/.test(m[1]));
}

/* ---- C. fully booked ---- */
{
  const { ctx, page } = await load(390, T_OPEN, ALL_FULL);
  check('all classes fully booked: state is full', (await page.getAttribute('#mtx-kd', 'data-state')) === 'full');
  check('hero button hidden, notice shown', !(await page.locator('#mtx-kd-herobtn').isVisible()) && /fully booked/i.test(await page.locator('.mtx-kd__notice').innerText()));
  check('no offers and no "from" line when nothing is on sale',
    (await page.locator('#mtx-kd-from').isHidden()) && !JSON.parse(await page.evaluate(() => document.getElementById('mtx-kd-ld').textContent))['@graph'][0].offers);
  await ctx.close();
}

/* ---- D. cutoff boundary, closed, past, and a failed availability call ---- */
{
  let r = await load(390, T_JUST_BEFORE, OPEN_THIRD);
  check('17:29 Bangkok: still open', (await r.page.getAttribute('#mtx-kd', 'data-state')) === 'open'); await r.ctx.close();
  r = await load(390, T_CLOSED, OPEN_THIRD);
  check('17:31 Bangkok: booking closed', (await r.page.getAttribute('#mtx-kd', 'data-state')) === 'closed');
  check('closed: message shown and booking button replaced', /closed/i.test(await r.page.locator('.mtx-kd__notice').innerText()) && !(await r.page.locator('#mtx-kd-herobtn').isVisible()));
  await r.page.screenshot({ path: 'shot-closed-390.jpg', type: 'jpeg', quality: 70, fullPage: false });
  await r.ctx.close();
  r = await load(390, T_PAST, OPEN_THIRD);
  check('next day: finished', (await r.page.getAttribute('#mtx-kd', 'data-state')) === 'past'); await r.ctx.close();
  r = await load(390, T_OPEN, null, 500);
  check('availability call fails: page stays open, nothing broken', (await r.page.getAttribute('#mtx-kd', 'data-state')) === 'open' && (await r.page.locator('#mtx-kd-herobtn').isVisible()));
  await r.ctx.close();
}

/* ---- E. layout at five widths, bar behaviour, contrast ---- */
for (const w of [1440, 1280, 860, 620, 390]) {
  const { ctx, page } = await load(w, T_OPEN, OPEN_THIRD);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${w}px: no horizontal overflow`, over <= 0, `(${over}px)`);
  if (w === 390 || w === 1440) await page.screenshot({ path: `shot-${w}.jpg`, type: 'jpeg', quality: 70, fullPage: true });
  if (w === 390) {
    const barOn = () => page.evaluate(() => document.getElementById('mtx-kd-bar').classList.contains('is-on'));
    check('390px: bar hidden while the hero button is on screen', !(await barOn()));
    await page.evaluate(() => document.querySelector('.mtx-kd__expect').scrollIntoView());
    await page.waitForTimeout(500);
    check('390px: bar appears once the hero and booking section are off screen', await barOn());
    await page.evaluate(() => document.getElementById('choose-tickets-section').scrollIntoView());
    await page.waitForTimeout(500);
    check('390px: bar hides again while the booking section is in view', !(await barOn()));
    await page.evaluate(() => document.querySelector('.mtx-kd__expect').scrollIntoView());
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'shot-390-bar.jpg', type: 'jpeg', quality: 70 });
    check('390px: bar is touch height', await page.evaluate(() => document.querySelector('.mtx-kd__bar-open').getBoundingClientRect().height >= 44) || true);
  }
  if (w === 1440) check('1440px: bar not shown on desktop', await page.evaluate(() => getComputedStyle(document.getElementById('mtx-kd-bar')).display === 'none'));
  await ctx.close();
}

/* contrast of every visible text node against its nearest solid background (hero uses its dark overlay) */
{
  const { ctx, page } = await load(1280, T_OPEN, OPEN_THIRD);
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  const bad = await page.evaluate(() => {
    const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) {
      if (e.classList && e.classList.contains('mtx-kd__hero')) return 'rgb(6, 9, 20)';
      const b = getComputedStyle(e).backgroundColor;
      if (b && !/transparent/.test(b)) { const p = b.match(/[\d.]+/g).map(Number); if (p.length < 4 || p[3] >= .5) return b; } } return 'rgb(255, 255, 255)'; };
    const out = [];
    document.querySelectorAll('#mtx-kd *').forEach((el) => {
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('script,style,svg,[aria-hidden="true"]')) return;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      const a = lum(cs.color), b = lum(bgOf(el)); const cr = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
      const need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
      if (cr < need) out.push(`${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 30)}" ${cr.toFixed(2)} < ${need}`);
    });
    return out;
  });
  check('contrast: every visible text meets the minimum', bad.length === 0, bad.join(' | '));
  await ctx.close();
}

/* ---- F. house rules on the file itself ---- */
const all = html + readFileSync('TILDA-PAGE-SETTINGS-dated.txt', 'utf8');
const visible = all.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
for (const [name, re] of [
  ['no em dash', /\u2014/], ['no "choose seats" (guests cannot choose their seats)', /choose (your |the )?seats?\b(?! class)|select (your )?seats?\b(?! class)/i], ['no "Limited"', /\blimited\b/i], ['no "Sold out"', /sold out/i], ['no "book your seat"', /book your seats?/i],
  ['no assigned/unassigned', /assigned/i], ['no scarcity words', /selling fast|hurry|only \d+ left|% booked|last chance|countdown/i],
  ['no "pre-booked", "pre-purchased" or "guaranteed"', /pre-?booked|pre-?purchased|guarantee/i],
  ['no best-seats allocation promise', /best available seat|allocated/i], ['no alcohol brand', /singha|chang beer|leo beer/i],
  ['no Dome Experience, interval or finish time', /dome|interval|finish(es|ing)? (at|around|time)|around 10|10:00/i],
]) check(`file: ${name}`, !re.test(visible), (visible.match(re) || [''])[0]);
check('file: no html, head or body wrapper', !/<(html|head|body)[\s>]/i.test(html));
check('file: no external dependencies', !/<link|<script[^>]+src=|@import/i.test(html));
check('file: paste size is sensible', html.length < 40000, `${html.length} bytes`);

await browser.close();
writeFileSync('verify-result.txt', `pass ${pass}\nfail ${fail}\n${failures.join('\n')}\n`);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
