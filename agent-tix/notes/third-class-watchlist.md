# Third Class watch list: non-RWS nights where seats stop early (Jason, 3 December 2026)

Idea (Jason): when Ringside or Club Class gets a stadium Stop Sale weeks ahead on an ordinary night, demand for Third Class
will be big and that night is a candidate to stock up on. Whether and how many to buy is his call; I only keep the list.
Source: the stadium's hand-updated sheet, so "first seen" is when the sheet showed it, not when the stadium really closed.

## On the list at 3 Dec 2026 (stop seen 3 or more weeks ahead)

| Night | Event | Stopped on the sheet (days ahead when first seen) | Our Third Class now |
|---|---|---|---|
| Mon 21 Dec | Knockout | Ringside (33) | closed, not released, 50* |
| Fri 25 Dec | Knockout | Ringside (31) | **on sale**, 50*, 0 sold |
| Mon 28 Dec | All Star | Ringside (40), Club (25, seen 3 Dec) | closed, not released, 50* |
| Tue 29 Dec | Knockout | Ringside (41), Club (26, seen 3 Dec) | closed, not released, 50* |
| Wed 30 Dec | New Power | Ringside (52), Club (29) | closed, not released, 50* |

*working number, not stock. The stadium has not opened Third Class on the closed nights.

Watch for: Club Class or Ringside stops 3+ weeks out on any other ordinary night, and Third Class opening on these nights.

## Jason's reasoning (3 December 2026), for the record
- If LEO sells out 2 or more weeks before an ordinary night, Third Class is the only class left and is very likely to sell out too. Early Club Class and Ringside stops on their own are a weaker signal.
- Kiatpetch Sundays are the other pattern: Third Class has sold out on the Sunday morning for the last two Sundays, leaving a full day with nothing to sell. About 150 people came to the Kiatpetch page last Sunday, many looking for tickets. 10 Third Class bought for Sun 6 Dec, to be reviewed nearer the night. He would not buy 100, 70 or even 50 for Kiatpetch.
- For the late-December nights (27, 28, 29 Dec) he expects Third Class to sell out about a week before the night.
- Asked: a watcher alert when Club Class, Ringside or LEO stop 2+ weeks ahead on an ordinary night. NOT built yet: it changes the live watcher, and the rule needs his yes.

## Alert built (3 December 2026, Jason approved)
Migration 0060: a Pushover alert titled "Third Class watch" when LEO gets a stadium Stop Sale 14 or more days before an ordinary (non-RWS) night. It names the night, the days out, and whether Ringside and Club Class are stopped on the sheet. Second trigger `pushover_third_class_watch` beside the existing one; changes no counts or statuses. Off switch: alter table public.stadium_changes disable trigger pushover_third_class_watch; Not tested with a real alert, only read back; it fires the next time the watcher sees a qualifying LEO stop.
