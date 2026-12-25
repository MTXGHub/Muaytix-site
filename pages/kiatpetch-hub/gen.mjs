/* Main (evergreen) Kiatpetch page: Jason's live page with three essential changes, nothing else.
 *
 *   node gen.mjs
 *
 * Starting point: live-source-2026-12-25.html, the page exactly as Jason pasted it on 25 December 2026.
 * Every edit asserts that it matched exactly once, so the build stops if the source ever changes under it.
 * The upcoming night (date, link, times) is read from ../kiatpetch-dated/event.json: one source for both pages.
 *
 * Changes, from the brief ("make only essential supporting changes"):
 *   1. Remove the four hard-coded "On sale" / "Not on sale" labels and the Third Class line "Not currently on sale".
 *      They stated availability for no particular date and contradicted the real night (Ringside is fully booked on
 *      Sunday 27 December while its label said "On sale"; Third Class is on sale while its label said "Not on sale").
 *      The booking widget below shows the real status for the night a guest picks.
 *      Third Class gets its database strapline in place of the label.
 *   2. Add a prominent "next night" band straight under the hero, linking to the day-dated page. It hides itself
 *      six hours after that night starts, so it never points at a night that has finished.
 *   3. Nothing else: design, copy and the booking widget (data-series="kiatpetch") are untouched.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const E = JSON.parse(readFileSync('../kiatpetch-dated/event.json', 'utf8'));
let s = readFileSync('live-source-2026-12-25.html', 'utf8');

function once(label, from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: expected exactly one match, found ${n}`);
  s = s.replace(from, () => to);
}

/* 1. availability labels */
const ON = `\n          <span class="mtx-kp__pill mtx-kp__pill--on">On sale</span>`;
if (s.split(ON).length - 1 !== 3) throw new Error('expected three "On sale" labels');
s = s.split(ON).join('');
once('pill Third Class', `\n          <span class="mtx-kp__pill mtx-kp__pill--off">Not on sale</span>`, '');
once('Third Class standfirst',
  `<p class="mtx-kp__standfirst">Not currently on sale</p>`,
  `<p class="mtx-kp__standfirst">360 degree view of the action</p>`);

/* 2. next night band */
const css = `
/* Next night band (added 25 December 2026) */
.mtx-kp__next { background: var(--kp-blue); color: #fff; padding: 22px 0; }
.mtx-kp__next[hidden] { display: none !important; }
.mtx-kp__next .mtx-kp__shell { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 28px; }
.mtx-kp__nextkicker { display: block; font-family: "Barlow Condensed", "Arial Narrow", sans-serif; font-weight: 800;
  font-size: 13px; letter-spacing: .13em; text-transform: uppercase; color: #fff; }
.mtx-kp__next strong { display: block; margin-top: 2px; font-family: "Barlow Condensed", "Arial Narrow", sans-serif; font-weight: 800;
  font-size: clamp(24px, 3.4vw, 32px); line-height: 1.1; text-transform: uppercase; color: #fff; }
.mtx-kp__next span.mtx-kp__nextsub { display: block; margin-top: 2px; font-size: 16px; color: #fff; }
.mtx-kp__next .mtx-kp__btn { background: #fff; color: var(--kp-ink); }
.mtx-kp__next .mtx-kp__btn:hover { background: var(--kp-ink); color: #fff; }
@media (max-width: 560px) { .mtx-kp__next .mtx-kp__btn { width: 100%; } }
`;
once('css anchor', `\n@media (max-width: 1000px) {\n  .mtx-kp__facts`, `${css}\n@media (max-width: 1000px) {\n  .mtx-kp__facts`);

const band = `
  <!-- NEXT NIGHT: built from kiatpetch-dated/event.json, hides itself after that night -->
  <section class="mtx-kp__next" id="mtx-kp-next" hidden>
    <div class="mtx-kp__shell">
      <div>
        <span class="mtx-kp__nextkicker">Next Kiatpetch night</span>
        <strong>${E.dateLong}</strong>
        <span class="mtx-kp__nextsub">Doors ${E.doorsLabel}. First fight ${E.bellLabel}.</span>
      </div>
      <a class="mtx-kp__btn" href="${E.path}">See ${E.dayName} tickets</a>
    </div>
  </section>
`;
once('band anchor', `\n  <!-- THE EVENT -->`, `${band}\n  <!-- THE EVENT -->`);

const script = `
<script>
/* Shows the next night band until six hours after that night starts, then hides it. */
(function () {
  var el = document.getElementById('mtx-kp-next');
  if (!el) return;
  var over = Date.parse('${E.startLocalISO}') + 6 * 3600000;
  if (!isNaN(over) && Date.now() < over) el.hidden = false;
})();
</script>
`;
once('script anchor', `\n</div>\n`, `\n${script}</div>\n`);

writeFileSync('kiatpetch-HUB-PASTE-INTO-TILDA.html', s);
console.log('hub', (s.length / 1024).toFixed(1), 'KB');
