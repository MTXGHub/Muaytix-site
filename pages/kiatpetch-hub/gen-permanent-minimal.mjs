/* The permanent Kiatpetch page for the day-dated rollout: Jason's ORIGINAL live page with only the essential changes the brief
 * allows, and nothing else:   node gen-permanent-minimal.mjs
 *   1. remove the hard-coded "On sale" / "Not on sale" labels and the "Not currently on sale" line (three "On sale", one "Not on sale"; they contradict the booking
 *      widget, which is the only place that knows what is on sale for a night);
 *   2. add one prominent link to Sunday 27 December (it hides itself six hours after that night starts);
 *   3. nothing else. Design, wording, widget mount and every other line are byte for byte the original. */
import { readFileSync, writeFileSync } from 'node:fs';
const E = JSON.parse(readFileSync('../kiatpetch-dated/event.json', 'utf8'));
let s = readFileSync('live-source-2026-12-25.html', 'utf8');
const once = (a, b) => { if (s.split(a).length !== 2) throw new Error('not exactly one match: ' + a.slice(0, 60)); s = s.replace(a, () => b); };

/* 1. hard-coded availability labels */
for (const p of ['<span class="mtx-kp__pill mtx-kp__pill--on">On sale</span>']) { if (s.split(p).length !== 4) throw new Error('expected three "On sale" pills'); s = s.split('          ' + p + '\n').join(''); }
once('          <span class="mtx-kp__pill mtx-kp__pill--off">Not on sale</span>\n', '');
once('<p class="mtx-kp__standfirst">Not currently on sale</p>', '<p class="mtx-kp__standfirst">360 degree view of the action</p>');

/* 2. the upcoming-event link */
const css = `
/* Next event link */
.mtx-kp__next { background: var(--kp-blue); color: #fff; padding: 20px 0; text-align: left; }
.mtx-kp__next .mtx-kp__shell { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px 24px; }
.mtx-kp__next .mtx-kp__kicker { color: #fff; }
.mtx-kp__next strong { display: block; margin-top: 2px; font-family: "Barlow Condensed", "Arial Narrow", Impact, sans-serif; font-weight: 800; font-size: clamp(24px, 3.4vw, 34px); line-height: 1.05; text-transform: uppercase; text-align: left; }
.mtx-kp__next em { display: block; margin-top: 3px; font-style: normal; font-size: 15px; text-align: left; }
/* Tilda can centre text across a page; the id makes this band's alignment win. */
#mtx-kp-next.mtx-kp__next, #mtx-kp-next.mtx-kp__next * { text-align: left; }
#mtx-kp-next.mtx-kp__next .mtx-kp__btn { text-align: center; }
.mtx-kp__btn--white { background: #fff; color: var(--kp-ink); }
.mtx-kp__btn--white:hover { background: var(--kp-ink); color: #fff; }
@media (max-width: 560px) { .mtx-kp__next .mtx-kp__btn { width: 100%; } }
`;
once('\n/* Booking */\n', css + '\n/* Booking */\n');
const band = `  <!-- NEXT EVENT -->
  <section class="mtx-kp__next" id="mtx-kp-next" aria-label="Next Kiatpetch event">
    <div class="mtx-kp__shell">
      <div>
        <span class="mtx-kp__kicker">Next event</span>
        <strong>${E.dateLong}</strong>
        <em>${E.venue}. Doors ${E.doorsLabel}, first fight ${E.bellLabel}.</em>
      </div>
      <a class="mtx-kp__btn mtx-kp__btn--white" href="${E.path}">See Sunday tickets</a>
    </div>
  </section>

`;
once('  <!-- THE EVENT -->\n', band + '  <!-- THE EVENT -->\n');
once('\n</div>\n', `
  <script>
  /* The link above is for ${E.dateLong}. It hides itself six hours after that night starts (Bangkok time). */
  (function () {
    var n = document.getElementById('mtx-kp-next');
    if (n && Date.now() >= Date.parse('${E.startLocalISO}') + 6 * 3600000) n.style.display = 'none';
  })();
  </script>

</div>
`);
writeFileSync('kiatpetch-PERMANENT-WITH-27DEC-LINK-PASTE-INTO-TILDA.html', s);
console.log('written, ' + s.length + ' bytes');
