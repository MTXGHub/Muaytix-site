# New RWS Saturday prices in GBP (Jason, 20 December 2026)

**STORED ONLY. NOT APPLIED to the database.** Jason: "If you can store these for the moment, please." Do not change any
price until he says which Saturdays and when.

Jason's words: pricing is the same for the six nights Sunday to Friday (no change). These are for **RWS (Saturday) only**.

| Class | Converted figure (GBP) | Rounded up price (GBP) |
|---|---|---|
| Third Class | 27.46 | **28** |
| LEO Section | 41.19 | **42** |
| Club Class | 57.21 | **58** |
| Ringside | 80.09 | **81** |
| Presidential box seat | 102.98 | **105** |
| Couple suite | 205.96 | **210** |
| RWS Panoramic balcony | 228.84 | **230** |

Notes
- The converted figures are Jason's (worked out from the stadium's baht prices and rounded up to a whole pound or a neat figure by him). I have not re-derived them.
- Not given: which Saturdays they start on, and whether they replace the Third Class late-booking ladder.
- Presidential box seat, couple suite and Panoramic balcony are not classes in the database yet (presidential box seats were mentioned for 26 Dec, to be added but not on sale). Nothing to apply for those until the classes exist.
- For reference, the live RWS GBP prices on 19 Dec were Ringside 57, Club Class 41, LEO 35, Third Class 30 (ladder). 26 Dec: Ringside 85, Club Class 56, LEO 50, Third Class 40.

---

# New Sunday to Friday prices in GBP (Jason, 20 December 2026)

**STORED ONLY. NOT APPLIED.** Sent straight after the RWS Saturday list above.

| Class | Converted figure (GBP) | Rounded price as Jason wrote it | Current standing price (GBP) |
|---|---|---|---|
| Third Class | 22.88 | **23** | 25 |
| LEO Section | 34.33 | **35** | 35 |
| Club Class | 41.19 | **42** | 41 |
| Ringside | 57.21 | **58** | 57 |
| Presidential box seat | 80.09 | **81** | not a class yet |
| Couple suite | 205.96 | **206** | not a class yet |
| Panoramic balcony | 102.98 | **"205" as typed** | not a class yet |

To confirm with Jason before applying:
- **Panoramic balcony:** 102.98 rounded up reads 105, so "205" looks like a typo. Stored as typed, NOT corrected.
- **Third Class goes down** from the standing 25 to 23. Check that is intended.
- Couple suite is 206 here and 210 on the RWS Saturday list (205.96 on both). Check that is intended.
- Presidential box and Panoramic balcony prices differ between the two lists (RWS Saturday: presidential 105, Panoramic 230; Sunday to Friday: presidential 81, Panoramic 205 or 105).
- Not given: the date these start from.

## Corrections from Jason, 20 December 2026 (still NOT applied)
- **Panoramic balcony, Sunday to Friday: 105** (the "205" was a typo).
- **Third Class, Sunday to Friday: 25** (he first said "put it in at 20", then "let's set it at £25"; taken as the final word, so the standing 25 stays). Reason he gave: extra commission on Third Class next year. If he meant 20, say so.
- Still open: the date these start from, and the couple suite 206 versus 210 and presidential/Panoramic differences noted above.

**Sunday to Friday, as now agreed (GBP):** Third Class 25, LEO 35, Club Class 42, Ringside 58, Presidential box seat 81, Couple suite 206, Panoramic balcony 105.

## Confirmed by Jason, 20 December 2026
- **Third Class Sunday to Friday is 25** (confirmed, not 20).
- **Couple suite:** leave the figures as stored (210 Saturday, 206 Sunday to Friday). Not on sale for now, so nothing to apply.
- Still stored only, not applied. Start date not given.

## APPLIED to RWS Sat 9 Jan 2027 only (Jason, 20 December 2026, after he saw USD 55 Club Class on that night)
Jason opened the 9 Jan page and saw Club Class at USD 55 (the ordinary Club price). The stored RWS Saturday prices had not been applied because no start date was given. Applied to **Sat 9 Jan 2027 only**: GBP only (EUR, USD, AUD withdrawn on all four classes), Ringside 81, Club Class 58, LEO 42, Third Class 28. Read back through `event_ticket_prices`: GBP only on all four. Undo: set `withdrawn = false` on the EUR, USD and AUD override rows and put the GBP override back to the standing figure (or delete it).
**Not applied to any other night.** Open question to Jason: RWS Sat 2 Jan is open (Third Class, 50 default) on the ordinary multi-currency Third Class price of GBP 25; other RWS Saturdays are not open yet. Awaiting his word on which nights and from when.

## APPLIED to RWS Sat 2 Jan 2027 as well (Jason, 20 December 2026: "Yes, fix 2 Jan")
GBP only (EUR, USD, AUD withdrawn on all four classes), Ringside 81, Club Class 58, LEO 42, Third Class 28. Read back through `event_ticket_prices`: GBP only on all four. Third Class is the only class open on that night (50 default, 0 sold). Undo as for 9 Jan. **Applied so far: Sat 2 Jan and Sat 9 Jan only.** Other RWS Saturdays are not open yet; apply the same when they are opened (ask Jason).

**Also applied to RWS Sat 16 Jan 2027** (20 Dec 2026, when it was opened): GBP only, Ringside 81, Club 58, LEO 42, Third 28. RWS nights carrying the RWS prices so far: Sat 2, 9 and 16 Jan 2027.

**Also applied (20 Dec 2026, when everything to 31 Mar was opened):** the RWS Saturday prices on all 10 RWS Saturdays 23 Jan to 27 Mar 2027 (GBP only), and the Sunday to Friday GBP prices (Ringside 58, Club 42, LEO 35) on the 59 other nights 22 Jan to 31 Mar. Not yet applied to Fri 1 to Thu 21 Jan (non-RWS) or to Dec nights; EUR, USD, AUD on non-RWS nights unchanged. Presidential box, couple suite and Panoramic balcony still not in the database.

**Also applied (20 Dec 2026, Jason: "Yes, update them"):** the Sunday to Friday GBP prices (Ringside 58, Club 42) on the 18 non-RWS nights Fri 1 to Thu 21 Jan 2027 (36 GBP rows); LEO 35 and Third 25 were already those prices. Read back: GBP Ringside 58, Club 42, LEO 35, Third 25 on those nights; RWS Sat 2, 9, 16 Jan on 81 / 58 / 42 / 28. So **everything from Fri 1 Jan to Wed 31 Mar 2027 now carries the new prices in GBP.** EUR, USD, AUD on non-RWS nights unchanged. December nights not changed.

## GBP ONLY EVERYWHERE (Jason, 20 December 2026)
Jason: "all pricing should be in GBP only, nothing else. No dollars, euros or Aussie dollar anywhere." Done globally rather than night by night: `ticket_class_prices.active = false` for EUR, USD and AUD (12 rows; CNY and THB were already off), and the 6 leftover per-night extra-currency rows (5 Dec Third Class AUD/EUR/USD) withdrawn. Figures stay in the table. Read back through `event_ticket_prices`: every night from 20 Dec 2026 to 31 Mar 2027 (102 nights, 408 class rows) offers GBP only. **Undo:** set `active = true` on the EUR, USD and AUD rows of `ticket_class_prices` (the per-night withdrawn rows from 18 and 20 Dec would still hide them on RWS nights).
Current GBP prices from 20 Dec: ordinary nights Fri 1 Jan to Wed 31 Mar: Ringside 58, Club 42, LEO 35, Third 25; ordinary nights 20 to 31 Dec still on the older Ringside 57, Club 41, LEO 35, Third 25; RWS Saturdays 2 Jan to 27 Mar: 81 / 58 / 42 / 28; RWS Sat 26 Dec (hand priced): 85 / 56 / 50 / 40. CLAUDE.md corrected to say so.
