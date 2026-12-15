import Link from "next/link";
import { PLANS, formatPounds } from "@/lib/pricing";

export type UpNext =
  | { kind: "play"; title: string; level: number; xp: number; href: string; started: boolean }
  | { kind: "locked"; title: string; level: number; starterCovers: boolean }
  | { kind: "done" };

const price = (id: string) => formatPounds(PLANS.find(p => p.id === id)!.pricePence);

/** The one thing to do next: play the next mission, or unlock the next level. */
export default function UpNextCard({ next }: { next: UpNext }) {
  if (next.kind === "done") {
    return <section className="upnext upnext-done"><span className="upnext-emoji">🏆</span><div><small>All done</small><h2>Every mission complete!</h2></div></section>;
  }
  if (next.kind === "play") {
    return <section className="upnext">
      <small>Up next · Level {next.level}</small>
      <h2>{next.title}</h2>
      <p className="upnext-xp">+{next.xp} XP</p>
      <Link className="upnext-go" href={next.href}>{next.started ? "Continue ▶" : "Play ▶"}</Link>
    </section>;
  }
  return <section className="upnext upnext-locked">
    <span className="upnext-lock" aria-hidden="true">🔒</span>
    <small>Level {next.level} is locked</small>
    <h2>Unlock to keep going</h2>
    <p>Next up: {next.title}</p>
    <form action="/api/checkout" method="post">
      <input type="hidden" name="plan" value="launch" />
      <button className="upnext-go" type="submit">Unlock all 6 levels · {price("launch")}</button>
    </form>
    {next.starterCovers && <form action="/api/checkout" method="post">
      <input type="hidden" name="plan" value="starter" />
      <button className="upnext-alt" type="submit">or levels 1–3 for {price("starter")}</button>
    </form>}
    <small className="upnext-note">Pay once. Apple Pay, Google Pay or card.</small>
  </section>;
}
