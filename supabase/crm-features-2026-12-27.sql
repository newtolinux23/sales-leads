-- Company owners, follow-up plans and merging duplicate companies (Dec 27, 2026).
-- NOT APPLIED YET. Run once in the DESK project (yxpjitdqqodfyqxvwglv) before or after the matching app version goes live:
-- until it runs, the app hides these three features and everything else works. Safe to run again.
-- Adds columns, one table and one function. Changes no existing rows and deletes nothing.
begin;

do $$ begin
  if to_regclass('public.desk_people') is null then
    raise exception 'desk_people not found: this is not the desk project, nothing changed';
  end if;
end $$;

-- 1. Company owner. A rep can take a company nobody has and give up their own; only operations can move one between reps.
alter table public.desk_accounts add column if not exists owner uuid references public.desk_people(id) on delete set null;
create index if not exists desk_accounts_owner on public.desk_accounts(owner);

create or replace function public.desk_owner_guard() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare me uuid := public.desk_me();
begin
  -- no signed-in user means the server itself (for example when a person's row is removed)
  if auth.uid() is null or public.desk_is_ops() then return new; end if;
  if tg_op = 'INSERT' then
    if new.owner is not null and new.owner is distinct from me then
      raise exception 'only operations can give a company to someone else';
    end if;
  elsif new.owner is distinct from old.owner then
    if old.owner is distinct from me and exists (select 1 from public.desk_people where id = old.owner and active) then
      raise exception 'this company already has an owner';
    end if;
    if new.owner is not null and new.owner is distinct from me then
      raise exception 'only operations can give a company to someone else';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.desk_owner_guard() from public, anon, authenticated;
drop trigger if exists desk_owner_guard on public.desk_accounts;
create trigger desk_owner_guard before insert or update on public.desk_accounts for each row execute function public.desk_owner_guard();

-- 2. Follow-up plans. Each step is a normal task with a channel and a template; plan_run ties the steps together.
--    skipped = the plan stopped before this step (they were reached, or someone stopped it). The plans themselves live in desk_kv ('plans').
alter table public.desk_tasks
  add column if not exists plan_run uuid,
  add column if not exists plan_name text,
  add column if not exists ch text,
  add column if not exists tpl text,
  add column if not exists skipped boolean not null default false;
alter table public.desk_tasks drop constraint if exists desk_tasks_ch_ok;
alter table public.desk_tasks add constraint desk_tasks_ch_ok check (ch is null or ch in ('call', 'email', 'text'));

-- 3. Merging duplicates. The extra company's row stays in desk_leads; desk_merges hides it in the app and
--    keeps a record of every row that moved, so a wrong merge can be put back by hand.
create table if not exists public.desk_merges (drop_id text primary key, keep_id text not null, by_id uuid not null,
  at timestamptz not null default now(), moved jsonb not null default '{}', check (keep_id <> drop_id));
alter table public.desk_merges enable row level security;
revoke all on public.desk_merges from anon, authenticated;
grant select (drop_id, keep_id, by_id, at) on public.desk_merges to authenticated;
drop policy if exists "members read merges" on public.desk_merges;
create policy "members read merges" on public.desk_merges for select to authenticated using (desk_me() is not null);

create or replace function public.desk_merge_leads(p_keep text, p_drop text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare
  me uuid := public.desk_me();
  k jsonb; d jsonb; ka public.desk_accounts; da public.desk_accounts;
  mv jsonb := '{}'; ids jsonb; fill jsonb; new_ct uuid; has_log boolean;
  ord text[] := array['new','lost','contacted','quoting','trial','active'];
  ks text; ds text;
begin
  if not public.desk_is_ops() then raise exception 'only operations can merge companies'; end if;
  if p_keep = p_drop then raise exception 'pick two different companies'; end if;
  -- lock both rows in a fixed order so two merges at once can't cross
  perform 1 from public.desk_leads where id in (p_keep, p_drop) order by id for update;
  select data into k from public.desk_leads where id = p_keep;
  select data into d from public.desk_leads where id = p_drop;
  if k is null or d is null then raise exception 'company not found'; end if;
  if exists (select 1 from public.desk_merges where drop_id in (p_keep, p_drop)) then raise exception 'already merged'; end if;

  select * into ka from public.desk_accounts where lead = p_keep;
  select * into da from public.desk_accounts where lead = p_drop;
  mv := jsonb_build_object('keep_data', k, 'keep_account', to_jsonb(ka));

  with u as (update public.desk_logs set lead = p_keep where lead = p_drop returning id) select coalesce(jsonb_agg(id), '[]') into ids from u;
  mv := mv || jsonb_build_object('logs', ids);
  with u as (update public.desk_loads set lead = p_keep where lead = p_drop returning id) select coalesce(jsonb_agg(id), '[]') into ids from u;
  mv := mv || jsonb_build_object('loads', ids);
  with u as (update public.desk_contacts set lead = p_keep where lead = p_drop returning id) select coalesce(jsonb_agg(id), '[]') into ids from u;
  mv := mv || jsonb_build_object('contacts', ids);
  with u as (update public.desk_tasks set lead = p_keep where lead = p_drop returning id) select coalesce(jsonb_agg(id), '[]') into ids from u;
  mv := mv || jsonb_build_object('tasks', ids);
  with u as (update public.desk_msgs set lead = p_keep where lead = p_drop returning id) select coalesce(jsonb_agg(id), '[]') into ids from u;
  mv := mv || jsonb_build_object('msgs', ids);

  -- fill blanks on the kept company. The person (name, title, email) moves as a unit so two people never get mixed.
  if coalesce(k->>'ct', '') = '' and coalesce(k->>'e', '') = '' then
    select coalesce(jsonb_object_agg(key, value), '{}') into fill from jsonb_each(d) where key in ('ct','ti','e','ev') and value not in ('null', '""');
    k := k || fill;
  elsif (coalesce(d->>'ct', '') <> '' and lower(d->>'ct') is distinct from lower(k->>'ct'))
     or (coalesce(d->>'e', '') <> '' and lower(d->>'e') is distinct from lower(k->>'e')) then
    insert into public.desk_contacts(lead, name, title, phone, email, created_by)
      values (p_keep, left(coalesce(nullif(d->>'ct', ''), d->>'n'), 80), nullif(d->>'ti', ''), nullif(d->>'p', ''), nullif(d->>'e', ''), me)
      returning id into new_ct;
  end if;
  if new_ct is null and coalesce(d->>'p', '') <> '' and coalesce(k->>'p', '') <> ''
     and right(regexp_replace(d->>'p', '\D', '', 'g'), 10) <> right(regexp_replace(k->>'p', '\D', '', 'g'), 10) then
    insert into public.desk_contacts(lead, name, title, phone, created_by)
      values (p_keep, left(d->>'n', 80), 'Other phone number', d->>'p', me) returning id into new_ct;
  end if;
  select coalesce(jsonb_object_agg(x.key, x.value), '{}') into fill from jsonb_each(d) x
    where x.key not in ('n','src','by','ct','ti','e','ev') and x.value not in ('null', '""') and coalesce(k->>x.key, '') = '';
  k := k || fill;
  update public.desk_leads set data = k where id = p_keep;
  mv := mv || jsonb_build_object('contact_added', new_ct);

  -- stage: the further along of the two; "Do not contact" always wins; the kept owner wins
  select exists (select 1 from public.desk_logs where lead = p_keep) into has_log;
  ks := coalesce(ka.stage, 'new'); ds := coalesce(da.stage, 'new');
  if array_position(ord, ds) > array_position(ord, ks) then ks := ds; end if;
  if ks = 'new' and has_log then ks := 'contacted'; end if;
  insert into public.desk_accounts(lead, stage, tag, lanes, owner, updated_by, updated_at)
    values (p_keep, ks, case when 'dnc' in (ka.tag, da.tag) then 'dnc' else coalesce(ka.tag, da.tag) end,
      nullif(concat_ws(E'\n', nullif(ka.lanes, ''), nullif(da.lanes, '')), ''), coalesce(ka.owner, da.owner), me, now())
    on conflict (lead) do update set stage = excluded.stage, tag = excluded.tag, lanes = excluded.lanes, owner = excluded.owner,
      updated_by = excluded.updated_by, updated_at = excluded.updated_at;

  insert into public.desk_merges(drop_id, keep_id, by_id, moved) values (p_drop, p_keep, me, mv);
  return k;
end $$;
revoke all on function public.desk_merge_leads(text, text) from public, anon;
grant execute on function public.desk_merge_leads(text, text) to authenticated;

commit;
