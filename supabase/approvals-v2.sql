-- Approvals v2: Slack-style Approve / Need more info / Decline with a note, auto reply to the requester
alter table public.desk_msgs add column if not exists decide_note text;
alter table public.desk_msgs add column if not exists info_by uuid references public.desk_people(id);
alter table public.desk_msgs add column if not exists info_at timestamptz;

create or replace function public.desk_appr_reply(p_parent uuid, p_head text, p_note text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare r record; v_me uuid := public.desk_me(); v_body text;
begin
  select m.to_key, m.from_id, p.username into r from public.desk_msgs m join public.desk_people p on p.id=m.from_id where m.id=p_parent;
  v_body := p_head || ' @' || r.username || coalesce(nullif(': ' || nullif(btrim(p_note),''), ': '), '');
  insert into public.desk_msgs(from_id,to_key,body,parent,kind,mentions)
  values (v_me, r.to_key, left(v_body,4000), p_parent, 'msg', case when r.from_id<>v_me then array[r.from_id] else '{}'::uuid[] end);
end $$;
revoke all on function public.desk_appr_reply(uuid,text,text) from public, anon, authenticated;

create or replace function public.desk_msg_decide(p_id uuid, p_status text, p_note text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.desk_is_ops() or p_status not in ('approved','declined') then raise exception 'not allowed'; end if;
  update public.desk_msgs set status=p_status, decided_by=public.desk_me(), decided_at=now(), decide_note=nullif(btrim(left(p_note,500)),'')
   where id=p_id and kind='approval' and status='pending' and not deleted;
  if not found then raise exception 'already decided'; end if;
  perform public.desk_appr_reply(p_id, case when p_status='approved' then '✅ Approved' else '❌ Declined' end, left(p_note,500));
end $$;

create or replace function public.desk_msg_decide(p_id uuid, p_status text)
returns void language sql security definer set search_path to 'public' as $$ select public.desk_msg_decide(p_id,p_status,null::text) $$;

create or replace function public.desk_msg_ask_info(p_id uuid, p_note text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.desk_is_ops() or coalesce(btrim(p_note),'')='' then raise exception 'not allowed'; end if;
  update public.desk_msgs set info_by=public.desk_me(), info_at=now()
   where id=p_id and kind='approval' and status='pending' and not deleted;
  if not found then raise exception 'already decided'; end if;
  perform public.desk_appr_reply(p_id, '❓ Need more info', left(p_note,500));
end $$;

revoke all on function public.desk_msg_decide(uuid,text,text) from public, anon;
revoke all on function public.desk_msg_ask_info(uuid,text) from public, anon;
grant execute on function public.desk_msg_decide(uuid,text,text) to authenticated;
grant execute on function public.desk_msg_ask_info(uuid,text) to authenticated;
