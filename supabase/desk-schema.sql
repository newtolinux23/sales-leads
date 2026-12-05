-- Metals Sales Desk: database tables, access rules (row level security) and helper functions.
-- Reference copy of what is applied in Supabase project yxpjitdqqodfyqxvwglv (Dec 5, 2026).
-- Every desk table has row level security ON. Signed-out visitors (anon) match no policy, so they get nothing.
-- Sign-in accounts are managed by the edge function in supabase/functions/desk-account.

create sequence if not exists public.desk_quote_seq start 1001;

create table public.desk_people (id uuid primary key default gen_random_uuid(), user_id uuid, username text not null unique, name text not null,
  role text not null default 'rep', target integer not null default 20, phone text, active boolean not null default true,
  setup_hash text, setup_expires timestamptz, created_at timestamptz not null default now());
create table public.desk_kv (key text primary key, value jsonb not null default '{}', updated_at timestamptz not null default now());
create table public.desk_leads (id text primary key, data jsonb not null);
create table public.desk_logs (id uuid primary key default gen_random_uuid(), lead text not null, rep uuid not null, ch text not null, out text not null,
  note text not null default '', fu date, val numeric not null default 0, at timestamptz not null default now(), done boolean not null default false, done_at timestamptz);
create table public.desk_msgs (id uuid primary key default gen_random_uuid(), from_id uuid not null, to_key text not null, lead text, body text not null, at timestamptz not null default now());
create table public.desk_presence (person uuid primary key, at timestamptz not null default now(), view_day date, views integer not null default 0);
create table public.desk_accounts (lead text primary key, stage text not null default 'new', tag text, lanes text, updated_at timestamptz not null default now(), updated_by uuid);
create table public.desk_contacts (id uuid primary key default gen_random_uuid(), lead text not null, name text not null, title text, phone text, email text,
  created_by uuid, created_at timestamptz not null default now());
create table public.desk_loads (id uuid primary key default gen_random_uuid(), lead text not null, rep uuid not null, status text not null default 'quoted',
  origin text, dest text, equip text, commodity text, pickup date, rate numeric not null default 0, cost numeric not null default 0, note text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  quote_no text default ('Q-' || nextval('public.desk_quote_seq')), contact text, miles integer, weight integer, length_ft numeric, width_ft numeric,
  rpm numeric, margin_pct numeric, extras jsonb not null default '{}');
create table public.desk_tasks (id uuid primary key default gen_random_uuid(), lead text, owner uuid not null, title text not null, due date,
  done boolean not null default false, done_at timestamptz, created_by uuid, created_at timestamptz not null default now());

-- Helpers: who am I on the desk, and am I operations
create or replace function public.desk_me() returns uuid language sql stable security definer set search_path to 'public'
as $$ select id from public.desk_people where user_id = auth.uid() and active $$;
create or replace function public.desk_is_ops() returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists(select 1 from public.desk_people where user_id = auth.uid() and active and role = 'ops') $$;
create or replace function public.desk_set_phone(p text) returns void language sql security definer set search_path to 'public'
as $$ update public.desk_people set phone = left(p, 30) where id = public.desk_me() $$;
create or replace function public.desk_touch(add_views integer default 0) returns void language plpgsql security definer set search_path to 'public' as $$
declare me uuid := public.desk_me(); d date := (now() at time zone 'America/Chicago')::date;
begin
  if me is null then raise exception 'not a team member'; end if;
  insert into public.desk_presence(person, at, view_day, views) values (me, now(), d, greatest(add_views,0))
  on conflict (person) do update set at = now(),
    views = case when desk_presence.view_day = d then desk_presence.views + greatest(add_views,0) else greatest(add_views,0) end,
    view_day = d;
end $$;

-- Row level security on every table
alter table public.desk_people enable row level security;   alter table public.desk_kv enable row level security;
alter table public.desk_leads enable row level security;    alter table public.desk_logs enable row level security;
alter table public.desk_msgs enable row level security;     alter table public.desk_presence enable row level security;
alter table public.desk_accounts enable row level security; alter table public.desk_contacts enable row level security;
alter table public.desk_loads enable row level security;    alter table public.desk_tasks enable row level security;

-- Policies (all for signed-in desk members only; none for anon)
create policy "members read team" on public.desk_people for select to authenticated using (desk_me() is not null);
create policy "ops edit team" on public.desk_people for update to authenticated using (desk_is_ops()) with check (desk_is_ops());
create policy "members read kv" on public.desk_kv for select to authenticated using (desk_me() is not null);
create policy "ops write kv" on public.desk_kv for all to authenticated using (desk_is_ops()) with check (desk_is_ops());
create policy "members read leads" on public.desk_leads for select to authenticated using (desk_me() is not null);
create policy "members add leads" on public.desk_leads for insert to authenticated with check (desk_me() is not null);
create policy "ops edit leads" on public.desk_leads for update to authenticated using (desk_is_ops());
create policy "members read logs" on public.desk_logs for select to authenticated using (desk_me() is not null);
create policy "log as yourself" on public.desk_logs for insert to authenticated with check (rep = desk_me());
create policy "own or ops update logs" on public.desk_logs for update to authenticated using (rep = desk_me() or desk_is_ops()) with check (rep = desk_me() or desk_is_ops());
create policy "read your mail" on public.desk_msgs for select to authenticated using (from_id = desk_me() or to_key = desk_me()::text
  or (to_key = 'ops' and desk_is_ops()) or (to_key = 'sales' and desk_me() is not null and not desk_is_ops()));
create policy "send as yourself" on public.desk_msgs for insert to authenticated with check (from_id = desk_me());
create policy "ops and self read presence" on public.desk_presence for select to authenticated using (person = desk_me() or desk_is_ops());
create policy "members read accounts" on public.desk_accounts for select to authenticated using (desk_me() is not null);
create policy "members add accounts" on public.desk_accounts for insert to authenticated with check (desk_me() is not null and updated_by = desk_me());
create policy "members edit accounts" on public.desk_accounts for update to authenticated using (desk_me() is not null) with check (updated_by = desk_me());
create policy "members read contacts" on public.desk_contacts for select to authenticated using (desk_me() is not null);
create policy "members add contacts" on public.desk_contacts for insert to authenticated with check (desk_me() is not null and created_by = desk_me());
create policy "members edit contacts" on public.desk_contacts for update to authenticated using (desk_me() is not null);
create policy "own or ops delete contacts" on public.desk_contacts for delete to authenticated using (created_by = desk_me() or desk_is_ops());
create policy "members read loads" on public.desk_loads for select to authenticated using (desk_me() is not null);
create policy "add own loads" on public.desk_loads for insert to authenticated with check (rep = desk_me());
create policy "own or ops edit loads" on public.desk_loads for update to authenticated using (rep = desk_me() or desk_is_ops());
create policy "own or ops read tasks" on public.desk_tasks for select to authenticated using (owner = desk_me() or created_by = desk_me() or desk_is_ops());
create policy "add tasks" on public.desk_tasks for insert to authenticated with check (created_by = desk_me() and (owner = desk_me() or desk_is_ops()));
create policy "own or ops edit tasks" on public.desk_tasks for update to authenticated using (owner = desk_me() or desk_is_ops());
create policy "own or ops delete tasks" on public.desk_tasks for delete to authenticated using (created_by = desk_me() or desk_is_ops());

-- desk_people: signed-in members may read only safe columns (never setup_hash); writes go through the edge function or ops policy.
revoke all on public.desk_people from anon, authenticated;
grant select (id, user_id, username, name, role, target, phone, active, created_at) on public.desk_people to authenticated;
grant update (name, role, target, active) on public.desk_people to authenticated;

-- Second lock (applied Dec 5, 2026): signed-out visitors have no table rights at all, and nobody can empty a whole table.
revoke all on public.desk_people, public.desk_kv, public.desk_leads, public.desk_logs, public.desk_msgs, public.desk_presence,
  public.desk_accounts, public.desk_contacts, public.desk_loads, public.desk_tasks from anon;
revoke truncate, references, trigger on public.desk_accounts, public.desk_contacts, public.desk_loads, public.desk_tasks,
  public.desk_kv, public.desk_leads, public.desk_logs, public.desk_msgs, public.desk_presence from authenticated;
