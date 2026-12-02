# Standing prices, four currencies back (Jason, 2 December 2026)

Jason gave new standing prices for every night except Sat 5 Dec and Sat 26 Dec, which are "already priced". GBP, USD, EUR and AUD are on for every class again (23 Nov had made everything GBP only). CNY and THB stay off.

| Class | GBP | EUR | USD | AUD |
|---|---|---|---|---|
| Ringside | 57 | 68 | 75 | 112 |
| Club Class | 41 | 50 | 55 | 81 |
| LEO Section | 35 | 41 | 45 | 68 |
| Third Class | 25 | 30 | 33 | 50 |

Club Class euros were said as "5050": read as 50, not 5,050. Check if that was wrong.

## How the two nights were kept as they were
Switching the standing prices back on would have changed 5 Dec and 26 Dec too. Before the change the price view was saved, and afterwards compared: nothing appeared, changed or vanished on those two nights.
- 5 Dec Third Class: unchanged (own overrides: GBP 27, USD 36, EUR 33, AUD 54).
- 5 Dec Ringside, Club, LEO: new override rows keep GBP-only at the old 56 / 40 / 35, with USD, EUR and AUD hidden.
- 26 Dec Ringside, Club, LEO: their old USD, EUR and AUD override rows are marked withdrawn, so they stay GBP only (85 / 56 / 40). 26 Dec Third Class unchanged (four currencies, GBP 35).
Those three classes on both nights are Fully booked, so no guest can see the difference today.

## Undo
Old standing values are in `public.zz_standing_prices_before` (code, currency, unit_amount, active). To go back:
update public.ticket_class_prices p set unit_amount = b.unit_amount, active = b.active from public.ticket_classes tc, public.zz_standing_prices_before b where tc.id = p.ticket_class_id and b.code = tc.code and b.currency = p.currency;
Before the change: standing prices were Ringside 56, Club 40, LEO 35, Third 25 in GBP, with USD, EUR and AUD switched off for every class (Third Class since 18 Nov, the others since 23 Nov).
