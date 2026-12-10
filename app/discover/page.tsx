import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { chooseIdea, generateOpportunities, toggleSavedIdea } from "./actions";
import "./discover.css";

type Idea = {
  id: string;
  title: string;
  summary: string | null;
  saved: boolean;
  selected: boolean;
  details: {
    customer?: string;
    problem?: string;
    offer?: string;
    indicative_startup_capital_gbp?: number;
    indicative_hours_per_week?: number;
    first_steps?: string[];
    validation_questions?: string[];
    caveat?: string;
  };
};

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ error?: string; generated?: string; selected?: string }> }) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");
  const [{ data: profile }, { data: ideas }, params] = await Promise.all([
    supabase.from("profiles").select("display_name,interests,skills,startup_capital_gbp,hours_per_week,onboarding_completed_at").eq("id", userId).maybeSingle(),
    supabase.from("ideas").select("id,title,summary,saved,selected,details,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(12),
    searchParams
  ]);
  if (!profile?.onboarding_completed_at) redirect("/onboarding");
  const firstName = profile.display_name?.split(" ")[0] || "Founder";
  const savedIdeas = (ideas ?? []) as Idea[];

  return <main className="discover-shell">
    <header className="discover-nav">
      <Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
      <nav><Link href="/dashboard">Dashboard</Link><Link className="current" href="/discover">Discover</Link><Link href="/missions">Missions</Link></nav>
      <span className="discover-user">{firstName}</span>
    </header>
    <section className="discover-hero">
      <div className="eyebrow"><span className="pulse" /> STAGE 01 · DISCOVER</div>
      <h1>Find the idea<br/>worth <em>building.</em></h1>
      <p>Start with your skills, interests, time and resources. Explore practical directions, then validate the one that deserves your attention.</p>
      <div className="profile-strip">
        <div><small>STARTING CAPITAL</small><strong>£{(profile.startup_capital_gbp ?? 0).toLocaleString("en-GB")}</strong></div>
        <div><small>TIME EACH WEEK</small><strong>{profile.hours_per_week ?? 0} hours</strong></div>
        <div><small>INTERESTS</small><strong>{profile.interests?.length ?? 0} selected</strong></div>
        <div><small>SKILLS</small><strong>{profile.skills?.length ?? 0} selected</strong></div>
      </div>
    </section>
    <section className="opportunity-section">
      <div className="opportunity-heading"><div><span className="eyebrow">YOUR OPPORTUNITY ENGINE</span><h2>Explore your starting points.</h2><p>We match your profile to business models worth investigating.</p></div>
      <form action={generateOpportunities}><button className="button button-primary" type="submit">Generate opportunities <span>↗</span></button></form></div>
      {params.error && <p className="discover-alert">{params.error}</p>}
      {params.generated && <p className="discover-success">Your opportunity matches are ready. These are starting hypotheses to validate, not proven market opportunities.</p>}
      {params.selected && <p className="discover-success">Opportunity selected. Your next step is to validate the customer problem before committing money.</p>}
      {savedIdeas.length === 0 ? <div className="empty-opportunities"><div className="empty-symbol">✳</div><h3>Your first opportunities start here.</h3><p>Generate a first set of concepts matched to your profile. You can shortlist ideas and select one to take forward.</p><form action={generateOpportunities}><button className="button button-primary" type="submit">Find my first opportunities <span>↗</span></button></form></div> :
      <div className="idea-grid">{savedIdeas.map((idea, index) => <article className={idea.selected ? "idea-card selected" : "idea-card"} key={idea.id}>
        <div className="idea-card-top"><span>OPPORTUNITY 0{index + 1}</span>{idea.selected ? <span className="selected-tag">SELECTED</span> : <span>STARTER CONCEPT</span>}</div>
        <h3>{idea.title}</h3><p className="idea-summary">{idea.summary}</p>
        <div className="idea-detail"><small>WHO IT COULD SERVE</small><p>{idea.details.customer}</p></div>
        <div className="idea-detail"><small>THE PROBLEM TO INVESTIGATE</small><p>{idea.details.problem}</p></div>
        <div className="idea-detail"><small>POSSIBLE FIRST OFFER</small><p>{idea.details.offer}</p></div>
        <div className="idea-metrics"><span>Indicative start-up spend <strong>£{idea.details.indicative_startup_capital_gbp ?? "—"}</strong></span><span>Time to test <strong>{idea.details.indicative_hours_per_week ?? "—"} hrs/wk</strong></span></div>
        <div className="idea-actions"><form action={toggleSavedIdea}><input type="hidden" name="idea_id" value={idea.id}/><input type="hidden" name="saved" value={String(idea.saved)}/><button className="button button-outline" type="submit">{idea.saved ? "Remove from shortlist" : "Shortlist idea"}</button></form>
        <form action={chooseIdea}><input type="hidden" name="idea_id" value={idea.id}/><button className="button button-primary" type="submit">{idea.selected ? "Selected" : "Build this idea"} <span>↗</span></button></form></div>
        <p className="idea-caveat">{idea.details.caveat}</p>
      </article>)}</div>}
    </section>
    <footer className="discover-footer"><span>IGNITEHUB · FROM ZERO TO LAUNCHED</span><Link href="/dashboard">Back to command centre ↗</Link></footer>
  </main>;
}
