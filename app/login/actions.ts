"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function getAuthRedirectUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelUrl = process.env.VERCEL_URL;
  const baseUrl = configuredUrl || (vercelUrl ? `https://${vercelUrl}` : null);
  if (!baseUrl) return null;
  return `${baseUrl.replace(/\/$/, "")}/auth/callback?next=/onboarding`;
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/login?error=Enter%20your%20email%20and%20password");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=We%20could%20not%20sign%20you%20in.%20Check%20your%20details.");
  redirect("/dashboard");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || password.length < 12) redirect("/signup?error=Enter%20a%20valid%20email%20and%20password%20of%20at%20least%2012%20characters");
  const emailRedirectTo = getAuthRedirectUrl();
  if (!emailRedirectTo) redirect("/signup?error=Account%20registration%20is%20temporarily%20unavailable.%20Please%20try%20again%20shortly.");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo },
  });
  if (error) redirect("/signup?error=We%20could%20not%20create%20your%20account.%20Please%20try%20again.");

  // Supabase intentionally returns an obfuscated response for an existing email.
  // An empty identities array identifies that response; request a fresh confirmation
  // rather than telling an existing user to create the account again.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo },
    });
  }
  redirect("/signup?message=Check%20your%20email%20to%20confirm%20your%20account.%20If%20you%20already%20signed%20up,%20we%20have%20requested%20a%20fresh%20link.");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function resendConfirmation(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) redirect("/signup?error=Enter%20your%20email%20address%20first");
  const emailRedirectTo = getAuthRedirectUrl();
  if (!emailRedirectTo) redirect("/signup?error=Email%20confirmation%20is%20temporarily%20unavailable.%20Please%20try%20again%20shortly.");
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo },
  });
  if (error) redirect("/signup?error=We%20could%20not%20resend%20the%20email.%20Please%20wait%20a%20moment%20and%20try%20again.");
  redirect("/signup?message=If%20your%20account%20needs%20confirmation,%20a%20new%20email%20has%20been%20requested.%20Check%20your%20inbox%20and%20spam.");
}
