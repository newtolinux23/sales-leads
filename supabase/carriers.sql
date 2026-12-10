-- Carrier scorecards: trucking companies, per-load ratings, and who hauled each load.
create table if not exists public.desk_carriers (id uuid primary key default gen_random_uuid(), name text not null check (length(name) between 1 and 120),
  mc text, dot text, contact text, phone text, email text, notes text, dnu boolean not null default false,
  created_by uuid, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create unique index if not exists desk_carriers_name on public.desk_carriers (lower(name));
create table if not exists public.desk_carrier_reviews (id uuid primary key default gen_random_uuid(),
  carrier uuid not null references public.desk_carriers(id) on delete cascade, load uuid not null references public.desk_loads(id) on delete cascade,
  driver text, pu_on_time boolean, del_on_time boolean, calls_kept boolean, fell_off boolean, rate_hike boolean, damage boolean,
  note text check (length(note) <= 500), rep uuid not null, at timestamptz not null default now(), unique (load, carrier));
alter table public.desk_loads add column if not exists carrier_id uuid references public.desk_carriers(id) on delete set null,
  add column if not exists driver text, add column if not exists driver_phone text;
alter table public.desk_carriers enable row level security; alter table public.desk_carrier_reviews enable row level security;
revoke all on public.desk_carriers, public.desk_carrier_reviews from anon;
create policy "members read carriers" on public.desk_carriers for select to authenticated using (desk_me() is not null);
create policy "members add carriers" on public.desk_carriers for insert to authenticated with check (desk_me() is not null and created_by = desk_me() and (not dnu or desk_is_ops()));
create policy "members edit carriers" on public.desk_carriers for update to authenticated using (desk_me() is not null) with check (desk_me() is not null);
-- only operations can set or clear "Do not use"
create or replace function public.desk_carrier_dnu_guard() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin if new.dnu is distinct from old.dnu and not desk_is_ops() then new.dnu := old.dnu; end if; return new; end $$;
drop trigger if exists desk_carrier_dnu_guard on public.desk_carriers;
create trigger desk_carrier_dnu_guard before update on public.desk_carriers for each row execute function public.desk_carrier_dnu_guard();
create policy "members read reviews" on public.desk_carrier_reviews for select to authenticated using (desk_me() is not null);
create policy "rate as yourself" on public.desk_carrier_reviews for insert to authenticated with check (rep = desk_me());
create policy "own or ops edit reviews" on public.desk_carrier_reviews for update to authenticated using (rep = desk_me() or desk_is_ops()) with check (rep = desk_me() or desk_is_ops());
