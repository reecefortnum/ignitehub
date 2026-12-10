"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function updateBusinessName(formData: FormData) {
 const supabase=await createClient(); const {data:auth}=await supabase.auth.getClaims(); const userId=auth?.claims?.sub; if(!userId) redirect("/login");
 const id=String(formData.get("business_id")??""); const name=String(formData.get("name")??"").trim().slice(0,80); if(!/^[0-9a-f-]{36}$/i.test(id)||!name) redirect("/dashboard");
 const {error}=await supabase.from("businesses").update({name}).eq("id",id).eq("user_id",userId); if(error) redirect(`/workspace/${id}?error=Could%20not%20save%20the%20business%20name.`); redirect(`/workspace/${id}?saved=1`);
}
export async function saveValidationNote(formData: FormData) {
 const supabase=await createClient(); const {data:auth}=await supabase.auth.getClaims(); const userId=auth?.claims?.sub; if(!userId) redirect("/login");
 const businessId=String(formData.get("business_id")??"");
 const customerType=String(formData.get("customer_type")??"").trim().slice(0,120);
 const problem=String(formData.get("problem")??"").trim().slice(0,1200);
 const alternative=String(formData.get("alternative")??"").trim().slice(0,1200);
 const reaction=String(formData.get("reaction")??"").trim().slice(0,1200);
 const followUp=String(formData.get("follow_up")??"").trim().slice(0,500);
 if(!/^[0-9a-f-]{36}$/i.test(businessId)||!customerType||!problem||!reaction) redirect("/dashboard");
 const {data:business}=await supabase.from("businesses").select("id").eq("id",businessId).eq("user_id",userId).maybeSingle();
 if(!business) redirect("/dashboard");
 const {error}=await supabase.from("deliverables").insert({user_id:userId,business_id:businessId,type:"customer_validation",title:"Conversation with "+customerType,content:{customer_type:customerType,problem,alternative,reaction,follow_up:followUp,evidence_type:"founder_recorded_conversation"}});
 if(error) redirect(`/workspace/${businessId}?error=Could%20not%20save%20the%20customer%20note.`);
 redirect(`/workspace/${businessId}?note=1`);
}
