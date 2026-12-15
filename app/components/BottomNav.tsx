"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard", label: "Home", icon: "🏠", match: ["/dashboard"] },
  { href: "/discover", label: "Ideas", icon: "💡", match: ["/discover"] },
  { href: "/missions", label: "Missions", icon: "🎯", match: ["/missions"] },
  { href: "/business", label: "Business", icon: "🚀", match: ["/business", "/workspace"] },
  { href: "/settings", label: "Me", icon: "😎", match: ["/settings"] },
];
const APP_ROUTES = ["/dashboard", "/discover", "/missions", "/business", "/workspace", "/settings"];

/** App-style tab bar fixed to the bottom of the screen on every signed-in page. */
export default function BottomNav() {
  const path = usePathname() ?? "";
  const inApp = APP_ROUTES.some(r => path === r || path.startsWith(r + "/"));
  // Mission play screens stay full-focus; they have their own close button.
  const playing = /^\/workspace\/[^/]+\/missions\/[^/]+/.test(path);
  if (!inApp || playing) return null;
  return <nav className="bnav" aria-label="Main navigation">
    {TABS.map(t => {
      const on = t.match.some(m => path === m || path.startsWith(m + "/"));
      return <Link key={t.href} href={t.href} className={on ? "bnav-tab on" : "bnav-tab"} aria-current={on ? "page" : undefined}>
        <span aria-hidden="true">{t.icon}</span><small>{t.label}</small>
      </Link>;
    })}
  </nav>;
}
