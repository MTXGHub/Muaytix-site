// The thank-you page's payment check (stripe-session-attribution): what it answers for each kind of session.
//   node --experimental-strip-types agent-tix/functions/tests/session-attribution.test.mjs
// The real function file is loaded; only Deno and Stripe are replaced with stand-ins, so the decisions tested are the live code's.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
let src = readFileSync(join(here, '../stripe-session-attribution/index.ts'), 'utf8');
src = src.replace(/^import "jsr:[^"]+";\s*$/m, '').replace(/^import Stripe from "npm:[^"]+";\s*$/m, '');
const sessions = new Map();
globalThis.__sessions = sessions; globalThis.__retrieveOptions = [];
globalThis.Deno = { env: { get: () => 'sk_test_stand_in' }, serve: (h) => { globalThis.__handler = h; } };
const prelude = `class Stripe { constructor(){ this.checkout = { sessions: { retrieve: async (id, opts) => { globalThis.__retrieveOptions.push(opts);
  const s = globalThis.__sessions.get(id); if (s === 'THROW') throw new Error('stripe said no'); if (s && s.__failExpand && opts) throw new Error('no charge access'); return s; } } }; } }\n`;
const dir = mkdtempSync(join(tmpdir(), 'attr-')); const file = join(dir, 'fn.ts'); writeFileSync(file, prelude + src);
await import(pathToFileURL(file).href);
const handler = globalThis.__handler;

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  -> ' + d}`); };
const ask = async (sid, origin = 'https://muaytix.com') => { const r = await handler(new Request('https://x.test/f?session_id=' + sid, { headers: origin ? { origin } : {} })); return { status: r.status, body: await r.json().catch(() => null) }; };
const paid = (over = {}) => ({ status: 'complete', payment_status: 'paid', amount_total: 8700, currency: 'gbp', id: 'cs_live_PAID',
  metadata: { source: 'agent_tix_v2', v2_reservation_id: 'f43355b2-4ffd-4ca6-9cc0-d70d084dde71' },
  payment_intent: { latest_charge: { refunded: false, amount_refunded: 0 } }, ...over });

sessions.set('cs_live_PAID', paid());
let r = await ask('cs_live_PAID');
check('a paid MuayTix booking answers 200 with paid true', r.status === 200 && r.body.paid === true, JSON.stringify(r));
check('value is the total in pounds (8700 pence = 87), currency GBP', r.body.value === 87 && r.body.currency === 'GBP');
check('the booking id comes back as reservation_id', r.body.reservation_id === 'f43355b2-4ffd-4ca6-9cc0-d70d084dde71');
check('refunded is false for an untouched payment', r.body.refunded === false);
check('the fields that were there before are still there, unchanged', r.body.transaction_id === 'cs_live_PAID' && Object.keys(r.body).sort().join() === 'currency,paid,refunded,reservation_id,transaction_id,value');
check('it asks Stripe to include the charge, nothing else', JSON.stringify(globalThis.__retrieveOptions.at(-1)) === '{"expand":["payment_intent.latest_charge"]}');

sessions.set('cs_live_FULL', paid({ id: 'cs_live_FULL', payment_intent: { latest_charge: { refunded: true, amount_refunded: 8700 } } }));
r = await ask('cs_live_FULL'); check('a fully refunded payment still answers paid (as before) but refunded true', r.status === 200 && r.body.paid === true && r.body.refunded === true);
sessions.set('cs_live_PART', paid({ id: 'cs_live_PART', payment_intent: { latest_charge: { refunded: false, amount_refunded: 2900 } } }));
r = await ask('cs_live_PART'); check('a part refund counts as refunded', r.body.refunded === true);
sessions.set('cs_live_STR', paid({ id: 'cs_live_STR', payment_intent: 'pi_123' }));
r = await ask('cs_live_STR'); check('if the charge cannot be read it is "not refunded", and the answer is still paid', r.status === 200 && r.body.paid === true && r.body.refunded === false);

sessions.set('cs_live_NOEXP', paid({ id: 'cs_live_NOEXP', __failExpand: true, payment_intent: 'pi_123' }));
r = await ask('cs_live_NOEXP'); check('if Stripe refuses the refund detail, the paid answer still comes back (as the live version gives it)', r.status === 200 && r.body.paid === true && r.body.refunded === false && r.body.reservation_id === 'f43355b2-4ffd-4ca6-9cc0-d70d084dde71', JSON.stringify(r));

sessions.set('cs_live_PEND', paid({ id: 'cs_live_PEND', payment_status: 'unpaid' }));
r = await ask('cs_live_PEND'); check('a pending / unpaid session is 404 paid false', r.status === 404 && r.body.paid === false);
sessions.set('cs_live_OPEN', paid({ id: 'cs_live_OPEN', status: 'open', payment_status: 'unpaid' }));
r = await ask('cs_live_OPEN'); check('an open session (not finished) is 404', r.status === 404 && r.body.paid === false);
sessions.set('cs_live_EXP', paid({ id: 'cs_live_EXP', status: 'expired', payment_status: 'unpaid' }));
r = await ask('cs_live_EXP'); check('an expired session is 404', r.status === 404);
sessions.set('cs_live_OTHER', paid({ id: 'cs_live_OTHER', metadata: {} }));
r = await ask('cs_live_OTHER'); check('a payment that is not a MuayTix booking is 404', r.status === 404);
sessions.set('cs_live_BOOM', 'THROW');
r = await ask('cs_live_BOOM'); check('if Stripe fails it is 404, never a guess', r.status === 404);
r = await ask('not-a-session'); check('a malformed session id is 400', r.status === 400);
r = await ask('cs_live_PAID', 'https://evil.example'); check('another website is refused (403)', r.status === 403);
r = await ask('cs_live_PAID', ''); check('no origin is refused (403)', r.status === 403);

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
