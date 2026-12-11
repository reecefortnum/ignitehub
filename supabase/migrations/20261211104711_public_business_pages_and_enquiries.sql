alter table public.businesses
 add column if not exists public_slug text unique,
 add column if not exists public_is_published boolean not null default false,
 add column if not exists public_tagline text,
 add column if not exists public_offer text,
 add column if not exists public_price text,
 add column if not exists public_contact_email text;

create table if not exists public.business_enquiries(
 id uuid primary key default gen_random_uuid(),
 business_id uuid not null references public.businesses(id) on delete cascade,
 name text not null,
 email text not null,
 message text not null,
 created_at timestamptz not null default now()
);
create index if not exists business_enquiries_business_created_idx on public.business_enquiries(business_id,created_at desc);
alter table public.business_enquiries enable row level security;
revoke all on public.business_enquiries from anon,authenticated;
grant select on public.business_enquiries to authenticated;
drop policy if exists business_enquiries_owner_read on public.business_enquiries;
create policy business_enquiries_owner_read on public.business_enquiries for select to authenticated
using(exists(select 1 from public.businesses b where b.id=business_enquiries.business_id and b.user_id=auth.uid()));

create or replace function public.publish_business_page(p_business_id uuid,p_tagline text,p_offer text,p_price text,p_contact_email text)
returns text language plpgsql security definer set search_path=''
as $function$
declare v_user_id uuid:=auth.uid(); v_slug text; v_name text;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 if length(trim(coalesce(p_tagline,'')))<8 or length(trim(coalesce(p_tagline,'')))>120 then raise exception 'Tagline must be between 8 and 120 characters'; end if;
 if length(trim(coalesce(p_offer,'')))<15 or length(trim(coalesce(p_offer,'')))>1200 then raise exception 'Offer must be between 15 and 1200 characters'; end if;
 if length(trim(coalesce(p_price,'')))<1 or length(trim(coalesce(p_price,'')))>80 then raise exception 'Add a price or quote-based pricing'; end if;
 if length(trim(coalesce(p_contact_email,'')))>254 or trim(p_contact_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Enter a valid contact email'; end if;
 select name into v_name from public.businesses where id=p_business_id and user_id=v_user_id and current_stage>=6;
 if not found then raise exception 'Complete the Prepare stage before publishing'; end if;
 v_slug:=trim(both '-' from regexp_replace(lower(coalesce(v_name,'business')),'[^a-z0-9]+','-','g'))||'-'||substr(p_business_id::text,1,8);
 update public.businesses set public_slug=v_slug,public_is_published=true,public_tagline=trim(p_tagline),public_offer=trim(p_offer),public_price=trim(p_price),public_contact_email=lower(trim(p_contact_email)),updated_at=now()
 where id=p_business_id and user_id=v_user_id;
 return v_slug;
end;
$function$;

create or replace function public.get_public_business_page(p_slug text)
returns table(business_id uuid,business_name text,tagline text,offer text,price text)
language sql stable security definer set search_path=''
as $function$
 select b.id,b.name,b.public_tagline,b.public_offer,b.public_price
 from public.businesses b
 where b.public_slug=p_slug and b.public_is_published=true
 limit 1;
$function$;

create or replace function public.submit_business_enquiry(p_slug text,p_name text,p_email text,p_message text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_business_id uuid; v_enquiry_id uuid; v_email text;
begin
 if length(trim(coalesce(p_name,'')))<2 or length(trim(p_name))>100 then raise exception 'Enter your name'; end if;
 v_email:=lower(trim(coalesce(p_email,'')));
 if length(v_email)>254 or v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Enter a valid email address'; end if;
 if length(trim(coalesce(p_message,'')))<10 or length(trim(p_message))>2000 then raise exception 'Message must be between 10 and 2000 characters'; end if;
 select id into v_business_id from public.businesses where public_slug=p_slug and public_is_published=true;
 if v_business_id is null then raise exception 'This business page is not available'; end if;
 if (select count(*) from public.business_enquiries where business_id=v_business_id and email=v_email and created_at>now()-interval '1 hour')>=3 then raise exception 'Please wait before sending another enquiry'; end if;
 insert into public.business_enquiries(business_id,name,email,message) values(v_business_id,trim(p_name),v_email,trim(p_message)) returning id into v_enquiry_id;
 return v_enquiry_id;
end;
$function$;

revoke all on function public.publish_business_page(uuid,text,text,text,text) from public,anon;
grant execute on function public.publish_business_page(uuid,text,text,text,text) to authenticated;
revoke all on function public.get_public_business_page(text) from public;
grant execute on function public.get_public_business_page(text) to anon,authenticated;
revoke all on function public.submit_business_enquiry(text,text,text,text) from public;
grant execute on function public.submit_business_enquiry(text,text,text,text) to anon,authenticated;
