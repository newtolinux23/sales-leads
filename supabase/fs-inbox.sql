-- Rob's private Leads inbox (desk.fewerscreen.com/inbox/).
-- Reads the two website forms: public.fs_leads (fewerscreen.com contact form)
-- and public.quote_leads (FewerScreen Home Quotes form).
-- Only people listed in public.fs_inbox_owners can use it. Being "ops" on the
-- Sales Desk is NOT enough: the client's own staff can be ops there.
-- Applied Dec 11, 2026.

create table if not exists public.fs_inbox_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.fs_inbox_owners enable row level security;
revoke all on public.fs_inbox_owners from anon, authenticated;

-- Rob's desk login (username "rob").
insert into public.fs_inbox_owners(user_id)
  select user_id from public.desk_people where username = 'rob' and user_id is not null
  on conflict do nothing;

create or replace function public.fs_inbox_ok() returns boolean
language sql stable security definer set search_path to 'public'
as $$ select auth.uid() is not null and exists(select 1 from fs_inbox_owners where user_id = auth.uid()) $$;

-- Newest first, both forms together (500 newest from each).
create or replace function public.fs_inbox() returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $$
begin
  if not public.fs_inbox_ok() then raise exception 'not allowed'; end if;
  return coalesce((
    select jsonb_agg(x order by (x->>'created_at')::timestamptz desc) from (
      (select jsonb_build_object('src','site','id',id,'created_at',created_at,'name',name,'company',company,
         'email',email,'notes',notes,'page',page,'status',coalesce(status,'new')) x
       from fs_leads order by created_at desc limit 500)
      union all
      (select jsonb_build_object('src','quotes','id',id,'created_at',created_at,'name',name,'phone',phone,
         'email',email,'zip',zip,'trade',trade,'service',service,'urgency',urgency,'details',details,
         'page',page,'status',coalesce(status,'new'),'sent_to',sent_to) x
       from quote_leads order by created_at desc limit 500)
    ) s), '[]'::jsonb);
end $$;

-- Mark a lead new / read / done.
create or replace function public.fs_inbox_mark(p_src text, p_id bigint, p_status text) returns void
language plpgsql security definer set search_path to 'public'
as $$
begin
  if not public.fs_inbox_ok() then raise exception 'not allowed'; end if;
  if p_status not in ('new','read','done') then raise exception 'bad status'; end if;
  if p_src = 'site' then update fs_leads set status = p_status where id = p_id;
  elsif p_src = 'quotes' then update quote_leads set status = p_status where id = p_id;
  else raise exception 'bad source'; end if;
end $$;

revoke execute on function public.fs_inbox_ok(), public.fs_inbox(), public.fs_inbox_mark(text,bigint,text) from public, anon;
grant execute on function public.fs_inbox_ok(), public.fs_inbox(), public.fs_inbox_mark(text,bigint,text) to authenticated;
