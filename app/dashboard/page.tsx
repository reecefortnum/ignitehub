import "./dashboard.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import BrandLogo from "../components/BrandLogo";
import XPRewardToast from "../components/XPRewardToast";
import UpNextCard from "../components/UpNextCard";
import { computeUpNext } from "@/lib/next-mission";
import { getAccess } from "@/lib/access";

const stages = [
 { n:"01", name:"Discover", line:"Find an opportunity", icon:"✳" },
 { n:"02", name:"Define", line:"Know your customer", icon:"◎" },
 { n:"03", name:"Build", line:"Shape your offer", icon:"✦" },
 { n:"04", name:"Validate", line:"Get real-world proof", icon:"↗" },
 { n:"05", name:"Prepare", line:"Get launch-ready", icon:"◇" },
 { n:"06", name:"Launch", line:"Open your doors", icon:"↟" },
];

export default async function DashboardPage() {
 const supabase=await createClient();
 const {data}=await supabase.auth.getClaims();
 const claims=data?.claims as {sub?:string;app_metadata?:{role?:string}}|undefined;
 const userId=claims?.sub;
 const canReview=["admin","reviewer"].includes(claims?.app_metadata?.role??"");
 if(!userId) redirect("/login");
 await supabase.rpc("sync_discover_mission_rewards");
 const [pr,br,mr,xr,lr]=await Promise.all([
  supabase.from("profiles").select("display_name,username,onboarding_completed_at").eq("id",userId).maybeSingle(),
  supabase.from("businesses").select("id,name,current_stage,launched_at").eq("user_id",userId).order("updated_at",{ascending:false}),
  supabase.from("missions").select("id,title,objective,xp,stage").eq("requires_purchase",false).order("stage").order("position").limit(3),
  supabase.from("xp_events").select("id,amount,reason,created_at,mission_id").eq("user_id",userId).order("created_at",{ascending:false}),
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
 const activeStage=business?Math.min(6,Math.max(1,business.current_stage??1)):1;
 const journeyProgress=business?(business.launched_at?100:Math.round(((activeStage-1)/6)*100)):0;
 const nextHref=business?"/workspace/"+business.id:"/discover";
 const nextLabel=business?"Continue your business":"Find your business idea";
 const stageHref=(stage:number)=>stage===1?"/discover":business?"/workspace/"+business.id:"/discover";
 const latestXP=xr.data?.[0];
 const [{data:allMissions},{data:progress},access]=await Promise.all([
  supabase.from("missions").select("id,stage,position,title,xp,requires_purchase"),
  supabase.from("user_missions").select("mission_id,status").eq("user_id",userId),
  getAccess(supabase,userId)
 ]);
 const upNext=computeUpNext(allMissions??[],new Map((progress??[]).map(p=>[p.mission_id,p.status])),access,business?.id??null);
 return <main className="app-shell ih-dashboard">
  <XPRewardToast initialReward={latestXP?{id:latestXP.id,amount:latestXP.amount,label:latestXP.reason?.startsWith("mission_completed:")?"Mission completed":"Progress reward",created_at:latestXP.created_at}:null}/>
  <aside className="sidebar">
   <Link className="brand" href="/"><BrandLogo /></Link>
   <div className="side-label">YOUR WORKSPACE</div>
   <Link className="side-link active" href="/dashboard"><span>⌂</span> Overview</Link>
   <Link className="side-link" href="/discover"><span>✳</span> Discover</Link>
   <Link className="side-link" href="/missions"><span>◈</span> Missions</Link>
   <Link className="side-link" href="/settings"><span>⚙</span> Settings</Link>
   <div className="side-bottom">
    <div className="side-level">LEVEL {String(currentLevel?.level??1).padStart(2,"0")} <span>{(currentLevel?.name??"BEGINNER").toUpperCase()}</span></div>
    <div className="side-xp"><i style={{width:xpProgress+"%"}}/></div>
    <small>{xp} XP {nextLevel?"· "+(nextLevel.min_xp-xp)+" to next level":"· Max level reached"}</small>
    <form action={signOut}><button className="signout-button">↗ Sign out</button></form>
   </div>
  </aside>
  <nav className="mobile-app-nav" aria-label="Main navigation"><Link className="mobile-nav-item selected" href="/dashboard"><span>⌂</span><small>Home</small></Link><Link className="mobile-nav-item" href="/discover"><span>✳</span><small>Discover</small></Link><Link className="mobile-nav-item" href="/missions"><span>◈</span><small>Missions</small></Link><Link className="mobile-nav-item" href="/settings"><span>⚙</span><small>Settings</small></Link>{canReview&&<Link className="mobile-nav-item" href="/review"><span>▤</span><small>Review</small></Link>}</nav>
  <section className="dashboard-main">
   <header className="dash-header"><div><h1>Hey {first} 👋</h1><Link className="dash-retake" href="/onboarding?retake=1">Retake quiz ↺</Link></div><Link href="/settings" className="avatar-placeholder" aria-label="Open account settings">{first.slice(0,1).toUpperCase()}</Link></header><UpNextCard next={upNext}/>
   <nav className="dash-mobile-nav" aria-label="Workspace"><Link className="current" href="/dashboard">Overview</Link><Link href="/discover">Discover</Link><Link href="/missions">Missions</Link><Link href="/settings">Settings</Link></nav>
   <section className="dash-next-card">
    <div className="dash-next-copy"><span className="eyebrow"><i/> YOUR NEXT MOVE</span><h2>{business?"Keep building momentum.":"Your idea is closer than you think."}</h2><p>{business?"Pick up where you left off and turn the next part of your plan into action.":"We'll use what you told us to find opportunities that fit your interests, strengths, time and starting budget."}</p><Link className="button button-primary" href={nextHref}>{nextLabel} <span>↗</span></Link></div>
    <div className="dash-next-art" aria-hidden="true"><div className="dash-art-orbit orbit-a"/><div className="dash-art-orbit orbit-b"/><div className="dash-art-core">{business?"✦":"✳"}</div><span className="dash-art-chip chip-one">01 <b>START</b></span><span className="dash-art-chip chip-two">✦ <b>YOUR IDEA</b></span><span className="dash-art-chip chip-three">↗ <b>YOUR FUTURE</b></span></div>
   </section>
   <section className="dash-journey">
    <div className="dash-section-head"><div><span className="eyebrow">THE ROAD AHEAD</span><h2>Your launch journey</h2></div><Link href="/missions">View all missions ↗</Link></div>
    <div className="dash-journey-meta"><span>{business?"STAGE 0"+activeStage+" OF 06":"READY WHEN YOU ARE"}</span><strong>{journeyProgress}% <small>journey progress</small></strong></div>
    <div className="dash-journey-track"><i style={{width:journeyProgress+"%"}}/></div>
    <div className="dash-stage-grid">{stages.map((stage,index)=>{const status=business?.launched_at||index+1<activeStage?"complete":index+1===activeStage?"active":"upcoming";return <Link href={stageHref(index+1)} className={"dash-stage "+status} key={stage.n}><div className="dash-stage-top"><span>{stage.icon}</span><small>{stage.n}</small></div><strong>{stage.name}</strong><p>{stage.line}</p><span className="dash-stage-status">{status==="complete"?"✓ COMPLETE":status==="active"?"YOUR FOCUS":"UP NEXT"}</span></Link>})}</div>
   </section>
   <section className="dash-lower-grid">
    <article className="dash-level-card"><div className="dash-section-head"><div><span className="eyebrow">YOUR PROGRESS</span><h2>Keep levelling up.</h2></div><span className="dash-level-emblem">✦</span></div><div className="dash-level-number">{String(currentLevel?.level??1).padStart(2,"0")}<span> / LEVEL</span></div><strong className="dash-level-name">{currentLevel?.name??"Beginner"}</strong><div className="dash-level-track"><i style={{width:xpProgress+"%"}}/></div><div className="dash-level-foot"><span>{xp} XP earned</span><span>{nextLevel?(nextLevel.min_xp-xp)+" XP to "+nextLevel.name:"Top level reached"}</span></div></article>
    <article className="dash-missions-card"><div className="dash-section-head"><div><h2>Start making moves.</h2></div><Link href="/missions">All ↗</Link></div>{(mr.data??[]).map((mission)=><div className="dash-mission-row" key={mission.id}><span className="dash-mission-icon">✦</span><div><strong>{mission.title}</strong><p>{mission.objective}</p></div><small>+{mission.xp} XP</small></div>)}</article>
   </section>
   <footer className="dash-footer"><BrandLogo/><span>FROM ZERO TO LAUNCHED.</span><form action={signOut}><button className="signout-button">Sign out ↗</button></form></footer>
  </section>
 </main>;
}
