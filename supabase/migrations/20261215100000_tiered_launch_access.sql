-- Tiered one-time plans: starter (stages 1-3), launch (all stages), pro (launch + human review).
-- Pro purchases also write a 'launch' row, so every existing product='launch' check keeps working.

alter table public.purchases
  add column if not exists stripe_checkout_session_id text,
  add column if not exists stripe_payment_intent_id text,
  add column if not exists amount_total integer,
  add column if not exists currency text;

create unique index if not exists purchases_checkout_session_product_key
  on public.purchases (stripe_checkout_session_id, product);
create index if not exists purchases_payment_intent_idx
  on public.purchases (stripe_payment_intent_id);

-- Allow the new product names if a check constraint restricts them.
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.purchases'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%product%'
  loop
    execute format('alter table public.purchases drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.purchases
  add constraint purchases_product_check check (product in ('starter', 'launch', 'pro'));

create or replace function public.has_stage_access(p_user_id uuid, p_stage integer)
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (
    select 1 from public.purchases
    where user_id = p_user_id and status = 'paid'
      and (product in ('launch', 'pro') or (product = 'starter' and p_stage <= 3))
  );
$function$;
revoke all on function public.has_stage_access(uuid, integer) from public, anon, authenticated;

-- Same as 20261211130000, with the purchase check made stage-aware.
create or replace function public.submit_mission_for_review(p_business_id uuid,p_mission_id text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_user_id uuid:=auth.uid(); v_deliverable_id uuid; v_submission_id uuid;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.businesses where id=p_business_id and user_id=v_user_id) then raise exception 'Business not found'; end if;
 if not exists(select 1 from public.missions where id=p_mission_id) then raise exception 'Mission not found'; end if;
 if not exists(select 1 from public.businesses b join public.missions m on m.id=p_mission_id where b.id=p_business_id and b.user_id=v_user_id and b.current_stage=m.stage) then raise exception 'Mission is not part of the active stage'; end if;
 if exists(select 1 from public.missions m where m.id=p_mission_id and m.requires_purchase=true and not public.has_stage_access(v_user_id,m.stage)) then raise exception 'Upgrade required for this stage'; end if;
 if p_mission_id='launch' and not exists(select 1 from public.businesses where id=p_business_id and user_id=v_user_id and public_is_published=true) then raise exception 'Publish your business page before launch review'; end if;
 if exists(select 1 from public.user_missions where user_id=v_user_id and mission_id=p_mission_id and status='completed') then raise exception 'Mission already completed'; end if;
 if exists(select 1 from public.mission_submissions where user_id=v_user_id and business_id=p_business_id and mission_id=p_mission_id and status='submitted') then raise exception 'Submission is already awaiting review'; end if;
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
