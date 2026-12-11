create or replace function public.submit_business_enquiry(p_slug text,p_name text,p_email text,p_message text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_business_id uuid; v_enquiry_id uuid; v_email text; v_hourly_count integer;
begin
 if length(trim(coalesce(p_name,'')))<2 or length(trim(p_name))>100 then raise exception 'Enter your name'; end if;
 v_email:=lower(trim(coalesce(p_email,'')));
 if length(v_email)>254 or v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Enter a valid email address'; end if;
 if length(trim(coalesce(p_message,'')))<10 or length(trim(p_message))>2000 then raise exception 'Message must be between 10 and 2000 characters'; end if;
 select id into v_business_id from public.businesses where public_slug=p_slug and public_is_published=true;
 if v_business_id is null then raise exception 'This business page is not available'; end if;
 select count(*) into v_hourly_count from public.business_enquiries where business_id=v_business_id and created_at>now()-interval '1 hour';
 if v_hourly_count>=20 then raise exception 'This inbox is temporarily busy. Please try again later.'; end if;
 if (select count(*) from public.business_enquiries where business_id=v_business_id and email=v_email and created_at>now()-interval '1 hour')>=3 then raise exception 'Please wait before sending another enquiry'; end if;
 insert into public.business_enquiries(business_id,name,email,message) values(v_business_id,trim(p_name),v_email,trim(p_message)) returning id into v_enquiry_id;
 return v_enquiry_id;
end;
$function$;
