create or replace function public.publish_business_page(p_business_id uuid,p_tagline text,p_offer text,p_price text,p_contact_email text)
returns text language plpgsql security definer set search_path=''
as $function$
declare v_user_id uuid:=auth.uid(); v_slug text; v_name text;
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.purchases where user_id=v_user_id and product='launch' and status='paid') then raise exception 'IGNITEHUB Launch access required'; end if;
 if length(trim(coalesce(p_tagline,'')))<8 or length(trim(coalesce(p_tagline,'')))>120 then raise exception 'Tagline must be between 8 and 120 characters'; end if;
 if length(trim(coalesce(p_offer,'')))<15 or length(trim(coalesce(p_offer,'')))>1200 then raise exception 'Offer must be between 15 and 1200 characters'; end if;
 if length(trim(coalesce(p_price,'')))<1 or length(trim(coalesce(p_price,'')))>80 then raise exception 'Add a price or quote-based pricing'; end if;
 if length(trim(coalesce(p_contact_email,'')))>254 or trim(p_contact_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then raise exception 'Enter a valid contact email'; end if;
 select name,public_slug into v_name,v_slug from public.businesses where id=p_business_id and user_id=v_user_id and current_stage>=6;
 if not found then raise exception 'Complete the Prepare stage before publishing'; end if;
 if v_slug is null then v_slug:=trim(both '-' from regexp_replace(lower(coalesce(v_name,'business')),'[^a-z0-9]+','-','g'))||'-'||substr(p_business_id::text,1,8); end if;
 update public.businesses set public_slug=v_slug,public_is_published=true,public_tagline=trim(p_tagline),public_offer=trim(p_offer),public_price=trim(p_price),public_contact_email=lower(trim(p_contact_email)),updated_at=now()
 where id=p_business_id and user_id=v_user_id;
 return v_slug;
end;
$function$;
