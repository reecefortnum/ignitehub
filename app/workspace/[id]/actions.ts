"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function updateBusinessName(formData: FormData) {
 const supabase=await createClient(); const {data:auth}=await supabase.auth.getClaims(); const userId=auth?.claims?.sub; if(!userId) redirect("/login");
 const id=String(formData.get("business_id")??""); const name=String(formData.get("name")??"").trim().slice(0,80); if(!/^[0-9a-f-]{36}$/i.test(id)||!name) redirect("/dashboard");
 const {error}=await supabase.from("businesses").update({name}).eq("id",id).eq("user_id",userId); if(error) redirect(`/workspace/${id}?error=Could%20not%20save%20the%20business%20name.`); redirect(`/workspace/${id}?saved=1`);
}