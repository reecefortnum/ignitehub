"use client";

import { useEffect, useState } from "react";

type Reward = { amount: number; label?: string; id?: string };

export default function XPRewardToast() {
  const [reward, setReward] = useState<Reward | null>(null);

  useEffect(() => {
    let dismiss: ReturnType<typeof setTimeout> | undefined;
    const show = (detail: Reward) => {
      if (!Number.isFinite(detail.amount) || detail.amount <= 0) return;
      setReward(detail);
      if (dismiss) clearTimeout(dismiss);
      dismiss = setTimeout(() => setReward(null), 4200);
    };
    const onReward = (event: Event) => show((event as CustomEvent<Reward>).detail);
    window.addEventListener("ignitehub:xp", onReward);

    const params = new URLSearchParams(window.location.search);
    const amount = Number(params.get("xp"));
    if (amount > 0) {
      show({ amount, label: params.get("reward") || "Mission completed" });
      params.delete("xp");
      params.delete("reward");
      const query = params.toString();
      window.history.replaceState({}, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
    }

    return () => {
      window.removeEventListener("ignitehub:xp", onReward);
      if (dismiss) clearTimeout(dismiss);
    };
  }, []);

  if (!reward) return null;
  return (
    <div className="ih-xp-toast" role="status" aria-live="polite">
      <div className="ih-xp-burst" aria-hidden="true"><span>✦</span><i /><b /><em /></div>
      <div className="ih-xp-copy"><small>REWARD UNLOCKED</small><strong>+{reward.amount} XP</strong><span>{reward.label || "You made progress."}</span></div>
      <div className="ih-xp-spark" aria-hidden="true">✧</div>
    </div>
  );
}
