"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

type JourneyMission = {
  id: string; title: string; objective: string; xp: number; requires_purchase: boolean;
  deliverable_type: string | null; status: string | null; submission_status: string | null;
  draft_saved: boolean;
};
type JourneyStage = { id: number; name: string; description: string; missions: JourneyMission[]; locked: boolean };
type Props = { stages: JourneyStage[]; businessId: string | null };

export default function JourneyStageList({ stages, businessId }: Props) {
  const reduceMotion = useReducedMotion();
  const allMissions = stages.flatMap((stage) => stage.missions);
  const completedMissions = allMissions.filter((mission) => mission.status === "completed");
  const overallPercent = allMissions.length ? Math.round((completedMissions.length / allMissions.length) * 100) : 0;
  const earnedXp = completedMissions.reduce((total, mission) => total + mission.xp, 0);
  const nextMission = allMissions.find((mission) => mission.status !== "completed");
  const nextStage = nextMission ? stages.find((stage) => stage.missions.some((mission) => mission.id === nextMission.id)) : null;
  const nextHref = !businessId ? "/discover" : nextMission ? (nextMission.requires_purchase ? "/missions?locked=1" : "/workspace/" + businessId + "/missions/" + nextMission.id) : "/dashboard";
  return <section className="stage-list journey-stage-list">
    <motion.div className="journey-overview" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
      <div className="journey-overview-top"><div><span className="eyebrow">YOUR LAUNCH PROGRESS</span><h2>{overallPercent === 100 ? "The journey is complete." : "Every step moves it forward."}</h2><p>{overallPercent === 100 ? "You have completed every mission in the journey." : "Build your business one practical milestone at a time."}</p></div><div className="journey-overview-percent"><strong>{overallPercent}%</strong><span>COMPLETE</span></div></div>
      <div className="journey-overview-track" role="progressbar" aria-label="Overall business journey progress" aria-valuemin={0} aria-valuemax={allMissions.length} aria-valuenow={completedMissions.length}><motion.i initial={reduceMotion ? overallPercent + "%" : "0%"} animate={{ width: overallPercent + "%" }} transition={{ duration: 1, ease: "easeOut" }} /></div>
      <div className="journey-overview-bottom"><div><strong>{completedMissions.length}<span> / {allMissions.length}</span></strong><small>MISSIONS COMPLETED</small></div><div><strong>{earnedXp.toLocaleString("en-GB")}</strong><small>XP EARNED</small></div><div><strong>{stages.filter((stage) => stage.missions.length > 0 && stage.missions.every((mission) => mission.status === "completed")).length} / 6</strong><small>STAGES CLEARED</small></div></div>
      {overallPercent < 100 && <Link className="journey-next-step" href={nextHref}><span><small>NEXT STEP{nextStage ? " · " + nextStage.name.toUpperCase() : ""}</small><strong>{nextMission?.title ?? "Choose your opportunity"}</strong></span><span>Continue ↗</span></Link>}
      {overallPercent === 100 && <Link className="journey-next-step" href="/dashboard"><span><small>YOUR NEXT MOVE</small><strong>Return to your command centre</strong></span><span>Continue ↗</span></Link>}
    </motion.div>
    {stages.map((stage, index) => {
      const completed = stage.missions.filter((mission) => mission.status === "completed").length;
      const total = stage.missions.length;
      const percentage = total ? Math.round((completed / total) * 100) : 0;
      return <motion.section
        className={[ "stage-card", stage.locked ? "locked" : "", nextStage?.id === stage.id ? "is-current-stage" : "" ].filter(Boolean).join(" ")}
        key={stage.id}
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.42, delay: reduceMotion ? 0 : index * 0.055, ease: "easeOut" }}
      >
        <div className="stage-heading"><div><span>STAGE 0{stage.id}</span><h2>{stage.name}</h2><p>{stage.description}</p></div><small>{stage.locked ? "IGNITEHUB LAUNCH" : nextStage?.id === stage.id ? "CURRENT STAGE" : stage.id === 1 ? "FREE DISCOVER" : "YOUR JOURNEY"}</small></div>
        <div className="stage-progress-meta"><span>{completed === total && total > 0 ? "STAGE COMPLETE" : "STAGE PROGRESS"}</span><strong>{completed}/{total} missions</strong></div>
        <div className="stage-progress-track" role="progressbar" aria-label={stage.name + " stage progress"} aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}><motion.i initial={{ width: reduceMotion ? percentage + "%" : "0%" }} whileInView={{ width: percentage + "%" }} viewport={{ once: true }} transition={{ duration: 0.8, delay: reduceMotion ? 0 : 0.2, ease: "easeOut" }} /></div>
        <div className="stage-missions">{stage.missions.map((mission, missionIndex) => {
          const approved = mission.submission_status === "approved";
          const submitted = mission.submission_status === "submitted";
          const revision = mission.submission_status === "revision_required";
          const done = mission.status === "completed";
          const statusText = approved ? "APPROVED" : submitted ? "IN REVIEW" : revision ? "CHANGES REQUESTED" : mission.draft_saved ? "DRAFT SAVED" : "";
          return <motion.article className={done ? "stage-mission is-complete" : "stage-mission"} key={mission.id} initial={reduceMotion ? false : { opacity: 0, x: -8 }} whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.28, delay: reduceMotion ? 0 : missionIndex * 0.035 }}>
            <motion.div className="mission-status" animate={reduceMotion ? undefined : done ? { scale: [1, 1.12, 1] } : undefined} transition={{ duration: 0.35 }}>{done ? "✓" : mission.requires_purchase ? "◇" : "○"}</motion.div>
            <div className="stage-mission-copy"><strong>{mission.title}</strong><p>{mission.objective}</p><small>DELIVERABLE · {mission.deliverable_type || "Practical business work"}</small>{statusText && <span className={"mission-progress-tag " + (approved ? "approved" : submitted ? "in-review" : revision ? "needs-changes" : "draft")}>{statusText}</span>}</div>
            <div className="mission-reward">+{mission.xp} XP</div>
            {businessId && <Link className="mission-open-link" href={mission.requires_purchase ? "/missions?locked=1" : "/workspace/" + businessId + "/missions/" + mission.id}>{mission.requires_purchase ? "Unlock with Launch ↗" : done ? "Review work ↗" : "Open mission ↗"}</Link>}
          </motion.article>;
        })}{total === 0 && <p className="empty-stage">Missions for this stage are being prepared.</p>}</div>
        {stage.id === 1 && <Link className="stage-action" href="/discover">Continue in Discover ↗</Link>}
        {stage.locked && <p className="locked-note">Included with IGNITEHUB Launch. Your free Discover progress carries forward.</p>}
        {!businessId && <p className="locked-note">Choose an opportunity in Discover to open missions and save work to a business workspace.</p>}
      </motion.section>;
    })}
  </section>;
}
