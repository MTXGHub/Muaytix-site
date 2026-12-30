/* Checks the Meta Purchase event on the thank-you page, in a real browser.   node verify-pixel.mjs
 * The booking system's answer and the site's pixel code (fbq) are stand-ins; the page's own code is the real paste file.
 * It proves WHEN the event is sent. Whether Meta accepts it is checked in Meta Events Manager, Test Events, with a real booking. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const html = readFileSync('muaytix-payment-success-PASTE-INTO-TILDA.html', 'utf8');
const SID = 'cs_live_a1TESTsession';
const RES = 'f43355b2-4ffd-4ca6-9cc0-d70d084dde71';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  -> ' + d}`); };
const browser = await chromium.launch();

async function run({ query = '?session_id=' + SID, answer, status = 200, fbq = 'now', blockStorage = false, visits = 1, wait = 1500 }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const asked = [], errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/tildacdn|googleapis|gstatic/, (r) => r.abort());
  await page.route('**/functions/v1/stripe-session-attribution*', (r) => {
    asked.push(r.request().url());
    if (answer === 'FAIL') return r.abort();
    return r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(answer) });
  });
  const pixel = fbq === 'now' ? `window.__fb = []; window.fbq = function () { window.__fb.push([].slice.call(arguments)); };`
    : fbq === 'late' ? `window.__fb = []; setTimeout(function () { window.fbq = function () { window.__fb.push([].slice.call(arguments)); }; }, 2200);`
    : `window.__fb = [];`;
  await page.addInitScript(`${blockStorage ? `Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });` : ''}${pixel}`);
  await page.route('https://muaytix.test/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body:
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;text-align:center"><div id="allrecords">${html}</div></body></html>` }));
  let calls = [];
  for (let i = 0; i < visits; i++) {
    await page.goto('https://muaytix.test/payment-successful' + query, { waitUntil: 'load' });
    await page.waitForTimeout(wait);
    calls = calls.concat(await page.evaluate(() => (window.__fb || []).slice()));
  }
  const text = await page.evaluate(() => document.querySelector('.mtx-ok').innerText);
  await ctx.close();
  return { asked, calls, errors, text };
}
const paid = { paid: true, transaction_id: SID, value: 87, currency: 'GBP', reservation_id: RES, refunded: false };

let r = await run({ answer: paid });
check('a paid booking sends exactly one Purchase', r.calls.length === 1 && r.calls[0][0] === 'trackSingle' && r.calls[0][2] === 'Purchase', JSON.stringify(r.calls));
check('it goes to the MuayTix pixel 2186013235312763 only', r.calls[0] && r.calls[0][1] === '2186013235312763');
check('value 87, currency GBP, content_ids = the booking id, content_type product',
  JSON.stringify(r.calls[0] && r.calls[0][3]) === JSON.stringify({ value: 87, currency: 'GBP', content_ids: [RES], content_type: 'product' }), JSON.stringify(r.calls[0] && r.calls[0][3]));
check('event_id is the booking id (so a server event can be matched later)', JSON.stringify(r.calls[0] && r.calls[0][4]) === JSON.stringify({ eventID: RES }));
check('it asked the booking system about this session, once', r.asked.length === 1 && r.asked[0].includes('session_id=' + SID));
check('no page error, and the thank-you text is all still there, with no code showing', r.errors.length === 0 && /Thank you for booking with us\./.test(r.text) && /within 24 hours/.test(r.text) && !/fbq|function/.test(r.text), r.errors.join('|'));

r = await run({ answer: paid, visits: 2 });
check('opening the page again (refresh) does not send a second Purchase', r.calls.length === 1, String(r.calls.length));

r = await run({ answer: paid, blockStorage: true });
check('with browser storage blocked it still works, no error', r.calls.length === 1 && r.errors.length === 0, r.errors.join('|'));

r = await run({ answer: paid, fbq: 'late', wait: 4000 });
check('if the site\'s pixel code loads late (2 seconds), it still sends one Purchase', r.calls.length === 1, String(r.calls.length));

r = await run({ answer: paid, fbq: 'never', wait: 1500 });
check('if the pixel never loads (blocked), nothing breaks and nothing is sent', r.calls.length === 0 && r.errors.length === 0, r.errors.join('|'));

r = await run({ answer: { paid: false }, status: 404 });
check('failed or pending payment (answer: not paid): nothing sent', r.calls.length === 0);
r = await run({ answer: { ...paid, refunded: true } });
check('refunded payment: nothing sent', r.calls.length === 0);
r = await run({ answer: { ...paid, reservation_id: undefined } });
check('no booking id in the answer: nothing sent', r.calls.length === 0);
r = await run({ answer: { ...paid, value: 0 } });
check('zero value: nothing sent', r.calls.length === 0);
r = await run({ answer: { error: 'x' }, status: 500 });
check('booking system error (500): nothing sent, no error on the page', r.calls.length === 0 && r.errors.length === 0);
r = await run({ answer: 'FAIL' });
check('booking system unreachable: nothing sent, no error on the page', r.calls.length === 0 && r.errors.length === 0, r.errors.join('|'));
r = await run({ query: '', answer: paid });
check('page opened with no session in the address (just loading the page): nothing asked, nothing sent', r.asked.length === 0 && r.calls.length === 0);
r = await run({ query: '?session_id=hello', answer: paid });
check('a made-up session id: nothing asked, nothing sent', r.asked.length === 0 && r.calls.length === 0);
r = await run({ answer: { ...paid, currency: 'GBP', value: 29 } });
check('a 1-ticket booking reports 29', r.calls[0] && r.calls[0][3].value === 29);

console.log(`\n${pass} passed, ${fail} failed`); await browser.close(); process.exit(fail ? 1 : 0);
