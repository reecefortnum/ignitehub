import { gbp, makeItBack } from "@/lib/economics";

/** Visual "make it back" maths for one idea. Example figures only, never a promise. */
export default function MakeItBack({ title, startup = 0, compact = false }: { title: string; startup?: number; compact?: boolean }) {
  const m = makeItBack(title, startup);
  if (!m) return null;
  const sales = Math.min(m.salesToProfit, 12);
  return <div className={compact ? "mib mib-compact" : "mib"}>
    <div className="mib-hero">
      <span className="mib-emoji" aria-hidden="true">{m.emoji}</span>
      <div><b>{m.salesToPayBackPlan === 1 ? `Your 1st ${m.unit}` : `${m.salesToPayBackPlan} ${m.unit}s`}</b><small>{m.salesToPayBackPlan === 1 ? "pays" : "pay"} back IGNITEHUB</small></div>
    </div>
    <div className="mib-stats">
      <div><b>{gbp(m.keep)}</b><small>you keep per {m.unit}*</small></div>
      <div><b>{m.salesToProfit}</b><small>sales to cover everything</small></div>
      <div className="mib-big"><b>{gbp(m.tenSales)}</b><small>if you make 10 sales</small></div>
    </div>
    {!compact && <div className="mib-track" aria-label={`${m.salesToProfit} sales to cover ${gbp(m.planPounds + m.startup)} in costs`}>
      {Array.from({ length: sales }).map((_, i) => <i key={i} className={i < m.salesToPayBackPlan ? "paid" : ""} />)}
      <span>🎉</span>
    </div>}
    <p className="mib-note">*Example figures to show the maths. Not a promise. What you make depends on you.</p>
  </div>;
}
