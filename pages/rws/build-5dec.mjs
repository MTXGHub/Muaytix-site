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
const HERO_URL = 'https://static.tildacdn.com/tila3261-3239-4033-b836-316132326132/rws-muay-thai-superf.jpg';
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

/* ---- the currency answer (Jason, 1 December 2026) --------------------------------------------- */
/* The old answer listed CNY and THB, which guests cannot choose. Jason: the currencies accepted are GBP, USD,
 * EUR and AUD, and he is switching those on for this night's Third Class (a database change, separate).
 * The rest of the answer is the page's own wording. */
sub('Choose GBP, USD, EUR, AUD, CNY or THB in the booking widget, and Stripe Checkout will show the payment methods available for your country, currency and device.',
    'Choose GBP, USD, EUR or AUD in the booking widget, and Stripe Checkout will show the payment methods available for your country, currency and device.',
    'currency answer: the four currencies accepted, in the answer and in the page data');

/* ---- desktop layout rework (Jason, 30 November 2026: "amateur... rework it") ------------------ */
/* Root cause, reproduced here by wrapping the block in a centred container like Tilda's:
 * the page never set text-align, so on Tilda everything inherited centre. Headings centred
 * while the 68ch paragraphs sat in a left-hand box with centred lines, the timeline columns
 * centred inside their cells, and the fight schedule hugged the left with nothing on the right.
 * Fix: the block is explicitly left aligned; the booking widget keeps the centring it had. */
sub('.mtx-rws p, .mtx-rws h1, .mtx-rws h2, .mtx-rws h3, .mtx-rws ul, .mtx-rws ol { margin: 0; padding: 0; }',
    '.mtx-rws p, .mtx-rws h1, .mtx-rws h2, .mtx-rws h3, .mtx-rws ul, .mtx-rws ol { margin: 0; padding: 0; }\n' +
    '.mtx-rws { text-align: left; }\n' +
    '.mtx-rws .muaytix-ticket-selector { text-align: center; }',
    'text alignment: the block is left aligned, the widget keeps its centring');

/* One band for "the event" and the schedule: words on the left, the schedule beside them. */
const sc0 = s.indexOf("<h2>Saturday's fight schedule</h2>");
const secStart = s.lastIndexOf('  <section', sc0);
const secEnd = s.indexOf('  </section>', sc0) + '  </section>\n'.length;
if (sc0 === -1 || secStart === -1) throw new Error('schedule section not found');
s = s.slice(0, secStart) + s.slice(secEnd);
applied.push('1x  separate schedule band removed (it moves beside "the event")');

sub('<div class="mtx-rws__shell">\n      <span class="mtx-rws__kicker">The event</span>',
    '<div class="mtx-rws__shell">\n      <div class="mtx-rws__split">\n      <div class="mtx-rws__splittext">\n      <span class="mtx-rws__kicker">The event</span>',
    'event band opens as two columns');
sub('<a class="mtx-rws__tlink" href="/rws/">New to RWS? Read what to expect &rarr;</a>\n    </div>\n  </section>',
    `<a class="mtx-rws__tlink" href="/rws/">New to RWS? Read what to expect &rarr;</a>
      </div>
      <div class="mtx-rws__splitfig">
        <span class="mtx-rws__kicker"><span class="mtx-rws-v-tonight">Tonight</span><span class="mtx-rws-v-default">This Saturday</span> &middot; Sat 5 Dec 2026</span>
        <h3>Saturday's fight schedule</h3>
        <div class="mtx-rws__schedule"><img src="${SCHED_URL}" alt="${SCHED_ALT}" width="1600" height="2000" loading="lazy" decoding="async"></div>
        <p class="mtx-rws__note">Fighters and running order are as announced by Rajadamnern Stadium and may be subject to late change.</p>
      </div>
      </div>
    </div>
  </section>`,
    'event band closes with the fight schedule beside the words');


const cssA = s.indexOf('.mtx-rws__schedule { margin-top: 30px;');
const cssB = s.indexOf('\n', s.indexOf('.mtx-rws .mtx-rws__schedule img {', cssA)) + 1;
if (cssA === -1 || cssB < cssA) throw new Error('schedule css not found');
s = s.slice(0, cssA) +
`.mtx-rws__split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 520px); gap: clamp(32px, 5vw, 76px); align-items: center; }
.mtx-rws__splittext { min-width: 0; }
.mtx-rws__splitfig { min-width: 0; }
.mtx-rws__splitfig h3 { margin-top: 6px; font-size: clamp(22px, 2.4vw, 30px); }
.mtx-rws__schedule { margin-top: 18px; }
.mtx-rws .mtx-rws__schedule img { display: block; width: 100%; max-width: 100%; height: auto; border: 1px solid var(--rws-line); box-shadow: 0 10px 30px rgba(0,0,0,.12); }
@media (max-width: 860px) { .mtx-rws__split { grid-template-columns: 1fr; align-items: start; } .mtx-rws__splitfig { max-width: 520px; } }
@media (min-width: 1100px) { .mtx-rws .mtx-rws__trustgrid { grid-template-columns: repeat(5, minmax(0, 1fr)); } .mtx-rws .mtx-rws__trustcard { padding: 24px 18px 22px; } }
` + s.slice(cssB);
applied.push('1x  styles for the two-column band; trust cards in one row of five on wide screens');


/* "Usually much sooner" breaks Jason's rule of 8 November 2026: tickets arrive "within 24 hours", nothing else about timing. Words removed, none added. */
sub('within 24 hours, usually much sooner, ready to scan at the gate.', 'within 24 hours, ready to scan at the gate.', 'delivery card: "usually much sooner" removed');
sub('within 24 hours of booking and usually much sooner.', 'within 24 hours of booking.', 'ticket answer, visible and in the page data: "usually much sooner" removed');


/* ---- Jason, 1 December 2026: the seat cards repeat the booking widget, so they go ------------- */
const seat0 = s.indexOf('id="seating"');
const seatStart = s.lastIndexOf('  <section', seat0);
const seatEnd = s.indexOf('  </section>', seat0) + '  </section>\n'.length;
if (seat0 === -1 || seatStart === -1) throw new Error('seating section not found');
s = s.slice(0, seatStart) + s.slice(seatEnd);
applied.push('1x  "Choose where you sit" seat cards (with their Book buttons) removed: the widget below shows the classes');

sub('<p class="mtx-rws__lede">Choose your tickets for Saturday 5 December.</p>',
    '<p class="mtx-rws__lede">Choose your tickets for Saturday 5 December.</p>\n      <p class="mtx-rws__fullnote"><strong>Fully booked:</strong> Ringside, Club Class and LEO Section.</p>',
    'booking section: one line saying which classes are fully booked');
sub('.mtx-rws__panel { margin-top: 30px;',
    '.mtx-rws .mtx-rws__fullnote { margin-top: 18px; max-width: 68ch; padding: 13px 18px; border-left: 4px solid var(--rws-red); background: #1C1C1F; color: #fff; font-size: 17px; }\n.mtx-rws__panel { margin-top: 30px;',
    'style for that line');


/* ---- Jason, 1 December 2026: a new first question, and a fuller delivery answer ---------------- */
const WHY_Q = 'Why does MuayTix still have tickets when the stadium says it is sold out?';
const WHY_A = "We know some of our guests prefer to book at the last minute. So we always pre-book an allocation of tickets with Rajadamnern Stadium well before the event sells out. We hold these tickets specifically for last-minute bookings made in the days leading up to RWS events. That is why we can have tickets available when the stadium's own sales channels show none left.";
sub('<div class="mtx-rws__faq">\n        <details>',
    `<div class="mtx-rws__faq">\n        <details>\n          <summary>${WHY_Q}</summary>\n          <p>${WHY_A.replace(/'/g, '&#39;')}</p>\n        </details>\n        <details>`,
    'new first question: why MuayTix has tickets when the stadium is sold out');
sub('"mainEntity": [\n    {',
    `"mainEntity": [\n    {\n      "@type": "Question",\n      "name": "${WHY_Q}",\n      "acceptedAnswer": { "@type": "Answer", "text": "${WHY_A}" }\n    },\n    {`,
    'the same question in the page data');

const DEL_P = [
  '<strong>RWS tickets are guaranteed.</strong> These are tickets we already hold from our pre-booked allocation, so there is nothing to worry about.',
  'Your ticket arrives by email, as a named e-ticket with a QR code. Please allow 24 hours for delivery. Most guests receive it much sooner, but it will always be with you within 24 hours.',
  'Please use the email address you want the ticket sent to when you make your booking. If you can, do not use a company email address, because security filters can sometimes stop the ticket getting through. Check spam or junk if you cannot see it.',
  'There is no need to contact us on WhatsApp. Your ticket is guaranteed and will be with you within 24 hours.',
];
const plain = t => t.replace(/<[^>]+>/g, '');
sub('<p>By email, as a named e-ticket with a QR code, within 24 hours of booking. Check spam or junk if you cannot see it.</p>',
    DEL_P.map(t => `<p>${t}</p>`).join('\n          '),
    'delivery answer: guaranteed, 24 hours, which email to use, no need for WhatsApp');
sub('By email, as a named e-ticket with a QR code, within 24 hours of booking. Check spam or junk if you cannot see it.',
    DEL_P.map(plain).join(' '),
    'the same answer in the page data');

writeFileSync(OUT, s);
writeFileSync(PASTE, s);
console.log(applied.join('\n'));
console.log(`\n${(s.length / 1024).toFixed(1)} KB -> ${OUT} and ${PASTE}`);
