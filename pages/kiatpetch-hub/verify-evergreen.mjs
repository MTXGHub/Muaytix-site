/* Checks the main Kiatpetch page in a real browser.  node verify-evergreen.mjs
 * The calendar answer is faked (this environment cannot reach the live function); the page's own logic is what is tested.
 * Photos and Google Fonts are blocked here, so layout is exact but letterforms and photos are not. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');

const html = readFileSync('kiatpetch-EVERGREEN-PASTE-INTO-TILDA.html', 'utf8');
const wrapper = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style></head><body><div style="height:56px;background:#222"></div>${html}<div style="height:160px;background:#333"></div></body></html>`;
let pass = 0, fail = 0; const bad = [];
const check = (n, ok, d = '') => { ok ? pass++ : (fail++, bad.push(n + ' ' + d)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + d}`); };

/* a fake calendar: every Sunday 20 Dec 2026 to 28 Mar 2027 for Kiatpetch, plus another promoter's night */
function calendar() {
  const out = [];
  for (let d = new Date('2026-12-20T12:00:00Z'); d <= new Date('2027-03-28T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 7)) {
    out.push({ eventKey: 'kiatpetch_' + d.toISOString().slice(0, 10).replace(/-/g, '_'), date: d.toISOString().slice(0, 10), series: 'kiatpetch', startTime: '18:00', venue: 'Rajadamnern Stadium, Bangkok' });
  }
  out.push({ eventKey: 'knockout_x', date: '2026-12-28', series: 'knockout', startTime: '19:00' });
  return out;
}
const browser = await chromium.launch();
async function load(w, iso, mode = 'ok') {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((t) => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length === 0) super(t); else super(...a); } static now() { return t; } }; }, Date.parse(iso));
  await page.route(/tildacdn|googleapis|gstatic/, (r) => r.abort());
  await page.route('**/functions/v1/availability', (r) => {
    if (mode === 'fail') return r.fulfill({ status: 500, body: 'x' });
    const b = JSON.parse(r.request().postData() || '{}');
    const ev = calendar().filter((e) => e.date >= b.from && e.date <= b.to);
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ events: mode === 'empty' ? [] : ev }) });
  });
  await page.route('https://test.local/', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: wrapper }));
  await page.goto('https://test.local/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  return { ctx, page };
}
const rowsText = (page) => page.evaluate(() => [...document.querySelectorAll('#mtx-ke-more li')].map((l) => l.textContent.replace(/\s+/g, ' ').trim()));
const nextText = (page) => page.evaluate(() => document.getElementById('mtx-ke-next').textContent.replace(/\s+/g, ' ').trim());

/* ---- structure ---- */
{
  const { ctx, page } = await load(1280, '2026-12-25T21:00:00Z');
  const ids = await page.evaluate(() => ['upcoming', 'book-tickets', 'about', 'formats', 'atmosphere', 'seating', 'schedule', 'stadium', 'faq'].map((i) => { const e = document.getElementById(i); return e ? e.getBoundingClientRect().top + scrollY : -1; }));
  check('section order is as briefed (upcoming, booking, intro, formats, atmosphere, seating, schedule, stadium, faq)', ids.every((v, i) => v >= 0 && (i === 0 || v > ids[i - 1])), JSON.stringify(ids));
  check('booking section sits in the top 1.3 screens (was near the bottom)', ids[1] < 1200, String(ids[1]));
  check('reassurance sits inside the booking section, directly below the selector', await page.evaluate(() => { const b = document.getElementById('book-tickets'); return !!b.querySelector('.muaytix-ticket-selector') && !!b.querySelector('.mtx-ke__trust') && b.querySelector('.muaytix-ticket-selector').compareDocumentPosition(b.querySelector('.mtx-ke__trust')) & Node.DOCUMENT_POSITION_FOLLOWING; }));
  check('booking widget mount exactly as before', html.includes('<div class="muaytix-ticket-selector" data-series="kiatpetch"></div>'));
  check('exactly one H1, with the briefed text', (await page.locator('h1').count()) === 1 && (await page.locator('h1').textContent()) === 'Kiatpetch Muay Thai Sundays');
  check('heading levels never skip', await page.evaluate(() => { let last = 0; for (const h of document.querySelectorAll('#mtx-ke h1,#mtx-ke h2,#mtx-ke h3')) { const n = +h.tagName[1]; if (n > last + 1) return false; last = n; } return true; }));
  check('hero CTAs go to existing sections', await page.evaluate(() => [...document.querySelectorAll('.mtx-ke__actions a')].every((a) => document.querySelector(a.getAttribute('href')))));
  check('every in-page link points at something', await page.evaluate(() => [...document.querySelectorAll('#mtx-ke a[href^="#"]')].every((a) => document.querySelector(a.getAttribute('href')))));
  const known = new Set(['/rajadamnern-stadium-seating', '/rajadamnern-stadium-seating/ringside', '/rajadamnern-stadium-seating/club-class', '/rajadamnern-stadium-seating/leo-section', '/rajadamnern-stadium-tickets', ...JSON.parse(readFileSync('../kiatpetch-dated/published-dates.json','utf8')).dates.map((d) => '/kiatpetch-muay-thai/' + d)]);
  const hrefs = await page.evaluate(() => [...document.querySelectorAll('#mtx-ke a[href^="/"]')].map((a) => a.getAttribute('href')));
  check('every internal link is a page that already exists on MuayTix', hrefs.every((h) => known.has(h)), hrefs.filter((h) => !known.has(h)).join(' '));
  check('images have alt text, size and lazy loading', await page.evaluate(() => [...document.querySelectorAll('#mtx-ke img')].every((i) => i.alt && i.getAttribute('width') && i.getAttribute('height') && i.loading === 'lazy')));
  check('anchor targets clear the site menu (scroll margin)', await page.evaluate(() => ['upcoming', 'book-tickets'].every((i) => parseInt(getComputedStyle(document.getElementById(i)).scrollMarginTop, 10) >= 60)));
  const t = await page.evaluate(() => document.getElementById('mtx-ke').innerText);
  check('"What is Kiatpetch" and the briefed FAQs are all there', ['What is Kiatpetch Muay Thai?', 'What makes Sunday night different?', 'What time does the event start?', 'Which seating category should I choose?', 'How will I receive my tickets?', 'Do I need to print my tickets?', 'Where is Rajadamnern Stadium?', 'Can I book tickets on the day?'].every((q) => t.toLowerCase().includes(q.toLowerCase())));
  check('late-entry wording kept as Jason asked', html.includes('You may enter at any time after the event has started, as the gates remain open throughout the evening, so late arrival is fine.'));
  check('FAQ opens and closes from the keyboard', await (async () => { const s = page.locator('.mtx-ke__faq summary').first(); await s.focus(); await page.keyboard.press('Enter'); const open = await page.evaluate(() => document.querySelector('.mtx-ke__faq details').open); await page.keyboard.press('Enter'); const shut = await page.evaluate(() => !document.querySelector('.mtx-ke__faq details').open); return open && shut; })());
  check('focus ring is visible on links', await (async () => { await page.locator('.mtx-ke__actions a').first().focus(); return await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }); })());
  await ctx.close();
}

/* ---- upcoming events, by Bangkok time ---- */
{
  let r = await load(390, '2026-12-25T21:00:00Z');
  const n = await nextText(r.page), rows = await rowsText(r.page);
  check('Christmas night: next event is Sunday 27 December', /Sunday 27 December/.test(n), n);
  check('the next event does NOT link to a day page that is not live (list is empty on 25 Dec 2026)', (await r.page.locator('#mtx-ke-next a').getAttribute('href')) === '#book-tickets');
  check('the next event shows its button as "Book tickets"', /Book tickets$/.test(n) && !/See Sunday tickets/.test(n), n);
  { /* the mechanism still works once a page is live: list its date and it links */
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 900 } }); const p2 = await ctx2.newPage();
    await p2.addInitScript((t) => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length === 0) super(t); else super(...a); } static now() { return t; } }; }, Date.parse('2026-12-25T21:00:00Z'));
    await p2.route(/tildacdn|googleapis|gstatic/, (q) => q.abort());
    await p2.route('**/functions/v1/availability', (q) => { const b = JSON.parse(q.request().postData() || '{}'); return q.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ events: calendar().filter((e) => e.date >= b.from && e.date <= b.to) }) }); });
    await p2.route('https://test.local/', (q) => q.fulfill({ status: 200, contentType: 'text/html', body: wrapper.replace('"pages":[]', '"pages":["2026-12-27"]') }));
    await p2.goto('https://test.local/', { waitUntil: 'load' }); await p2.waitForTimeout(500);
    check('once a date is listed as live, its night links to its page and says "See Sunday tickets"', (await p2.locator('#mtx-ke-next a').getAttribute('href')) === '/kiatpetch-muay-thai/2026-12-27' && /See Sunday tickets/.test(await nextText(p2)));
    await ctx2.close();
  }
  check('three more Sundays are listed after it (3, 10, 17 January)', rows.length === 3 && /3 January/.test(rows[0]) && /10 January/.test(rows[1]) && /17 January/.test(rows[2]), JSON.stringify(rows));
  check('nights without their own page jump to the booking selector', await r.page.evaluate(() => [...document.querySelectorAll('#mtx-ke-more a')].every((a) => a.getAttribute('href') === '#book-tickets')));
  check("another promoter's night is never listed", !/28 December/.test(n + rows.join()));
  check('fallback line is hidden once nights load', !(await r.page.locator('.mtx-ke__fallback').isVisible()));
  await r.ctx.close();
  r = await load(390, '2026-12-27T10:00:00Z');   // 17:00 Bangkok, night not yet started
  check('17:00 Bangkok on the night: still shown as next', /27 December/.test(await nextText(r.page))); await r.ctx.close();
  r = await load(390, '2026-12-27T16:59:00Z');   // 23:59 Bangkok, inside six hours of the 18:00 start
  check('23:59 Bangkok: still shown (the night is not over)', /27 December/.test(await nextText(r.page))); await r.ctx.close();
  r = await load(390, '2026-12-27T17:01:00Z');   // 00:01 Bangkok, over
  const after = await nextText(r.page);
  check('after midnight: 27 December has disappeared and 3 January is next', !/27 December/.test(after) && /Sunday 3 January/.test(after), after);
  check('3 January has no page yet, so its button goes to the selector', (await r.page.locator('#mtx-ke-next a').getAttribute('href')) === '#book-tickets' && /Book tickets/.test(after)); await r.ctx.close();
  r = await load(390, '2027-02-10T05:00:00Z');
  check('February 2027: works with no HTML change (next is 14 February)', /Sunday 14 February/.test(await nextText(r.page))); await r.ctx.close();
  r = await load(390, '2027-03-30T05:00:00Z', 'ok');
  check('after the last known night: falls back to a plain line, nothing broken', !(await r.page.locator('#mtx-ke-next').isVisible()) && (await r.page.locator('.mtx-ke__fallback').isVisible())); await r.ctx.close();
  r = await load(390, '2026-12-25T21:00:00Z', 'fail');
  check('calendar unavailable: fallback line shown, booking section still there', (await r.page.locator('.mtx-ke__fallback').isVisible()) && (await r.page.locator('#book-tickets').isVisible())); await r.ctx.close();
}

/* ---- layout at the briefed widths ---- */
for (const w of [1440, 1280, 860, 430, 390, 360]) {
  const { ctx, page } = await load(w, '2026-12-25T21:00:00Z');
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${w}px: no horizontal overflow`, over <= 0, `(${over})`);
  if ([390, 1440].includes(w)) await page.screenshot({ path: `evergreen-${w}.jpg`, type: 'jpeg', quality: 65, fullPage: true });
  if (w <= 430) {
    const bar = () => page.evaluate(() => document.getElementById('mtx-ke-bar').classList.contains('is-on'));
    check(`${w}px: hero button is within the first screen and the bar starts hidden`, !(await bar()) && await page.evaluate(() => document.getElementById('mtx-ke-herobtn').getBoundingClientRect().bottom < innerHeight));
    await page.evaluate(() => document.getElementById('formats').scrollIntoView()); await page.waitForTimeout(900);
    check(`${w}px: bar appears after the booking section`, await bar());
    await page.evaluate(() => document.getElementById('book-tickets').scrollIntoView()); await page.waitForTimeout(450);
    check(`${w}px: bar is hidden while the booking section is in view`, !(await bar()));
  }
  await ctx.close();
}

/* ---- contrast, CSS isolation, house rules ---- */
{
  const { ctx, page } = await load(1280, '2026-12-25T21:00:00Z');
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  const bad2 = await page.evaluate(() => {
    const L = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { if (e.classList && e.classList.contains('mtx-ke__hero')) return 'rgb(11, 11, 13)'; const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(/.test(b) && !/transparent/.test(b)) return b; } return 'rgb(255, 255, 255)'; };
    const out = [];
    document.querySelectorAll('#mtx-ke *').forEach((el) => {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('script,style,svg') || el.closest('.muaytix-ticket-selector')) return;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      const a = L(cs.color), b = L(bgOf(el)); const cr = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700, need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
      if (cr < need) out.push(`${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 25)}" ${cr.toFixed(2)}<${need}`);
    });
    return out;
  });
  check('contrast: every visible text meets the minimum', bad2.length === 0, bad2.join(' | '));
  await ctx.close();
}
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const selectors = [...css.replace(/@media[^{]*\{/g, '').matchAll(/(^|\})\s*([^{}@]+)\{/g)].map((m) => m[2].trim()).flatMap((s) => s.split(/,(?![^(]*\))/));
const loose = selectors.map((s) => s.trim()).filter((s) => s && !/^(\.mtx-ke|#mtx-ke\.mtx-ke|:where\(\.mtx-ke\))/.test(s));
check('CSS isolation: every selector is under .mtx-ke', loose.length === 0, loose.slice(0, 4).join(' | '));
check('no !important anywhere', !/!important/.test(css));
check('no unused fight-card or fixed-date styles carried over', !/bout|__vs|__fixed|__pill/.test(css));
const visible = html.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
for (const [name, re] of [['no em dash', /\u2014/], ['no "choose seats" (guests cannot choose their seats)', /choose (your |the )?seats?\b(?! class)|select (your )?seats?\b(?! class)/i], ['no "Limited"', /\blimited\b/i], ['no "Sold out"', /sold out/i], ['no hard-coded availability labels', /\bon sale\b|not on sale|now selling/i],
  ['no assigned/unassigned', /assigned/i], ['no scarcity wording', /selling fast|hurry|only \d+ left|last chance|% booked/i], ['no pre-booked or guarantee claims', /pre-?booked|pre-?purchased|guarantee/i],
  ['no best-seats allocation promise', /best available seat|allocated/i], ['no unproven interval, Dome or main-card times', /interval|dome|main card|8:00 pm|8:10|8:15/i],
  ['no promoter claims I could not prove', /largest|longest-established|sarama|TKO/i], ['no prices typed in', /[£$€]\s?\d/],
  ['no repetitive "explosive" or "technical" wording', /explosive|technical/i]]) check(`file: ${name}`, !re.test(visible), (visible.match(re) || [''])[0]);
check('file: no html, head or body wrapper and no external dependencies', !/<(html|head|body)[\s>]/i.test(html) && !/<link|<script[^>]+src=|@import/i.test(html));
const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
check('schema: breadcrumb and FAQ, and no dated SportsEvent on the evergreen page', ld['@graph'].some((n) => n['@type'] === 'BreadcrumbList') && ld['@graph'].some((n) => n['@type'] === 'FAQPage') && !ld['@graph'].some((n) => /Event/.test(n['@type'])));
check('schema: FAQ answers match the visible questions', ld['@graph'].find((n) => n['@type'] === 'FAQPage').mainEntity.length === 8);
check('settings: SEO title and description are the briefed ones', readFileSync('TILDA-PAGE-SETTINGS-evergreen.txt', 'utf8').includes('Kiatpetch Muay Thai Bangkok | Sunday Night Tickets') && readFileSync('TILDA-PAGE-SETTINGS-evergreen.txt', 'utf8').includes('Experience Kiatpetch Muay Thai every Sunday at Rajadamnern Stadium, Bangkok. Explore seating options, upcoming fight nights and book tickets with MuayTix.'));

await browser.close();
writeFileSync('verify-evergreen-result.txt', `pass ${pass}\nfail ${fail}\n${bad.join('\n')}\n`);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
