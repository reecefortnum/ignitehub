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
alter table public.mission_submissions enable row level security;
drop policy if exists read_own_mission_submissions on public.mission_submissions;
create policy read_own_mission_submissions on public.mission_submissions for select to authenticated using (user_id=auth.uid());
revoke all on public.mission_submissions from anon,authenticated;
grant select on public.mission_submissions to authenticated;
drop policy if exists own_user_missions on public.user_missions;
create policy read_own_user_missions on public.user_missions for select to authenticated using (user_id=auth.uid());
revoke insert,update,delete on public.user_missions from anon,authenticated;
create or replace function public.submit_mission_for_review(p_business_id uuid,p_mission_id text)
returns uuid language plpgsql security definer set search_path=public
as $$
declare v_user_id uuid:=auth.uid(); v_deliverable_id uuid; v_submission_id uuid;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.businesses where id=p_business_id and user_id=v_user_id) then raise exception 'Business not found'; end if;
 if not exists(select 1 from public.missions where id=p_mission_id) then raise exception 'Mission not found'; end if;
 if exists(select 1 from public.missions where id=p_mission_id and requires_purchase=true)
 and not exists(select 1 from public.purchases where user_id=v_user_id and status='paid' and product='launch') then raise exception 'Launch purchase required'; end if;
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
$$;
revoke all on function public.submit_mission_for_review(uuid,text) from public,anon;
grant execute on function public.submit_mission_for_review(uuid,text) to authenticated;
