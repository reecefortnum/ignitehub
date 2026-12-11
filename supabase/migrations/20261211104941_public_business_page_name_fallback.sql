create or replace function public.get_public_business_page(p_slug text)
returns table(business_id uuid,business_name text,tagline text,offer text,price text)
language sql stable security definer set search_path=''
as $function$
 select b.id,coalesce(b.name,'Your business'),b.public_tagline,b.public_offer,b.public_price
 from public.businesses b
 where b.public_slug=p_slug and b.public_is_published=true
 limit 1;
$function$;
