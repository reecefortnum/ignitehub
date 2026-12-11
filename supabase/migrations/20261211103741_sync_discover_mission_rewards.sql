create or replace function public.review_mission_submission(p_submission_id uuid, p_decision text, p_feedback text default ''::text)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
 v_submission public.mission_submissions%rowtype;
 v_xp integer;
 v_stage smallint;
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','') not in ('admin','reviewer') then raise exception 'Reviewer access required'; end if;
 if p_decision not in ('approved','revision_required') then raise exception 'Invalid review decision'; end if;
 if length(coalesce(p_feedback,''))>2000 then raise exception 'Feedback is too long'; end if;
 select * into v_submission from public.mission_submissions where id=p_submission_id for update;
 if not found then raise exception 'Submission not found'; end if;
 if v_submission.status='approved' then raise exception 'Submission already approved'; end if;
 update public.mission_submissions set status=p_decision,reviewed_at=now(),review_feedback=jsonb_build_object('message',coalesce(trim(p_feedback),''),'reviewed_by',auth.uid(),'reviewed_at',now()) where id=p_submission_id;
 if p_decision='approved' then
  select xp,stage into v_xp,v_stage from public.missions where id=v_submission.mission_id;
  if not exists(select 1 from public.user_missions where user_id=v_submission.user_id and mission_id=v_submission.mission_id and status='completed') then
   insert into public.xp_events(user_id,amount,reason,mission_id) values(v_submission.user_id,v_xp,'mission_completed',v_submission.mission_id);
  end if;
  insert into public.user_missions(user_id,business_id,mission_id,status,completed_at)
  values(v_submission.user_id,v_submission.business_id,v_submission.mission_id,'completed',now())
  on conflict(user_id,mission_id) do update set business_id=excluded.business_id,status='completed',completed_at=coalesce(public.user_missions.completed_at,now());
  if v_submission.mission_id='launch' then
   update public.businesses set current_stage=6,launched_at=coalesce(launched_at,now()),updated_at=now() where id=v_submission.business_id and user_id=v_submission.user_id;
  else
   update public.businesses b set current_stage=least(6,v_stage+1),updated_at=now()
   where b.id=v_submission.business_id and b.user_id=v_submission.user_id
   and not exists(select 1 from public.missions m where m.stage=v_stage and not exists(select 1 from public.user_missions um where um.user_id=v_submission.user_id and um.mission_id=m.id and um.status='completed'));
  end if;
 end if;
end;
$function$;

create or replace function public.sync_discover_mission_rewards(p_report_idea_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
 v_user_id uuid := auth.uid();
 v_awarded integer := 0;
 v_xp integer;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from public.profiles where id=v_user_id and onboarding_completed_at is not null)
 and not exists(select 1 from public.user_missions where user_id=v_user_id and mission_id='complete-profile' and status='completed') then
  select xp into v_xp from public.missions where id='complete-profile';
  insert into public.xp_events(user_id,amount,reason,mission_id) values(v_user_id,v_xp,'mission_completed','complete-profile');
  insert into public.user_missions(user_id,mission_id,status,completed_at) values(v_user_id,'complete-profile','completed',now())
  on conflict(user_id,mission_id) do update set status='completed',completed_at=coalesce(public.user_missions.completed_at,now());
  v_awarded:=v_awarded+v_xp;
 end if;
 if exists(select 1 from public.ideas where user_id=v_user_id)
 and not exists(select 1 from public.user_missions where user_id=v_user_id and mission_id='generate-ideas' and status='completed') then
  select xp into v_xp from public.missions where id='generate-ideas';
  insert into public.xp_events(user_id,amount,reason,mission_id) values(v_user_id,v_xp,'mission_completed','generate-ideas');
  insert into public.user_missions(user_id,mission_id,status,completed_at) values(v_user_id,'generate-ideas','completed',now())
  on conflict(user_id,mission_id) do update set status='completed',completed_at=coalesce(public.user_missions.completed_at,now());
  v_awarded:=v_awarded+v_xp;
 end if;
 if exists(select 1 from public.ideas where user_id=v_user_id and selected=true and business_id is not null)
 and not exists(select 1 from public.user_missions where user_id=v_user_id and mission_id='select-opportunity' and status='completed') then
  select xp into v_xp from public.missions where id='select-opportunity';
  insert into public.xp_events(user_id,amount,reason,mission_id) values(v_user_id,v_xp,'mission_completed','select-opportunity');
  insert into public.user_missions(user_id,mission_id,status,completed_at) values(v_user_id,'select-opportunity','completed',now())
  on conflict(user_id,mission_id) do update set status='completed',completed_at=coalesce(public.user_missions.completed_at,now());
  v_awarded:=v_awarded+v_xp;
 end if;
 if p_report_idea_id is not null
 and exists(select 1 from public.ideas where id=p_report_idea_id and user_id=v_user_id and selected=true and business_id is not null)
 and not exists(select 1 from public.user_missions where user_id=v_user_id and mission_id='opportunity-report' and status='completed') then
  select xp into v_xp from public.missions where id='opportunity-report';
  insert into public.xp_events(user_id,amount,reason,mission_id) values(v_user_id,v_xp,'mission_completed','opportunity-report');
  insert into public.user_missions(user_id,mission_id,status,completed_at) values(v_user_id,'opportunity-report','completed',now())
  on conflict(user_id,mission_id) do update set status='completed',completed_at=coalesce(public.user_missions.completed_at,now());
  v_awarded:=v_awarded+v_xp;
 end if;
 update public.businesses b set current_stage=2,updated_at=now()
 where b.user_id=v_user_id and b.current_stage=1
 and not exists(select 1 from public.missions m where m.stage=1 and not exists(select 1 from public.user_missions um where um.user_id=v_user_id and um.mission_id=m.id and um.status='completed'));
 return v_awarded;
end;
$function$;

revoke all on function public.sync_discover_mission_rewards(uuid) from public, anon;
grant execute on function public.sync_discover_mission_rewards(uuid) to authenticated;
revoke all on function public.submit_mission_for_review(uuid,text) from public, anon;
grant execute on function public.submit_mission_for_review(uuid,text) to authenticated;
revoke all on function public.review_mission_submission(uuid,text,text) from public, anon;
grant execute on function public.review_mission_submission(uuid,text,text) to authenticated;
revoke all on function public.list_mission_review_queue() from public, anon;
grant execute on function public.list_mission_review_queue() to authenticated;
