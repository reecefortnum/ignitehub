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
  if (!email || password.length < 8) redirect("/signup?error=Enter%20a%20valid%20email%20and%20password%20of%20at%20least%208%20characters");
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


export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) redirect("/forgot-password?error=Enter%20your%20email%20address");
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);
  if (!baseUrl) redirect("/forgot-password?error=Password%20reset%20is%20temporarily%20unavailable");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl}/auth/callback?next=/reset-password`,
  });
  if (error) redirect("/forgot-password?error=We%20could%20not%20send%20a%20reset%20link.%20Please%20try%20again.");
  redirect("/forgot-password?message=If%20an%20account%20exists%20for%20that%20email,%20a%20password%20reset%20link%20has%20been%20sent.");
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirm_password") ?? "");
  if (password.length < 8) redirect("/reset-password?error=Use%20at%20least%208%20characters");
  if (password !== confirmation) redirect("/reset-password?error=Your%20passwords%20do%20not%20match");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/forgot-password?error=Open%20the%20password%20reset%20link%20from%20your%20email%20first");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/reset-password?error=We%20could%20not%20update%20your%20password.%20Request%20a%20new%20link.");
  redirect("/login?message=Your%20password%20has%20been%20updated.%20Please%20sign%20in.");
}
