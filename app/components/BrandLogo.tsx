"use client";

type BrandLogoProps = {
  compact?: boolean;
  className?: string;
};

export default function BrandLogo({ compact = false, className = "" }: BrandLogoProps) {
  return (
    <span className={`ih-brand ${compact ? "ih-brand-compact" : ""} ${className}`}>
      <svg className="ih-brand-symbol" viewBox="0 0 48 56" role="img" aria-label="IGNITEHUB symbol">
        <defs>
          <linearGradient id="ih-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0d6" />
            <stop offset=".48" stopColor="#ffc28b" />
            <stop offset="1" stopColor="#d77b4c" />
          </linearGradient>
        </defs>
        <path d="M28.7 3.5c1.4 10.1-3.2 15.3-11.1 22.1-5.2 4.5-8.8 8.7-8.8 15.4 0 5.9 4.3 10.7 10.5 11.4-2.6-5.7-.6-10.1 5.7-15.4 9.4-7.9 14.2-15.7 3.7-33.5Z" fill="url(#ih-gold)" />
        <path d="M35.8 23.4c.7 7.2-2.7 11.4-8.1 16.1-3.4 3-5.6 5.8-5.4 9.7 5.2-1.1 9.8-4.3 12.9-9.4 3-5.1 3.3-10.4.6-16.4Z" fill="#fff0d6" opacity=".9" />
        <path d="M9 46.7c4.1 3.2 9.6 4.2 14.6 2.8" fill="none" stroke="#fff0d6" strokeWidth="1.5" strokeLinecap="round" opacity=".65" />
      </svg>
      {!compact && (
        <span className="ih-brand-word">
          <span>IGNITE</span><span className="ih-brand-muted">HUB</span>
        </span>
      )}
    </span>
  );
}
