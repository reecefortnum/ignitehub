"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.assign("/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link className="brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
      <section className="auth-card">
        <div className="eyebrow"><span className="pulse" /> WELCOME BACK</div>
        <h1 className="auth-title">Your next move<br /><em>starts here.</em></h1>
        <p className="auth-copy">Sign in to continue building your business.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          {message && <p className="form-message" role="alert">{message}</p>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <span>↗</span></button>
        </form>
        <p className="auth-foot">New to IGNITEHUB? <Link href="/signup">Create an account</Link></p>
      </section>
    </main>
  );
}
