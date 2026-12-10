create or replace function public.list_mission_review_queue()
returns table(submission_id uuid,user_id uuid,founder_name text,business_id uuid,business_name text,mission_id text,mission_title text,mission_objective text,mission_xp integer,submission_status text,submitted_at timestamptz,deliverable_content jsonb,review_feedback jsonb)
language plpgsql security definer set search_path=public
as $$
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','') not in ('admin','reviewer') then raise exception 'Reviewer access required'; end if;
 return query
 select s.id,s.user_id,coalesce(p.display_name,p.username,'Founder'),s.business_id,coalesce(b.name,'Untitled business'),s.mission_id,m.title,m.objective,m.xp,s.status,s.submitted_at,d.content,s.review_feedback
 from public.mission_submissions s join public.profiles p on p.id=s.user_id join public.businesses b on b.id=s.business_id join public.missions m on m.id=s.mission_id join public.deliverables d on d.id=s.deliverable_id
 where s.status in ('submitted','revision_required') order by s.submitted_at asc;
end; $$;
revoke all on function public.list_mission_review_queue() from public,anon;
grant execute on function public.list_mission_review_queue() to authenticated;
create or replace function public.review_mission_submission(p_submission_id uuid,p_decision text,p_feedback text default '')
returns void language plpgsql security definer set search_path=public
as $$
declare v_submission public.mission_submissions%rowtype; v_xp integer;
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','') not in ('admin','reviewer') then raise exception 'Reviewer access required'; end if;
 if p_decision not in ('approved','revision_required') then raise exception 'Invalid review decision'; end if;
 if length(coalesce(p_feedback,''))>2000 then raise exception 'Feedback is too long'; end if;
 select * into v_submission from public.mission_submissions where id=p_submission_id for update;
 if not found then raise exception 'Submission not found'; end if;
 if v_submission.status='approved' then raise exception 'Submission already approved'; end if;
 update public.mission_submissions set status=p_decision,reviewed_at=now(),review_feedback=jsonb_build_object('message',coalesce(trim(p_feedback),''),'reviewed_by',auth.uid(),'reviewed_at',now()) where id=p_submission_id;
 if p_decision='approved' then
  select xp into v_xp from public.missions where id=v_submission.mission_id;
  if not exists(select 1 from public.user_missions where user_id=v_submission.user_id and mission_id=v_submission.mission_id and status='completed') then
   insert into public.xp_events(user_id,amount,reason,mission_id) values(v_submission.user_id,v_xp,'mission_completed',v_submission.mission_id);
  end if;
  insert into public.user_missions(user_id,business_id,mission_id,status,completed_at) values(v_submission.user_id,v_submission.business_id,v_submission.mission_id,'completed',now())
  on conflict(user_id,mission_id) do update set business_id=excluded.business_id,status='completed',completed_at=coalesce(public.user_missions.completed_at,now());
 end if;
end; $$;
revoke all on function public.review_mission_submission(uuid,text,text) from public,anon;
grant execute on function public.review_mission_submission(uuid,text,text) to authenticated;