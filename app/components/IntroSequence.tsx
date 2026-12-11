"use client";

import { useEffect, useState } from "react";
import BrandLogo from "./BrandLogo";

export default function IntroSequence() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const key = "ignitehub-intro-seen";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      if (sessionStorage.getItem(key)) {
        setVisible(false);
        return;
      }
      sessionStorage.setItem(key, "1");
    } catch {
      // If storage is unavailable, the intro still runs for this page view.
    }

    const duration = reduceMotion ? 650 : 3300;
    const timer = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="ih-intro" aria-label="IGNITEHUB" role="status">
      <div className="ih-intro-grain" />
      <div className="ih-intro-aurora ih-intro-aurora-one" />
      <div className="ih-intro-aurora ih-intro-aurora-two" />
      <div className="ih-intro-ring ih-intro-ring-one" />
      <div className="ih-intro-ring ih-intro-ring-two" />
      <div className="ih-intro-streak ih-intro-streak-one" />
      <div className="ih-intro-streak ih-intro-streak-two" />
      <div className="ih-intro-core">
        <div className="ih-intro-mark"><BrandLogo compact /></div>
        <div className="ih-intro-name">IGNITEHUB</div>
        <div className="ih-intro-line"><span /></div>
        <div className="ih-intro-tagline">IDEA <i>/</i> BUILD <i>/</i> LAUNCH</div>
      </div>
      <div className="ih-intro-bottom">YOUR NEXT CHAPTER STARTS HERE</div>
    </div>
  );
}
