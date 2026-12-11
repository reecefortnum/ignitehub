drop policy if exists business_enquiries_owner_read on public.business_enquiries;
create policy business_enquiries_owner_read on public.business_enquiries for select to authenticated
using(exists(select 1 from public.businesses b where b.id=business_enquiries.business_id and b.user_id=(select auth.uid())));

drop policy if exists read_own_mission_submissions on public.mission_submissions;
create policy read_own_mission_submissions on public.mission_submissions for select to authenticated
using(user_id=(select auth.uid()));

drop policy if exists read_own_user_missions on public.user_missions;
create policy read_own_user_missions on public.user_missions for select to authenticated
using(user_id=(select auth.uid()));

create index if not exists mission_submissions_business_id_idx on public.mission_submissions(business_id);
create index if not exists mission_submissions_deliverable_id_idx on public.mission_submissions(deliverable_id);
create index if not exists mission_submissions_mission_id_idx on public.mission_submissions(mission_id);
