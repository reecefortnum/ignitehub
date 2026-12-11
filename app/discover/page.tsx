import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import XPRewardToast from "@/app/components/XPRewardToast";
import IdeaReveal from "./IdeaReveal";
import { chooseIdea, generateOpportunities, toggleSavedIdea } from "./actions";
import "./discover.css";

type Idea = { id:string; title:string; summary:string|null; saved:boolean; selected:boolean; details:{fit_summary?:string;customer?:string;problem?:string;offer?:string;indicative_startup_capital_gbp?:number;indicative_hours_per_week?:number;first_steps?:string[];validation_questions?:string[];caveat?:string} };

export default async function DiscoverPage({ searchParams }: { searchParams:Promise<{error?:string;generated?:string;selected?:string}> }) {
 const supabase=await createClient();const {data:auth}=await supabase.auth.getClaims();const userId=auth?.claims?.sub;if(!userId)redirect("/login");
 const [{data:profile},{data:ideas},{data:latestXp},params]=await Promise.all([supabase.from("profiles").select("display_name,interests,skills,startup_capital_gbp,hours_per_week,onboarding_completed_at").eq("id",userId).maybeSingle(),supabase.from("ideas").select("id,title,summary,saved,selected,details,created_at").eq("user_id",userId).order("created_at",{ascending:false}).limit(12),supabase.from("xp_events").select("id,amount,reason,created_at").eq("user_id",userId).order("created_at",{ascending:false}).limit(1).maybeSingle(),searchParams]);
 if(!profile?.onboarding_completed_at)redirect("/onboarding");
 await supabase.rpc("sync_discover_mission_rewards");const firstName=profile.display_name?.split(" ")[0]||"Founder";const savedIdeas=(ideas??[]) as Idea[];
 return <><XPRewardToast initialReward={latestXp?{id:latestXp.id,amount:latestXp.amount,label:"Discovery progress saved",created_at:latestXp.created_at}:null}/><main className="discover-shell ih-discover">
  <header className="discover-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><nav><Link href="/dashboard">Home</Link><Link className="current" href="/discover">Discover</Link><Link href="/missions">Missions</Link></nav><span className="discover-user">{firstName}</span></header>
  <section className="discover-hero"><div className="eyebrow"><span className="pulse"/> STAGE 01 · DISCOVER</div><h1>No idea?<br/><em>Let’s find one.</em></h1><p>These ideas are starting points shaped around you. Explore the feeling first; open the details only when something catches your eye.</p>
   <div className="profile-strip"><div><small>STARTING BUDGET</small><strong>£{(profile.startup_capital_gbp??0).toLocaleString("en-GB")}</strong></div><div><small>TIME EACH WEEK</small><strong>{profile.hours_per_week??0} hrs</strong></div><div><small>YOUR INTERESTS</small><strong>{profile.interests?.length??0}</strong></div><div><small>YOUR SKILLS</small><strong>{profile.skills?.length??0}</strong></div></div>
  </section>
  <section className="opportunity-section"><div className="opportunity-heading"><div><span className="eyebrow">YOUR IDEA MATCHES</span><h2>What could you build?</h2><p>Keep what excites you. Skip what doesn&apos;t. There are no wrong taps.</p></div><form action={generateOpportunities}><button className="button button-primary" type="submit">More ideas <span>✦</span></button></form></div>
   {params.error&&<p className="discover-alert">{params.error}</p>}{params.generated&&<p className="discover-success">Fresh ideas, just for you. Explore what feels right.</p>}{params.selected&&<p className="discover-success">Your business workspace is ready.</p>}
   {savedIdeas.length===0?<div className="empty-opportunities"><div className="empty-symbol">✳</div><h3>Your ideas are waiting.</h3><p>We&apos;ll use your answers to create business ideas to explore.</p><form action={generateOpportunities}><button className="button button-primary" type="submit">Find my ideas ↗</button></form></div>:<IdeaReveal>{savedIdeas.map((idea,index)=><article className={idea.selected?"idea-card selected":"idea-card"} key={idea.id}>
    <div className="idea-card-top"><span>YOUR MATCH · 0{index+1}</span>{idea.selected?<span className="selected-tag">YOUR PICK ✓</span>:<span>IDEA CONCEPT</span>}</div>
    <h3>{idea.title}</h3><p className="idea-summary">{idea.summary}</p>{idea.details.fit_summary&&<p className="idea-fit-note"><span>✦</span>{idea.details.fit_summary}</p>}
    <div className="idea-metrics"><span>Starting spend<strong>£{idea.details.indicative_startup_capital_gbp??"—"}</strong></span><span>Time to test<strong>{idea.details.indicative_hours_per_week??"—"} hrs / week</strong></span></div>
    <details className="idea-more"><summary><span>Explore this idea</span><b>＋</b></summary><div className="idea-more-content">
     <div className="idea-detail"><small>WHO IT COULD HELP</small><p>{idea.details.customer}</p></div><div className="idea-detail"><small>THE PROBLEM</small><p>{idea.details.problem}</p></div><div className="idea-detail"><small>THE FIRST OFFER</small><p>{idea.details.offer}</p></div>
     <div className="idea-first-steps"><b>FIRST MOVES</b>{(idea.details.first_steps??[]).map((step,i)=><p key={i}><span>0{i+1}</span>{step}</p>)}</div>
     <Link className="idea-snapshot-link" href={"/discover/report/"+idea.id}>View full opportunity snapshot ↗</Link><p className="idea-caveat">{idea.details.caveat}</p>
    </div></details>
    <div className="idea-actions"><form action={toggleSavedIdea}><input type="hidden" name="idea_id" value={idea.id}/><input type="hidden" name="saved" value={String(idea.saved)}/><button className="button button-outline" type="submit">{idea.saved?"♥ Saved":"♡ Save"}</button></form><form action={chooseIdea}><input type="hidden" name="idea_id" value={idea.id}/><button className="button button-primary" type="submit">{idea.selected?"Open my workspace":"I like this idea"} <span>↗</span></button></form></div>
   </article>)}</IdeaReveal>}
  </section><footer className="discover-footer"><span>IGNITEHUB · FROM ZERO TO LAUNCHED</span><Link href="/dashboard">Back home ↗</Link></footer>
 </main></>;
}
