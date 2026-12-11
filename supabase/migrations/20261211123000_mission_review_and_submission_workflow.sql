create table if not exists public.mission_submissions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 business_id uuid not null references public.businesses(id) on delete cascade,
 mission_id text not null references public.missions(id),
 deliverable_id uuid not null references public.deliverables(id) on delete cascade,
 status text not null default 'submitted' check (status in ('submitted','revision_required','approved')),
 submitted_at timestamptz not null default now(),
 reviewed_at timestamptz,
 review_feedback jsonb not null default '{}'::jsonb,
 unique(user_id,business_id,mission_id)
);
create index if not exists mission_submissions_business_id_idx on public.mission_submissions(business_id);
create index if not exists mission_submissions_deliverable_id_idx on public.mission_submissions(deliverable_id);
create index if not exists mission_submissions_mission_id_idx on public.mission_submissions(mission_id);
alter table public.mission_submissions enable row level security;
drop policy if exists read_own_mission_submissions on public.mission_submissions;
create policy read_own_mission_submissions on public.mission_submissions for select to authenticated using (user_id=(select auth.uid()));
revoke all on public.mission_submissions from anon,authenticated;
grant select on public.mission_submissions to authenticated;
drop policy if exists own_user_missions on public.user_missions;
drop policy if exists read_own_user_missions on public.user_missions;
create policy read_own_user_missions on public.user_missions for select to authenticated using (user_id=(select auth.uid()));
revoke insert,update,delete on public.user_missions from anon,authenticated;

create or replace function public.submit_mission_for_review(p_business_id uuid,p_mission_id text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_user_id uuid:=auth.uid(); v_deliverable_id uuid; v_submission_id uuid;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.businesses where id=p_business_id and user_id=v_user_id) then raise exception 'Business not found'; end if;
 if not exists(select 1 from public.missions where id=p_mission_id) then raise exception 'Mission not found'; end if;
 if not exists(select 1 from public.businesses b join public.missions m on m.id=p_mission_id where b.id=p_business_id and b.user_id=v_user_id and b.current_stage=m.stage) then raise exception 'Mission is not part of the active stage'; end if;
 if exists(select 1 from public.missions where id=p_mission_id and requires_purchase=true) and not exists(select 1 from public.purchases where user_id=v_user_id and status='paid' and product='launch') then raise exception 'Launch purchase required'; end if;
 if p_mission_id='launch' and not exists(select 1 from public.businesses where id=p_business_id and user_id=v_user_id and public_is_published=true) then raise exception 'Publish your business page before launch review'; end if;
 if exists(select 1 from public.user_missions where user_id=v_user_id and mission_id=p_mission_id and status='completed') then raise exception 'Mission already completed'; end if;
 select id into v_deliverable_id from public.deliverables where user_id=v_user_id and business_id=p_business_id and mission_id=p_mission_id and type='mission_work' order by updated_at desc limit 1;
 if v_deliverable_id is null then raise exception 'Save your mission work before submitting'; end if;
 insert into public.mission_submissions(user_id,business_id,mission_id,deliverable_id,status,submitted_at,reviewed_at,review_feedback)
 values(v_user_id,p_business_id,p_mission_id,v_deliverable_id,'submitted',now(),null,'{}'::jsonb)
 on conflict(user_id,business_id,mission_id) do update set deliverable_id=excluded.deliverable_id,status='submitted',submitted_at=now(),reviewed_at=null,review_feedback='{}'::jsonb
 returning id into v_submission_id;
 insert into public.user_missions(user_id,business_id,mission_id,status) values(v_user_id,p_business_id,p_mission_id,'in_progress')
 on conflict(user_id,mission_id) do update set business_id=excluded.business_id;
 return v_submission_id;
end;
$function$;
revoke all on function public.submit_mission_for_review(uuid,text) from public,anon;
grant execute on function public.submit_mission_for_review(uuid,text) to authenticated;

create or replace function public.list_mission_review_queue()
returns table(submission_id uuid,user_id uuid,founder_name text,business_id uuid,business_name text,mission_id text,mission_title text,mission_objective text,mission_xp integer,submission_status text,submitted_at timestamptz,deliverable_content jsonb,review_feedback jsonb)
language plpgsql security definer set search_path=''
as $function$
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','') not in ('admin','reviewer') then raise exception 'Reviewer access required'; end if;
 return query
 select s.id,s.user_id,coalesce(p.display_name,p.username,'Founder'),s.business_id,coalesce(b.name,'Untitled business'),s.mission_id,m.title,m.objective,m.xp,s.status,s.submitted_at,d.content,s.review_feedback
 from public.mission_submissions s join public.profiles p on p.id=s.user_id join public.businesses b on b.id=s.business_id join public.missions m on m.id=s.mission_id join public.deliverables d on d.id=s.deliverable_id
 where s.status in ('submitted','revision_required') order by s.submitted_at asc;
end;
$function$;
revoke all on function public.list_mission_review_queue() from public,anon;
grant execute on function public.list_mission_review_queue() to authenticated;

create or replace function public.review_mission_submission(p_submission_id uuid,p_decision text,p_feedback text default '')
returns void language plpgsql security definer set search_path=''
as $function$
declare v_submission public.mission_submissions%rowtype; v_xp integer; v_stage smallint; v_reviewer_id uuid:=auth.uid();
begin
 if coalesce(auth.jwt()->'app_metadata'->>'role','') not in ('admin','reviewer') then raise exception 'Reviewer access required'; end if;
 if p_decision not in ('approved','revision_required') then raise exception 'Invalid review decision'; end if;
 if length(coalesce(p_feedback,''))>2000 then raise exception 'Feedback is too long'; end if;
 select * into v_submission from public.mission_submissions where id=p_submission_id for update;
 if not found then raise exception 'Submission not found'; end if;
 if v_submission.user_id=v_reviewer_id then raise exception 'You cannot review your own submission'; end if;
 if v_submission.status='approved' then raise exception 'Submission already approved'; end if;
 update public.mission_submissions set status=p_decision,reviewed_at=now(),review_feedback=jsonb_build_object('message',coalesce(trim(p_feedback),''),'reviewed_by',v_reviewer_id,'reviewed_at',now()) where id=p_submission_id;
 if p_decision='approved' then
  select xp,stage into v_xp,v_stage from public.missions where id=v_submission.mission_id;
  if not exists(select 1 from public.user_missions where user_id=v_submission.user_id and mission_id=v_submission.mission_id and status='completed') then
   insert into public.xp_events(user_id,amount,reason,mission_id) values(v_submission.user_id,v_xp,'mission_completed:'||v_submission.mission_id,v_submission.mission_id);
  end if;
  insert into public.user_missions(user_id,business_id,mission_id,status,completed_at) values(v_submission.user_id,v_submission.business_id,v_submission.mission_id,'completed',now())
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
revoke all on function public.review_mission_submission(uuid,text,text) from public,anon;
grant execute on function public.review_mission_submission(uuid,text,text) to authenticated;
