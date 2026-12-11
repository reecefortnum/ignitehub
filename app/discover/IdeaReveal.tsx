"use client";

import { Children, useState, type ReactNode } from "react";

export default function IdeaReveal({ children }: { children: ReactNode }) {
  const ideas = Children.toArray(children);
  const [active, setActive] = useState(0);
  const [showAll, setShowAll] = useState(false);

  if (!ideas.length) return null;

  const move = (direction: number) => {
    setShowAll(false);
    setActive((current) => (current + direction + ideas.length) % ideas.length);
  };

  return (
    <div className="ih-idea-reveal">
      <div className="ih-idea-reveal-top">
        <div>
          <span className="eyebrow">YOUR FIRST LOOK</span>
          <p>{showAll ? "All your starting points, side by side." : "One possibility at a time. Notice what sparks your interest."}</p>
        </div>
        <span className="ih-idea-count">{showAll ? ideas.length : active + 1} <i>/</i> {ideas.length}</span>
      </div>
      <div className={showAll ? "ih-idea-reveal-stage is-all" : "ih-idea-reveal-stage"}>
        {ideas.map((idea, index) => (
          <div
            className={showAll || index === active ? "ih-idea-reveal-item is-active" : "ih-idea-reveal-item"}
            aria-hidden={!showAll && index !== active}
            key={index}
          >
            {idea}
          </div>
        ))}
      </div>
      {!showAll && (
        <div className="ih-idea-reveal-controls">
          <div className="ih-idea-dots" aria-label={`Idea ${active + 1} of ${ideas.length}`}>
            {ideas.map((_, index) => (
              <button
                aria-label={`Show idea ${index + 1}`}
                aria-current={index === active ? "step" : undefined}
                className={index === active ? "is-active" : ""}
                key={index}
                onClick={() => setActive(index)}
                type="button"
              />
            ))}
          </div>
          <div className="ih-idea-arrows">
            <button className="ih-idea-back" onClick={() => move(-1)} type="button" aria-label="Previous idea">←</button>
            <button className="ih-idea-next" onClick={() => move(1)} type="button">
              {active === ideas.length - 1 ? "Start again" : "Next idea"} <span>→</span>
            </button>
          </div>
        </div>
      )}
      <button className="ih-idea-all-toggle" onClick={() => setShowAll((value) => !value)} type="button">
        {showAll ? "Explore one at a time" : "See all ideas together"}
      </button>
    </div>
  );
}
