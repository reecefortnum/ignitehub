import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import JourneyStageList from "./JourneyStageList";
import "./missions.css";

const stages = [
  { id: 1, name: "Discover", description: "Find a business opportunity worth investigating." },
  { id: 2, name: "Define", description: "Turn the idea into a clear customer, problem and business model." },
  { id: 3, name: "Build", description: "Create the offer, pricing, costs and brand foundations." },
  { id: 4, name: "Validate", description: "Research alternatives and speak to real potential customers." },
  { id: 5, name: "Prepare", description: "Set up marketing, operations and the route to your first customer." },
  { id: 6, name: "Launch", description: "Make the business publicly available and ready to take enquiries or orders." }
];

export default async function MissionsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");
  const [{ data: profile }, { data: missions }, { data: progress }, { data: business }, { data: savedWork }, { data: submissions }] = await Promise.all([
    supabase.from("profiles").select("display_name,onboarding_completed_at").eq("id", userId).maybeSingle(),
    supabase.from("missions").select("id,stage,position,title,objective,xp,requires_purchase,deliverable_type").order("stage").order("position"),
    supabase.from("user_missions").select("mission_id,status").eq("user_id", userId),
    supabase.from("businesses").select("id,name").eq("user_id",userId).order("updated_at",{ascending:false}).limit(1).maybeSingle(),
    supabase.from("deliverables").select("mission_id").eq("user_id",userId).eq("type","mission_work"),
    supabase.from("mission_submissions").select("mission_id,status").eq("user_id",userId)
  ]);
  if (!profile?.onboarding_completed_at) redirect("/onboarding");
  const progressById = new Map((progress ?? []).map((item) => [item.mission_id, item.status]));
  const savedMissionIds = new Set((savedWork ?? []).map((item) => item.mission_id));
  const submissionStatus = new Map((submissions ?? []).map((item) => [item.mission_id,item.status]));
  const freeCount = (missions ?? []).filter((mission) => !mission.requires_purchase).length;
  const completedCount = (progress ?? []).filter((item) => item.status === "completed").length;
  const journeyStages = stages.map((stage) => {
    const stageMissions = (missions ?? []).filter((mission) => mission.stage === stage.id);
    return {
      ...stage,
      locked: stageMissions.length > 0 && stageMissions.every((mission) => mission.requires_purchase),
      missions: stageMissions.map((mission) => ({
        id: mission.id, title: mission.title, objective: mission.objective, xp: mission.xp,
        requires_purchase: mission.requires_purchase, deliverable_type: mission.deliverable_type,
        status: progressById.get(mission.id) ?? null,
        submission_status: submissionStatus.get(mission.id) ?? null,
        draft_saved: savedMissionIds.has(mission.id)
      }))
    };
  });

  return <main className="missions-shell">
    <header className="missions-nav"><Link className="brand" href="/dashboard"><span className="brand-mark">I</span> IGNITE<span>HUB</span></Link><nav><Link href="/dashboard">Dashboard</Link><Link href="/discover">Discover</Link><Link className="current" href="/missions">Missions</Link></nav></header>
    <section className="missions-hero"><div className="eyebrow"><span className="pulse"/> YOUR BUSINESS JOURNEY</div><h1>Six stages.<br/><em>One real launch.</em></h1><p>Every mission is designed to move the business forward. Progress should come from useful work and evidence, not simply clicking a button.</p><div className="mission-summary"><div><small>MISSIONS AVAILABLE FREE</small><strong>{freeCount}</strong></div><div><small>MISSIONS COMPLETED</small><strong>{completedCount}</strong></div><div><small>JOURNEY STAGES</small><strong>06</strong></div></div></section>
    <JourneyStageList stages={journeyStages} businessId={business?.id ?? null} />
    <footer className="missions-footer"><span>IGNITEHUB · FROM ZERO TO LAUNCHED</span><Link href="/dashboard">Back to command centre ↗</Link></footer>
  </main>;
}
