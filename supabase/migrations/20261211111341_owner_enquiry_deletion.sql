create or replace function public.delete_business_enquiry(p_enquiry_id uuid)
returns void language plpgsql security definer set search_path=''
as $function$
declare v_user_id uuid:=auth.uid();
begin
 if v_user_id is null then raise exception 'Authentication required'; end if;
 delete from public.business_enquiries e using public.businesses b
 where e.id=p_enquiry_id and b.id=e.business_id and b.user_id=v_user_id;
 if not found then raise exception 'Enquiry not found'; end if;
end;
$function$;
revoke all on function public.delete_business_enquiry(uuid) from public,anon;
grant execute on function public.delete_business_enquiry(uuid) to authenticated;
