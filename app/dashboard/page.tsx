import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect("/login");

  return (
    <main className="auth-shell">
      <Link className="brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
      <section className="auth-card">
        <div className="eyebrow"><span className="pulse" /> YOUR WORKSPACE</div>
        <h1 className="auth-title">Welcome to<br /><em>your next level.</em></h1>
        <p className="auth-copy">Your account is ready. The personalised business workspace is the next build milestone.</p>
        <div className="discover-points"><p><span>01</span> Discover your opportunity</p><p><span>02</span> Build your business foundations</p><p><span>03</span> Track missions and progress</p></div>
        <form action="/auth/signout" method="post"><button className="button button-primary auth-submit">Sign out <span>↗</span></button></form>
      </section>
    </main>
  );
}
