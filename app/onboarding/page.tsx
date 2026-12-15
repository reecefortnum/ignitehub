import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingQuiz, { type QuizAnswers } from "./OnboardingQuiz";

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string; retake?: string }> }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  const { error, retake } = await searchParams;
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed_at,interests,skills,startup_capital_gbp,hours_per_week,ambition,risk_tolerance")
    .eq("id", userId).maybeSingle();
  const done = Boolean(profile?.onboarding_completed_at);
  if (done && !retake) redirect("/dashboard");
  const initial: QuizAnswers | undefined = done && profile ? {
    interests: profile.interests ?? [],
    skills: profile.skills ?? [],
    capital: String(profile.startup_capital_gbp ?? "300"),
    hours: String(profile.hours_per_week ?? "8"),
    ambition: profile.ambition ?? "side_hustle",
    risk: profile.risk_tolerance ?? "medium",
  } : undefined;
  return <OnboardingQuiz error={error} initial={initial} />;
}
