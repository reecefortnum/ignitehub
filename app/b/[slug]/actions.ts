"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitBusinessEnquiry(formData:FormData) {
 const supabase=await createClient();
 const slug=String(formData.get("slug")??"").trim();
 const name=String(formData.get("name")??"").trim().slice(0,100);
 const email=String(formData.get("email")??"").trim().slice(0,254);
 const message=String(formData.get("message")??"").trim().slice(0,2000);
 if(!/^[a-z0-9-]{5,100}$/.test(slug)||name.length<2||!/^\S+@\S+\.\S+$/.test(email)||message.length<10)redirect("/404");
 const {error}=await supabase.rpc("submit_business_enquiry",{p_slug:slug,p_name:name,p_email:email,p_message:message});
 if(error)redirect(`/b/${slug}?error=1`);
 redirect(`/b/${slug}?sent=1`);
}
