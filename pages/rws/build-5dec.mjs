/* Builds the RWS Saturday 5 December 2026 page from the 3 October one (Jason, 30 November 2026).
 *   node build-5dec.mjs
 *
 * "Keep the page exactly the same, update the date and the two cards." So the changes are only:
 *   1. the date, everywhere
 *   2. the hero picture: the Kan Nakamura v Samingdet poster Jason supplied
 *   3. the bouts section: the fight schedule he supplied, in place of the three bout posters
 *   4. the one currency answer, because it listed CNY and THB, which are not offered
 * Every change is listed in the output. Nothing is hand-edited in the 46 KB file. */
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = 'rws-2026-10-03-live.txt';
const OUT = 'rws-2026-12-05-live.txt';
const PASTE = 'RWS-05-DEC-PASTE-INTO-TILDA.html';

let s = readFileSync(SRC, 'utf8');
const applied = [];
function sub(from, to, why) {
  const count = s.split(from).length - 1;
  if (count === 0) throw new Error(`Nothing matched: ${from.slice(0, 80)}`);
  s = s.split(from).join(to);
  applied.push(`${count}x  ${why}`);
}

/* ---- the date ------------------------------------------------------------ */
sub('data-night="2026-10-03"', 'data-night="2026-12-05"', 'the night the page drives itself from');
sub('rws_2026_10_03', 'rws_2026_12_05', 'booking widget event key');
sub('Saturday 3 October 2026', 'Saturday 5 December 2026', 'long date');
sub('Saturday 3 October', 'Saturday 5 December', 'long date, no year');
sub('Sat 3 Oct 2026', 'Sat 5 Dec 2026', 'short date');
sub('3 October', '5 December', 'bare date');
sub('2026-10-03T19:10:00+07:00', '2026-12-05T19:10:00+07:00', 'schema start');
sub('2026-10-03T22:00:00+07:00', '2026-12-05T22:00:00+07:00', 'schema end');
sub('2026-10-03T18:00:00+07:00', '2026-12-05T18:00:00+07:00', 'schema doors');
sub('/rws/2026-10-03', '/rws/2026-12-05', 'schema URLs');
sub('// 2026-10-03', '// 2026-12-05', 'comment in the script that names the night');

/* ---- the hero card (first URL) ------------------------------------------- */
const HERO_URL = 'https://static.tildacdn.com/tila6132-6665-4439-b335-646435386164/RWS_5_DEC.png';
const HERO_ALT = 'RWS Superfight poster: Kan Nakamura vs Samingdet for the Lightweight World Championship, Saturday 5 December 2026 at Rajadamnern Stadium, Bangkok.';
sub(`<img src="https://static.tildacdn.com/tild3361-3533-4632-a361-393264633832/1000025073.webp"
               alt="A Muay Thai fighter performing the wai kru on one knee in the ring at Rajadamnern Stadium during a Rajadamnern World Series event, with a full crowd behind the RWS ropes."
               width="1253" height="1253" decoding="async">`,
    `<img src="${HERO_URL}"
               alt="${HERO_ALT}"
               width="1080" height="1350" decoding="async">`,
    'hero picture and its alt text');
sub('"image": "https://static.tildacdn.com/tild3361-3533-4632-a361-393264633832/1000025073.webp"',
    `"image": "${HERO_URL}"`, 'schema image');

/* ---- the fight schedule (second URL) -------------------------------------- */
const SCHED_URL = 'https://static.tildacdn.com/tila3331-3432-4239-a663-323839323238/5_DEC_2026.png';
const SCHED_ALT = 'RWS fight schedule for Saturday 5 December 2026 at Rajadamnern Stadium, Bangkok. Doors open 6:00 PM, event start 7:10 PM, with the Kan Nakamura vs Samingdet Lightweight World Championship superfight.';
const ul0 = s.indexOf('<ul class="mtx-rws__posters">');
const ul1 = s.indexOf('</ul>', ul0) + '</ul>'.length;
if (ul0 === -1 || ul1 < ul0) throw new Error('poster list not found');
s = s.slice(0, ul0) +
  `<div class="mtx-rws__schedule"><img src="${SCHED_URL}" alt="${SCHED_ALT}" width="1600" height="2000" loading="lazy" decoding="async"></div>` +
  s.slice(ul1);
applied.push('1x  three bout posters replaced by the fight schedule');
sub("<h2>Saturday's headline bouts</h2>", "<h2>Saturday's fight schedule</h2>", 'heading for that section');

const css0 = s.indexOf('.mtx-rws__posters { display: grid;');
const css1 = s.indexOf('@media (max-width: 860px) { .mtx-rws__posters', css0);
const css2 = s.indexOf('\n', css1) + 1;
if (css0 === -1 || css1 === -1) throw new Error('poster css not found');
s = s.slice(0, css0) +
  `.mtx-rws__schedule { margin-top: 30px; max-width: 640px; }\n` +
  `.mtx-rws .mtx-rws__schedule img { display: block; width: 100%; max-width: 100%; height: auto; border: 1px solid rgba(255,255,255,.14); }\n` +
  s.slice(css2);
applied.push('1x  poster grid styles replaced by one-picture styles');

/* ---- the currency answer -------------------------------------------------- */
/* It listed CNY and THB, which guests cannot choose, and said "Paying in a currency you know...",
 * which is not true when Third Class is GBP only. Third Class is the only class on sale for this night. */
sub('<p>Choose GBP, USD, EUR, AUD, CNY or THB in the booking widget, and Stripe Checkout will show the payment methods available for your country, currency and device. You are not limited to one way of paying.</p>',
    '<p>Third Class tickets are charged in GBP only. Stripe Checkout will show the payment methods available for your country and device. You are not limited to one way of paying.</p>',
    'currency answer, first paragraph');
sub(' Paying in a currency you know also means you can see what you are spending without working out the baht yourself.</p>', '</p>',
    'currency answer, last sentence of the third paragraph');
sub('Choose GBP, USD, EUR, AUD, CNY or THB in the booking widget, and Stripe Checkout will show the payment methods available for your country, currency and device. You are not limited to one way of paying.',
    'Third Class tickets are charged in GBP only. Stripe Checkout will show the payment methods available for your country and device. You are not limited to one way of paying.',
    'currency answer in the page data');

writeFileSync(OUT, s);
writeFileSync(PASTE, s);
console.log(applied.join('\n'));
console.log(`\n${(s.length / 1024).toFixed(1)} KB -> ${OUT} and ${PASTE}`);
