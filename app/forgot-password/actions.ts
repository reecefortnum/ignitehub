"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function getResetRedirectUrl() {
 const configured=process.env.NEXT_PUBLIC_SITE_URL;
 const vercel=process.env.VERCEL_URL;
 const base=configured||(vercel?`https://${vercel}`:null);
 return base?`${base.replace(/\/$/,"")}/auth/callback?next=/reset-password`:null;
}
export async function sendPasswordReset(formData:FormData) {
 const email=String(formData.get("email")??"").trim().toLowerCase();
 if(!email)redirect("/forgot-password?error=Enter%20your%20email%20address");
 const redirectTo=getResetRedirectUrl();
 if(!redirectTo)redirect("/forgot-password?error=Password%20reset%20is%20temporarily%20unavailable");
 const supabase=await createClient();
 const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo});
 if(error)redirect("/forgot-password?error=We%20could%20not%20send%20a%20reset%20link.%20Please%20try%20again.");
 redirect("/forgot-password?message=If%20an%20account%20exists%20for%20that%20email,%20a%20reset%20link%20has%20been%20sent.");
}
