/* Checks the amended main Kiatpetch page. node verify.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const html = readFileSync('kiatpetch-HUB-PASTE-INTO-TILDA.html', 'utf8');
const src = readFileSync('live-source-2026-12-25.html', 'utf8');
const wrapper = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style></head><body><div style="height:56px;background:#222"></div>${html}</body></html>`;
let pass = 0, fail = 0; const bad = [];
const check = (n, ok, d = '') => { ok ? pass++ : (fail++, bad.push(n + ' ' + d)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + d}`); };
const browser = await chromium.launch();
async function load(w, iso) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((t) => { const R = Date; window.Date = class extends R { constructor(...a) { if (a.length === 0) super(t); else super(...a); } static now() { return t; } }; }, Date.parse(iso));
  await page.route(/tildacdn|googleapis|gstatic/, (r) => r.abort());
  await page.route('https://test.local/', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: wrapper }));
  await page.goto('https://test.local/', { waitUntil: 'load' });
  return { ctx, page };
}
const textOf = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
// what the page says
check('no "On sale" label left', !/On sale/.test(textOf(html)));
check('no "Not on sale" or "Not currently on sale" left', !/Not (currently )?on sale/i.test(textOf(html)));
check('Third Class shows its strapline', /360 degree view of the action/.test(html));
check('booking widget untouched (series mount)', html.includes('<div class="muaytix-ticket-selector" data-series="kiatpetch"></div>'));
check('all original copy kept except the labels', (() => {
  const strip = (h) => textOf(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const a = strip(src).replace(/On sale|Not on sale|Not currently on sale/g, '').replace(/\s+/g, ' ');
  const b = strip(html).replace(/Next Kiatpetch night.*?See Sunday tickets/, '').replace(/360 degree view of the action/, '').replace(/\s+/g, ' ');
  return a === b;
})());
check('no em dash', !/\u2014/.test(textOf(html)));
check('link goes to the dated page', html.includes('href="/kiatpetch-muay-thai/2026-12-27"'));
{ const { ctx, page } = await load(390, '2026-12-25T21:00:00Z');
  check('before Sunday: banner shown', await page.locator('#mtx-kp-next').isVisible());
  check('banner text', /Sunday 27 December 2026/i.test(await page.locator('#mtx-kp-next').textContent()));
  await ctx.close(); }
{ const { ctx, page } = await load(390, '2026-12-27T16:59:00Z');
  check('during the night (23:59 Bangkok): banner still shown', await page.locator('#mtx-kp-next').isVisible()); await ctx.close(); }
{ const { ctx, page } = await load(390, '2026-12-27T17:01:00Z');
  check('six hours after the start: banner hides itself', !(await page.locator('#mtx-kp-next').isVisible())); await ctx.close(); }
for (const w of [1440, 1280, 860, 620, 390]) {
  const { ctx, page } = await load(w, '2026-12-25T21:00:00Z');
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${w}px: no horizontal overflow`, over <= 0, `(${over})`);
  if (w === 390 || w === 1440) await page.screenshot({ path: `shot-${w}-top.jpg`, type: 'jpeg', quality: 70, clip: { x: 0, y: 0, width: w, height: 1100 } });
  if (w === 1440 || w === 390) {
    await page.evaluate(() => document.querySelector('.mtx-kp__band--paper:nth-of-type(n)').scrollIntoView());
  }
  await ctx.close(); }
{ const { ctx, page } = await load(390, '2026-12-25T21:00:00Z');
  const sec = page.locator('.mtx-kp__band--paper').nth(1); await sec.scrollIntoViewIfNeeded();
  await sec.screenshot({ path: 'shot-390-seating.jpg', type: 'jpeg', quality: 70 });
  const c = await page.evaluate(() => { const l = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    return [...document.querySelectorAll('#mtx-kp-next *')].filter((e) => e.children.length === 0 && e.textContent.trim()).map((e) => { const cs = getComputedStyle(e); let bg = 'rgb(31, 91, 255)'; for (let x = e; x && x.id !== 'mtx-kp-next'; x = x.parentElement) { const b = getComputedStyle(x).backgroundColor; if (!/rgba\(0, 0, 0, 0\)/.test(b)) { bg = b; break; } }
      const a = l(cs.color), b = l(bg); return [(Math.max(a, b) + .05) / (Math.min(a, b) + .05), parseFloat(cs.fontSize), e.textContent.trim().slice(0, 20)]; }); });
  check('banner contrast at least 4.5 (3 for large text)', c.every(([r, sz]) => r >= (sz >= 24 ? 3 : 4.5)), JSON.stringify(c));
  await ctx.close(); }
await browser.close();
writeFileSync('verify-result.txt', `pass ${pass}\nfail ${fail}\n${bad.join('\n')}\n`);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
