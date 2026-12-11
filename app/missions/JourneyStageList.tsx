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
  return <section className="stage-list journey-stage-list">
    {stages.map((stage, index) => {
      const completed = stage.missions.filter((mission) => mission.status === "completed").length;
      const total = stage.missions.length;
      const percentage = total ? Math.round((completed / total) * 100) : 0;
      return <motion.section
        className={stage.locked ? "stage-card locked" : "stage-card"}
        key={stage.id}
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.42, delay: reduceMotion ? 0 : index * 0.055, ease: "easeOut" }}
      >
        <div className="stage-heading"><div><span>STAGE 0{stage.id}</span><h2>{stage.name}</h2><p>{stage.description}</p></div><small>{stage.locked ? "IGNITEHUB LAUNCH" : stage.id === 1 ? "FREE DISCOVER" : "YOUR JOURNEY"}</small></div>
        <div className="stage-progress-meta"><span>{completed === total && total > 0 ? "STAGE COMPLETE" : "STAGE PROGRESS"}</span><strong>{completed}/{total} missions</strong></div>
        <div className="stage-progress-track" role="progressbar" aria-label={stage.name + " stage progress"} aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}><motion.i initial={{ width: reduceMotion ? percentage + "%" : "0%" }} whileInView={{ width: percentage + "%" }} viewport={{ once: true }} transition={{ duration: 0.8, delay: reduceMotion ? 0 : 0.2, ease: "easeOut" }} /></div>
        <div className="stage-missions">{stage.missions.map((mission, missionIndex) => {
          const approved = mission.submission_status === "approved";
          const submitted = mission.submission_status === "submitted";
          const revision = mission.submission_status === "revision_required";
          const done = mission.status === "completed";
          const statusText = approved ? "APPROVED" : submitted ? "SUBMITTED FOR REVIEW" : revision ? "CHANGES REQUESTED" : mission.draft_saved ? "DRAFT SAVED" : "";
          return <motion.article className={done ? "stage-mission is-complete" : "stage-mission"} key={mission.id} initial={reduceMotion ? false : { opacity: 0, x: -8 }} whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.28, delay: reduceMotion ? 0 : missionIndex * 0.035 }}>
            <motion.div className="mission-status" animate={reduceMotion ? undefined : done ? { scale: [1, 1.12, 1] } : undefined} transition={{ duration: 0.35 }}>{done ? "✓" : mission.requires_purchase ? "◇" : "○"}</motion.div>
            <div className="stage-mission-copy"><strong>{mission.title}</strong><p>{mission.objective}</p><small>DELIVERABLE · {mission.deliverable_type || "Practical business work"}{statusText ? " · " + statusText : ""}</small></div>
            <div className="mission-reward">+{mission.xp} XP</div>
            {businessId && <Link className="mission-open-link" href={"/workspace/" + businessId + "/missions/" + mission.id}>{done ? "Review work ↗" : "Open mission ↗"}</Link>}
          </motion.article>;
        })}{total === 0 && <p className="empty-stage">Missions for this stage are being prepared.</p>}</div>
        {stage.id === 1 && <Link className="stage-action" href="/discover">Continue in Discover ↗</Link>}
        {stage.locked && <p className="locked-note">Included with IGNITEHUB Launch. Your free Discover progress carries forward.</p>}
        {!businessId && <p className="locked-note">Choose an opportunity in Discover to open missions and save work to a business workspace.</p>}
      </motion.section>;
    })}
  </section>;
}
