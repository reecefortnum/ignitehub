import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { chooseIdea } from "../../actions";
import "./report.css";

type ReportDetails = {
  customer?: string;
  problem?: string;
  offer?: string;
  indicative_startup_capital_gbp?: number;
  indicative_hours_per_week?: number;
  first_steps?: string[];
  validation_questions?: string[];
  caveat?: string;
};

export default async function OpportunityReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: idea } = await supabase.from("ideas")
    .select("id,title,summary,details,selected")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (!idea) notFound();
  await supabase.rpc("sync_discover_mission_rewards", { p_report_idea_id: id });

  const details = (idea.details ?? {}) as unknown as ReportDetails;
  const firstSteps = details.first_steps ?? [];
  const questions = details.validation_questions ?? [];

  return <main className="report-shell">
    <header className="report-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><Link href="/discover">← Back to ideas</Link></header>
    <section className="report-hero">
      <div className="eyebrow"><span className="pulse"/> YOUR OPPORTUNITY SNAPSHOT</div>
      <div className="report-status">STARTER HYPOTHESIS · NOT YET VALIDATED</div>
      <h1>{idea.title}</h1>
      <p>{idea.summary}</p>
      <div className="report-resource-grid">
        <div><span>INDICATIVE START-UP BUDGET</span><strong>£{(details.indicative_startup_capital_gbp ?? 0).toLocaleString("en-GB")}</strong><small>Initial planning estimate</small></div>
        <div><span>TIME TO TEST EACH WEEK</span><strong>{details.indicative_hours_per_week ?? "—"} hrs</strong><small>Suggested starting commitment</small></div>
        <div><span>VALIDATION STATUS</span><strong>Not tested</strong><small>Customer evidence still needed</small></div>
      </div>
    </section>
    <section className="report-grid">
      <article className="report-panel"><span className="report-label">01 · THE CUSTOMER</span><h2>Who could this serve?</h2><p>{details.customer ?? "Define a specific customer group before committing."}</p></article>
      <article className="report-panel"><span className="report-label">02 · THE PROBLEM</span><h2>What needs solving?</h2><p>{details.problem ?? "Research the problem with potential customers."}</p></article>
      <article className="report-panel"><span className="report-label">03 · THE OFFER</span><h2>What could you sell?</h2><p>{details.offer ?? "Shape a clear product or service offer."}</p></article>
      <article className="report-panel report-caution"><span className="report-label">04 · WHAT WE DON&apos;T KNOW YET</span><h2>Evidence before investment.</h2><p>This snapshot is matched to your quiz answers. It does not contain verified market-size figures, live competitor research, confirmed demand or guaranteed earnings. Those need to be researched and tested before you spend money.</p></article>
    </section>
    <section className="report-action-section">
      <div><span className="report-label">YOUR FIRST THREE MOVES</span><h2>Test the idea in the real world.</h2></div>
      <div className="report-steps">{firstSteps.map((step, index)=><article key={index}><span>0{index+1}</span><p>{step}</p></article>)}</div>
    </section>
    <section className="report-questions"><div><span className="report-label">VALIDATION CHECK</span><h2>Questions to answer</h2><p>Use these in real conversations before treating the idea as a business opportunity.</p></div><div>{questions.map((question,index)=><article key={index}><span>?</span>{question}</article>)}</div></section>
    <section className="report-bottom"><div><span className="eyebrow">READY TO MOVE?</span><h2>Turn this idea into<br/><em>a real business.</em></h2><p>Your next step is to make this opportunity yours.</p></div><form action={chooseIdea}><input type="hidden" name="idea_id" value={idea.id}/><button className="button button-primary" type="submit">{idea.selected ? "Open business workspace" : "Build this idea"} ↗</button></form></section>
    <footer className="report-footer">IGNITEHUB · FROM ZERO TO LAUNCHED</footer>
  </main>;
}
