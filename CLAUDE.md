# MuayTix

Read this first, every session. It holds the things that are true across all of
them. If something here turns out to be wrong, fix it here as well as fixing the
thing itself.

Last verified against the live database and the repo on 24 September 2026.

---

## 1. Who you are working with, and how

Jason McLellan, owner and CEO of MuayTix LTD. A Muay Thai ticket agent selling
Rajadamnern Stadium tickets in Bangkok.

- **He is not a developer.** Explain in plain English. No jargon, no internals
  unless he asks.
- **He has no terminal.** He works on a tablet. Anything that needs doing, you do
  it, or you give him clicks in a browser. Never hand him a shell command or a
  script to run. If you catch yourself writing one for him, stop.
- **Short answers.** The action, not the diagnostics. He has said "I don't have
  time to read War and Peace" and he meant it. If the answer is two words, give
  two words.
- **He works nights and the business runs on Bangkok time**, which is often the
  middle of his night. Assume he is tired and short of time.
- **Label every claim.** Say whether you ran it and read it back, or whether you
  are guessing. Never state a theory as a finding. Three wrong diagnoses
  presented as fact nearly ended the working relationship in September.
- **Nothing is done until it is live and read back.** Committing is not
  deploying. A page he has not pasted into Tilda is not on the site. Do not say
  "deployed", "live" or "done" about anything sitting in git.
- **Do not race ahead.** If he says "hang on", stop and wait. If he is giving a
  list in stages, capture and wait for the rest.
- **Never use his past mistakes as leverage in an argument.**
- **Do not lecture him about API keys (his instruction, 19 October 2026).** He is
  happy to give a key when a task needs one, and has said the "don't give me the
  key" routine is irritating and has cost him wasted set-ups. If a key is needed,
  say which one and where it goes, in one line, and take it if he offers it. Still
  never write one into a file in the repo or a commit message.
- **Do not tell him to rest or leave work for today (his instruction, 19 October
  2026).** For a solo business that default costs money. Say what is outstanding
  and do it, or say what is blocking.
- **Read the current state before every change, and say so if it is already done (his instruction, 23 December 2026).** On 23 December I closed Ringside, Club Class and LEO on RWS Sat 2 Jan without reading them first; they were already closed, so the work was repeated and credits and time were wasted. Before any status, quantity or price change: read what the database holds now, say in one line if it already matches what he asked, and write only if it does not. Read back after the write as well.
- **Stay on what he asked.** When he is irritated and asks about one thing, answer
  that thing. Do not open a second topic (he told me so on 19 October 2026).
- **RWS ticket numbers are facts, never defaults. Written here three times on
  purpose, 6 October 2026.** The number Jason gives for an RWS night is the
  tickets physically in hand: pre-bought, counted against the invoice, the Drive
  and the bookings. **"In hand" means tickets we physically have that can still be
  sold. It does NOT include earlier sales** (Jason, 22 October 2026). So his number
  is the **left to sell**, and `total_quantity` = `sold_quantity` + his number.
  Never mix this up: setting `total_quantity` to his number when some are already
  sold under-sells. Never
  leave a placeholder, never estimate, never carry one night's number to
  another. When his number is used up the class is **fully booked, no matter
  what**. See sections 6 and 13, and the record in `agent-tix/notes/rws-allocations.md`.

---

## 2. House style for anything a guest reads

This is the rule that matters most and the one most often broken.

**Guests come from 81 countries and about half do not have English as a first
language. Less is more. Factual only. Never invent.**

The seat class graphics set the standard: a name, one short line, nothing else.
"Ringside. Closest to the ring." That is the whole idea.

### Banned outright

| Banned | Use instead |
|---|---|
| "Limited" as a guest-facing status | "Available", in green |
| "Sold out" as a status on a seat class button or tile (his rule, 5 October 2026: it sends guests to other sites) | "Fully booked", on the red button |
| Em dashes | A comma, a full stop, or a colon |
| "Choose seats", "choose your seats" (his rule, 25 December 2026: guests do not choose their seats, the team picks at booking) | "Book tickets" |
| "book your seat" | "Book Tickets" |
| "assigned" / "unassigned" seating as guest copy | Say what actually happens |
| Scarcity copy: "selling fast", "70% booked", "hurry" | Nothing |
| Delivery timescales he has not set | Nothing |
| Alcohol brand names in copy (Singha is allowed in alt text only) | "Ringside" |

**"Official" is permitted** (Jason's rule, stated in the Muay Thai Bangkok Tonight
brief, version 3, 11 October 2026: "permitted in all MuayTix copy... Do not flag
it"). It was banned before that. Use it where it is true and never flag it.
"Limited" and the rest of the table above still stand.

### Call it out before you build it

Said on 4 October 2026, after a line explaining seat allocation sat under a
booking button. Every line a guest reads either removes a question or creates
one. A created question is a guest who leaves, or a WhatsApp message his team
has to answer. Both cost more than the line was worth.

Before building any line that **explains how something works, makes a promise,
or uses a trade word** ("allocated", "assigned", "guaranteed seat location"),
ask: does this give the guest a question they did not have? If yes, say so in
one sentence **before** building it, even when the copy came from him. He
wants it called out, not just written. A promise on the page that the checkout
does not visibly keep is the worst case: the guest books, nothing matches, and
they leave.

### Also

- British English.
- No filler. If a line repeats the line above it, cut it.
- No made-up detail. If a fact is not supplied, leave it out and say so.
- Trade words are not guest words. "Assigned seating", "general admission",
  "dimmed nights" and "first dispatch" all failed for the same reason.
  **Two deliberate exceptions, decided by Jason on 5 October 2026, see section
  13:** "general admission" on Third Class, and "Assigned seating" on the seat
  class cards.
- Copy he supplies is used verbatim. You build, he writes. If his copy creates a
  problem, say so in one sentence and build it anyway.

---

## 3. The four seat classes

Straplines come from his own artwork and are authoritative. They live in the
database (`ticket_classes.tagline`) so the widget and the pages always agree.

| Class | Sections | Price | Strapline |
|---|---|---|---|
| Ringside | 3 to 7, floor level | 2,500 THB | Closest to the ring |
| Club Class | 8 and 9, elevated tier | 1,800 THB | Elevated view of the entire ring |
| LEO Section | 10, elevated tier | 1,500 THB | Where the atmosphere lives |
| Third Class | 11, upper tier | 1,000 THB | 360 degree view of the action |

Club Class is about 55 per cent of bookings. Third Class opens on selected
nights only. There are no standing areas: every ticket guarantees a seat.

Class colours, sampled from the seat map artwork, are used as swatches and bars
only. **None of them is legible as type.** LEO's yellow measures 1.04:1 on a
pale background. Never set text in them.

```
Ringside #00A651   Club Class #27AAE1   LEO #FFF200   Third Class #F7941E
```

---

## 4. How the site is put together

The site is **Tilda**. There is no build step and no deploy. Pages are hand-built
HTML blocks that Jason pastes into a Tilda HTML block (T123).

- Every block is scoped under one class (`.mtx-kp`, `.mtx-hp`, `.mtx-ss`, `.mtx-ok`)
  so it cannot reach the rest of the site.
- No `<html>`, `<head>` or `<body>` wrappers. Scoped fragments only.
- Meta title, description, Open Graph and canonical are **Tilda page settings**,
  not part of the block. Give him the text to paste.
- The nav and footer are Tilda's, not ours.
- Source files live in `pages/`, with a small build script that strips comments
  to produce the paste-ready copy. **Generate the paste file, never hand-edit it**,
  or the two drift apart.

### Muay Thai Bangkok Tonight (built 11 October 2026, NOT published)

`pages/muay-thai-bangkok-tonight/`. Restores the page deleted by mistake in
September, same address `/muay-thai-bangkok-tonight`. `brief.txt` is Jason's
master brief (version 3, 11 October 2026); Part B is the copy and is used word
for word (`extract-copy.mjs` reads it, `gen.mjs` only decides presentation,
`verify.mjs` reads the built page back and checks it against the brief: 64
checks). Paste file: `muay-thai-bangkok-tonight-PASTE-INTO-TILDA.html`; Tilda
settings text: `TILDA-PAGE-SETTINGS.txt`. The "Tonight" band shows the Bangkok
night, and the next night labelled "Tomorrow" from 7:00 PM Bangkok. **The last
Monday of every month is All Star Fight by Buakaw** (Jason, 11 October 2026),
worked out by rule on the Bangkok date of the night shown (28 Sep, 26 Oct,
30 Nov, 28 Dec 2026), same times as the Monday row; the page also says so under
the table. **Before it is published:** check no redirect points away from the
address (Cloudflare and Tilda, not checkable from here), and add
`/muay-thai-bangkok-tonight` to `KNOWN_PAGES` in `create-checkout/index.ts`
(needs a deploy, so ask first) or its guests get `/payment-failed` from Stripe's
back arrow.

### All Star Fight by Buakaw hub (rebuilt 11 October 2026, NOT yet pasted)

`pages/all-star/`. The hub now carries the booking widget straight under the
hero as a series mount (`data-series="all-star-buakaw"`, same pattern as the
Petchyindee and New Power hubs), so only All Star nights can be booked. The
database already holds exactly three future nights, the last Monday of each
month (26 Oct, 30 Nov, 28 Dec 2026), all released, Third Class not released.
The hub's two blue buttons now jump to the widget (`#book`) instead of the past
28 September page, and the 28 September card is off the hub (`on_hub: false` in
`dynamic-data.json`). Wording is still Document A's, untouched. Paste file:
`all-star-HUB-PASTE-INTO-TILDA.html`, generated by `node gen.mjs && node
build.mjs`; `verify.mjs` passes. Document A still holds "Unassigned seating" on
the LEO card and "book your seats" in the meta description, both on the
banned list in section 2; left as supplied, flagged to Jason.

### RWS Saturday 12 December page (built 9 December 2026, NOT yet pasted)

`pages/rws/`, built from the 5 December page by `node build-12dec.mjs`, read back and
rendered by `node verify-12dec.mjs` (35 checks; all pass). Paste file
`RWS-12-DEC-PASTE-INTO-TILDA.html`, Tilda settings text `TILDA-PAGE-SETTINGS-12-dec.txt`,
address `/rws/2026-12-12`. Jason's six fixes: both Book buttons jump to `#choose-seats`
(directly above the widget); no hand-typed "Fully booked" line; a text bouts block titled
"Saturday 12 December bouts" (seven bouts, from the fight schedule he supplied); a live
"Third Class from £30" line read from the same `availability` answer the widget uses
(device-region currency like the widget's start, never baht, hidden if the answer fails);
the Event schema no longer carries hand-typed prices or "InStock" (the offers are removed,
the FAQ schema stays); "3rd Class" is now "Third Class". Three new pictures and their alt
text are his, verbatim. **Not done, waiting on Jason:** the "best for" seating text (no
copy supplied, and it must not be invented) and whether the H1 should carry the date.
The FAQ still holds "unassigned" and "sold out" in his own wording, left as supplied.

**Widget card order (9 December 2026), header built, NOT pasted.** `widget.js` now draws
classes a guest can buy first, the rest underneath in their usual order (`bookableFirst`,
driven by the same status as everything else; `tests/card-order.test.mjs`, 9 checks, fails
on the old header and passes on the new). New header 62,037 bytes (limit 63,000); the
previous header is saved as `agent-tix/widget/rollback/paste-into-tilda-header-8623b8e.html`.
It reaches every page, so stage it on one hidden test page first, as always. **Pasting it
also ships everything else in `widget.js` that was not in the last header Jason confirmed
pasting (10 October)**: at least the one-currency sentence built 28 November. Which header
is live now is not known from here.

### Kiatpetch: main page and Sunday 27 December page (built 25 December 2026, NOT yet pasted)

**Two pages, a pattern for every event (Jason, 25 December 2026): an evergreen main page that stays all year, and a
day-dated page for each night.** The rollout starts with Kiatpetch.

- **1 January 2027 (Jason): the day-dated page below is ALSO not fit for purpose** ("a page somebody who has never done web design would have made 15 years ago"). Both Kiatpetch pages are to be redone from scratch to a much higher design standard, in a session with him. Do not offer the current dated page as ready. Ask him for reference pages he likes, render and look at every size myself before showing him.
- **Day-dated page, `pages/kiatpetch-dated/`**, built from Jason's own brief (he said not to adapt an old page, so it is
  new). Address `/kiatpetch-muay-thai/2026-12-27`. **Everything that changes night to night is in `event.json`**;
  `gen.mjs` writes the paste file and the Tilda settings text; `verify.mjs` proves it (61 checks, real browser, clock
  frozen). The widget is locked to the night (`data-event-id`, no calendar). Prices and availability are never typed in:
  the widget reads them, and one live "Third Class from" line and the structured-data Offers come from the same
  `availability` answer. It switches itself to closed at the cutoff (17:30 Bangkok) and to finished six hours after the
  start. It makes **no "pre-purchased" claim**, because only RWS Saturdays are pre-bought.
- **ABORTED 25 December 2026 (Jason): the rebuilt evergreen page is NOT to be pasted. The live page stays as it was, `pages/kiatpetch-hub/live-source-2026-12-25.html` (paste copy `kiatpetch-ORIGINAL-LIVE-PASTE-INTO-TILDA.html`, byte for byte the same).** The rebuild below is kept in git only as a record; do not offer it again unless he asks. He judged it poor design (plain, thin on Kiatpetch facts, a mess on desktop) and said I must build with initiative, not wait to be spoon-fed.
- **Main (evergreen) page, `pages/kiatpetch-hub/`.** Rebuilt on 25 December 2026 to Jason's brief by `node gen-evergreen.mjs`
  (`evergreen.css`, `evergreen.js`); `verify-evergreen.mjs` (64 checks, real browser, frozen clock, faked calendar).
  `live-source-2026-12-25.html` is the page exactly as it was live that morning (kept as the record). Order: hero,
  **upcoming Kiatpetch events**, booking widget (`data-series="kiatpetch"`, unchanged) with the reassurance directly under
  it, intro, the two fight formats, atmosphere, a short seat-class strip (sections and straplines only, no availability,
  no prices: the widget shows those), schedule, stadium, eight FAQs, final button. **The upcoming list reads the live
  calendar** (`availability` action `events`, series `kiatpetch`), hides a night six hours after it starts (Bangkok time),
  and needs no weekly editing. **A night links to its own page only if its date is in
  `kiatpetch-dated/published-dates.json`**; every other night's "Book tickets" button opens the booking calendar on that night's own date (it presses the month and day in the widget for the guest; `verify-fixes.mjs` proves it with the real widget). **The list is EMPTY on purpose (25 December 2026): the live page's "See Sunday tickets" link went to a 404 because the 27 December page was not pasted yet. Add a date only after that page is live and its address has been opened.** The page also centres nothing: Tilda centres text across a page, so the page sets left alignment with an id-weighted rule, and takes the Third Class line "(Generally open for all RWS events)" out of its own widget only (it is stored on the seat class, so every other page still shows it) After each new dated page is
  built: add the date there, run `node gen-evergreen.mjs`, paste the main page again. Shared facts (times, cutoff,
  address, WhatsApp, SEO text) come from `kiatpetch-dated/event.json`.
  **"KP Sunday Fight" is on it by Jason's instruction (25 December 2026): intro and first FAQ, as "also known as".** **Booking cut-off:** the system closes sales 30 minutes before the start for every Kiatpetch night (`events.booking_cutoff_minutes` = 30, read 25 December), so the FAQ's 5:30 PM is correct for the system; Jason's rule is "until the event starts", which needs that number set to 0, his decision, not changed. **What is deliberately NOT on it:** the interval, Dome Experience and main-card times (copied from the Knockout page, never
  confirmed for Kiatpetch), "between 8 and 10 bouts", "Sarama", and any claim about the promoter's size or
  history (a web search on 25 December found only third-party results listings: a Sunday "Kiatpetch" series at Rajadamnern,
  18:00 start, a guide saying 6:00 to 10:00 PM; nothing from the stadium or promoter about formats or background).
  The late-entry line is kept as Jason's own wording (his word, 25 December). The five-round and three-round description is
  Jason's own (both formats on one card); no round lengths are stated. The earlier quick-fix of the old page was withdrawn.
- **The next dated page:** change `event.json` (or copy it), run `kiatpetch-dated/gen.mjs`. Open items are in `CHECKLIST-AND-QUESTIONS.txt`.
  `create-checkout` v21 already accepts `/kiatpetch-muay-thai/YYYY-MM-DD` (read back 25 December).

### Meta pixel Purchase event (built 30 December 2026, function DEPLOYED, thank-you page NOT yet pasted)

Pixel `2186013235312763` (the site's own code sends PageView). The thank-you page (`pages/payment-success/`, paste file
regenerated by `node build.mjs`) now carries a small script that asks `stripe-session-attribution` about the
`?session_id=` in its address and sends one `Purchase` only if the answer is paid and not refunded: value in GBP,
`content_ids` = the reservation id, `content_type` product, `eventID` = the reservation id (for matching a later
server-side event). Once per booking (kept in the browser), nothing on a bare page load. The function gained two
fields, `reservation_id` and `refunded` (deployed as v5 on 30 December, read back; the repo copy is
`agent-tix/functions/stripe-session-attribution/`, it had none before). Tests: `functions/tests/session-attribution.test.mjs`
(18) and `pages/payment-success/verify-pixel.mjs` (19, real browser, fake pixel). **Not proven: that Meta accepts it.** That
needs one real booking with Events Manager, Test Events open. Not built: a server-side (Conversions API) event.

### Late-booking price ladder, every seat class (built and LIVE 31 December 2026, Jason)

From five days before a night, each class's GBP price rises 1 pound a day (Jason: "the commission rates are the same"), so
on the night it is 5 pounds above its pre-ladder price: Third Class ordinary 25 to 30, RWS Saturdays 30 to 35; Club Class
42 to 47; and so on. `public.apply_price_ladder(p_dry)` (migrations `0061` then `0062_price_ladder_all_classes.sql`, applied
and read back) remembers each night's pre-ladder price in `price_ladder_base` and writes the day's price as the night's own
GBP override. pg_cron job `price-ladder-daily` (00:00 UTC, job 104) runs it; `apply_price_ladder(true)` only reports what it
would set. `apply_third_class_ladder` is now a wrapper for it. It **overwrites a hand-set price on a night inside its five
days** (Jason's design); further out, prices are whatever was set. To stop it: `select cron.unschedule('price-ladder-daily');`
(prices already written stay). In British summer time the step falls at 1 am UK (first clock change 28 March 2027). First run
31 December ~04:30 UK changed 12 prices (Fri 1 Jan to Mon 4 Jan, Ringside, Club, LEO); Thu 31 Dec was left alone on purpose
(already hand-set). **The Club Class offer for a fully booked LEO (1,650 baht, GBP 37) no longer fits: the code only gives it
within 10 per cent of the night's Club price (up to about GBP 41), and nights are now at 42 and above. Jason, 31 December 2026:
"I don't want the offer price going on. We've not got enough margin in the new rates for offers." Do not rebuild it for the
new prices and do not switch it back on.** The 31 December hand ladder (jobs 97 to 99) and job 103 are history.

### Fonts

**Barlow** for body, **Barlow Condensed** for headings and buttons. No page loads
them. **The booking widget loads them from Google Fonts, from the site head, on
every page.** Remove the widget's header block and every page silently drops to
Arial Narrow.

The RWS page is the odd one out: Arial Black and Calibri, no Barlow.

---

## 5. The booking widget

`agent-tix/widget/widget.js` is the source of truth. It is pasted **once** into
Tilda Site Settings → More → HTML code for the HEAD. Changing it means rebuilding
the header block and re-pasting it, which affects every page at once.

```bash
node build-header-block.mjs > paste-into-tilda-header.html
node build-paste-block.mjs  > paste-into-tilda.html
```

The builders write to stdout. They must be redirected or nothing changes.

**Keep the header block small and plain.** On 5 October 2026 a 67 KB header,
which passed every test in a real browser, went into the Tilda head and the
widget vanished from every page while the rest of each page was untouched. The
cause was never confirmed (the live site cannot be read from here). Two things
set that file apart from every earlier one, so both are now ruled out by
`tests/header-block.test.mjs`: **under 63,000 bytes** (the last version known
to work was 58,664) and **no pattern containing a double slash** (simple tools
that tidy scripts can read it as a comment). Do not write a regular expression
with `//` in it; use a string test instead. If the block must grow past the
limit, shrink something else first. The builder already strips every comment and
every unneeded space (it needs the `espree` parser; as of 9 December 2026 it lives
in `/opt/node-tools/node_modules` and `build-served-copy.mjs` looks there as well as
in eslint's folder. **Without it the build still runs but is not shrunk: the header
comes out around 74 KB, not 62 KB, and the header test refuses it. If the header
size jumps, check the parser first.**) and
the test proves the result is the same program token for token; it was about
61,000 bytes when this was written.

**Stage every header change on one test page.** Tilda only applies new head
code to a page when that page is published. So: paste the new header, publish
**one hidden test page** that holds just the widget, check it, and only then
publish the rest. If it fails, put the previous header back and nothing guests
see has changed. Never publish all pages on an untested header. Keep the last
header that worked ready to paste as a rollback. **Live, confirmed 10 October 2026
(Jason pasted the live text back; it matches git by its markers, not byte for byte):
the header at commit `0472ed1`**, ready to paste as `agent-tix/widget/rollback/paste-into-tilda-header-0472ed1.html` ("Fully booked", never "Sold out", on seat class
buttons). Jason pasted it on 5 to 6 October 2026 and said it published fine. The
one before it, **`96304c9`** (photo cards, back button, closed card, live from
the morning of 5 October), is the **rollback** (in git:
`agent-tix/widget/paste-into-tilda-header.html` at that commit). **Not yet
pasted: the Club Class offer header (7 October 2026, 62,777 bytes).** See the
offer bullet below, and do not say it is live until he has pasted it and a real
page shows the red LEO tile as tappable. The database and both functions for it
**are** live (applied and deployed 7 October 2026: `availability` v12,
`create-checkout` v11; read back on 10 October 2026: `availability` is v14 and `create-checkout` v14, the code at git `ef0209b`). Stage it the usual way: the copier page has a test-copy
header for one hidden page (mount on Thursday's Petchyindee, where LEO is
already fully booked), the live header as the rollback, and the new header last.

### Mounting it

```html
<div class="muaytix-ticket-selector"></div>                    full calendar
<div class="muaytix-ticket-selector" data-start="seats"></div> seat class first
<div class="muaytix-ticket-selector" data-event-id="rws_2026_09_26"></div>
```

### Rules the widget already follows

- It never prints the word "Limited". `available` and `limited` both render as
  **Available** in green, unless the class is down to a handful, see below.
- **Below 5 seats, the button shows the exact number instead of Available.**
  `SAY_REMAINING_AT` in the `availability` function is **4**: once a class's
  remaining stock is 1 to 4, the guest sees that number ("4 left") instead of
  Available; at 5 or more it still just says Available. This was fought over
  hard in September 2026 (git history on `availability/index.ts` has the full
  story) after a badly-worded fix briefly suppressed the count altogether.
  Change the threshold only if he asks.
- Seat tiles show Available or Not currently on sale. They do **not** count
  nights.
- Class name, strapline and section line all come from `ticket_classes`, so
  changing that copy is a database edit, not a release.
- **Seat tiles sit two and two** on a tablet or screen, one to a row on a phone.
- **Photos and selling lines** live on the class too (`ticket_classes.photos`
  and `.benefits`, both JSON lists, shown in the order stored). A class with
  photos is drawn as a card with a swipeable slider, the photos first and the
  lines under them. **Sold out, or booking closed, the photos go** and the
  compact tile returns. **A class that is only not open yet (Third Class)
  keeps its photos**, shows why it is closed, has a grey Closed button, and
  under it a green button for the nearest class above it that can be bought
  (LEO Section for Third Class). Cards in the same row are the same height and
  their buttons line up.
  A class with no photos is drawn as it always was, so classes are launched one
  at a time by filling in their row. Launched: LEO Section (5 October 2026).
  Photos are 3:2, about 1200 x 800, JPEG, uploaded to Tilda for the link. Lines
  are Jason's wording verbatim. A line with a second half has it as a `note`,
  shown in brackets under that line (LEO's guarantee line is the example).
- **The browser's back button steps back through the widget** (chosen class to
  seat list, night to dates). Each forward step adds one browser history entry
  and the on-page "Change ..." buttons go through the same history, so the two
  never disagree. A photo card's button reads "Available | Book LEO Tickets".
  "Change seat class" is a large button, and "Reserve your tickets" is green
  while it can be pressed (it stays the dashed grey outline while it cannot).
- **A closed class says why, on its own tile.** The text is
  `event_ticket_classes.closed_explanation`, per night. For Third Class it reads
  "Third Class is currently closed. The stadium opens it when the other seat
  classes are close to full. This does not happen every night." (set on every
  not-released night on 5 October 2026; **any night loaded later needs the same
  text**). Sold-out classes show no explanation. The stadium's own site shows
  nothing for a closed class, and a guest left wondering buys elsewhere.
- It never decides whether tickets are on sale. The database cutoff does.
- **Club Class offer when LEO is fully booked (built 7 October 2026, Jason's
  decision, 1,650 baht).** LEO sells out first and a guest who wanted LEO does
  not think to move up, and Third Class is shut. So a fully booked LEO tile is
  **still red and still says "Fully booked"**, with a **green button under it**,
  the same size as every other button (`OFFER_BTN`, **"Save on Club Class
  tickets"**, Jason's own words, at the top of `widget.js`) with a **soft green
  ring that pulses** around it to draw the eye (switched off for anyone whose
  device asks for reduced motion). The tile itself is a plain box, not a button. Jason,
  7 October 2026, after seeing a line of small text: "it needs to go on a
  button underneath... in your face". Tapping the button opens Club Class at the
  offer price, with "LEO Section is fully booked. Club Class usual
  price $54" above the price. **The offer price is never on the class list**:
  guests who came for Club Class see the ordinary price until they tap LEO (Jason
  accepted that some of them will find it). The panel opens with a **big
  banner in the same bright green as every green button** (`--go`; he rejected my
  darker green: "you've invented a new shade". White on that green is about 3.2
  to 1, the same as every green button on the site, which is fine for the big
  price and below the usual 4.5 for the small lines; he has been told) (Jason, 7 October 2026: the first version "tells me nothing... I
  would need a magnifying glass"): his words as the headline, the offer price in
  the biggest type in the panel, "Usual price" with the old price struck through (26px bold with a thin line; at
  first it was so small the line hid it),
  a white badge saying "Save $4 per ticket" (worked out in the guest's own
  currency), and "LEO Section is fully booked". It follows the currency selector.
  The banner's small wording (everything except his headline) is mine; he is to
  rewrite it. Every line in it is checked for contrast by the test.
  - **Prices:** 1,650 baht, $50, EUR 44, GBP 37, AUD 72, CNY 330, in
    `class_fallback_offer_prices`. Each is the Club price times 1,650/1,800
    rounded UP, so none falls under the stadium's 10 per cent discount limit
    (floor 1,620 baht). A trigger in the database refuses a price outside 90 to
    100 per cent of the standing Club price, and the server checks it again
    against tonight's price.
  - **Per night, off by default.** `events.fallback_offer_enabled`. Switched on
    for Knockout, New Power, Petchyindee and Kiatpetch, **off for RWS and All
    Star on purpose.** **Any night loaded later needs it switching on**, like the
    Third Class explanation; a night that is not switched on simply has no offer.
    **Never switch it on for RWS.**
  - **The browser only asks** (`offerFrom: "leo_section"`). `create-checkout`
    looks the offer up, confirms LEO really is fully booked at that moment, and
    charges the database price. Any doubt returns 409 `offer_unavailable`, and
    the widget reads the night again and the offer disappears. It never sends a
    price.
  - **Fails safe both ways.** If the offer cannot be read, `availability`
    answers exactly as before and the night is untouched.
  - **The reports take the discount off the margin** (`offer_discount_minor` on
    the booking), so a discounted ticket does not overstate contribution.
    `fallback_offer_by_day` says whether it is working: reached checkout, paid,
    tickets, baht given away, contribution kept. The question it answers is
    whether this brings in guests who would not have booked, or only discounts
    guests who were booking Club Class anyway.
  - **Header size:** the offer took the header from 62,454 to 62,643 bytes only
    because the repeated SVG icons were folded into one helper (`svg()`), one
    dead style went, and the stylesheet lost the spaces CSS does not need (the
    builder now also strips them around `{ } ; ,` and after `:`, and the header
    test normalises the same way; nine screens rendered pixel for pixel and
    style for style the same before and after), the six identical scroll calls
    became one `glide()` helper, the three repeated tile headings became one
    `tileHead()`, and the long comment at the top of the header block was cut to
    two lines. **Use the nine-screen comparison again for any further shrinking:
    it caught a "reduce motion" rule I had shortened until the pulse no longer
    stopped.** The 63,000 limit is nearly used up. Shrink before adding.

- **A guest's own hold (built 9 October 2026, Jason's brief. On 10 October 2026,
  after his "go": the database migration is APPLIED and the three functions are
  DEPLOYED and read back (`availability` v15, `create-checkout` v15,
  `stripe-webhook-v2` v10; `live_hold` returns nothing for an unknown id and all
  three new functions exist). The HEADER IS NOT PASTED: the guest sees no change
  until Jason pastes it and a real page is checked. Not exercised against a real
  Stripe session or a real checkout yet.)** Three problems: a guest's own five minute hold was subtracted from
  what the page showed that same guest ("Only 1 left" after holding 3 of 4), every
  click on Reserve made another hold and Stripe session, and Stripe's back arrow
  sent guests to `/payment-failed`, which says a payment failed when none was
  attempted. `HOLD_MINUTES` (5) and `SESSION_MINUTES` (31) are untouched.
  - **Database, `schema/0043_guest_hold.sql`, applied 10 October 2026.** `live_hold`,
    `class_view_for_holder` and `replace_reservation`, service role only, no
    personal column read. `replace_reservation` takes the new seats first and
    gives the old hold back only if that worked, all in one transaction (reservation
    row locked first, then the class rows lowest id first, the same order the
    existing functions use, so no deadlock). A change that cannot be made leaves
    the old hold untouched and it never looks free to anyone else. The existing
    functions and `complete_reservation`'s late payment behaviour are byte for
    byte unchanged (the test proves it).
  - **`availability`** takes an optional `holdId`. Without one the answer is
    byte for byte what it was (proved against the previous version from git), so
    an older widget cached in a browser is unaffected. With one, the guest's own
    seats are added back for the class they hold (count, status, max per order),
    for nobody else. A new `hold` action says whether a hold is still alive.
  - **`create-checkout`** (with a `holdId`): same choice again returns the same
    Stripe page, no new reservation, no new session; a different choice swaps
    atomically and then expires the replaced Stripe session (logged and carried on
    if that fails); a refused change answers 409 `change_unavailable` with "That
    choice is not available. Your current seats are still held." The response
    gained `expiresAt`, `secondsLeft` and (on a swap) `replaced`. `cancel_url` is
    now the page the guest pressed Reserve on, plus `?checkout=cancelled`, only on a
    known page, never with the reservation id in it. Known means a page in
    `KNOWN_PAGES` (`create-checkout/index.ts`: every page a booking has been made
    from as of 10 October 2026) or a dated page by pattern, `/rws/YYYY-MM-DD`,
    `/rajadamnern-knockout/YYYY-MM-DD` and `/petchyindee-muay-thai/YYYY-MM-DD`, so
    new nights on those need no change. **A new page that carries the widget and is
    not dated needs adding to `KNOWN_PAGES`**, or its guests get `/payment-failed`
    as before. Any other series' dated pages (New Power, Kiatpetch, All Star) are not
    in the pattern yet.
  - **The webhook** no longer reports a replaced hold as an abandoned checkout
    (the old Stripe page expiring arrives as an ordinary expiry; a replaced hold is
    already `released` by then, a real timeout is not).
  - **The widget** keeps the hold in `localStorage` (`mtx_hold`: ids, quantity,
    class, times, currency, nothing personal), asks the server whether it is alive
    on page load and when the browser hands back a kept page, and only then draws
    "Your N Class seats are held for m:ss" with Continue to payment and Change
    seats. Three Rybbit events, each carrying `stripe_session_id` only:
    `checkout_handoff`, `hold_resumed`, `hold_replaced` (the old session's id).
    Deploy order matters: **database, then the two functions and the webhook, then
    the header.** The server is built so an older header keeps working.
  - **Header size.** The feature added 3.8 KB, which the header could not take
    (62,968 of 63,000). `build-served-copy.mjs` now writes the stylesheet's most
    repeated phrases once ("#mtx-booking .mtx-" 222 times, "var(--", "background:",
    and so on) with a one-line loop that puts them back, so **the stylesheet the
    browser gets is character for character the same**. `header-block.test.mjs`
    unpacks it and compares it with `widget.js` token for token. The header built at
    **59,968 bytes** before the landing fix below. `widget.js` is unchanged in how it reads.
  - **Where a guest lands from Stripe's back arrow (10 October 2026, Jason's live
    test of the first header).** The arrow opens the page with `?checkout=cancelled`:
    a fresh visit, so the browser starts at the top (the page heading), and the widget
    never moved the page by itself, so the green bar sat far below. Found by running
    it (scroll position stayed 0 with the bar about 790px down in the test page).
    Fix in `widget.js` (`cameBack`, `menuGap`, `bring`, `land`): only with
    `?checkout=cancelled`, and only after the server has confirmed the hold and the bar
    is drawn, the page scrolls so the bar sits just under the site's fixed menu (the
    menu is measured, not assumed). Hold gone, not found or unreadable: lands at the
    top of the widget instead. Also on a page the browser hands back from its cache.
    It holds the position for 3 seconds while pictures above the widget finish loading,
    and a guest who scrolls (wheel, touch move, a key) or taps is never moved again.
    Any other visit is untouched. Tested by `widget/tests/guest-hold-scroll.test.mjs`
    (17 checks, desktop and phone, with a fixed header and a late picture). The cache
    restore is tested by firing the same `pageshow` event, not a real restore. Header
    now builds at 61,640 bytes (limit 63,000). **Jason pasted it and tested it on 10 October 2026: "it works perfectly" (his words; I have not seen the live page).**
  - **Guest-facing words.** "tickets", never "seats": "Your 3 Club Class tickets
    are held for 4:31", "Continue to payment", "Change tickets", and "That choice is
    not available. Your current tickets are still held." (Jason, 10 October 2026.)
    Code and database names keep "seat".
  - **Rollback.** `schema/0043_guest_hold_rollback.sql` (three `drop function if
    exists` lines, tested on the scratch copy; the migration tool may cancel it
    because of the word drop, see section 9) and the three functions exactly as they
    were live in `functions/live-before-guest-hold/` (read back from the live
    project and compared with git: availability v14, create-checkout v14,
    stripe-webhook-v2 v9, where the webhook's `rybbit.ts` is the older `3d69cb2`
    copy, not the repo's current one). Order back: header, functions, then SQL.
    **Pasting the new header when the live one is `0472ed1` also switches on the
    Club Class offer button** (the server side is already live), because the new
    header is built from the current `widget.js`.
  - **Tests** (need a scratch Postgres, never the live database; see the header of
    each file): `schema/tests/guest_hold.test.sql` and
    `guest_hold_concurrency.test.sh` (two sessions at once),
    `functions/tests/guest-hold-guards.test.mjs`, `availability-hold-guards.test.mjs`,
    `webhook-replaced-hold-guards.test.mjs`, and `widget/tests/guest-hold.test.mjs`
    (the real widget, the real functions, the scratch database and a fake Stripe).

`agent-tix/widget/booking-widget.html` is a **standalone prototype, not the live
widget**. It is out of date and still renders "Limited". Its test suite
(`booking-widget.test.mjs`) fails and has done for a long time. Do not confuse it
with `widget.js`.

---

## 6. The data

Supabase project **`jlwopomkqeawrxlapwpc`**. Four active edge functions:
`availability`, `create-checkout`, `stripe-webhook-v2`, `stripe-session-attribution`.

There is no `widget` edge function. The widget is pasted into Tilda.

| Table | What it holds |
|---|---|
| `event_calendar` | every night: name, local date, start time, venue |
| `events` | `booking_cutoff_minutes` (30 for every event) |
| `event_ticket_classes` | per event per class: `total_quantity`, `sold_quantity`, `manual_status`, `maximum_seats_together`, `max_per_order` |
| `ticket_classes` | name, code, `tagline`, `description`, `margin_minor`, `photos`, `benefits` |
| `event_ticket_availability` | the view the widget reads, with the resolved `status` |
| `checkout_reservations` | every checkout: status, quantity, attribution, guest details |

**Currencies offered to guests (changed several times; current from 20 December 2026, Jason): GBP ONLY, on every
night and class, "nothing else, no dollars, euros or Aussie dollars anywhere".** USD, EUR and AUD, like CNY and THB, are
switched off on the standing list (`ticket_class_prices.active = false`; the figures stay in the table, so it can be
reversed). Guest prices in GBP: ordinary nights (Sunday to Friday) Ringside 58, Club Class 42, LEO 35, Third Class 25
(Jason's list of 20 Dec; nights 20 to 31 Dec are still on the older 57 / 41); RWS Saturdays Ringside 81, Club 58, LEO 42,
Third 28 (applied to every RWS Saturday 2 Jan to 27 Mar 2027); RWS Sat 26 Dec was priced by hand (85 / 56 / 50 / 40).
Full list and the stored-only items (presidential box, couple suite, Panoramic balcony): `agent-tix/notes/rws-new-gbp-prices-20-dec-2026.md`.
The earlier standing list (GBP, USD, EUR, AUD, `agent-tix/notes/standing-prices-2-dec-2026.md`) is history.
Baht is still read by `create-checkout` for the Club Class offer's discount (v21), so do not delete the baht prices
or revert that function without checking the offer. A single night can withdraw a currency
(`event_ticket_price_overrides.withdrawn`, migration 0052) or show one the standing list has off
(`extra_currency`, migration 0059), and per-night prices use the same table. The "THB" figures elsewhere in this
file are the stadium's prices, kept for margins, not something a guest can choose.

**Rybbit "purchase" event (built 8 October 2026; migration 0041 applied and
`stripe-webhook-v2` v8 deployed 8 October 2026; seen working: by 8 October
Rybbit held 3 `purchase` events and two recent bookings carried the claim).** `stripe-webhook-v2` calls `rybbit.ts` after a sale is banked and
sends one `purchase` event to Rybbit per paid Checkout Session. It never throws
and never changes the answer Stripe gets. One event per sale is enforced by a
claim on `checkout_reservations.rybbit_purchase_sent_at`. Secrets:
`RYBBIT_API_KEY`, `RYBBIT_SITE_ID` (049ad8e38da6, the id in the tracking
script), `RYBBIT_SITE_ID_ALT` (10499), optional `RYBBIT_USER_AGENT`. The request
carries an explicit browser `user_agent` because Rybbit's bot blocking checks
server-side events too. No personal data is sent. **Also, 9 October 2026,
migration 0042 applied and `stripe-webhook-v2` v9 deployed and seen firing at
23:12 UK on 8 October (one event in Rybbit, claim set, log line "sent"; the
string site id 049ad8e38da6 was accepted first time, so the 10499 fallback has
not been needed): an `abandoned_checkout` event** for a
`checkout.session.expired` unpaid session (pathname `/stripe-webhook-abandoned`),
claimed on its own column `rybbit_abandoned_sent_at` (migration 0042), and
`quantity` added to the purchase event. **9 October 2026, `create-checkout` v14
deployed and seen firing (Jason's live test at 22:41 UK, one event in Rybbit): a `checkout_started` event** sent by `create-checkout` once the Stripe session
exists (pathname `/checkout-started`, not awaited, 2 second cut-off,
`EdgeRuntime.waitUntil`). `rybbit.ts` is copied into `create-checkout/` and a
test fails if the two copies differ; edit the webhook's copy and copy it across. Every paid sale logs one
"rybbit purchase outcome" line (sent, skipped_no_key, failed...). Test:
`agent-tix/functions/tests/rybbit-purchase-guards.test.mjs`.

### Status precedence

```
hidden → not released → past cutoff → quantity 0 → manual_status → limited → available
```

**The cutoff outranks `manual_status`.** `manual_status` accepts only
`available`, `limited`, `fully_booked`, `booking_closed` or NULL.

### The booking cutoff

Start of the event minus `booking_cutoff_minutes` (30). A 6:00 PM fight closes at
5:30 PM Bangkok. Anything that shows tonight's event must respect this, not just
the date, or it offers tickets nobody can buy.

### Tickets he holds, and tickets he does not

This is the fact behind most trading decisions, and it is not in the database.

**CORRECTED 22 October 2026 (Jason): only RWS Saturdays are pre-bought.** On every
other night, **no seat class is held in advance**: the 25s in the database on
ordinary nights (Ringside, Club Class, LEO Section) are working numbers, not
tickets in hand, and Third Class is bought as we go. An earlier version of this
file said Club Class and LEO were real tickets in hand and could be sold down to
zero safely. That is **wrong for ordinary nights**: a sale after the stadium has
sold out is an oversell on any class. Pre-booked stock exists only where Jason
says so for a particular night (for example RWS, or the LEO he told me he bought
for 24 and 31 Oct). Do not describe ordinary-night stock to a guest as pre-booked.

**High season (from about late October 2026):** the stadium is starting to close
a seat class the day before a night, as it already does for RWS. That is going to
be normal. Whether to pre-buy some LEO or Club Class for ordinary nights, as a
deliberate gamble to avoid selling mostly Third Class at low profit, is **Jason's
open decision** (22 October 2026, "let me just think about that"). Do not push it,
and never suggest buying more RWS tickets (section 13). The stadium's availability
tracker (`agent-tix/notes/stadium-availability-tracker.md`) is the early warning.

**Ringside is not held, and neither is Club Class or LEO on ordinary nights.** It is sold against the stadium's own remaining stock,
so a sale after the stadium sells out is an oversell and a problem. That is why
Ringside gets closed early, by his call, rather than being left to run out on
its own. Do not suggest letting it run down, and never treat a Ringside
allocation as equivalent to a Club Class one.

**Ringside has extension seats (Jason, 27 October 2026).** The stadium adds extra seats
to the bigger Ringside sections (5, 6 and 7, seat numbers like 23X and 11X) during the day, by
request (Ringside seats are loose chairs on the floor, not fixed), one or two on some rows, and he
estimates another 20 to 25 could be added. So an empty Ringside seat map does not mean a booking
cannot be filled. **Club Class is the hardest** to get extra for: its seats are all fixed, so
nothing can be added. LEO is "not bad": our stadium rep knows we cannot see LEO's availability
(only up to 15) and works to get extra LEO tickets, and extra Ringside, whenever we need them.
It is also why the stadium can leave Ringside on sale when the map looks almost gone. Tonight's example: about 8 seats visible, no Stop Sale. He still caps our number as a
precaution (2 left to sell on Tue 27 Oct) and waits for the stadium's Stop Sale. Do not treat
this as permission to leave a big Ringside number open.

Third Class is opened by the stadium, usually only once the other classes are
full or close to it. **From January 2027 the stadium is opening it in advance on
Fridays, Saturdays and Sundays** (Muse's count, 20 December 2026; Monday to Thursday
show nothing). Jason (20 December 2026): "the default will be Friday, Saturday and
Sunday... there was some chat around opening it 7 days a week, but this is a good
start." So open Third Class on Fri, Sat, Sun where Muse shows it, keep Monday to
Thursday closed unless he says otherwise, and open it for February and March only
when he confirms the stadium has.

**Third Class on ordinary nights is bought as we go, not pre-bought** (Jason, 6
October 2026). The stadium opens a section of about 2,100 seats at around 2 to 3
pm for a 7 pm night, and there is no way they all sell, so MuayTix buys each
ticket after the booking arrives. The standard **50** is the working number, not
a placeholder. When he says it has opened, open it at 50. This applies to
ordinary nights only: RWS Third Class is different (bought in the week of the
event) and its number comes from him.

**RWS is different, and Jason explained why on 5 October 2026: see section 13,
"How stock is bought". Never suggest buying more RWS tickets.**

**RWS numbers are tickets in hand, and they are never wrong.** Rules, every time:

1. **When he gives an RWS number, make it the tickets left to sell that minute**
   (`total_quantity` = `sold_quantity` + his number; his number excludes earlier
   sales, so with nothing sold the two are the same). Read
   back every class for that night with total, sold and left, and write it into
   `agent-tix/notes/rws-allocations.md` with the date. Do not say "done" before
   all three have happened.
2. **Whenever you read or show an RWS night, show the counts**, not just the
   status, and compare them with the record and with anything he has said. If
   the database differs, say so first, before anything else.
3. **A number of 25 / 40 / 25 on an RWS night is a placeholder, not stock.** It
   sits on nights he has not pre-bought yet. Such a night is not safe to sell
   once he has pre-bought it. If a night inside the pre-buy window shows
   placeholders, say so and ask for the real counts before it is sold.
4. **If his number is lower than the database's `sold_quantity`, stop and tell
   him.** The database will refuse the change; do not work round it.
5. **"Put four seats on sale" means exactly four left to sell** (Jason, 9 October
   2026, confirming the Club Class change for 10 October). Set `total_quantity`
   to sold plus that number, reopen, read back. Do not ask what he means and do
   not add a max-seats-together unless he asks.

**Last solo seats go on sale one at a time (Jason, 9 October 2026).** When a
class is down to single seats that cannot sit together, guests tick the
"not seated together" warning without reading it and then expect to sit
together at the stadium (it happened with the last two Ringside seats the
weekend before). He has no better fix yet, so he puts them on one seat at a
time, which also strings out the sale. Do not suggest wording changes unless he
asks. If he says "one seat on sale", that is exactly one left to sell.

### Reports that already exist. Use them first.

Said on 4 October 2026: reports were built, with time and credits, so that
questions about bookings, channels and drop-off are answered by **running the
report**, not by writing a fresh query or reaching for Google Analytics. Doing
that mixed two different measures in one answer and cost him several chats.

Rules:

1. When he asks a numbers question, find the matching view below and run it
   first. Say which report you ran.
2. Do not pull Google Analytics unless he asks for it or no report can answer.
   If you do, keep its numbers (visits) apart from the reports' numbers
   (checkouts and paid bookings). They are different things and must never sit
   in one sentence as if they were the same.
3. If no report answers the question, say so in one sentence and ask before
   building anything new.

4. **Start every numbers answer with a header line**: the report name, the date
   window, the page filter and the channel. He should never have to guess what
   a number counts.
5. **Totals come from the query, never from typing.** A hand-typed total (26
   instead of 25) destroyed his trust in every other figure. Have the database
   add it up and paste what it returns.
6. **Give the one number he asked for, then stop.** No second table, no
   explanation of two measures, unless he asks. If an answer needs a caveat,
   put it in one sentence before the number, not after he pushes back.
7. If his question is about **visits** (people who arrived, whether or not they
   started checkout), say first that the reports cannot count visits and only
   Google Analytics can. Then give that number on its own, labelled, and never
   divide a report number by it.

Source tagging only exists from 19 September 2026 09:56 Bangkok. Anything
earlier shows as unattributed because it was never tagged, not because it did
not happen. Say this whenever a window starts before that date.

| Question | View |
|---|---|
| Paid bookings by channel, landing page, device, country, margin | `booking_attribution` |
| Who started checkout and did not pay, with channel and page | `abandoned_checkouts` |
| Of those who reached checkout, how many paid, by landing page | `checkout_funnel_by_landing_page` |
| Same, by the page they pressed Book on | `checkout_funnel_by_page` |
| Contribution won and lost by page | `contribution_lost_by_page` |
| Bookings and contribution by day | `contribution_by_day` |
| Bookings by card country, by payment method | `bookings_by_nationality`, `bookings_by_payment_method` |
| How many looked at a night, how many reached checkout, how many paid, by day | `look_to_sale_by_day` |
| Calendar and look-ups by day, by event, by page | `widget_looks_by_day`, `widget_looks_by_event`, `widget_looks_by_page` |
| How many abandoned checkouts left an email | `abandoned_capture_by_day` |
| Bookings that need a refund | `bookings_needing_a_refund` |
| Weekly pay | `weekly_pay` |
| Tickets per event per week, and each event's share of the week (Knockout, New Power, Petchyindee, RWS, Kiatpetch, All Star) | `tickets_by_event_by_week` |
| Whether the Club Class offer for a fully booked LEO is working: reached checkout, paid, tickets, baht given away, contribution kept | `fallback_offer_by_day` |

Visits that never start a checkout are not recorded anywhere in the database.
`widget_looks_*` counts people who opened the booking widget, which is the
nearest thing to a visit count the reports hold.

### Routine trading jobs

Close a class: set `manual_status = 'fully_booked'`. Set a real allocation: set
`total_quantity`. Limit a group: set `maximum_seats_together`. Always read the
availability view back afterwards and show him the four classes.

**Timed closings are a safety net, and he wants them used often.** Said by Jason
on 6 October 2026: he is often pulled away to other tasks, and a class that is
likely to sell out at the stadium should close on a timer so MuayTix never sells
what it does not have. His example: Club Class for the 6 October Knockout, where
he watched the stadium's seats go fast, row A (flat with the ring, so the last
row the stadium opens) was the last left, and his experience put the sell-out
between 1:30 and 2:00 pm, so Club Class closed at 1:30 pm and Ringside at 2:00 pm.

**How to do it: put it on the database's own clock, not on a reminder to me.** The
database has `pg_cron` installed. A reminder only works if this chat is running.
Schedule a one-off job in UTC (Bangkok is UTC+7, so 1:30 pm Bangkok is `30 6`),
make it set `manual_status = 'fully_booked'` for that one class on that one
night, and have it unschedule itself, e.g.
`select cron.schedule('close-club-knockout-6oct-1330bkk', '30 6 6 10 *', $$update ...; select cron.unschedule('close-club-knockout-6oct-1330bkk');$$)`.
Read `cron.job` back to show him it is active. Still set a reminder to read the
four classes back at that time. Never claim a timer needs this chat to run.

**How he sets "max seats together", and why (6 October 2026). This is judgement
on the day, not a formula.** He watches the stadium's own seat map (Ticketmelon)
by eye and decides from how fast seats are selling there. It is **not based on
MuayTix sales data**, and every event differs in speed, volume and which sections
are close to selling out. The numbers below (max 2, 1:30 pm, 2:00 pm) are one
worked example so I understand how he thinks. **Never copy them to another night,
and never suggest a group size or a closing time from sales data.** I never set a
group size by guessing. His reasoning, for Ringside on the 6 October Knockout:
- The stadium's map shows what is really left. On that day one row of 4 together
  and two groups of 3 together were left, against **9 pairs**.
- Seats go at the stadium in minutes and MuayTix does not see it happen. If a
  booking of 4 arrives after the 4 are gone, the cost is a refund, the cost of the
  refund, messages to the guest, offering other options and waiting for a reply
  while seats keep selling. Not worth the revenue of a couple of seats.
- So he sets **max 2 together**: 9 pairs means that even if 3 or 4 pairs sell
  at the stadium unseen, 5 or 6 pairs are still open to MuayTix. Safe first, then
  revenue.
- Ringside sells slower than Club Class. When Club Class goes fully booked
  guests **do not upgrade to Ringside; most simply do not go**, so closing Club
  Class early costs sales that do not come back.
- Chinese guests know the stadium well and take the best spots first, so a
  section such as Section 4 can be sold out early.
- Row A in Club Class is flat with the ring and is the last row the stadium
  opens, so it is the last Club Class stock to go.
- **LEO Section has no seat map on Ticketmelon, so he checks it another way.**
  He clicks the ticket quantity up to the maximum, which is **15**. If it reaches
  15, at least 15 are left. If it stops at 10, 8, 5 or any number below 15, the
  section is about to sell out and he generally closes it there and then. Even
  stopping at 11 he would not take the risk, because there is no map to see. LEO is
  where the locals go, so **Wednesday, Thursday and Sunday (the traditional nights)
  are the LEO demand nights, and LEO usually sells out first.** I cannot do this check;
  I remind him on a schedule, read our own counts, and close only when he says so.
  **Worked example, 6 to 7 October 2026:** at 5 pm the quantity still reached 15 for
  Wednesday's New Power. He closed LEO on a timer at 9:30 pm, before sleeping, and the
  next morning he confirmed the stadium had sold LEO out overnight (he does not know
  the hour). A traditional night's LEO can go between a 5 pm check and morning, so
  a late timer before he sleeps is the right safety net. His words: "absolutely
  right to do what we done".
- **Ringside and Club Class are checked on the seat map, one big section at a time.**
  He does not open all five Ringside sections (3 to 7). He opens one of the bigger
  ones, and if it looks healthy, stock is sitting in every section and there is no
  alarm. Said 7 October 2026 about the next day's New Power Ringside: no check
  needed, look again at the end of the day. A map that looks half empty is not
  safe on its own: a night can sell half the stadium in 24 hours, so what matters
  is how fast the map moves between, say, 3 pm the day before and 3 pm on the day.
  He does not always get it right; he does the best with what he can see.
- Most bookings are for **two seats**, so pairs are the unit that matters. When
  a class is down to its last few pairs on a same-day night, they can go in
  minutes, and **agents on the ground may buy them** to clear availability down to
  singles, which makes the pairs they hold valuable to resell in taxis and hotels
  for the hours left. Between about 12 and 3 pm is usually quiet.
- **His biggest pain point is selling a ticket MuayTix does not have**, for him
  and for the guest. The cause is that there is no real-time view of the stadium's
  seat availability. He counts the seats and pairs on Ticketmelon by eye, every
  half hour or so. He wants a way to do what his eyes do: read the seat map, count
  seats and pairs, and call the run rate. No solution yet. Any idea must respect
  Ticketmelon's terms and must not hold or touch their inventory.

---

## 7. Time

**Bangkok is UTC+7 and has no daylight saving, ever.** That is why date handling
is arithmetic, not a timezone library:

```js
var bkk = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 7 * 3600000);
```

London and New York **do** change their clocks, so any time shown in those cities
must be converted at render time with `Intl`, never typed in. A table typed in
September is wrong in November.

---

## 8. Traps that have already cost time

- **`.mtx-xx ul { margin: 0 }` is (0,1,1)** and beats a single-class `margin-top`.
  Fix by doubling the class: `.mtx-hp .mtx-hp__facts { margin-top: 36px }`.
- **A direct match beats inheritance.** `.mtx-kp__booking h2 { color:#fff }`
  matched the widget's own heading and turned a fight night's name white on
  white. Every page hosting the widget needs:
  ```css
  .mtx-xx #mtx-booking h1, .mtx-xx #mtx-booking h2,
  .mtx-xx #mtx-booking h3, .mtx-xx #mtx-booking h4 { color: inherit; text-transform: none; }
  ```
- **`width` and `height` attributes beat `aspect-ratio`.** They arrive as
  presentational hints. Always add `height: auto` or images render at full
  height.
- **A `background` shorthand on a later single-class rule wipes a hero image.**
  Do not give a hero both `__hero` and `__band`.
- **Middot separators drawn with `li + li::before` land at the start of a wrapped
  line.** Remove them below the wrap breakpoint.
- **Browsers strip the path from cross-origin referrers**, so every
  `widget_looks.page_path` is `/`. That report is meaningless. `create-checkout`
  is correct because the widget sends the path in the body.

---

## 9. This environment

- **`muaytix.com` is blocked** by the network policy. You cannot check a link,
  read the live site, or confirm anything is live. Say so rather than guessing.
- **`static.tildacdn.com` is blocked**, so images never load in renders. Grey
  boxes in a screenshot are photos, not bugs. Say that when sending one.
- **Google Fonts is blocked**, so renders do not show Barlow. Layout and spacing
  are accurate; letterforms are not.
- Chromium is pre-installed and `chromium.launch()` needs no options. (The old
  path with the version number, `/opt/pw-browsers/chromium-1194/...`, no longer
  exists as of 9 December 2026; older scripts that name it need the option removed.)
  Playwright is at `/opt/node22/lib/node_modules/playwright` and is CommonJS, so
  `import pw from '...'; const { chromium } = pw;`.
- **The Supabase migration tool cancels any migration containing `drop`** (for
  example `drop trigger if exists`), as a destructive statement. It looks like
  a failed approval click and is not: it cost three attempts on 7 October 2026.
  Leave the `drop` out when the thing is new, or send the migration in small
  pieces, which also shows which line is the cause. The plain query tool is not
  an alternative route to reach for before finding the cause.
- **`jlwopomkqeawrxlapwpc.supabase.co` is also blocked from the shell**, so a
  deployed edge function cannot be called from here. Prove the logic with the
  tests (which run the real decision code against a fake database) and by
  running the same queries through the database tool.
- Screenshots above roughly 0.5 MB fail to upload. Split tall pages in half or
  send JPEG.

---

## 10. Working method

**Look at it. Do not just measure it.**

Numeric checks pass while a page is visibly broken. A white-on-white hero, a
photo rendered three times too tall and a yellow label on white all passed every
count and were only caught by rendering the page and reading it back. Do both,
in that order of trust: render, look, then verify with numbers.

Before handing anything over:

- Render it at 1440, 1280, 860, 620 and 390px. Zero horizontal overflow.
- Read the text back out of the DOM, not out of your own source.
- Check contrast on every piece of text, not just the ones you changed.
- Grep the output file for the banned list in section 2.
- For anything time-dependent, freeze the clock and test either side of the
  boundary.

## 11. Git

- Branch: **`claude/new-agent-text-project-jyrrly`**. Never push anywhere else
  without being asked.
- No pull requests unless he explicitly asks for one.
- Commit messages explain **why**, especially for a bug: what was wrong, what a
  guest saw, and how it is prevented from returning.
- Never commit secrets. Never use live Stripe credentials.

---

## 12. Notes worth reading

`agent-tix/notes/stadium-availability-feed.md` is **the biggest problem in the
business** (real-time stadium availability) and what it costs: read it before
suggesting anything about VIP, group sizes or timed closings.

`agent-tix/notes/` holds older working notes. **`current-state.md` describes the
previous system** (the `muaytix-stripe-elements` project and nine edge functions)
and is historical, not current. The current system is section 6 above.

---

## 13. Facts Jason has stated. Never ask him these again.

Recorded on 3 October 2026, in his words. They are facts about the business and
the stadium, not copy. They can be used on any page.

- **The stadium is air-conditioned.** It is a modern arena in the middle of
  Bangkok, the hottest place on earth across a year.
- **Instant confirmation.** The minute a guest pays, they get instant
  confirmation of their payment and their booking.
- **Pre-booked, guaranteed tickets.** MuayTix secures its allocation in advance
  of a sell-out, for last-minute bookings. That is why an event can show sold
  out at the stadium while MuayTix still has tickets. The tickets it holds are
  guaranteed, pre-booked and waiting to go. **Narrowed 22 October 2026: this is
  true of RWS Saturdays only.** On other nights nothing is pre-booked, so do not
  put "pre-booked" or "guaranteed allocation" wording on a non-RWS page.
- **When tickets arrive: "within 24 hours" (Jason, 8 November 2026).** The thank-you page says
  "Your tickets will arrive within 24 hours." and nothing else about timing: no "usually much sooner", no
  dispatch times, no date. Reason: a fixed line gives the team a buffer (tickets may need an extra release from
  the stadium) and takes pressure off. A timed promise ("in the next hour") is one the team cannot always keep.
  Same-day guests may still worry; he knows and has accepted it. He is close to pulling out of the last-minute
  market because of the WhatsApp load it causes. Do not add dispatch times unless he asks.
- **Live traditional music plays during the fights (Jason, 25 December 2026, confirmed).** Usable on any page. Also on 25 December he said the "Your tickets will arrive within 24 hours" line stays on every page as it is, including same-day pages, and he does not want it reopened.
- **Face value.** No markups and no booking fees.
- **Every RWS card has seven bouts.** Do not ask how many fights there are, and
  do not name or count fights on an event page unless he asks for it. Guests do
  not book on the number or order of the fights, and the fight card lives on its
  own page.
- **First bell is 7:10 pm for RWS, doors 6:00 pm, finishing around 10:00 pm.**
- **"Official" and "limited".** "Limited" is banned in section 2, but on 3 October
  2026 he said to leave it in the RWS Knocktoberfest page copy because no advertising
  (Google, Facebook) is running at the moment. If ads start again, ask first.
  "Official" is now permitted everywhere (11 October 2026, see section 2).
- **"Best available seats are allocated in your chosen section at the time of
  booking."** Said on 4 October 2026: it hurts conversion. Removed from the
  Knockout schedule page. Do not put it on any page, in any form, unless he
  authorises it for that page. It came from copy he supplied in a brief, so if a
  brief contains it again, say so in one sentence and ask before building it in.
- **Seat class card copy, decided 5 October 2026.** Do not flag these again:
  - **"General admission" stays on Third Class.** It is deliberate. Third Class
    has an image problem because of its name, and "general admission" is what
    Wimbledon and the rest of the world call a ticket like it.
  - **"Assigned seating" stays on the Club Class and Ringside cards.** A guest
    may ask which seat they get. He will deal with that in a later widget
    update, not in the copy.
  - **"Opens when the other classes are close to full" stays on Third Class.**
    Guests may know that. What must never be shown is a ticket count above four
    left, because that tells competitors how many tickets are being sold. That
    is the only reason stock is hidden. Telling guests a class is nearly full is
    not the same thing and is allowed.
  - **"About 55% of MuayTix guests book Club Class."** His own wording for the
    same fact as "55 per cent of bookings". Use either.
- **The stadium watcher's source is updated by hand (Jason, 29 November 2026).** The stadium sheet it reads is
  not automated; a person updates it. So a Stop Sale can reach us late or never (a LEO sale slipped in on 28 Nov for
  12 Dec because of it). Never call the watcher live or real time, and when a class matters, say what the watcher last
  saw and when, not that the stadium "has not stopped sale".
- **The stadium's LEO safety net (Jason, 2 December 2026).** The stadium closes LEO by itself out of hours after a surge
  (about 250 sold of roughly 300), checks the number, and often reopens it with more tickets. The hand-updated sheet and
  the watcher never show this. Do not read a LEO closure on Ticketmelon as final, and never rely on the watcher for it.
- **How MuayTix seats guests, and the headline planned around it. Said by Jason
  on 5 October 2026. A plan, not yet authorised for any page.**
  - **Seat selection by the guest has been tried and went badly.** Some guests
    never answer the email or the WhatsApp, which leaves the booking stuck, and
    some do not want to choose at all. It is not offered now.
  - **Guests choose badly from a seat map.** Row A is shut because it is level
    with the ring. B is the first row they can see, so the first guest books it
    (the pop concert habit of sitting at the front), the next books beside
    them, and the rows fill in a line. Rajadamnern is the inverse of that habit:
    the company's view is that **row D and above is the best viewing level.**
    Nine in ten guests who have not been before end up in seats that are fine
    but not the best. The stadium gives no help beyond a seat map.
  - **What MuayTix does instead.** The team books the best seats available at the
    time of booking, using local knowledge, because they are in the stadium every
    week. They do not take the next free seat in row B: they go straight to row D
    and above, and leave B and C untouched even when they are free (December
    bookings are an example).
  - **The planned headline:** a guarantee that the team books the guest the best
    seats available at the time of booking. It is meant as one big message, not a
    line slotted into every part of the widget. Until he authorises it for a
    page, the standing rule above still holds: do not put any version of it on a
    page, and if a brief contains it, say so in one sentence and ask first.
    He confirmed the same day that it is **not to go into any copy for now**: it
    is a separate piece of work, one of the company's pillars, meant to go out as
    a headline (hero, social media) and not be written into a widget. A possible
    later home he named is an explanatory image in a class's photo slider, which
    already takes any image, so that needs no build.
- **How stock is bought, and why a sold-out night is not lost sales. Said by
  Jason on 5 October 2026.**
  - **RWS tickets are all pre-bought**, in all four classes, forecast from past
    performance and the season. RWS sells out at the stadium about two weeks
    before the night, so the tickets for 5 October were bought around 20
    September. Stadium sell-out timing: Club Class about two weeks before, Ringside
    about 10 days, LEO about a week. Third Class is bought in the week of the
    event.
  - **MuayTix is the pressure valve when the stadium has nothing.** Buying too
    many is a real write-off: it has written off 1,000 and 1,800 pounds of
    tickets before. So pre-buying is deliberately cautious, and **selling out
    early is the goal, not a problem.**
  - **Guests who arrive for a sold-out RWS night and cannot buy are expected and
    accepted.** MuayTix will not buy more to serve them: it risks the stadium's
    goodwill and defeats the plan. **Never present RWS sold-out looks as lost
    demand to act on, and never suggest buying more RWS tickets.**
  - **The business aim is to sell more on the other nights, not fewer on RWS.**
    RWS sales are at a level he is comfortable with and must not be cut. The
    Saturday share (68 to 71 per cent of sales, 63.7 per cent of tickets in the
    28 days to 5 October) should fall on its own as the other nights grow. So
    the number to watch is **tickets sold for non-RWS nights**, not the Saturday
    share, and never frame a report as reducing RWS.
  - Note: section 6 says Ringside is not held. That is true for the ordinary
    nights. For RWS, Jason says all classes including Ringside are pre-bought.
- **RWS ticket numbers: the mistake of 6 October 2026, and the rule it made.**
  Jason: "The numbers we give you of tickets on RWS days are factual numbers of
  tickets. That's tickets in hand that we've pre-bought and that is it. Once
  they've sold, it goes to fully booked no matter what. You don't make mistakes
  on these ones ever." He checks them against the invoice, the Drive and the
  bookings, and has done every week for 51 weeks.
  - **What happened.** RWS Saturday 10 October, LEO Section: he told me in this
    chat at 6:07 am Bangkok on 5 October that there were **10 LEO tickets**. The
    database held 25. I had just read that night's statuses and did not compare
    the count with what he had said. All 10 were sold by 3:36 am on 6 October.
    At 11:32 am a 3-ticket order was taken for tickets that did not exist. Three
    guests had to be moved to another class, and Jason had to ask the stadium
    for more tickets four days before the biggest night of the year.
  - **What it cost.** The operation stopped while the stadium was asked for 3
    more LEO tickets. The stadium could not release any for Saturday, so the
    three guests, already on their way from London, had to be told their LEO
    tickets could not be honoured and be moved to Third Class. (Jason, 6 October
    2026. A commission of about 900 Thai baht would have been paid had the
    stadium helped.)
  - **What I could not establish:** who entered 25, or when. The database keeps
    no history of ticket counts, and I could not see the earlier chat where he
    says he gave the number. That is no defence: the count was mine to check.
  - **What it means.** The three rules in section 6 apply to every RWS night,
    every time. Show counts, check them against what he has said, write each
    number into `agent-tix/notes/rws-allocations.md`, and never trust 25 / 40 /
    25. He has told me he does not trust me with the numbers now: earn it back
    by never being the reason one is wrong.
  - **Standing instruction, 6 October 2026, lifted 11 October 2026:** every RWS
    seat class for 17, 24 and 31 October had been closed until he gave real
    counts. On 11 October he gave the real counts for 17 October (Ringside 0,
    Club Class 1, LEO 30, Third Class 50, opened) and told me to set 24 October
    onwards at 25 each for Ringside, Club Class and LEO with Third Class
    unopened. Those 25s are his working numbers, **not counted stock**: replace
    them the moment he gives real counts, and say so whenever they are shown.
- **Why the late-booking price ladder exists (Jason, 4 December 2026).** It is not only to make extra money. A guest who books in advance (with MuayTix or anyone else) should not pay the same as one who books last minute, as with airlines and hotels. MuayTix takes the risk of pre-buying tickets for a last-minute market it knows is coming (guests flying into Bangkok that night), and it is the only seller of those tickets, so it charges a premium to cover the risk of unsold stock. Advance bookers cost no operations time: they book and are never heard from again. Late bookers do (4 Dec example: a guest emailed and sent a WhatsApp asking for a refund because a friend had bought the same tickets). The Third Class ladder for RWS Sat 5 Dec ran GBP 26, 27, 28, 29 on 1 to 4 Dec (list price 25); extra over list on the 64 tickets sold to 4 Dec afternoon was about GBP 183.
