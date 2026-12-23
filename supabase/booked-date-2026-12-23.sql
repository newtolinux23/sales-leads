-- Booked date for loads, and TV board fixes (Dec 23, 2026). Safe to run again. Adds one column; deletes nothing.
-- Why: the TV counted any booked load edited today as "booked today", and a load with no carrier cost as 100% margin.
begin;
alter table public.desk_loads add column if not exists booked_at timestamptz;
update public.desk_loads set booked_at = updated_at where booked_at is null and status in ('booked','delivered');

-- set by the database when a load first becomes booked; cleared if it goes back to a quote, lost or cancelled
create or replace function public.desk_load_booked_at() returns trigger language plpgsql set search_path to 'public' as $$
begin
  if new.status not in ('booked','delivered') then new.booked_at := null;
  elsif tg_op = 'UPDATE' and old.status in ('booked','delivered') then new.booked_at := coalesce(old.booked_at, now());
  else new.booked_at := now();
  end if;
  return new;
end $$;
revoke all on function public.desk_load_booked_at() from public, anon, authenticated;
drop trigger if exists desk_load_booked_at on public.desk_loads;
create trigger desk_load_booked_at before insert or update on public.desk_loads for each row execute function public.desk_load_booked_at();

create or replace function public.desk_tv_data()
returns jsonb language sql stable security definer set search_path to 'public' as $$
with t as (select (now() at time zone 'America/Chicago')::date d),
s as (select coalesce((select value from desk_kv where key='settings'),'{}'::jsonb) v),
lg as (select l.* from desk_logs l, t where l.ch='call' and (l.at at time zone 'America/Chicago')::date=t.d),
qt as (select x.* from desk_loads x, t where (x.created_at at time zone 'America/Chicago')::date=t.d),
bk as (select x.* from desk_loads x, t where x.status in ('booked','delivered') and (coalesce(x.booked_at,x.created_at) at time zone 'America/Chicago')::date=t.d),
pp as (select p.id,p.name,p.target from desk_people p where p.active and (p.role='rep' or exists(select 1 from lg where lg.rep=p.id) or exists(select 1 from qt where qt.rep=p.id)))
select jsonb_build_object(
  'now', now(),
  'company', coalesce(nullif((select v->>'company' from s),''),'Sales Desk'),
  'marginGoal', coalesce((select (v->>'marginGoal')::numeric from s),15),
  'callGoal', coalesce((select sum(target) from pp),0),
  'calls', (select count(*) from lg),
  'quotes', (select count(*) from qt),
  'booked', (select count(*) from bk),
  'revenue', coalesce((select sum(rate) from bk),0),
  'marginAmt', coalesce((select sum(rate-cost) from bk where cost>0),0),
  'marginPct', (select case when sum(rate)>0 then round(100*sum(rate-cost)/sum(rate),1) end from bk where cost>0),
  'reps', coalesce((select jsonb_agg(r order by (r->>'calls')::int desc, r->>'name') from (
      select jsonb_build_object('name',pp.name,'target',pp.target,
        'calls',(select count(*) from lg where lg.rep=pp.id),
        'quotes',(select count(*) from qt where qt.rep=pp.id),
        'booked',(select count(*) from bk where bk.rep=pp.id)) r from pp) z),'[]'::jsonb),
  'hours', (select jsonb_agg(jsonb_build_object('h',h,
        'calls',(select count(*) from lg where extract(hour from lg.at at time zone 'America/Chicago')=h),
        'quotes',(select count(*) from qt where extract(hour from qt.created_at at time zone 'America/Chicago')=h),
        'booked',(select count(*) from bk where extract(hour from coalesce(bk.booked_at,bk.created_at) at time zone 'America/Chicago')=h)) order by h)
      from generate_series(7,18) h),
  'apprPending', (select count(*) from desk_msgs where kind='approval' and status='pending' and not deleted and info_at is null),
  'apprInfo', (select count(*) from desk_msgs where kind='approval' and status='pending' and not deleted and info_at is not null),
  'apprOldest', (select min(at) from desk_msgs where kind='approval' and status='pending' and not deleted)
) from t $$;
revoke all on function public.desk_tv_data() from public, anon, authenticated;
-- trigger-only function: nobody needs to call it directly
revoke all on function public.desk_carrier_dnu_guard() from public, anon, authenticated;
commit;
