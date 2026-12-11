# Whole-site pause (Jason, 14 November 2026, 16:26 Bangkok)

Jason asked for all bookings on the website to be blocked and sent to the stadium's own site.

## What was done (read back from the database)

- Every class on every night from 14 Nov 2026 onwards (138 nights, 552 class rows) set to `booking_closed`.
- Every one of those nights given `divert_url = https://rajadamnern.com/tickets/` (no note, so the standard wording shows).
- Read back: 0 class rows still buyable, 0 nights without the link.
- Nothing was deleted. Before the change, each class's old `manual_status` and each night's old divert link and note were saved
  in the table `site_pause_backup` (taken 14 Nov 2026 about 16:26 Bangkok; service role only).

## What a guest sees

Choosing a night shows "Booking closed with us" and a button to the stadium's page. The calendar itself still lists the nights.
**Not checked on the live site** (muaytix.com cannot be reached from here).

## What is NOT blocked

- Checkouts already started: a guest on Stripe's page can still pay for up to 31 minutes after starting.
- Stripe sessions and payment links made by hand: the VIP ones for 29 Dec (Panoramic and Couple Suite) and 2 Jan, until they expire.
- The stadium watcher cannot undo this: it only reopens a class it closed itself, and only from Fully booked, and Third Class
  opening keeps any pause (migration 0049). It will log changes but not reopen anything.

## How to undo

Do it only on Jason's word, and for the nights he names. A blind restore of everything would overwrite counts and statuses
changed after 14 Nov 16:26. The old values are in `site_pause_backup`:

```sql
-- statuses (kind 'class'):
update public.event_ticket_classes etc set manual_status = b.manual_status
  from public.site_pause_backup b where b.kind = 'class' and b.event_ticket_class_id = etc.id;
-- divert link and note (kind 'event'):
update public.events e set divert_url = b.divert_url, divert_note = b.divert_note
  from public.site_pause_backup b where b.kind = 'event' and b.event_id = e.id;
```
Add `and etc.event_id in (...)` to limit it to chosen nights, then read the four classes back for each.

## Reopened since the pause

- 14 Nov 2026 ~16:35 Bangkok: RWS Sat 21 Nov, Third Class (Jason). Status restored from the backup (open). Read back: 34 total, 6 sold, 28 left, Available. The other three classes that night and the night's stadium link were left as the pause set them (Ringside shows Booking closed; Club Class and LEO are sold out and show Fully booked).
- 14 Nov 2026 ~16:40 Bangkok: RWS Sat 28 Nov, Third Class and LEO Section (Jason). Statuses restored from the backup (open). Read back: Third Class 10 total, 0 sold, 10 left; LEO 26 total, 19 sold, 7 left (12 left when Jason confirmed it on 12 Nov; three bookings since, 5 tickets). Club Class sold out (shows Fully booked); Ringside still shows Booking closed from the pause.
- 14 Nov 2026 ~16:45 Bangkok: RWS Sat 5 Dec, Ringside and LEO Section (Jason). Statuses restored from the backup (open). Read back: Ringside 9 total, 3 sold, 6 left; LEO 35 total, 7 sold, 28 left. **LEO 35 is still the unchecked figure: Jason said on 12 Nov he would check Ticketmelon (the 25 plus 10 may have been 25 in all) and has not come back with the answer.** Club Class and Third Class for 5 Dec remain paused.

## Pause lifted (Jason, 16 November 2026, about 07:45 Bangkok)

- All 552 class rows and 138 nights restored from `site_pause_backup`: old statuses back, stadium links removed. Read back: 0 future nights still diverted, 130 classes on sale, 281 still Booking closed (the 2027 nights paused before the pause, awaiting pricing).
- **Stop Sales that happened during the pause were re-applied.** The watcher had logged them as "already paused, left as is", so a plain restore would have left those classes open against a stadium Stop Sale. 12 classes closed as Fully booked and logged as automation closes (so a stadium reopening will undo them): 16 Nov LEO; 17 Nov Ringside, Club, LEO; 18 Nov Ringside, Club, LEO; 19 Nov Ringside, Club; 20 Nov LEO; 22 Nov Ringside, Club. Held-list classes were left open, as the watcher does.
- Third Class opened by the stadium during the pause (16, 17, 18, 19, 22 Nov) is now open at the 50 working number.
- The backup table is kept in case it is needed again.

## Second pause (Jason, 23 November 2026, about 11:00 Bangkok)

Jason: "put the redirects on all bookings... redirect them into the Stadium website".
- Every class on every night from 23 Nov 2026 onwards (129 nights, 516 class rows) set to `booking_closed`; each night given `divert_url = https://rajadamnern.com/tickets/`. Read back: 0 classes still buyable, 129 of 129 nights with the link.
- Fresh backup of the old statuses and links is in `site_pause_backup` (taken 23 Nov). The first pause's backup is kept as `site_pause_backup_14nov`. The undo SQL above works on the new backup unchanged.
- Not blocked: checkouts already started (31 minutes) and the hand-made Stripe link for 4 Third Class, Kiatpetch 22 Nov (expires 17:00 Bangkok).
- The timer `close-club-allstar-30nov-1700bkk` is still set; it would change Club Class 30 Nov from Booking closed to Fully booked at 17:00.
- On lifting: re-apply any stadium Stop Sale the watcher logged as "already paused" during this pause (see the 16 Nov note), or those classes reopen against a Stop Sale.
- 23 Nov 2026 ~11:15 Bangkok: RWS Sat 28 Nov (all classes) and Sat 5 Dec (Club, LEO, Ringside) reopened by Jason; statuses restored from the 23 Nov backup and the stadium link removed from both nights. 5 Dec Third Class deliberately left Booking closed (working number 50, no real count). Other nights still paused.

## Second pause lifted (Jason, 25 November 2026, about 22:35 Bangkok)

- Restored from the 23 Nov backup, only for classes still marked Booking closed on nights from 25 Nov onwards (139 class rows). Classes changed since the backup (28 Nov and 5 Dec reopened, Club Class 30 Nov closed by its timer) were left as they were. Stadium link removed from every night from 25 Nov. Read back: 0 future nights diverted, 102 classes on sale, 360 still Booking closed (the 2027 nights awaiting pricing, as before). 6 past nights keep the link, which does nothing.
- Stadium cross-check: the watcher logged Stop Sales as "already paused" during the pause for 25 Nov Ringside and Club (night over), 30 Nov Ringside and Club (both closed anyway) and **25 Dec Ringside**. 25 Dec Ringside re-applied as Fully booked (logged as an automation close). Then compared the stadium's latest snapshot with ours for every future night: the only classes open against a stadium Stop Sale are 28 Nov Third Class, 5 Dec LEO and Ringside and 12 Dec Club Class, all on the held list on purpose.

- 30 Nov 2026 ~08:25 Bangkok: Mon 30 Nov (All Star) Third Class set to Booking closed and the night given divert_url https://rajadamnern.com/tickets/ (Jason: "redirect Third Class for today only into the stadium ticket page"). Ringside, Club and LEO were already Fully booked, so nothing on the night is buyable and guests see "Booking closed with us" with the stadium button. Undo: Third Class manual_status back to NULL (it was open, 50 working number, 0 sold) and divert_url / divert_note back to NULL for that night.

- 4 Dec 2026 ~05:55 UK (12:55 Bangkok): Fri 4 Dec Knockout (7pm) closed for today and redirected (Jason: "close sale for today please and redirect to the stadium page"). Third Class set to Booking closed and the night given divert_url https://rajadamnern.com/tickets/. Ringside, Club and LEO were already Fully booked, 0 sold on all four. Read back through the availability view: all four classes closed. Undo: Third Class manual_status back to NULL (it was open, 50 working number, 0 sold) and divert_url back to NULL for that night. Not checked on the live site.

## Third pause: stadium sheet stopped updating (Jason, 6 December 2026, about 18:05 Bangkok)

Why: no Stop Sale had come through for about 78 hours in high season. The watcher itself was healthy (it ran every 3 minutes with no errors, the sheet stamp was current), but the stadium sheet's own change log had no new entry since 11:21 Bangkok on Thu 3 Dec (read by fetching the sheet and parsing it with the watcher's own parser). So the data feed from the sheet stopped, not our reading of it. Cause not known; the sheet is updated by hand (Jason, 29 Nov), so a guess is that nobody is updating it. Jason had reported the watcher problem to the stadium on 4 Dec. Pushover itself works (errors and bookings reach his phone); it was silent because no changes were logged.

What was done (read back): every class that was buyable on a night from 6 Dec onwards, 62 classes, set to `booking_closed` (no stadium link, Jason did not ask for one). Read back for nights from 6 Dec: 0 available or limited; 352 Booking closed, 90 closed (Third Class not opened by the stadium), 22 Fully booked. Classes that were already Fully booked, Booking closed or not released were not touched. This includes stock Jason holds himself (for example RWS Sat 12 Dec Third Class, 40 physical tickets): he said every class. No timers were scheduled that could reopen anything.

Undo list: the 62 rows are saved in `site_pause_backup` with `kind = 'class_6dec'` (their old `manual_status` is in that table; all were buyable before). To reopen chosen nights only, and only on Jason's word after the stadium's real position is known:

```sql
update public.event_ticket_classes etc set manual_status = b.manual_status
  from public.site_pause_backup b
 where b.kind = 'class_6dec' and b.event_ticket_class_id = etc.id
   and etc.event_id in (...);  -- the nights he names
```
Read the four classes back for each night afterwards. A blind restore of all 62 would reopen classes the stadium may have stopped since 3 Dec.

Not blocked: checkouts already started (31 minutes), and any hand-made Stripe link still open.

- 6 Dec 2026 ~18:30 Bangkok: Jason: "open 3rd class for Monday 7th to Sunday 13th December and close all other classes on each of the 7 days as fully booked". Read back: on each of the 7 nights Ringside, Club Class and LEO Section show Fully booked (21 rows set), and Third Class shows Available (7 rows opened). Third Class on Mon 7, Tue 8, Wed 9 and Thu 10 had `release_status` = not_released (the stadium had not opened it on our data) and now read `released`; Fri 11, Sat 12 and Sun 13 were only closed by the 6 Dec pause and were reopened (manual_status back to null). Third Class counts: 50 working number on Mon to Fri and Sun (0 sold); Sat 12 RWS is 5 sold of 40 (35 left, Jason's physical tickets). Undo for Mon 7 to Thu 10 Third Class: set `release_status` back to 'not_released'. The old statuses of the other rows are in `site_pause_backup`, kind `class_6dec`. Not checked on the live site.

- 6 Dec 2026 ~18:40 Bangkok: Jason: open Ringside, Club Class and LEO for Mon 14 Dec (Knockout). Restored from the 6 Dec backup (kind class_6dec): all three back to open (manual_status null). Third Class for 14 Dec untouched (not released). Opened on Jason's word while the stadium sheet is still not updating, so these three are on sale without a current stadium check.
- 6 Dec 2026 ~18:45 Bangkok: Jason: same for Tue 15 Dec. Ringside, Club Class and LEO restored from the 6 Dec backup (kind class_6dec) to open (manual_status null). Third Class untouched. On sale while the stadium sheet is still not updating, so no current stadium check behind them.
- 6 Dec 2026 ~18:50 Bangkok: Jason: same for Wed 16 Dec. Ringside, Club Class and LEO restored from the 6 Dec backup (kind class_6dec) to open (manual_status null). Third Class untouched. On sale while the stadium sheet is still not updating, so no current stadium check behind them.
- 6 Dec 2026 ~18:55 Bangkok: Jason: same for Thu 17 Dec. Ringside, Club Class and LEO restored from the 6 Dec backup (kind class_6dec) to open (manual_status null). Third Class untouched. On sale while the stadium sheet is still not updating, so no current stadium check behind them.
- 6 Dec 2026 ~19:00 Bangkok: Jason: same for Fri 18 Dec and open Third Class. All four classes restored from the 6 Dec backup (kind class_6dec) to open (manual_status null). Third Class was already released on our data and was only closed by the pause, so no release change was needed (50 working number, 0 sold). On sale while the stadium sheet is still not updating, so no current stadium check behind them.
- 6 Dec 2026 ~20:35 Bangkok (13:35 UK): Jason: timer on Ringside for Fri 18 Dec (Knockout, class row 9bbae022) for 11:00 UK tomorrow (Mon 7 Dec, 18:00 Bangkok). Database job close-ringside-knockout-18dec-1100uk-7dec (cron 0 11 7 12 *, UTC = UK in December) sets manual_status to fully_booked and removes itself. Read back from cron.job: active. Reminder set to read it back at 11:05 UK. Until then Ringside 18 Dec is open (3 sold of a working 25).
- 6 Dec 2026 ~21:00 Bangkok (14:00 UK): Jason: Sun 20 Dec (Kiatpetch): Ringside Fully booked; Club Class, LEO and Third Class open. Done from the 6 Dec pause state (all four were only closed by the pause): Ringside manual_status fully_booked, the other three null. Read back: Ringside Fully booked; Club Class, LEO and Third Class Available at the existing working numbers 25, 25 and 50 (0 sold). He also said "set club class to the default of 50"; the Club Class default on ordinary nights is 25 (50 is the Third Class default), so that number was NOT changed, and Jason was asked which he meant. On sale while the stadium sheet is still not updating.
- 6 Dec 2026 ~21:10 Bangkok (14:10 UK): Jason: Mon 21 Dec (Knockout): Ringside Fully booked, Club Class and LEO open, Third Class closed. Club Class and LEO restored from the 6 Dec backup (kind class_6dec) to open (manual_status null). Ringside was already Fully booked; Third Class was already closed (not released by the stadium on our data). Not checked on the live site; on sale while the stadium sheet is still not updating.
- 6 Dec 2026 ~21:15 Bangkok (14:15 UK): Jason: same for Tue 22 Dec (Knockout): Ringside Fully booked, Club Class and LEO open, Third Class closed. Ringside set to fully_booked; Club Class and LEO restored from the 6 Dec backup (kind class_6dec) to open (manual_status null). Third Class was already closed (not released by the stadium on our data). On sale while the stadium sheet is still not updating.
- 7 Dec 2026 ~14:15 Bangkok: Mon 7 Dec Knockout, Third Class closed and the night redirected (Jason: "redirect third class for today only... close it on the website, but redirect it into the stadium tickets page"). Third Class manual_status set to booking_closed (it was open, released on 6 Dec, 50 working number, 0 sold) and the night given divert_url https://rajadamnern.com/tickets/. Ringside, Club Class and LEO were already Fully booked, so nothing on the night is buyable and guests see the stadium button. Read back through the availability view. Not checked on the live site. Undo: Third Class manual_status back to NULL and divert_url back to NULL for that night.
- 7 Dec 2026 ~14:20 Bangkok: Jason: LEO back on sale for Thu 10 and Fri 11 Dec, Club Class back on sale for Fri 11 Dec. manual_status set from fully_booked to null on those three rows (they had been closed by hand on 6 Dec). The stadium sheet showed all three as open (A), rows updated 01:27 UK on 7 Dec. Read back through the availability view. On sale on the strength of a sheet that has only just started updating again.
- 7 Dec 2026 11:06 UK (18:06 Bangkok), read back: Ringside for Fri 18 Dec (Knockout) shows Fully booked (manual_status fully_booked, 3 sold of a working 25, 0 held). The timer close-ringside-knockout-18dec-1100uk-7dec ran at 11:00 UK and removed itself from cron.job.
- 8 Dec 2026 ~16:40 Bangkok: Tue 8 Dec Knockout, Third Class closed and the night redirected (Jason: "divert third class tickets for today to the stadium page"). Third Class manual_status set to booking_closed (it was open, 10 sold of a working 50) and the night given divert_url https://rajadamnern.com/tickets/. Ringside, Club Class and LEO were already Fully booked, so nothing on the night is buyable and guests see the stadium button. Read back through the availability view. Not checked on the live site. Undo: Third Class manual_status back to NULL and divert_url back to NULL for that night.
- 8 Dec 2026 ~16:50 Bangkok: Jason: close LEO Section for Thu 10 Dec (Petchyindee) as fully booked. manual_status set to fully_booked (it had been put back on sale on 7 Dec). Read back through the availability view. Undo: manual_status back to NULL.
- 8 Dec 2026 ~16:55 Bangkok: Jason: close Club Class for Fri 11 Dec (Knockout) as fully booked. manual_status set to fully_booked (it had been put back on sale on 7 Dec). Read back through the availability view. Undo: manual_status back to NULL.
- 8 Dec 2026 ~17:00 Bangkok: Jason: open Club Class for Sun 13 Dec (Kiatpetch) as available. manual_status set from fully_booked to null. The stadium sheet showed Club Class as open (A), row updated 01:27 UK on 7 Dec. Read back through the availability view. Seat-map check is Jason's; the sheet is only just updating again.
- 9 Dec 2026 ~12:20 Bangkok: Jason: close Ringside, Club Class and LEO if open for every night this week through Sun 13 Dec (Wed 9 to Sun 13), leave only Third Class open. Only two were open and were set to fully_booked: LEO Fri 11 Dec and Club Class Sun 13 Dec. The other 13 were already Fully booked. Third Class left open on all five nights (Wed 9 0 of 50, Thu 10 3 of 50, Fri 11 0 of 50, Sat 12 RWS 11 of 80, Sun 13 0 of 50 sold). Read back through the availability view. Undo for those two: manual_status back to NULL.
- 9 Dec 2026 ~12:25 Bangkok (05:25 UK): Jason: reopen LEO for Fri 11 Dec with a closing timer at 12:00 UK today, and reopen Club Class for Sun 13 Dec with a closing timer at 00:00 UK tonight. Both manual_status set to null (open, 0 sold of a working 25 each). Database jobs close-leo-knockout-11dec-1200uk-9dec (cron 0 12 9 12 *, 19:00 Bangkok today) and close-club-kiatpetch-13dec-0000uk-10dec (cron 0 0 10 12 *, 07:00 Bangkok Thu 10 Dec) each set fully_booked on that one class and remove themselves. Read back from cron.job: both active; both classes shown Available. Reminders set to read each back at 12:05 UK and 00:05 UK. The 25s are working numbers, not stock; the stadium sheet is not updating.
- 9 Dec 2026 ~16:20 Bangkok: Jason: close Third Class for today (Wed 9 Dec, New Power) as fully booked. manual_status set to fully_booked (it was Available, 0 of 50 sold at the earlier read). Read back through the availability view: all four classes Fully booked. Undo: manual_status back to NULL.
- 9 Dec 2026 ~15:40 UK (22:40 Bangkok): Jason: leave Club Class for Sun 13 Dec (Kiatpetch) running with a closing timer at midnight tonight UK. The timer set at 05:25 UK today (close-club-kiatpetch-13dec-0000uk-10dec, cron 0 0 10 12 *, active) already does this, so nothing changed. Club Class reads Available, 0 of a working 25 sold in our database. Jason's own stadium seat-map count at 15:38 UK: 34 Club Class seats left (a stadium count, not ours); he will compare at midnight. Ringside and LEO Fully booked, Third Class Available 0 of 50.
- 10 Dec 2026 ~07:20 UK (14:20 Bangkok): Jason: "leave it open for another 45 minutes, then close third class on our website and redirect visitors into the stadium tickets page, only for today" (Thu 10 Dec Petchyindee, starts 11:00 UK). Jason said it was 8:00 UK; the database clock read 07:17 UK, so the close was set at 08:45 UK as he said (move it if he meant 45 minutes from the real now). Database job `divert-third-petchyindee-10dec-0845uk` (cron `45 8 10 12 *`, active, removes itself) sets Third Class (class row 2e063e0b-3a52-4452-8d7e-6c202fc896c6) to booking_closed and the night's divert_url to https://rajadamnern.com/tickets/. At the time of setting: Third Class Available, 5 of 50 sold; Ringside, Club Class and LEO already Fully booked. Undo before it runs: `select cron.unschedule('divert-third-petchyindee-10dec-0845uk')`. Undo after: Third Class manual_status back to NULL and divert_url back to NULL for that night.
- 10 Dec 2026 ~07:18 UK: correction to the entry above: Jason said the 8:00 was a slip, it was 07:17 UK and he wants the redirect at 08:00 UK. The 08:45 job was removed and replaced by `divert-third-petchyindee-10dec-0800uk` (cron `0 8 10 12 *`, active, removes itself): same two changes (Third Class booking_closed, night divert_url https://rajadamnern.com/tickets/). Read-back reminder moved to 08:05 UK. Undo before it runs: `select cron.unschedule('divert-third-petchyindee-10dec-0800uk')`; after: Third Class manual_status back to NULL and divert_url back to NULL for that night.
- 11 Dec 2026 ~08:45 UK (15:45 Bangkok): Fri 11 Dec Knockout closed for today and redirected (Jason: "divert third class for today, Friday the 11th, into the stadium tickets page"). Third Class (class row f98f6250-7727-4d03-8acf-4383d7f631e2) set to booking_closed and the night (events row 248faccd-ce1d-4fd0-aebe-c20af81b9945) given divert_url https://rajadamnern.com/tickets/. Before: Third Class Available, 1 of 50 sold; Ringside, Club Class, LEO already Fully booked. Read back through the availability view. Undo: Third Class manual_status back to NULL and divert_url back to NULL for that night. Not checked on the live site.
- 11 Dec 2026 ~23:30 UK (06:30 Bangkok 12 Dec): Mon 14 Dec Knockout, Jason: "close Ringside, Club Class and LEO for Monday, and open Third Class". Ringside, Club Class and LEO set to fully_booked (they were open: Ringside 0 of 25, Club 5 of 25, LEO 0 of 25 sold; 25s are working numbers). Third Class opened: release_status not_released -> released, manual_status stays NULL, total stays the standard 50 working number, 0 sold. Read back through the availability view. Undo: Ringside/Club/LEO manual_status back to NULL; Third Class release_status back to not_released.
- 11 Dec 2026 ~23:26 UK: Mon 14 Dec Knockout, Jason: "close Third Class and open LEO Section, and put a timer on LEO for 6 a.m. tomorrow morning" (taken as 06:00 UK Sat 12 Dec; the timer means closed). Third Class (class row ee1f5595-34f7-4177-a7b6-299b30338ac8) set to fully_booked (it had just been opened at the 50 working number, 0 sold). LEO Section (class row b8c85b0d-8ba6-4e64-87f1-ade87011b1d3) manual_status set to NULL: Available, 0 of 25 (working number). Database job `close-leo-knockout-14dec-0600uk-12dec` (cron `0 6 12 12 *`, active, removes itself) sets LEO back to fully_booked at 06:00 UK. Ringside and Club Class stay Fully booked (Club 5 sold). Read back through the availability view. Reminder set to read back at 06:05 UK. Undo: Third Class manual_status back to NULL; unschedule the job and/or set LEO to fully_booked.
- 11 Dec 2026 ~23:30 UK: correction, Mon 14 Dec Knockout Third Class (class row ee1f5595-34f7-4177-a7b6-299b30338ac8): Jason: "should not be marked as fully booked, it should just not be open yet." Put back to how it was before the 23:24 opening: release_status not_released, manual_status NULL (shows Closed, with the stadium-opens-it explanation). Read back through the availability view. My mistake: I read "close Third Class" as Fully booked; for Third Class that was not what he meant.
