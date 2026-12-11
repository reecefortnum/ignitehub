"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updatePassword(formData:FormData) {
 const password=String(formData.get("password")??"");
 const confirm=String(formData.get("confirm_password")??"");
 if(password.length<12||password!==confirm)redirect("/reset-password?error=Passwords%20must%20match%20and%20contain%20at%20least%2012%20characters.");
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 if(!auth?.claims?.sub)redirect("/forgot-password?error=Your%20reset%20session%20has%20expired.%20Request%20a%20new%20link.");
 const {error}=await supabase.auth.updateUser({password});
 if(error)redirect("/reset-password?error=We%20could%20not%20update%20your%20password.%20Please%20try%20again.");
 redirect("/dashboard");
}
