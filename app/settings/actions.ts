"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateFounderSettings(formData:FormData) {
 const supabase=await createClient();
 const {data:auth}=await supabase.auth.getClaims();
 const userId=auth?.claims?.sub;
 if(!userId)redirect("/login");
 const displayName=String(formData.get("display_name")??"").trim().slice(0,40);
 const budget=Number(formData.get("startup_capital_gbp"));
 const hours=Number(formData.get("hours_per_week"));
 const ambition=String(formData.get("ambition")??"");
 const risk=String(formData.get("risk_tolerance")??"");
 if(displayName.length<2||!Number.isFinite(budget)||budget<0||budget>50000||!Number.isInteger(hours)||hours<1||hours>80||!["side_hustle","full_time","scalable"].includes(ambition)||!["low","medium","high"].includes(risk))redirect("/settings?error=1");
 const {error}=await supabase.from("profiles").update({display_name:displayName,startup_capital_gbp:budget,hours_per_week:hours,ambition,risk_tolerance:risk,updated_at:new Date().toISOString()}).eq("id",userId);
 if(error)redirect("/settings?error=1");
 revalidatePath("/settings");revalidatePath("/dashboard");revalidatePath("/discover");
 redirect("/settings?saved=1");
}
