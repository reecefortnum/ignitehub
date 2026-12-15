"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const allowedRisk = new Set(["low", "medium", "high"]);
const allowedAmbition = new Set(["side_hustle", "replace_income", "full_time", "scalable", "exit"]);

export async function saveOnboarding(formData: FormData) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const submittedName = String(formData.get("display_name") ?? "").trim().slice(0, 60);
  const { data: existingProfile } = await supabase.from("profiles").select("display_name,username").eq("id", userId).maybeSingle();
  const displayName = submittedName || existingProfile?.display_name || existingProfile?.username || "Founder";
  const background = String(formData.get("background") ?? "").trim().slice(0, 500);
  const capital = Number(formData.get("startup_capital_gbp"));
  const hours = Number(formData.get("hours_per_week"));
  const risk = String(formData.get("risk_tolerance") ?? "medium");
  const ambition = String(formData.get("ambition") ?? "side_hustle");
  const interests = formData.getAll("interests").map(String).slice(0, 10);
  const skills = formData.getAll("skills").map(String).slice(0, 10);
  const industries = formData.getAll("industries").map(String).slice(0, 10);

  if (!Number.isFinite(capital) || capital < 0 || capital > 10000000 ||
      !Number.isInteger(hours) || hours < 1 || hours > 168 ||
      !allowedRisk.has(risk) || !allowedAmbition.has(ambition)) {
    redirect("/onboarding?retake=1&error=Please%20check%20your%20answers.");
  }

  const { error } = await supabase.from("profiles").update({
    display_name: displayName,
    background: background || null,
    startup_capital_gbp: Math.round(capital),
    hours_per_week: hours,
    risk_tolerance: risk,
    ambition,
    interests,
    skills,
    preferred_industries: industries,
    onboarding_completed_at: new Date().toISOString(),
  }).eq("id", userId);

  if (error) redirect("/onboarding?retake=1&error=We%20could%20not%20save%20your%20profile.%20Please%20try%20again.");
  redirect("/discover/vision");
}
