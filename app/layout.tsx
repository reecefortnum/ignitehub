import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import ScrollToTop from "./components/ScrollToTop";
import XPRewardToast from "./components/XPRewardToast";

export const metadata: Metadata = {
  title: "IGNITEHUB — From zero to launched",
  description: "Discover an opportunity. Build your business. Launch with confidence.",
  applicationName: "IGNITEHUB",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ScrollToTop /><XPRewardToast />{children}</body></html>;
}
