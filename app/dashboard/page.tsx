import "./dashboard.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import MotionReveal from "@/app/components/MotionReveal";

export default async function DashboardPage() {
 const supabase=await createClient();
 const {data}=await supabase.auth.getClaims();
 const claims=data?.claims as {sub?:string;app_metadata?:{role?:string}}|undefined;
 const userId=claims?.sub;
 const canReview=["admin","reviewer"].includes(claims?.app_metadata?.role??"");
 if(!userId) redirect("/login");
 const [pr,br,mr,xr,lr]=await Promise.all([
  supabase.from("profiles").select("display_name,username,onboarding_completed_at").eq("id",userId).maybeSingle(),
  supabase.from("businesses").select("id,name,current_stage").eq("user_id",userId).order("updated_at",{ascending:false}),
  supabase.from("missions").select("id,title,objective,xp,stage").eq("requires_purchase",false).order("stage").order("position").limit(3),
  supabase.from("xp_events").select("amount").eq("user_id",userId),
  supabase.from("levels").select("level,name,min_xp").order("level")
 ]);
 if(!pr.data?.onboarding_completed_at) redirect("/onboarding");
 const xp=(xr.data??[]).reduce((n,e)=>n+(e.amount??0),0);
 const levels=lr.data??[];
 const currentLevel=[...levels].reverse().find((item)=>xp>=item.min_xp)??levels[0];
 const nextLevel=levels.find((item)=>item.level===(currentLevel?.level??1)+1);
 const xpProgress=nextLevel?Math.max(0,Math.min(100,Math.round(((xp-currentLevel.min_xp)/(nextLevel.min_xp-currentLevel.min_xp))*100))):100;
 const business=br.data?.[0];
 const first=pr.data.display_name?.split(" ")[0]||pr.data.username||"Founder";
 return <main className="app-shell">
  <aside className="sidebar">
   <Link className="brand" href="/"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link>
   <div className="side-label">YOUR WORKSPACE</div>
   <Link className="side-link active" href="/dashboard">⌂　Overview</Link>
   <Link className="side-link" href="/discover">✳　Discover</Link>
   <Link className="side-link" href="/missions">◈　Missions</Link>
   {canReview&&<Link className="side-link" href="/review">▤　Mission review desk</Link>}
   <div className="side-bottom">
    <div className="side-level">LEVEL {String(currentLevel?.level??1).padStart(2,"0")} <span>{(currentLevel?.name??"BEGINNER").toUpperCase()}</span></div>
    <div className="side-xp"><i style={{width:xpProgress+"%"}}/></div>
    <small>{xp} XP {nextLevel?"· "+(nextLevel.min_xp-xp)+" to next level":"· Max level reached"}</small>
    <form action={signOut}><button className="signout-button">↗ Sign out</button></form>
   </div>
  </aside>
  <nav className="mobile-app-nav" aria-label="Main navigation">
   <Link className="mobile-nav-item selected" href="/dashboard"><span>⌂</span><small>Home</small></Link>
   <Link className="mobile-nav-item" href="/discover"><span>✳</span><small>Discover</small></Link>
   <Link className="mobile-nav-item" href="/missions"><span>◈</span><small>Missions</small></Link>
   {canReview&&<Link className="mobile-nav-item" href="/review"><span>▤</span><small>Review</small></Link>}
  </nav>
  <section className="dashboard-main">
   <header className="dash-header"><div><span className="eyebrow">YOUR COMMAND CENTRE</span><h1>Welcome back, <em>{first}.</em></h1><p>Your next move starts here.</p></div><div className="avatar-placeholder">{first.slice(0,1).toUpperCase()}</div></header>
   <MotionReveal className="stats-grid" stagger>
    <article className="stat-card"><span>YOUR LEVEL</span><strong>{String(currentLevel?.level??1).padStart(2,"0")}</strong><small>{currentLevel?.name??"Beginner"}</small></article>
    <article className="stat-card"><span>TOTAL XP</span><strong>{xp}</strong><small>{nextLevel?(nextLevel.min_xp-xp)+" XP to "+nextLevel.name:"Top level unlocked"}</small></article>
    <article className="stat-card"><span>BUSINESS PROJECTS</span><strong>{br.data?.length??0}</strong><small>Your ideas, taking shape</small></article>
   </MotionReveal>
   <MotionReveal className="workspace-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR BUSINESS</span><h2>{business?.name||"Your first business starts with an idea."}</h2></div><span className="status-pill">{business?"STAGE "+business.current_stage+" / 6":"NOT STARTED"}</span></div><p>{business?"Continue building your business and keep your progress moving.":"Discover opportunities that fit your skills, interests and resources. Save the ones worth exploring."}</p><Link className="button button-primary" href={business?"/workspace/"+business.id:"/discover"}>{business?"Continue your business":"Discover business ideas"} <span>↗</span></Link></MotionReveal>
   <MotionReveal className="missions-panel" stagger><div className="panel-heading"><div><span className="eyebrow">YOUR FIRST OBJECTIVES</span><h2>Start making moves.</h2></div><Link href="/missions" className="text-link">All missions ↗</Link></div>{(mr.data??[]).map((mission)=><article className="mission-row" key={mission.id}><span className="mission-index">0{mission.stage}</span><div><strong>{mission.title}</strong><p>{mission.objective}</p></div><span className="mission-xp">+{mission.xp} XP</span></article>)}</MotionReveal>
  </section>
 </main>;
}
