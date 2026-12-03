-- 0060: Third Class watch alert (Jason, 3 December 2026).
--
-- When the stadium puts a Stop Sale on LEO 14 or more days before an ordinary (non-RWS) night, Third Class is likely the
-- only class left and the night is a candidate to stock up on. This sends one Pushover message saying which night, how many
-- days out, and whether Ringside and Club Class are already stopped on the stadium's sheet.
--
-- It is a second trigger beside pushover_stadium_change. It changes no ticket count and no class status, and never blocks
-- the watcher: any error is swallowed. The sheet is updated by hand, so the alert is only as quick as the stadium.
-- Off switch: alter table public.stadium_changes disable trigger pushover_third_class_watch;
create or replace function public.pushover_third_class_watch() returns trigger
language plpgsql security definer set search_path = public
as $$
declare v_days integer; v_name text; v_z text; v_text text; v_ring text; v_club text;
begin
  begin
    if new.zone is distinct from 'LEO' or new.to_status is distinct from 'F' or new.night is null then return new; end if;
    if new.action in ('baseline', 'ignored') or new.built = 'TEST' then return new; end if;
    v_days := new.night::date - (now() at time zone 'Asia/Bangkok')::date;
    if v_days < 14 then return new; end if;
    select ec.event_name into v_name from public.event_calendar ec where ec.local_date = new.night::date limit 1;
    if v_name is null or v_name ilike 'RWS%' then return new; end if;
    select s.z into v_z from public.stadium_snapshot s where s.d = new.night::date;
    v_ring := case substr(coalesce(v_z, ''), 4, 1) when 'F' then 'stopped' else 'on sale' end;
    v_club := case substr(coalesce(v_z, ''), 5, 1) when 'F' then 'stopped' else 'on sale' end;
    v_text := to_char(new.night::date, 'Dy DD Mon') || ', ' || v_name || ': LEO stopped ' || v_days || ' days out. Ringside '
              || v_ring || ', Club Class ' || v_club || '. Third Class may be the only class left.';
    perform public.pushover_send('Third Class watch', v_text, 0);
  exception when others then null;
  end;
  return new;
end $$;

create trigger pushover_third_class_watch
  after insert on public.stadium_changes
  for each row execute function public.pushover_third_class_watch();
