import { canOpenMission, type Access } from "./access";
import type { UpNext } from "@/app/components/UpNextCard";

type M = { id: string; stage: number; position: number; title: string; xp: number; requires_purchase: boolean };

/** Work out the single next step: the first unfinished mission, or the level that needs unlocking. */
export function computeUpNext(missions: M[], status: Map<string, string | undefined>, access: Access, businessId: string | null, after?: string): UpNext {
  const ordered = [...missions].sort((a, b) => a.stage - b.stage || a.position - b.position);
  const start = after ? ordered.findIndex(m => m.id === after) + 1 : 0;
  const next = [...ordered.slice(start), ...ordered.slice(0, start)].find(m => status.get(m.id) !== "completed" && m.id !== after);
  if (!next) return { kind: "done" };
  if (!canOpenMission(access, next)) return { kind: "locked", title: next.title, level: next.stage, starterCovers: next.stage <= 3 };
  const href = businessId ? `/workspace/${businessId}/missions/${next.id}` : "/discover";
  return { kind: "play", title: next.title, level: next.stage, xp: next.xp, href, started: status.get(next.id) === "in_progress" };
}
