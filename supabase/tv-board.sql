-- TV board: office screens see today's totals only, through a TV code. No table access for TV screens.
create table if not exists public.desk_tv (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  code_hash text not null unique,
  created_by uuid references public.desk_people(id),
  created_at timestamptz not null default now(),
  last_seen timestamptz,
  removed boolean not null default false
);
alter table public.desk_tv enable row level security;
revoke all on public.desk_tv from anon, authenticated;

-- today's numbers (service side only)
create or replace function public.desk_tv_data()
returns jsonb language sql stable security definer set search_path to 'public' as $$
with t as (select (now() at time zone 'America/Chicago')::date d),
s as (select coalesce((select value from desk_kv where key='settings'),'{}'::jsonb) v),
lg as (select l.* from desk_logs l, t where l.ch='call' and (l.at at time zone 'America/Chicago')::date=t.d),
qt as (select x.* from desk_loads x, t where (x.created_at at time zone 'America/Chicago')::date=t.d),
bk as (select x.* from desk_loads x, t where x.status in ('booked','delivered') and (coalesce(x.updated_at,x.created_at) at time zone 'America/Chicago')::date=t.d),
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
  'marginAmt', coalesce((select sum(rate-cost) from bk where rate is not null and cost is not null),0),
  'marginPct', (select case when sum(rate)>0 then round(100*sum(rate-cost)/sum(rate),1) end from bk where rate is not null and cost is not null),
  'reps', coalesce((select jsonb_agg(r order by (r->>'calls')::int desc, r->>'name') from (
      select jsonb_build_object('name',pp.name,'target',pp.target,
        'calls',(select count(*) from lg where lg.rep=pp.id),
        'quotes',(select count(*) from qt where qt.rep=pp.id),
        'booked',(select count(*) from bk where bk.rep=pp.id)) r from pp) z),'[]'::jsonb),
  'hours', (select jsonb_agg(jsonb_build_object('h',h,
        'calls',(select count(*) from lg where extract(hour from lg.at at time zone 'America/Chicago')=h),
        'quotes',(select count(*) from qt where extract(hour from qt.created_at at time zone 'America/Chicago')=h),
        'booked',(select count(*) from bk where extract(hour from coalesce(bk.updated_at,bk.created_at) at time zone 'America/Chicago')=h)) order by h)
      from generate_series(7,18) h),
  'apprPending', (select count(*) from desk_msgs where kind='approval' and status='pending' and not deleted and info_at is null),
  'apprInfo', (select count(*) from desk_msgs where kind='approval' and status='pending' and not deleted and info_at is not null),
  'apprOldest', (select min(at) from desk_msgs where kind='approval' and status='pending' and not deleted)
) from t $$;
revoke all on function public.desk_tv_data() from public, anon, authenticated;

-- a TV screen opens the board with its code
create or replace function public.desk_tv_board(p_code text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid;
begin
  if p_code is null or p_code = '' then
    if public.desk_me() is null then raise exception 'not allowed'; end if;
    return public.desk_tv_data();
  end if;
  select id into v_id from desk_tv where not removed and code_hash = encode(sha256(convert_to(upper(btrim(p_code)),'UTF8')),'hex');
  if v_id is null then perform pg_sleep(0.8); raise exception 'bad code'; end if;
  update desk_tv set last_seen = now() where id = v_id and (last_seen is null or last_seen < now() - interval '2 minutes');
  return public.desk_tv_data() || jsonb_build_object('screen',(select name from desk_tv where id=v_id));
end $$;
revoke all on function public.desk_tv_board(text) from public;
grant execute on function public.desk_tv_board(text) to anon, authenticated;

-- operations: add, list and remove TV screens
create or replace function public.desk_tv_add(p_name text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text := ''; b bytea := decode(replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'hex'); i int;
begin
  if not public.desk_is_ops() then raise exception 'not allowed'; end if;
  for i in 0..9 loop c := c || substr(a, (get_byte(b,i) % 31) + 1, 1); end loop;
  insert into desk_tv(name,code_hash,created_by) values (left(coalesce(nullif(btrim(p_name),''),'Office TV'),40), encode(sha256(convert_to(c,'UTF8')),'hex'), public.desk_me());
  return c;
end $$;
create or replace function public.desk_tv_list()
returns table(id uuid, name text, created_at timestamptz, last_seen timestamptz) language sql stable security definer set search_path to 'public' as $$
  select id,name,created_at,last_seen from desk_tv where public.desk_is_ops() and not removed order by created_at $$;
create or replace function public.desk_tv_remove(p_id uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.desk_is_ops() then raise exception 'not allowed'; end if;
  update desk_tv set removed = true, code_hash = 'removed:' || id::text where id = p_id;
end $$;
revoke all on function public.desk_tv_add(text), public.desk_tv_list(), public.desk_tv_remove(uuid) from public, anon;
grant execute on function public.desk_tv_add(text), public.desk_tv_list(), public.desk_tv_remove(uuid) to authenticated;
