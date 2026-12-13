-- Metals Sales Desk: security fixes from AUDIT_HANDOFF.md section 1 (Dec 13, 2026).
-- Run once in the Supabase SQL Editor of the DESK project (yxpjitdqqodfyqxvwglv), BEFORE deploying the new
-- desk-account edge function (it uses the two new desk_people columns). Safe to run again.
-- Touches only desk_* tables and functions. fs_leads, quote_leads and anything else are left alone.
begin;

do $$ begin
  if to_regclass('public.desk_people') is null then
    raise exception 'desk_people not found: this is not the desk project, nothing changed';
  end if;
end $$;

-- 1. Setup-code lockout (used by supabase/functions/desk-account). Not readable by the app: authenticated only has
--    column-level select on the safe desk_people columns, and these are not added to it.
alter table public.desk_people add column if not exists setup_fails int not null default 0;
alter table public.desk_people add column if not exists setup_locked_until timestamptz;

-- 2. UPDATE policies get WITH CHECK, so a row can't be moved to someone else or edited outside your own rows.
drop policy if exists "members edit contacts" on public.desk_contacts;
drop policy if exists "own or ops edit contacts" on public.desk_contacts;
create policy "own or ops edit contacts" on public.desk_contacts for update to authenticated
  using (created_by = desk_me() or desk_is_ops())
  with check (created_by = desk_me() or desk_is_ops());

-- Loads: a rep edits only their own loads, and only while open (quoted or booked). They can still close one
-- (booked -> delivered, quoted -> lost); after that only operations can change it, so rate/cost on a delivered
-- load can't be rewritten by the rep.
drop policy if exists "own or ops edit loads" on public.desk_loads;
create policy "own or ops edit loads" on public.desk_loads for update to authenticated
  using (desk_is_ops() or (rep = desk_me() and status in ('quoted', 'booked')))
  with check (desk_is_ops() or rep = desk_me());

drop policy if exists "own or ops edit tasks" on public.desk_tasks;
create policy "own or ops edit tasks" on public.desk_tasks for update to authenticated
  using (owner = desk_me() or desk_is_ops())
  with check (owner = desk_me() or desk_is_ops());

drop policy if exists "ops edit leads" on public.desk_leads;
create policy "ops edit leads" on public.desk_leads for update to authenticated
  using (desk_is_ops()) with check (desk_is_ops());

-- 3. Ownership columns can't be changed by non-ops at all (a WITH CHECK can't see the old row, a trigger can).
--    Stops e.g. "set created_by to me, then delete it" and moving a task's creator.
create or replace function public.desk_lock_owner_cols() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if public.desk_is_ops() then return new; end if;
  -- one branch per table: PL/pgSQL looks up new.<col> even inside a false AND, so never mix tables in one test
  if tg_table_name = 'desk_contacts' then
    if new.created_by is distinct from old.created_by then
      raise exception 'only operations can change who added a contact';
    end if;
  elsif tg_table_name = 'desk_loads' then
    if new.rep is distinct from old.rep or new.lead is distinct from old.lead
       or new.quote_no is distinct from old.quote_no or new.created_at is distinct from old.created_at then
      raise exception 'only operations can move a load to another rep or company';
    end if;
  elsif tg_table_name = 'desk_tasks' then
    if new.created_by is distinct from old.created_by or new.owner is distinct from old.owner then
      raise exception 'only operations can reassign a task';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.desk_lock_owner_cols() from public, anon, authenticated;

drop trigger if exists desk_lock_owner_cols on public.desk_contacts;
create trigger desk_lock_owner_cols before update on public.desk_contacts for each row execute function public.desk_lock_owner_cols();
drop trigger if exists desk_lock_owner_cols on public.desk_loads;
create trigger desk_lock_owner_cols before update on public.desk_loads for each row execute function public.desk_lock_owner_cols();
drop trigger if exists desk_lock_owner_cols on public.desk_tasks;
create trigger desk_lock_owner_cols before update on public.desk_tasks for each row execute function public.desk_lock_owner_cols();

-- 4. Money sanity on loads (NOT VALID: checks new writes only, never fails on old rows).
alter table public.desk_loads drop constraint if exists desk_loads_money_ok;
alter table public.desk_loads add constraint desk_loads_money_ok
  check (rate >= 0 and rate <= 10000000 and cost >= 0 and cost <= 10000000) not valid;

-- 5. approvals-v2 re-created the 2-argument desk_msg_decide without re-revoking it.
do $$ begin
  if to_regprocedure('public.desk_msg_decide(uuid,text)') is not null then
    revoke all on function public.desk_msg_decide(uuid, text) from public, anon;
    grant execute on function public.desk_msg_decide(uuid, text) to authenticated;
  end if;
end $$;

commit;

-- Check (optional): every desk UPDATE policy should now show a with_check.
-- select tablename, policyname, cmd, qual, with_check from pg_policies where tablename like 'desk_%' and cmd = 'UPDATE';
