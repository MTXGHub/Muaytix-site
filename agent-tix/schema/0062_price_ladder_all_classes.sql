-- Late-booking ladder for every seat class (Jason, 31 December 2026: "increase them all by the same 1 pound daily").
-- This replaces the Third Class only version in 0061.
--
-- From five days before a night, each class's GBP price rises by 1 pound a day, so on the night it is 5 pounds
-- above the price it had before the ladder began. Examples (standing prices): Third Class 25 -> 30, Club Class 42 -> 47,
-- RWS Saturday Third Class 30 -> 35.
--
-- The price a night had BEFORE its ladder began is its base. It is remembered in price_ladder_base the first time the
-- night is seen inside the five days, because once the ladder has raised the price, the price no longer says what the
-- base was. Rule: price = base + 1 pound x (5 - days to go), for days to go 0 to 5.
-- A night first seen inside the five days (the day the ladder was switched on, 31 December 2026) takes its price at that
-- moment as its base and jumps straight to today's step, exactly as Third Class did. The one exception is Thu 31 December
-- itself, whose LEO and Club Class prices were already hand-set to the top, so its base is seeded below as price minus 5
-- pounds and the ladder leaves it alone.
--
-- It overwrites a hand-set price on a night inside its five days (Jason's design) and leaves a night with withdrawn GBP
-- alone. Guests who already paid keep what they paid. p_dry = true reports what it would set and writes nothing.
-- Today's date is the London date. The timer is on UTC, so in British summer time the step falls at 1 am UK (first clock
-- change after the last loaded night: 28 March 2027).
--
-- The timer is the pg_cron job 'price-ladder-daily' (00:00 UTC). To stop the ladder: select cron.unschedule('price-ladder-daily');
-- Prices already written stay until someone changes them.

create table if not exists public.price_ladder_base (
  event_ticket_class_id uuid primary key references public.event_ticket_classes(id) on delete cascade,
  base_pence integer not null check (base_pence > 0),
  set_at timestamptz not null default now()
);
alter table public.price_ladder_base enable row level security;
revoke all on public.price_ladder_base from public, anon, authenticated;

-- Third Class nights already on the 0061 ladder: their base is the price they had before it began.
insert into public.price_ladder_base (event_ticket_class_id, base_pence)
select c.id, case when e.event_key like 'rws\_%' then 3000 else 2500 end
  from public.event_ticket_classes c
  join public.events e on e.id = c.event_id
  join public.event_calendar ec on ec.event_key = e.event_key
  join public.ticket_classes tc on tc.id = c.ticket_class_id
 where tc.code = 'third_class'
   and (ec.local_date - (now() at time zone 'Europe/London')::date) between 0 and 5
on conflict (event_ticket_class_id) do nothing;

-- Thu 31 December 2026 (tonight), every class except Third Class: already at its final price, so base = price - 5 pounds
-- and the ladder changes nothing there.
insert into public.price_ladder_base (event_ticket_class_id, base_pence)
select c.id, p.unit_amount - 500
  from public.event_ticket_classes c
  join public.events e on e.id = c.event_id
  join public.event_calendar ec on ec.event_key = e.event_key
  join public.ticket_classes tc on tc.id = c.ticket_class_id
  join public.event_ticket_prices p on p.event_ticket_class_id = c.id and p.currency = 'gbp'
 where tc.code <> 'third_class'
   and ec.local_date = date '2026-12-31'
on conflict (event_ticket_class_id) do nothing;

create or replace function public.apply_price_ladder(p_dry boolean default false)
returns table(night date, class_code text, days_to_go integer, old_pence integer, new_pence integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  c_window constant integer := 5;
  v_today  date := (now() at time zone 'Europe/London')::date;
  r        record;
  v_base   integer;
  v_target integer;
begin
  for r in
    select c.id as class_id,
           ec.local_date as night_date,
           tc.code as code,
           (ec.local_date - v_today) as days_left,
           (select p.unit_amount from public.event_ticket_prices p
             where p.event_ticket_class_id = c.id and p.currency = 'gbp') as current_price,
           (select b.base_pence from public.price_ladder_base b where b.event_ticket_class_id = c.id) as stored_base,
           exists (select 1 from public.event_ticket_price_overrides o
                    where o.event_ticket_class_id = c.id and o.currency = 'gbp' and o.withdrawn) as is_withdrawn
      from public.event_ticket_classes c
      join public.events e on e.id = c.event_id
      join public.event_calendar ec on ec.event_key = e.event_key
      join public.ticket_classes tc on tc.id = c.ticket_class_id
     where (ec.local_date - v_today) between 0 and c_window
     order by ec.local_date, tc.code
  loop
    if r.current_price is null or r.is_withdrawn then
      continue;
    end if;
    v_base := coalesce(r.stored_base, r.current_price);
    if r.stored_base is null and not p_dry then
      insert into public.price_ladder_base (event_ticket_class_id, base_pence)
      values (r.class_id, v_base) on conflict (event_ticket_class_id) do nothing;
    end if;
    v_target := v_base + 100 * (c_window - r.days_left);
    if r.current_price is distinct from v_target then
      if not p_dry then
        insert into public.event_ticket_price_overrides
          (event_ticket_class_id, currency, unit_amount, active, note)
        values
          (r.class_id, 'gbp', v_target, true,
           'Price ladder ' || to_char(v_today, 'YYYY-MM-DD') || ': ' || r.days_left || ' days to go')
        on conflict (event_ticket_class_id, currency) do update
          set unit_amount = excluded.unit_amount,
              active = true,
              note = excluded.note;
      end if;
      night := r.night_date;
      class_code := r.code;
      days_to_go := r.days_left;
      old_pence := r.current_price;
      new_pence := v_target;
      return next;
    end if;
  end loop;
end;
$$;

revoke all on function public.apply_price_ladder(boolean) from public, anon, authenticated;

-- The 0061 name stays, now doing the same thing, so nothing that still calls it can apply the old rule.
create or replace function public.apply_third_class_ladder(p_dry boolean default false)
returns table(night date, event_key text, days_to_go integer, old_pence integer, new_pence integer)
language sql
security definer
set search_path = public
as $$
  select l.night, null::text, l.days_to_go, l.old_pence, l.new_pence from public.apply_price_ladder(p_dry) l;
$$;
revoke all on function public.apply_third_class_ladder(boolean) from public, anon, authenticated;
