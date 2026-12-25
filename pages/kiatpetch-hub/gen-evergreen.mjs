/* The main (evergreen) Kiatpetch page, rebuilt to Jason's brief of 25 December 2026.
 *
 *   node gen-evergreen.mjs
 *
 * Shared facts (doors, first fight, cutoff, address, WhatsApp, map) come from ../kiatpetch-dated/event.json, so the
 * main page and every day-dated page always agree. The Sundays that have their own page are in
 * ../kiatpetch-dated/published-dates.json. The upcoming list itself is read live from the calendar by the page, so it
 * needs no weekly editing. Seating, prices and availability are never typed here: the booking widget shows them.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const E = JSON.parse(readFileSync('../kiatpetch-dated/event.json', 'utf8'));
const P = JSON.parse(readFileSync('../kiatpetch-dated/published-dates.json', 'utf8'));
const ORIGIN = E.origin, SERIES = E.seriesPath, URL = ORIGIN + SERIES;
const CROWD = 'https://static.tildacdn.com/tild6530-3266-4262-b265-633965366163/1000008588.jpg';
const CROWD_ALT = 'Crowd and atmosphere in the LEO Section on a fight night';

const css = readFileSync('evergreen.css', 'utf8').replace('@@HERO@@', E.heroImage);
const cfg = { api: 'https://jlwopomkqeawrxlapwpc.supabase.co/functions/v1/availability', series: 'kiatpetch', seriesPath: SERIES,
  pages: P.dates, venue: E.venue, defaultStart: '18:00' };
const js = readFileSync('evergreen.js', 'utf8').replace('@@CFG@@', JSON.stringify(cfg));

const icon = {
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
};

const faq = [
  ['What is Kiatpetch Muay Thai?',
   [`Kiatpetch, also known as KP Sunday Fight, is the promotion behind the Sunday-night fight cards at ${E.venue} in ${E.city}. Every Sunday evening there is a card of Muay Thai bouts, with both five-round and three-round contests.`]],
  ['What makes Sunday night different?',
   [`Sunday night puts five-round and three-round bouts on one card, with live traditional music and a local crowd. The first fight is at ${E.bellLabel}.`]],
  ['What time does the event start?',
   [`Doors open at ${E.doorsLabel} and the first fight is at ${E.bellLabel}. The night is expected to finish around 10:00 PM. These times are approximate and may change slightly on the night.`]],
  ['Which seating category should I choose?',
   [`Every seat class watches the same fights. Ringside is closest to the ring. Club Class and LEO Section are elevated, and LEO Section is popular with local supporters. Third Class is the upper tier.`,
    `The seat classes and prices for a night appear in the booking section when you choose your date. <a href="/rajadamnern-stadium-seating">See the seating guide</a>.`]],
  ['How will I receive my tickets?',
   [`Your QR tickets are sent by email to the address you book with. Your tickets will arrive within 24 hours. If you cannot find them, check your junk or spam folder.`,
    `Your payment receipt from Stripe confirms your payment. It is not your ticket.`,
    `Need help? <a href="${E.whatsapp}" rel="noopener">Message MuayTix on WhatsApp</a>.`]],
  ['Do I need to print my tickets?',
   [`No. Show the QR ticket on your phone to the stadium staff at the entrance and they will scan it. Charge your phone and find the ticket email before you leave for the stadium.`]],
  [`Where is ${E.venue}?`,
   [`${E.venue} is on ${E.street} in central ${E.city}. <a href="${E.mapUrl}" rel="noopener">Open in Google Maps</a>.`]],
  ['Can I book tickets on the day?',
   [`Yes. You can book until ${E.cutoffMinutes} minutes before the first fight, which is ${E.cutoffLabel} Bangkok time, as long as tickets are still available.`]],
];

const seats = [
  ['Ringside', 'Sections 3 to 7', 'Closest to the ring', '#00A651', '/rajadamnern-stadium-seating/ringside'],
  ['Club Class', 'Sections 8 and 9', 'Elevated view of the entire ring', '#27AAE1', '/rajadamnern-stadium-seating/club-class'],
  ['LEO Section', 'Section 10', 'Where the atmosphere lives', '#FFF200', '/rajadamnern-stadium-seating/leo-section'],
  ['Third Class', 'Section 11', '360 degree view of the action', '#F7941E', '/rajadamnern-stadium-seating'],
];

const body = `
<div class="mtx-ke" id="mtx-ke">
<style>
${css}
</style>

<section class="mtx-ke__hero" aria-labelledby="mtx-ke-h1">
  <div class="mtx-ke__shell">
    <span class="mtx-ke__kicker">Every Sunday evening &middot; ${E.venue}, ${E.city}</span>
    <h1 id="mtx-ke-h1">Kiatpetch Muay Thai Sundays</h1>
    <p class="mtx-ke__herolead">Traditional Thai stadium Muay Thai, live in the middle of ${E.city}.</p>
    <ul class="mtx-ke__chips">
      <li>Doors open<span>${E.doorsLabel}</span></li>
      <li>First fight<span>${E.bellLabel}</span></li>
    </ul>
    <div class="mtx-ke__actions">
      <a class="mtx-ke__btn" id="mtx-ke-herobtn" href="#book-tickets">Book Kiatpetch Tickets</a>
      <a class="mtx-ke__btn mtx-ke__btn--ghost" href="#upcoming">Explore Upcoming Events</a>
    </div>
  </div>
</section>

<section class="mtx-ke__upcoming" id="upcoming" data-up="loading" aria-labelledby="mtx-ke-h-up">
  <div class="mtx-ke__shell">
    <h2 id="mtx-ke-h-up">Upcoming Kiatpetch events</h2>
    <div class="mtx-ke__next" id="mtx-ke-next" aria-live="polite"></div>
    <ul class="mtx-ke__more" id="mtx-ke-more"></ul>
    <p class="mtx-ke__upnote mtx-ke__fallback">Kiatpetch runs every Sunday evening. <a href="#book-tickets">Choose your Sunday in the booking section.</a></p>
    <p class="mtx-ke__upnote">Seat classes and prices for each night appear when you choose your date.</p>
  </div>
</section>

<section class="mtx-ke__booking" id="book-tickets" aria-labelledby="mtx-ke-h-book">
  <div class="mtx-ke__shell">
    <h2 id="mtx-ke-h-book">Choose your Sunday</h2>
    <p class="mtx-ke__lead">Pick a date, then your seat class. Prices are shown for the night you choose.</p>
    <div class="mtx-ke__panel">
      <div class="muaytix-ticket-selector" data-series="kiatpetch"></div>
      <ul class="mtx-ke__trust" aria-label="Booking with MuayTix">
        <li>${icon.lock}<span>Secure online payment</span></li>
        <li>${icon.qr}<span>QR tickets delivered by email</span></li>
        <li>${icon.globe}<span>International ticketing partner</span></li>
        <li>${icon.chat}<span>Customer support</span></li>
      </ul>
      <p class="mtx-ke__receipt"><strong>Your payment receipt is not your ticket.</strong> You get confirmation of your payment straight away. Your QR tickets are sent separately by email.</p>
    </div>
  </div>
</section>

<section class="mtx-ke__band mtx-ke__band--paper" id="about" aria-labelledby="mtx-ke-h-about">
  <div class="mtx-ke__shell">
    <span class="mtx-ke__kicker">Meet Kiatpetch</span>
    <h2 id="mtx-ke-h-about">Sunday night at Rajadamnern</h2>
    <p class="mtx-ke__text">Kiatpetch, also known as KP Sunday Fight, is the promotion behind the Sunday-night fight cards at ${E.venue} in ${E.city}. Every Sunday, a full card of Thai bouts is fought in the stadium's ring, with the first fight at ${E.bellLabel}.</p>
    <p class="mtx-ke__text">It is Muay Thai as it is watched in Thailand, in a working stadium. You do not need to know the sport. Take your seat, follow the fights and enjoy the night.</p>
  </div>
</section>

<section class="mtx-ke__band" id="formats" aria-labelledby="mtx-ke-h-formats">
  <div class="mtx-ke__shell">
    <span class="mtx-ke__kicker">The fights</span>
    <h2 id="mtx-ke-h-formats">Two formats in one evening</h2>
    <p class="mtx-ke__text">A Kiatpetch card includes both traditional five-round bouts and shorter three-round bouts.</p>
    <div class="mtx-ke__formats">
      <div class="mtx-ke__format"><span class="mtx-ke__big" aria-hidden="true">5</span><h3>Five-round bouts</h3><p>The traditional Muay Thai format. Five rounds give fighters time to settle, find their range and change their plan, so a fight can turn late.</p></div>
      <div class="mtx-ke__format"><span class="mtx-ke__big" aria-hidden="true">3</span><h3>Three-round bouts</h3><p>A shorter contest. With fewer rounds, the action starts sooner and the result comes more quickly.</p></div>
    </div>
  </div>
</section>

<section class="mtx-ke__band mtx-ke__dark" id="atmosphere" aria-labelledby="mtx-ke-h-atmos">
  <div class="mtx-ke__shell mtx-ke__split">
    <div>
      <span class="mtx-ke__kicker">The atmosphere</span>
      <h2 id="mtx-ke-h-atmos">A real stadium fight night</h2>
      <ul class="mtx-ke__points">
        <li>Live traditional music plays during the fights.</li>
        <li>A local crowd that knows the sport.</li>
        <li>An air-conditioned stadium in the middle of ${E.city}.</li>
      </ul>
    </div>
    <figure class="mtx-ke__photo"><img src="${CROWD}" alt="${CROWD_ALT}" width="1200" height="800" loading="lazy" decoding="async"></figure>
  </div>
</section>

<section class="mtx-ke__band mtx-ke__band--paper" id="seating" aria-labelledby="mtx-ke-h-seats">
  <div class="mtx-ke__shell">
    <span class="mtx-ke__kicker">Seating</span>
    <h2 id="mtx-ke-h-seats">Where you can sit</h2>
    <p class="mtx-ke__text">Every seat class watches the same fights. The seat classes and prices for a night appear in the booking section when you choose your date.</p>
    <ul class="mtx-ke__seats">
${seats.map(([n, s, t, c, h]) => `      <li class="mtx-ke__seat"><span class="mtx-ke__sw" style="background:${c}" aria-hidden="true"></span><div><strong>${n}</strong><span>${s}. ${t}.</span><a href="${h}">${n} guide</a></div></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="mtx-ke__band" id="schedule" aria-labelledby="mtx-ke-h-sched">
  <div class="mtx-ke__shell">
    <span class="mtx-ke__kicker">Sunday evening</span>
    <h2 id="mtx-ke-h-sched">How the evening runs</h2>
    <ol class="mtx-ke__timeline">
      <li><span class="mtx-ke__time">${E.doorsLabel}</span><div><strong>Doors open</strong><em>Gates open at ${E.venue}.</em></div></li>
      <li><span class="mtx-ke__time">${E.bellLabel}</span><div><strong>First fight</strong><em>The opening bout and first bell.</em></div></li>
      <li><span class="mtx-ke__time">Around 10:00 PM</span><div><strong>Expected finish</strong><em>Approximate. The final bout ends the night.</em></div></li>
    </ol>
    <p class="mtx-ke__note">Timings may be subject to minor change on the night. You may enter at any time after the event has started, as the gates remain open throughout the evening, so late arrival is fine.</p>
  </div>
</section>

<section class="mtx-ke__band mtx-ke__band--paper" id="stadium" aria-labelledby="mtx-ke-h-stadium">
  <div class="mtx-ke__shell">
    <span class="mtx-ke__kicker">The venue</span>
    <h2 id="mtx-ke-h-stadium">${E.venue}, ${E.city}</h2>
    <p class="mtx-ke__text">Bangkok's oldest Muay Thai stadium, running since 1945. It is on ${E.street} in central ${E.city} and is air-conditioned.</p>
    <p class="mtx-ke__links"><a href="${E.mapUrl}" rel="noopener">Open in Google Maps</a><a href="/rajadamnern-stadium-seating">Seating guide</a><a href="/rajadamnern-stadium-tickets">All Rajadamnern Stadium tickets</a></p>
  </div>
</section>

<section class="mtx-ke__band" id="faq" aria-labelledby="mtx-ke-h-faq">
  <div class="mtx-ke__shell">
    <h2 id="mtx-ke-h-faq">Questions</h2>
    <div class="mtx-ke__faq">
${faq.map(([q, a]) => `      <details><summary>${q}</summary>${a.map((p) => `<p>${p}</p>`).join('')}</details>`).join('\n')}
    </div>
  </div>
</section>

<section class="mtx-ke__cta" aria-labelledby="mtx-ke-h-cta">
  <div class="mtx-ke__shell">
    <h2 id="mtx-ke-h-cta">Your Sunday night in ${E.city}</h2>
    <a class="mtx-ke__btn mtx-ke__btn--white" href="#book-tickets">Book Kiatpetch Tickets</a>
  </div>
</section>

<div class="mtx-ke__bar" id="mtx-ke-bar"><a class="mtx-ke__btn" href="#book-tickets">Book Kiatpetch Tickets</a></div>

<script type="application/ld+json">
${JSON.stringify(schema(), null, 1)}
</script>
<script>
${js}
</script>
</div>
`;

function schema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${URL}#page`, url: URL, name: 'Kiatpetch Muay Thai Bangkok | Sunday Night Tickets',
        description: E.seoHub.description, image: E.heroImage, inLanguage: 'en-GB' },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MuayTix', item: ORIGIN + '/' },
        { '@type': 'ListItem', position: 2, name: 'Kiatpetch Muay Thai Sundays', item: URL } ] },
      { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q,
        acceptedAnswer: { '@type': 'Answer', text: a.join(' ').replace(/<[^>]+>/g, '') } })) },
    ],
  };
}

const live = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n{3,}/g, '\n\n').trim() + '\n';
writeFileSync('kiatpetch-EVERGREEN-PASTE-INTO-TILDA.html', live);

writeFileSync('TILDA-PAGE-SETTINGS-evergreen.txt', `KIATPETCH MUAY THAI SUNDAYS: Tilda page settings for ${SERIES}
========================================================
Page settings, not part of the HTML block. The page address does not change.

SEO TITLE
${E.seoHub.title}

META DESCRIPTION
${E.seoHub.description}

SOCIAL TITLE (Open Graph)
Kiatpetch Muay Thai Sundays | MuayTix

SOCIAL DESCRIPTION (Open Graph)
${E.seoHub.description}

SOCIAL IMAGE
${E.heroImage}

URL
${SERIES}

CANONICAL
${URL}
(Tilda: Page settings, Facebook and SEO, Canonical. This page's own address.)

H1
Already in the block, exactly one. Do not add another in Tilda.
`);
console.log('evergreen', (live.length / 1024).toFixed(1), 'KB; dated pages linked:', P.dates.join(', '));
