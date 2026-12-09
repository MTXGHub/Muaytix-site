// Agent Tix — the cards a guest can buy come first
//
//   node agent-tix/widget/tests/card-order.test.mjs
//
// Jason, 9 December 2026. On an RWS night with only Third Class left, a phone visitor met three red
// "Fully booked" cards before the one thing they could buy. Rule: classes that can be bought go first,
// the rest sit underneath, and inside each group the usual order stands. It is read from the widget's
// own status, so it holds for any date and any class with nobody editing a page.

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
async function loadPlaywright() {
  try { return await import('playwright'); }
  catch {
    const root = execSync('npm root -g', { encoding: 'utf8' }).trim();
    return await import(pathToFileURL(path.join(root, 'playwright', 'index.js')).href);
  }
}
const pw = await loadPlaywright();
const chromium = pw.chromium ?? pw.default.chromium;

const night  = JSON.parse(fs.readFileSync(path.join(HERE, 'night.json'), 'utf8'));
const events = JSON.parse(fs.readFileSync(path.join(HERE, 'calendar.json'), 'utf8'));
const frag   = fs.readFileSync(path.join(HERE, '..', 'paste-into-tilda-header.html'), 'utf8');

let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? '  -> ' + detail : '')); }
};

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

// status per class code, e.g. { ringside:'fully_booked', ... }
function nightWith(status) {
  const n = JSON.parse(JSON.stringify(night));
  for (const c of n.classes) { c.status = status[c.code]; c.seatsLeft = status[c.code] === 'limited' ? 3 : null; }
  return n;
}

async function orderFor(status, width = 390) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en-GB' });
  const page = await ctx.newPage();
  await page.route('**/functions/v1/**', async (route) => {
    const body = JSON.parse(route.request().postData() || '{}');
    if (route.request().url().endsWith('/availability')) {
      return route.fulfill({ status: 200, contentType: 'application/json',
        body: JSON.stringify(body.action === 'events' ? events : nightWith(status)) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"warm":true}' });
  });
  await page.route('https://muaytix.test/**', r => r.fulfill({
    status: 200, contentType: 'text/html',
    body: `<!doctype html><html><head><meta charset="utf-8"><title>T</title>${frag}</head>
    <body style="margin:0"><div class="muaytix-ticket-selector" data-event-id="rws_2026_09_19"></div></body></html>`,
  }));
  page.on('pageerror', e => { fail++; console.log('  FAIL page error -> ' + e.message); });
  await page.goto('https://muaytix.test/x', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-pick]', { timeout: 12000 });
  const picks = await page.locator('[data-pick]').evaluateAll(els => els.map(e => e.getAttribute('data-pick')));
  const tops = await page.locator('[data-pick]').evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().top)));
  await ctx.close();
  return { picks, tops };
}
const USUAL = ['ringside', 'club_class', 'leo_section', 'third_class'];
const F = 'fully_booked', A = 'available';

console.log('\nOnly Third Class left (the 12 December shape)');
let r = await orderFor({ ringside: F, club_class: F, leo_section: F, third_class: A });
check('Third Class is the first card', r.picks[0] === 'third_class', r.picks.join(' '));
check('the sold-out cards keep their usual order underneath',
  r.picks.slice(1).join(' ') === 'ringside club_class leo_section', r.picks.join(' '));
check('on a phone it is the card nearest the top', r.tops[0] === Math.min(...r.tops), r.tops.join(' '));

console.log('\nEverything on sale');
r = await orderFor({ ringside: A, club_class: A, leo_section: A, third_class: A });
check('the usual order is untouched', r.picks.join(' ') === USUAL.join(' '), r.picks.join(' '));

console.log('\nTwo gone, two on sale (Club Class and LEO sold out)');
r = await orderFor({ ringside: A, club_class: F, leo_section: F, third_class: A });
check('Ringside then Third Class, then Club Class and LEO', r.picks.join(' ') === 'ringside third_class club_class leo_section', r.picks.join(' '));

console.log('\nDown to the last few counts as on sale');
r = await orderFor({ ringside: F, club_class: 'limited', leo_section: F, third_class: F });
check('Club Class (only 3 left) goes first', r.picks[0] === 'club_class', r.picks.join(' '));
check('the others follow in the usual order', r.picks.slice(1).join(' ') === 'ringside leo_section third_class', r.picks.join(' '));

console.log('\nNothing on sale');
r = await orderFor({ ringside: F, club_class: F, leo_section: F, third_class: F });
check('the usual order is untouched', r.picks.join(' ') === USUAL.join(' '), r.picks.join(' '));

console.log('\nA wide screen follows the same rule');
r = await orderFor({ ringside: F, club_class: F, leo_section: F, third_class: A }, 1280);
check('Third Class is first', r.picks[0] === 'third_class', r.picks.join(' '));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
