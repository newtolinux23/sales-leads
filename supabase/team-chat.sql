-- Metals Sales Desk: Team chat (rooms, replies, reactions, pins, edits, approvals, file storage)
-- Paste all of this into the Supabase SQL editor and press Run once.
alter table public.desk_msgs
  add column if not exists parent uuid references public.desk_msgs(id) on delete cascade,
  add column if not exists edited_at timestamptz,
  add column if not exists deleted boolean not null default false,
  add column if not exists kind text not null default 'msg' check (kind in ('msg','approval')),
  add column if not exists status text check (status in ('pending','approved','declined')),
  add column if not exists decided_by uuid,
  add column if not exists decided_at timestamptz,
  add column if not exists pinned boolean not null default false,
  add column if not exists pinned_by uuid,
  add column if not exists mentions uuid[] not null default '{}',
  add column if not exists file_path text,
  add column if not exists file_name text,
  add column if not exists file_type text,
  add column if not exists file_size integer;
create index if not exists desk_msgs_at on public.desk_msgs(at desc);
create index if not exists desk_msgs_parent on public.desk_msgs(parent);

create or replace function public.desk_can_read(p_to text, p_from uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.desk_me() is not null and (
    p_from = public.desk_me() or p_to = public.desk_me()::text
    or p_to in ('all','sales','approvals')
    or (p_to = 'ops' and public.desk_is_ops()))
$$;
create or replace function public.desk_can_post(p_to text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.desk_me() is not null and (
    p_to in ('all','sales','approvals')
    or (p_to = 'ops' and public.desk_is_ops())
    or exists(select 1 from public.desk_people where id::text = p_to and active and id <> public.desk_me()))
$$;

drop policy if exists "read your mail" on public.desk_msgs;
drop policy if exists "send as yourself" on public.desk_msgs;
drop policy if exists "read chat you belong to" on public.desk_msgs;
drop policy if exists "post as yourself where allowed" on public.desk_msgs;
create policy "read chat you belong to" on public.desk_msgs for select to authenticated using (public.desk_can_read(to_key, from_id));
create policy "post as yourself where allowed" on public.desk_msgs for insert to authenticated
  with check (from_id = public.desk_me() and public.desk_can_post(to_key) and deleted = false and pinned = false
    and decided_by is null and (kind = 'msg' and status is null or kind = 'approval' and status = 'pending' and to_key = 'approvals'));
revoke update, delete on public.desk_msgs from authenticated;

create or replace function public.desk_msg_edit(p_id uuid, p_body text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if length(coalesce(trim(p_body),'')) = 0 then raise exception 'empty'; end if;
  update public.desk_msgs set body = left(p_body, 4000), edited_at = now()
   where id = p_id and from_id = public.desk_me() and not deleted;
  if not found then raise exception 'not allowed'; end if;
end $$;
create or replace function public.desk_msg_delete(p_id uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  update public.desk_msgs set deleted = true, body = '', pinned = false, file_path = null, file_name = null, file_type = null, file_size = null, edited_at = now()
   where id = p_id and (from_id = public.desk_me() or public.desk_is_ops()) and not deleted;
  if not found then raise exception 'not allowed'; end if;
end $$;
create or replace function public.desk_msg_pin(p_id uuid, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  update public.desk_msgs m set pinned = p_on, pinned_by = case when p_on then public.desk_me() else null end
   where m.id = p_id and not m.deleted and m.parent is null and public.desk_can_read(m.to_key, m.from_id);
  if not found then raise exception 'not allowed'; end if;
end $$;
create or replace function public.desk_msg_decide(p_id uuid, p_status text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.desk_is_ops() or p_status not in ('approved','declined') then raise exception 'not allowed'; end if;
  update public.desk_msgs set status = p_status, decided_by = public.desk_me(), decided_at = now()
   where id = p_id and kind = 'approval' and not deleted;
  if not found then raise exception 'not found'; end if;
end $$;
revoke execute on function public.desk_msg_edit(uuid,text), public.desk_msg_delete(uuid), public.desk_msg_pin(uuid,boolean), public.desk_msg_decide(uuid,text), public.desk_can_read(text,uuid), public.desk_can_post(text) from public, anon;
grant execute on function public.desk_msg_edit(uuid,text), public.desk_msg_delete(uuid), public.desk_msg_pin(uuid,boolean), public.desk_msg_decide(uuid,text), public.desk_can_read(text,uuid), public.desk_can_post(text) to authenticated;

create table if not exists public.desk_reacts (
  msg uuid not null references public.desk_msgs(id) on delete cascade,
  person uuid not null,
  emoji text not null check (emoji in ('👍','✅','👀','🙏','❗','😂')),
  at timestamptz not null default now(),
  primary key (msg, person, emoji));
alter table public.desk_reacts enable row level security;
revoke all on public.desk_reacts from anon;
grant select, insert, delete on public.desk_reacts to authenticated;
drop policy if exists "read reactions you can see" on public.desk_reacts;
drop policy if exists "react as yourself" on public.desk_reacts;
drop policy if exists "remove your reaction" on public.desk_reacts;
create policy "read reactions you can see" on public.desk_reacts for select to authenticated
  using (exists(select 1 from public.desk_msgs m where m.id = msg and public.desk_can_read(m.to_key, m.from_id)));
create policy "react as yourself" on public.desk_reacts for insert to authenticated
  with check (person = public.desk_me() and exists(select 1 from public.desk_msgs m where m.id = msg and public.desk_can_read(m.to_key, m.from_id)));
create policy "remove your reaction" on public.desk_reacts for delete to authenticated using (person = public.desk_me());

do $$ begin
  begin alter publication supabase_realtime add table public.desk_msgs; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.desk_reacts; exception when duplicate_object then null; end;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('desk-files','desk-files', false, 10485760, array[
  'application/pdf','image/jpeg','image/png','image/gif','image/webp','image/heic','text/plain','text/csv',
  'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;
drop policy if exists "desk members upload to own folder" on storage.objects;
drop policy if exists "desk members read shared files" on storage.objects;
drop policy if exists "desk members delete own files" on storage.objects;
create policy "desk members upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'desk-files' and public.desk_me() is not null and (storage.foldername(name))[1] = public.desk_me()::text);
create policy "desk members read shared files" on storage.objects for select to authenticated
  using (bucket_id = 'desk-files' and public.desk_me() is not null and (
    (storage.foldername(name))[1] = public.desk_me()::text
    or exists(select 1 from public.desk_msgs m where m.file_path = name and not m.deleted and public.desk_can_read(m.to_key, m.from_id))));
create policy "desk members delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'desk-files' and (storage.foldername(name))[1] = public.desk_me()::text);

-- room names and empty bodies for file-only or deleted messages
alter table public.desk_msgs drop constraint if exists desk_msgs_to_key_check, add constraint desk_msgs_to_key_check check (to_key in ('all','sales','approvals','ops') or to_key ~ '^[0-9a-f-]{36}$');
alter table public.desk_msgs drop constraint if exists desk_msgs_body_check, add constraint desk_msgs_body_check check (char_length(body) <= 4000 and (char_length(body) >= 1 or file_path is not null or deleted));
