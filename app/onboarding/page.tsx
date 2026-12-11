import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingQuiz from "./OnboardingQuiz";

export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("onboarding_completed_at").eq("id", userId).maybeSingle();
  if (profile?.onboarding_completed_at) redirect("/dashboard");
  const { error } = await searchParams;
  return <OnboardingQuiz error={error}/>;
}
