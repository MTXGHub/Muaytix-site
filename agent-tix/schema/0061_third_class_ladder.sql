-- Third Class late-booking ladder (Jason, 31 December 2026).
--
-- From five days before a night, its Third Class price rises by 1 pound a day:
--   ordinary nights  25, 26, 27, 28, 29, 30   (30 on the night itself)
--   RWS Saturdays    30, 31, 32, 33, 34, 35   (35 on the night itself)
-- Further out than five days nothing is touched (ordinary nights sit on the standing 25, RWS Saturdays on the
-- 30 Jason set on 31 December, which is exactly where each ladder starts).
--
-- How it works: apply_third_class_ladder() works out, for every Third Class night from today to five days ahead,
-- the price for that many days to go, and writes it as the night's own GBP price (event_ticket_price_overrides),
-- the same place every hand-set price lives. It only writes a row whose price is different, so running it twice
-- in a day changes nothing the second time. A night that has withdrawn GBP is left alone.
-- It overwrites a hand-set price on a night that is inside its five days. That is by Jason's design.
--
-- p_dry = true only reports what it would set. Guests who already paid keep what they paid.
-- Today's date is the London date, so the step happens at midnight UK in winter (the timer is on UTC, so in
-- British summer time it falls at 1 am UK; the first clock change after the last loaded night is 28 March 2027).
--
-- The timer is a pg_cron job, 'third-class-ladder-daily', every day at 00:00 UTC.
-- To stop the ladder: select cron.unschedule('third-class-ladder-daily');
-- Prices already written stay where they are until someone changes them.

create or replace function public.apply_third_class_ladder(p_dry boolean default false)
returns table(night date, event_key text, days_to_go integer, old_pence integer, new_pence integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  c_window   constant integer := 5;
  c_ordinary constant integer := 3000;  -- price on the night, ordinary nights
  c_rws      constant integer := 3500;  -- price on the night, RWS Saturdays
  v_today    date := (now() at time zone 'Europe/London')::date;
  r          record;
begin
  for r in
    select c.id as class_id,
           ec.local_date as night_date,
           e.event_key as night_key,
           (ec.local_date - v_today) as days_left,
           (case when e.event_key like 'rws\_%' then c_rws else c_ordinary end
              - 100 * (ec.local_date - v_today)) as target,
           (select p.unit_amount from public.event_ticket_prices p
             where p.event_ticket_class_id = c.id and p.currency = 'gbp') as current_price,
           exists (select 1 from public.event_ticket_price_overrides o
                    where o.event_ticket_class_id = c.id and o.currency = 'gbp' and o.withdrawn) as is_withdrawn
      from public.event_ticket_classes c
      join public.events e on e.id = c.event_id
      join public.event_calendar ec on ec.event_key = e.event_key
      join public.ticket_classes tc on tc.id = c.ticket_class_id
     where tc.code = 'third_class'
       and (ec.local_date - v_today) between 0 and c_window
     order by ec.local_date, e.event_key
  loop
    if r.current_price is null or r.is_withdrawn then
      continue;
    end if;
    if r.current_price is distinct from r.target then
      if not p_dry then
        insert into public.event_ticket_price_overrides
          (event_ticket_class_id, currency, unit_amount, active, note)
        values
          (r.class_id, 'gbp', r.target, true,
           'Third Class ladder ' || to_char(v_today, 'YYYY-MM-DD') || ': ' || r.days_left || ' days to go')
        on conflict (event_ticket_class_id, currency) do update
          set unit_amount = excluded.unit_amount,
              active = true,
              note = excluded.note;
      end if;
      night := r.night_date;
      event_key := r.night_key;
      days_to_go := r.days_left;
      old_pence := r.current_price;
      new_pence := r.target;
      return next;
    end if;
  end loop;
end;
$$;

revoke all on function public.apply_third_class_ladder(boolean) from public, anon, authenticated;
