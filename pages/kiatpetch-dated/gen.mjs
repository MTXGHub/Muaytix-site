/* Day-dated event page for Kiatpetch. Builds every deliverable from event.json (the event variables),
 * style.css and page.js (shared), and the copy below (shared, with event values filled in).
 *
 *   node gen.mjs
 *
 * Writes the paste-ready files. Never hand-edit the paste files: change event.json or this file and run again.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const E = JSON.parse(readFileSync('event.json', 'utf8'));
const url = E.origin + E.path;
const seriesUrl = E.origin + E.seriesPath;

const css = readFileSync('style.css', 'utf8').replace('@@HERO@@', E.heroImage);
const cfg = {
  eventKey: E.eventKey, startLocalISO: E.startLocalISO, cutoffMinutes: E.cutoffMinutes,
  origin: E.origin, path: E.path,
};
const js = readFileSync('page.js', 'utf8').replace('@@CFG@@', JSON.stringify(cfg));

const icon = {
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
};

/* ---- Visible copy. Event values come from event.json; nothing below states a date, time or key by hand. ---- */
const expect = `${E.seriesName.replace(' Muay Thai', '')} is traditional Muay Thai at ${E.venue}, in the middle of Bangkok. Live traditional music plays during the fights, and the stadium is air-conditioned. You do not need to know Muay Thai to enjoy it. Take your seat, watch the fighters at work and enjoy the atmosphere of a real stadium fight night. It is a simple plan for a ${E.dayName} evening in Bangkok: book your tickets, arrive from ${E.doorsLabel} and settle in before the first fight at ${E.bellLabel}.`;

const faq = [
  ['How will I receive my tickets?',
   [`Your QR tickets are sent by email to the address you book with. Your tickets will arrive within 24 hours. If you cannot find them, check your junk or spam folder.`,
    `Your payment receipt from Stripe confirms your payment. It is not your ticket.`,
    `Need help? <a href="${E.whatsapp}" rel="noopener">Message MuayTix on WhatsApp</a>.`]],
  ['Do I need to print my tickets?',
   [`No. Show the QR ticket on your phone to the stadium staff at the entrance and they will scan it. Charge your phone and find the ticket email before you leave for the stadium.`]],
  [`Where is ${E.venue}?`,
   [`${E.venue} is on ${E.street} in central ${E.city}. <a href="${E.mapUrl}" rel="noopener">Open in Google Maps</a>.`]],
  ['What time should I arrive?',
   [`Doors open at ${E.doorsLabel} and the first fight is at ${E.bellLabel}. You can arrive from ${E.doorsLabel}.`]],
  ['How does seating work?',
   [`You book tickets in the seat class you want. The seat classes on sale for ${E.dayName} are shown in the booking section above.`]],
  ['Can I book tickets on the day?',
   [`Yes. You can book until ${E.cutoffMinutes} minutes before the first fight, which is ${E.cutoffLabel} Bangkok time on ${E.dateLong}, as long as tickets are still available.`]],
];

/* Date pieces for the big date card, taken from the ISO string so no time zone maths is involved. */
const [Y, Mo, Da] = E.startLocalISO.slice(0, 10).split('-').map(Number);
const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const dayShort = E.dayName.slice(0, 3).toUpperCase();
const monShort = MONTHS[Mo - 1];
const dayNum = String(Da);

/* Four real views of the ring, one per seat class. Names and straplines are the database's own. */
const views = [
  ['https://static.tildacdn.com/tild3265-3465-4064-a332-343536383265/1000033703.jpg', 'Close-up view of the ring from Ringside', 'Ringside', 'Closest to the ring'],
  ['https://static.tildacdn.com/tild3163-3535-4132-b338-373731323538/1000033693.jpg', 'The view towards the ring from Club Class', 'Club Class', 'Elevated view of the entire ring'],
  ['https://static.tildacdn.com/tild3136-6363-4533-b935-633230626564/1000008294.jpg', 'The view towards the ring from the LEO Section', 'LEO Section', 'Where the atmosphere lives'],
  ['https://static.tildacdn.com/tild6236-3161-4463-a563-623231633836/1000012609.jpg', 'Wide view of the Rajadamnern Stadium arena from Third Class', 'Third Class', '360 degree view of the action'],
];
const swatch = ['#00A651', '#27AAE1', '#FFF200', '#F7941E'];

const facts = ['Air-conditioned stadium', 'Live traditional music', 'Instant confirmation', 'Face value tickets', 'No booking fees', 'QR tickets on your phone'];
const marqueeItems = facts.map((f) => `<li>${f}</li>`).join('');

const body = `
<div class="mtx-kd" id="mtx-kd" data-state="open">
<style>
${css}
</style>

<section class="mtx-kd__hero">
  <div class="mtx-kd__glow" aria-hidden="true"></div>
  <div class="mtx-kd__shell mtx-kd__herogrid">
    <div class="mtx-kd__herocopy">
      <span class="mtx-kd__eyebrow">${E.dateLong}</span>
      <h1><span class="mtx-kd__h1a">${E.seriesName.replace(' Muay Thai', '')}</span> <span class="mtx-kd__h1b">Muay Thai</span></h1>
      <p class="mtx-kd__tag">Your ${E.dayParty} in Bangkok starts here.</p>
      <p class="mtx-kd__intro">Experience traditional Thai stadium Muay Thai this ${E.dayName} at ${E.venue}. Book your tickets and witness live Muay Thai in the heart of ${E.city}.</p>
      <ul class="mtx-kd__facts">
        <li><strong>Doors open</strong><span>${E.doorsLabel}</span></li>
        <li><strong>First fight</strong><span>${E.bellLabel}</span></li>
        <li><strong>${E.venue}</strong><span>${E.city}</span></li>
      </ul>
      <div class="mtx-kd__cta mtx-kd__open">
        <a class="mtx-kd__btn mtx-kd__btn--big" id="mtx-kd-herobtn" href="#choose-tickets">Book ${E.dayParty} Tickets<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <span class="mtx-kd__from" id="mtx-kd-from" hidden></span>
      </div>
      <div class="mtx-kd__notice" role="status">
        <strong><span class="mtx-kd__s mtx-kd__s--full">${E.dayParty} is fully booked</span><span class="mtx-kd__s mtx-kd__s--closed">Booking for this night has closed</span><span class="mtx-kd__s mtx-kd__s--past">This night has finished</span></strong>
        <a class="mtx-kd__btn" href="${E.seriesPath}">See the next ${E.seriesName} night</a>
      </div>
    </div>
    <div class="mtx-kd__date" aria-hidden="true">
      <b>${dayShort}</b><strong>${dayNum}</strong><em>${monShort}</em>
    </div>
  </div>
</section>

<div class="mtx-kd__marquee" aria-label="Why guests book with MuayTix">
  <ul class="mtx-kd__track">${marqueeItems}</ul>
  <ul class="mtx-kd__track" aria-hidden="true">${marqueeItems}</ul>
</div>

<section class="mtx-kd__booking" id="choose-tickets-section">
  <div class="mtx-kd__shell">
    <span class="mtx-kd__kicker">${E.dateShort}</span>
    <h2>Book tickets</h2>
    <p class="mtx-kd__fixed"><strong>${E.dateLong}</strong>, ${E.venue}. First fight ${E.bellLabel}.</p>
    <span class="mtx-kd__jump" id="choose-tickets" aria-hidden="true"></span>
    <div class="mtx-kd__panel">
      <div class="muaytix-ticket-selector" data-event-id="${E.eventKey}"></div>
    </div>
    <ul class="mtx-kd__trustgrid">
      <li>${icon.lock}<span>Secure online payment</span></li>
      <li>${icon.qr}<span>QR tickets delivered by email</span></li>
      <li>${icon.globe}<span>International ticketing partner</span></li>
      <li>${icon.chat}<span>Customer support</span></li>
    </ul>
    <p class="mtx-kd__receipt"><strong>Your payment receipt is not your ticket.</strong> You get confirmation of your payment straight away. Your QR tickets are sent separately by email.</p>
  </div>
</section>

<section class="mtx-kd__steps" aria-label="How it works">
  <div class="mtx-kd__shell">
    <ol>
      <li><b aria-hidden="true">1</b><h3>Book online</h3><p>Pick your seat class and pay securely.</p></li>
      <li><b aria-hidden="true">2</b><h3>Get your QR tickets</h3><p>Sent by email. Your tickets will arrive within 24 hours.</p></li>
      <li><b aria-hidden="true">3</b><h3>Show your phone</h3><p>Stadium staff scan your QR ticket at the entrance. No printing needed.</p></li>
    </ol>
  </div>
</section>

<section class="mtx-kd__expect">
  <div class="mtx-kd__shell mtx-kd__expectgrid">
    <div>
      <span class="mtx-kd__kicker">The night</span>
      <h2>What to expect on ${E.dayName}</h2>
      <p id="mtx-kd-expect">${expect}</p>
      <a class="mtx-kd__more" href="${E.seriesPath}">More about ${E.seriesName}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <ul class="mtx-kd__chips">
      <li><strong>Live music</strong><span>Traditional music plays live during the fights.</span></li>
      <li><strong>Air-conditioned</strong><span>A modern stadium in the middle of Bangkok.</span></li>
      <li><strong>All welcome</strong><span>You do not need to know Muay Thai to enjoy it.</span></li>
      <li><strong>Face value</strong><span>No markups and no booking fees.</span></li>
    </ul>
  </div>
</section>

<section class="mtx-kd__views">
  <div class="mtx-kd__shell">
    <span class="mtx-kd__kicker">Inside the stadium</span>
    <h2>The view from each seat class</h2>
    <ul class="mtx-kd__viewgrid">
${views.map(([src, alt, name, line], i) => `      <li><div class="mtx-kd__ph"><img src="${src}" alt="${alt}" loading="lazy"></div><span class="mtx-kd__bar-sw" style="background:${swatch[i]}" aria-hidden="true"></span><strong>${name}</strong><small>${line}</small></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="mtx-kd__plan">
  <div class="mtx-kd__shell">
    <span class="mtx-kd__kicker">${E.dayParty}</span>
    <h2>Plan your evening</h2>
    <div class="mtx-kd__timeline">
      <div class="mtx-kd__tl"><span>Doors open</span><strong>${E.doorsLabel}</strong></div>
      <div class="mtx-kd__tl"><span>First fight</span><strong>${E.bellLabel}</strong></div>
    </div>
    <dl class="mtx-kd__plangrid">
      <div><dt>Where</dt><dd>${E.venue}<small>${E.street}, ${E.city}.</small><a href="${E.mapUrl}" rel="noopener">Open in Google Maps</a></dd></div>
      <div><dt>Your tickets</dt><dd>QR ticket on your phone<small>Show it to the stadium staff at the entrance. No printing needed.</small></dd></div>
    </dl>
  </div>
</section>

<section class="mtx-kd__faqband">
  <div class="mtx-kd__shell">
    <span class="mtx-kd__kicker">Good to know</span>
    <h2>Questions</h2>
    <div class="mtx-kd__faq">
${faq.map(([q, a]) => `      <details><summary>${q}</summary>${a.map((p) => `<p>${p}</p>`).join('')}</details>`).join('\n')}
    </div>
  </div>
</section>

<section class="mtx-kd__final mtx-kd__open">
  <div class="mtx-kd__shell">
    <h2>Book your ${E.dayName} night</h2>
    <a class="mtx-kd__btn mtx-kd__btn--big mtx-kd__btn--light" href="#choose-tickets">Book ${E.dayParty} Tickets<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
</section>

<div class="mtx-kd__bar" id="mtx-kd-bar">
  <a class="mtx-kd__btn mtx-kd__open mtx-kd__bar-open" href="#choose-tickets">Book ${E.dayParty} Tickets</a>
  <a class="mtx-kd__btn mtx-kd__bar-next" href="${E.seriesPath}">See the next ${E.seriesName} night</a>
</div>

<script type="application/ld+json" id="mtx-kd-ld">
${JSON.stringify(schema(), null, 1)}
</script>
<script>
${js}
</script>
</div>
`;

function schema() {
  const faqLd = faq.map(([q, a]) => ({
    '@type': 'Question', name: q,
    acceptedAnswer: { '@type': 'Answer', text: a.join(' ').replace(/<[^>]+>/g, '') },
  }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SportsEvent', '@id': `${url}#event`,
        name: `${E.seriesName}, ${E.dateLong}`,
        startDate: E.startLocalISO,
        doorTime: E.doorsLocalISO,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        description: `Traditional Muay Thai at ${E.venue}, ${E.city}, on ${E.dateLong}. Doors open at ${E.doorsLabel} and the first fight is at ${E.bellLabel}.`,
        location: { '@type': 'Place', name: E.venue,
          address: { '@type': 'PostalAddress', streetAddress: E.street, addressLocality: E.city, addressCountry: E.country } },
        image: E.heroImage,
        url,
      },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MuayTix', item: E.origin + '/' },
        { '@type': 'ListItem', position: 2, name: E.seriesName, item: seriesUrl },
        { '@type': 'ListItem', position: 3, name: `${E.seriesName}, ${E.dateShort}`, item: url },
      ] },
      { '@type': 'FAQPage', mainEntity: faqLd },
    ],
  };
}

/* Strip comments and tidy, then write the paste file. */
function tidy(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';
}
const head = `<!--
  ${E.seriesName.toUpperCase()}, ${E.dateLong.toUpperCase()}
  Paste this whole thing into one HTML block (Tilda T123) on ${E.path}
  Meta title, description, Open Graph and canonical are Tilda page settings, not part of this block.
  The text to paste there is in TILDA-PAGE-SETTINGS-dated.txt. Generated by gen.mjs from event.json.
-->
`;
const live = tidy(body);
writeFileSync('kiatpetch-DATED-PASTE-INTO-TILDA.html', live);

/* ---- Tilda page settings ---- */
writeFileSync('TILDA-PAGE-SETTINGS-dated.txt', `${E.seriesName.toUpperCase()}, ${E.dateLong.toUpperCase()}: Tilda page settings for ${E.path}
========================================================
Page settings, not part of the HTML block.

SEO TITLE
${E.seo.title}

META DESCRIPTION
${E.seo.description}

SOCIAL TITLE (Open Graph)
${E.seriesName} | ${E.dateShort}

SOCIAL DESCRIPTION (Open Graph)
${E.seo.description}

SOCIAL IMAGE
${E.heroImage}

URL
${E.path}

CANONICAL
${url}
(Tilda: Page settings, Facebook and SEO, Canonical. It must be this page's own address, not the permanent page.)

H1
Already in the block, exactly one. Do not add another in Tilda.
`);

console.log('page ', (live.length / 1024).toFixed(1), 'KB');
