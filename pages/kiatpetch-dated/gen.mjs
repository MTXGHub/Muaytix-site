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
   [`You choose your seat class and the number of tickets when you book. The seat classes on sale for ${E.dayName} are shown in the booking section above.`]],
  ['Can I book tickets on the day?',
   [`Yes. You can book until ${E.cutoffMinutes} minutes before the first fight, which is ${E.cutoffLabel} Bangkok time on ${E.dateLong}, as long as tickets are still available.`]],
];

const body = `
<div class="mtx-kd" id="mtx-kd" data-state="open">
<style>
${css}
</style>

<section class="mtx-kd__hero">
  <div class="mtx-kd__shell">
    <span class="mtx-kd__eyebrow">${E.dateLong}</span>
    <h1>${E.seriesName}</h1>
    <p class="mtx-kd__tag">Your ${E.dayParty} in Bangkok starts here.</p>
    <p class="mtx-kd__intro">Experience traditional Thai stadium Muay Thai this ${E.dayName} at ${E.venue}. Book your tickets and witness live Muay Thai in the heart of ${E.city}.</p>
    <ul class="mtx-kd__facts">
      <li><strong>Doors open</strong><span>${E.doorsLabel}</span></li>
      <li><strong>First fight</strong><span>${E.bellLabel}</span></li>
      <li><strong>${E.venue}</strong><span>${E.city}</span></li>
    </ul>
    <div class="mtx-kd__cta mtx-kd__open">
      <a class="mtx-kd__btn" id="mtx-kd-herobtn" href="#choose-tickets">Book ${E.dayParty} Tickets</a>
      <span class="mtx-kd__from" id="mtx-kd-from" hidden></span>
    </div>
    <div class="mtx-kd__notice" role="status">
      <strong><span class="mtx-kd__s mtx-kd__s--full">${E.dayParty} is fully booked</span><span class="mtx-kd__s mtx-kd__s--closed">Booking for this night has closed</span><span class="mtx-kd__s mtx-kd__s--past">This night has finished</span></strong>
      <a class="mtx-kd__btn" href="${E.seriesPath}">See the next ${E.seriesName} night</a>
    </div>
  </div>
</section>

<section class="mtx-kd__booking" id="choose-tickets-section">
  <div class="mtx-kd__shell">
    <h2>Choose your tickets</h2>
    <p class="mtx-kd__fixed"><strong>${E.dateLong}</strong>, ${E.venue}. First fight ${E.bellLabel}.</p>
    <span class="mtx-kd__jump" id="choose-tickets" aria-hidden="true"></span>
    <div class="mtx-kd__panel">
      <div class="muaytix-ticket-selector" data-event-id="${E.eventKey}"></div>
    </div>
  </div>
</section>

<section class="mtx-kd__trust" aria-label="Booking with MuayTix">
  <div class="mtx-kd__shell">
    <ul class="mtx-kd__trustgrid">
      <li>${icon.lock}<span>Secure online payment</span></li>
      <li>${icon.qr}<span>QR tickets delivered by email</span></li>
      <li>${icon.globe}<span>International ticketing partner</span></li>
      <li>${icon.chat}<span>Customer support</span></li>
    </ul>
    <p class="mtx-kd__receipt"><strong>Your payment receipt is not your ticket.</strong> You get confirmation of your payment straight away. Your QR tickets are sent separately by email.</p>
  </div>
</section>

<section class="mtx-kd__band">
  <div class="mtx-kd__shell">
    <h2>What to expect on ${E.dayName}</h2>
    <p id="mtx-kd-expect">${expect}</p>
    <a class="mtx-kd__more" href="${E.seriesPath}">More about ${E.seriesName}</a>
  </div>
</section>

<section class="mtx-kd__band mtx-kd__band--paper">
  <div class="mtx-kd__shell">
    <h2>Plan your evening</h2>
    <dl class="mtx-kd__plan">
      <div><dt>Doors open</dt><dd>${E.doorsLabel}</dd></div>
      <div><dt>First fight</dt><dd>${E.bellLabel}</dd></div>
      <div><dt>Where</dt><dd>${E.venue}<small>${E.street}, ${E.city}. <a href="${E.mapUrl}" rel="noopener">Open in Google Maps</a></small></dd></div>
      <div><dt>Your tickets</dt><dd>QR ticket on your phone<small>Show it to the stadium staff at the entrance. No printing needed.</small></dd></div>
    </dl>
  </div>
</section>

<section class="mtx-kd__band">
  <div class="mtx-kd__shell">
    <h2>Questions</h2>
    <div class="mtx-kd__faq">
${faq.map(([q, a]) => `      <details><summary>${q}</summary>${a.map((p) => `<p>${p}</p>`).join('')}</details>`).join('\n')}
    </div>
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
  The text to paste there is in TILDA-PAGE-SETTINGS-27-dec.txt. Generated by gen.mjs from event.json.
-->
`;
const live = tidy(body);
writeFileSync('kiatpetch-27-DEC-PASTE-INTO-TILDA.html', live);

/* ---- Tilda page settings ---- */
writeFileSync('TILDA-PAGE-SETTINGS-27-dec.txt', `${E.seriesName.toUpperCase()}, ${E.dateLong.toUpperCase()}: Tilda page settings for ${E.path}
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

/* ---- Permanent page: one small block, nothing else changed ---- */
const nextBlock = `<div class="mtx-kdn" id="mtx-kdn" hidden>
<style>
.mtx-kdn, .mtx-kdn * { box-sizing: border-box; }
.mtx-kdn { font-family: "Barlow", "Helvetica Neue", Helvetica, Arial, sans-serif; background: #0b0b0d; color: #fff; padding: 18px 0; }
.mtx-kdn[hidden] { display: none !important; }
.mtx-kdn__in { width: min(100% - 32px, 1080px); margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; }
.mtx-kdn p { margin: 0; font-size: 18px; font-weight: 600; color: #fff; }
.mtx-kdn p strong { font-family: "Barlow Condensed", "Arial Narrow", sans-serif; font-weight: 800; font-size: 22px; text-transform: uppercase; letter-spacing: .02em; }
.mtx-kdn a { display: inline-flex; align-items: center; min-height: 48px; padding: 0 24px; background: #1f5bff; color: #fff; text-decoration: none;
  font-family: "Barlow Condensed", "Arial Narrow", sans-serif; font-weight: 800; font-size: 17px; letter-spacing: .07em; text-transform: uppercase; }
.mtx-kdn a:hover { background: #1545cf; color: #fff; }
</style>
<div class="mtx-kdn__in">
  <p><strong>Next ${E.seriesName} night</strong><br>${E.dateLong} at ${E.venue}</p>
  <a href="${E.path}">See ${E.dayName} tickets</a>
</div>
<script>
/* Shows until the night is over, then hides itself, so it never points at a finished night. */
(function () {
  var el = document.getElementById('mtx-kdn');
  if (!el) return;
  var over = Date.parse('${E.startLocalISO}') + 6 * 3600000;
  if (!isNaN(over) && Date.now() < over) el.hidden = false;
})();
</script>
</div>
`;
writeFileSync('kiatpetch-PERMANENT-PAGE-next-night-block-PASTE-INTO-TILDA.html', nextBlock);

console.log('page ', (live.length / 1024).toFixed(1), 'KB');
console.log('block', (nextBlock.length / 1024).toFixed(1), 'KB');
