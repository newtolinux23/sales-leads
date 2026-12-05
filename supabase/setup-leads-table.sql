-- Run once in the Supabase SQL editor. Lets the website add leads but not read them.
-- Already applied (Dec 1, 2026); kept for reference. The website form writes to public.quote_leads.
create table if not exists public.quote_leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  trade text not null check (trade in ('hvac','plumbing','electrical')),
  service text, urgency text, details text check (char_length(details) <= 1000),
  name text not null, zip text not null check (zip ~ '^[0-9]{5}$'),
  phone text not null, email text,
  consent boolean not null check (consent), consent_text text not null,
  page text, user_agent text,
  sent_to text[] default '{}', status text not null default 'new'
);
alter table public.quote_leads enable row level security;
create policy "website can insert leads" on public.quote_leads for insert to anon with check (consent);
