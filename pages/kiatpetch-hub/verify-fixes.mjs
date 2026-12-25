/* Checks the eight fixes asked for on 25 December 2026, with the REAL booking widget (agent-tix/widget/widget.js) running
 * inside the page on a Tilda-style host that centres everything.   node verify-fixes.mjs
 * The live function cannot be reached from here, so the calendar and night answers are faked; the widget, the page and its
 * script are the real ones. Photos and fonts are blocked here. This proves the files, not the live site. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');

const html = readFileSync(process.env.HTML || 'kiatpetch-EVERGREEN-PASTE-INTO-TILDA.html', 'utf8');
const widget = readFileSync('../../agent-tix/widget/widget.js', 'utf8');
const NOW = '2026-12-25T21:00:00Z';
let pass = 0, fail = 0; const lines = [];
const say = (s) => { lines.push(s); console.log(s); };
const check = (n, ok, d = '') => { ok ? pass++ : fail++; say(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  -> ' + d}`); };

const HOST_CSS = 'body{margin:0;text-align:center}#allrecords,#allrecords *{text-align:center}#allrecords button{color:#000;font-family:serif}';
const sundays = [];
for (let d = new Date('2026-12-27T12:00:00Z'); d <= new Date('2027-03-28T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 7)) sundays.push(d.toISOString().slice(0, 10));
const ev = (date) => ({ eventKey: 'kiatpetch_' + date.replace(/-/g, '_'), date, name: 'Kiatpetch', shortName: 'Kiatpetch', colour: '#1F5BFF',
  description: 'Sunday night Muay Thai.', startTime: '18:00', endTime: '22:00', venue: 'Rajadamnern Stadium, Bangkok', timezone: 'Asia/Bangkok',
  series: 'kiatpetch', classStatus: 'available', classClosedExplanation: null });
const photo = [{ url: 'https://static.tildacdn.com/test/p1.jpg', alt: 'test' }];
const price = (n) => [{ currency: 'gbp', unitAmount: n }];
const klass = (code, name, tag, st, n, extra = {}) => Object.assign({ code, name, tagline: tag, description: '', status: st, colour: '#000', ink: '#000',
  closedExplanation: null, assignedSeating: false, maximumSeatsTogether: null, maxPerOrder: 10, prices: price(n), seatsLeft: null }, extra);
const night = (date) => ({ event: ev(date), classes: [
  klass('ringside', 'Ringside', 'Closest to the ring', 'available', 5800),
  klass('club_class', 'Club Class', 'Elevated view of the entire ring', 'available', 4200),
  klass('leo_section', 'LEO Section', 'Where the atmosphere lives', 'fully_booked', 3500),
  klass('third_class', 'Third Class', '360 degree view of the action', 'available', 2500, { photos: photo, benefits: [
    { text: 'A great value general admission ticket' },
    { text: 'Opens when the other classes are close to full', note: '(Generally open for all RWS events)' }] }),
] });

const browser = await chromium.launch();
async function open(w, { withPage = true, withWidgetOnly = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((t) => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length === 0) super(t); else super(...a); } static now() { return t; } }; }, Date.parse(NOW));
  await page.route(/tildacdn|googleapis|gstatic/, (r) => r.abort());
  await page.route('**/functions/v1/**', (r) => {
    const b = JSON.parse(r.request().postData() || '{}');
    const cors = { 'access-control-allow-origin': '*' };
    if (b.action === 'events') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ events: sundays.filter((d) => d >= (b.from || '0') && d <= (b.to || '9')).map(ev) }) });
    const key = b.eventKey || 'kiatpetch_2026_12_27';
    const date = key.replace('kiatpetch_', '').replace(/_/g, '-');
    return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify(night(date)) });
  });
  const body = withWidgetOnly ? '<div class="muaytix-ticket-selector" data-series="kiatpetch"></div>' : html;
  await page.route('https://test.local/', (r) => r.fulfill({ status: 200, contentType: 'text/html', body:
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${HOST_CSS}</style></head>` +
    `<body><div style="height:56px;background:#222"></div><div id="allrecords">${body}</div><script>${widget}<\/script></body></html>` }));
  await page.goto('https://test.local/', { waitUntil: 'load' });
  await page.waitForSelector('#book-tickets [data-grid] [data-date], .muaytix-ticket-selector [data-grid] [data-date]', { timeout: 8000 });
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}

/* ---------- 1. the dead button ---------- */
for (const w of [1440, 390]) {
  const { ctx, page, errors } = await open(w);
  const links = await page.evaluate(() => [...document.querySelectorAll('#mtx-ke a')].map((a) => ({ t: a.textContent.replace(/\s+/g, ' ').trim(), h: a.getAttribute('href') })));
  check(`[${w}] 1  no link anywhere to /kiatpetch-muay-thai/2026-12-27 (the 404)`, !links.some((l) => /\/20\d\d-\d\d-\d\d/.test(l.h || '')), JSON.stringify(links.filter((l) => /20\d\d-\d\d-\d\d/.test(l.h || ''))));
  check(`[${w}] 1  no "See Sunday tickets" button`, !links.some((l) => /see sunday tickets/i.test(l.t)));
  const up = await page.evaluate(() => [...document.querySelectorAll('#mtx-ke-next a, #mtx-ke-more a')].map((a) => ({ t: a.textContent.trim(), h: a.getAttribute('href'), d: a.getAttribute('data-date') })));
  check(`[${w}] 1  all four date buttons say "Book tickets" and carry their own date`, up.length === 4 && up.every((u) => u.t === 'Book tickets' && u.h === '#book-tickets' && /^\d{4}-\d\d-\d\d$/.test(u.d)), JSON.stringify(up));
  check(`[${w}]    no script errors`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------- 2. every date button opens the calendar on its own date ---------- */
for (const w of [1440, 390]) {
  for (const date of ['2026-12-27', '2027-01-03', '2027-01-10', '2027-01-17']) {
    const { ctx, page } = await open(w);
    await page.click(`#mtx-ke a[data-date="${date}"]`);
    await page.waitForSelector('#book-tickets .mtx-pick, #book-tickets .mtx-seatcard', { timeout: 8000 });
    await page.waitForTimeout(300);
    const r = await page.evaluate((d) => ({
      selDay: (document.querySelector('#book-tickets [data-grid] .mtx-sel') || {}).dataset?.date,
      selMonth: (document.querySelector('#book-tickets [data-months] .mtx-on') || {}).dataset?.month,
      text: document.getElementById('mtx-booking') ? document.getElementById('mtx-booking').innerText : document.getElementById('book-tickets').innerText,
    }), date);
    const dayNum = String(+date.slice(8)), monthName = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+date.slice(5, 7) - 1];
    check(`[${w}] 2  "Book tickets" for ${date} opens that night (day ${r.selDay}, month ${r.selMonth}, heading shows "${dayNum} ${monthName}")`,
      r.selDay === date && r.selMonth === date.slice(0, 7) && new RegExp(`\\b${dayNum} ${monthName}\\b`).test(r.text), JSON.stringify({ selDay: r.selDay, selMonth: r.selMonth }));
    await ctx.close();
  }
}

/* ---------- 3. alignment, on a host that centres everything ---------- */
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w);
  const bad = await page.evaluate(() => {
    const out = []; const root = document.getElementById('mtx-ke');
    for (const e of root.querySelectorAll('*')) {
      if (e.closest('.muaytix-ticket-selector') || ['STYLE', 'SCRIPT', 'SVG', 'PATH', 'RECT', 'CIRCLE', 'svg', 'path', 'rect', 'circle'].includes(e.tagName)) continue;
      const ta = getComputedStyle(e).textAlign;
      if (e.classList.contains('mtx-ke__btn')) { if (ta !== 'center') out.push('button not centred: ' + e.textContent.trim()); continue; }
      if (ta !== 'left' && ta !== 'start') out.push(`${e.tagName}.${e.className || ''} "${e.textContent.trim().slice(0, 28)}" is ${ta}`);
    }
    return out;
  });
  check(`[${w}] 3  every element on the page outside the widget is left-aligned (buttons centre their own label)`, bad.length === 0, bad.slice(0, 6).join(' ; '));
  const hero = await page.evaluate(() => {
    const lefts = ['.mtx-ke__kicker', '#mtx-ke-h1', '.mtx-ke__herolead', '.mtx-ke__chips', '.mtx-ke__actions'].map((s) => Math.round(document.querySelector('#mtx-ke .mtx-ke__hero ' + s.replace('#mtx-ke-h1', 'h1')).getBoundingClientRect().left));
    return lefts;
  });
  check(`[${w}] 3  hero: kicker, heading, line, times and buttons share one left edge`, new Set(hero).size === 1, hero.join(','));
  const cta = await page.evaluate(() => { const c = document.querySelector('.mtx-ke__cta'); const h = c.querySelector('h2').getBoundingClientRect().left, b = c.querySelector('a').getBoundingClientRect().left; return [Math.round(h), Math.round(b)]; });
  check(`[${w}] 3  final call to action is left-aligned too`, cta[0] === cta[1], cta.join(','));
  await ctx.close();
}
{ /* the widget keeps its own alignment: same host, widget alone vs widget inside the page */
  const grab = async (opts) => { const { ctx, page } = await open(1440, opts);
    const m = await page.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('.muaytix-ticket-selector *')) { const c = [...e.classList].filter((x) => x.startsWith('mtx-'))[0]; if (c && !(c in o)) o[c] = getComputedStyle(e).textAlign; } return o; });
    await ctx.close(); return m; };
  const alone = await grab({ withWidgetOnly: true }), inside = await grab({});
  const diff = Object.keys(alone).filter((k) => k in inside && alone[k] !== inside[k]);
  check('    3  the booking widget is aligned exactly as it is without this page (' + Object.keys(alone).length + ' parts compared)', diff.length === 0 && Object.keys(alone).length > 8, diff.map((k) => `${k}: ${alone[k]} vs ${inside[k]}`).join(' ; '));
}

/* ---------- 5. KP Sunday Fight ---------- */
{
  const { ctx, page } = await open(1440);
  const r = await page.evaluate(() => ({
    intro: document.querySelector('#about').innerText, faq: document.querySelector('.mtx-ke__faq details').innerText + document.querySelector('.mtx-ke__faq details').textContent,
    n: (document.getElementById('mtx-ke').innerText.match(/KP Sunday Fight/g) || []).length,
    schema: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(' '),
  }));
  check('    5  intro says "also known as KP Sunday Fight"', /Kiatpetch, also known as KP Sunday Fight, is the promotion/.test(r.intro));
  check('    5  first FAQ answer says it too', /also known as KP Sunday Fight/.test(r.faq));
  check('    5  the FAQ in the page\'s search data matches the first FAQ', /also known as KP Sunday Fight/.test(r.schema));
  await ctx.close();
}

/* ---------- 8. Third Class line ---------- */
{
  const ctl = await open(1440, { withWidgetOnly: true });
  await ctl.page.click('[data-months] [data-month="2027-01"]');
  await ctl.page.click('[data-grid] [data-date="2027-01-03"]');
  await ctl.page.waitForSelector('.mtx-seatcard', { timeout: 8000 });
  const before = await ctl.page.evaluate(() => document.querySelector('.muaytix-ticket-selector').innerText);
  check('    8  control: on a page without this fix the widget does show "Generally open for all RWS events"', /Generally open for all RWS events/.test(before));
  await ctl.ctx.close();
  for (const w of [1440, 390]) {
    const { ctx, page } = await open(w);
    await page.click('#mtx-ke a[data-date="2027-01-03"]');
    await page.waitForSelector('#book-tickets .mtx-seatcard', { timeout: 8000 });
    await page.waitForTimeout(400);
    const t = await page.evaluate(() => document.querySelector('#book-tickets').innerText);
    check(`[${w}] 8  Third Class card is shown`, /Third Class/.test(t) && /Opens when the other classes are close to full/.test(t));
    check(`[${w}] 8  "Generally open for all RWS events" is gone from this page's widget, the rest of the line stays`, !/Generally open for all RWS events/.test(t));
    await ctx.close();
  }
}

/* ---------- list every button and link, and where it goes ---------- */
{
  const { ctx, page } = await open(1440);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#mtx-ke a')].map((a) => ({
    t: a.textContent.replace(/\s+/g, ' ').trim(), h: a.getAttribute('href'), d: a.getAttribute('data-date'), ok: a.getAttribute('href').startsWith('#') ? !!document.querySelector(a.getAttribute('href')) : null })));
  say('\nEVERY LINK AND BUTTON ON THE PAGE (outside the booking widget) AND WHERE IT GOES');
  for (const r of rows) say(`  ${r.t.padEnd(44)} -> ${r.h}${r.d ? '  [then picks ' + r.d + ' in the calendar]' : ''}${r.ok === false ? '   MISSING TARGET' : ''}`);
  check('    every link that points inside the page has a target', rows.every((r) => r.ok !== false));
  await ctx.close();
}

/* ---------- picture of the finished page (local test host, not the live site) ---------- */
for (const w of [1440, 390]) {
  const { ctx, page } = await open(w);
  await page.screenshot({ path: `fixes-${w}.png`, fullPage: true });
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`[${w}]    no sideways overflow`, o <= 0, String(o));
  await ctx.close();
}
await browser.close();
say(`\n${pass} passed, ${fail} failed`);
writeFileSync('verify-fixes-result.txt', lines.join('\n') + '\n');
process.exit(fail ? 1 : 0);
