import type { Metadata } from "next";
import "@fontsource-variable/nunito";
import "./globals.css";
import "./auth.css";
import ScrollToTop from "./components/ScrollToTop";
import BottomNav from "./components/BottomNav";

export const metadata: Metadata = {
  title: "IGNITEHUB — From zero to launched",
  description: "Discover an opportunity. Build your business. Launch with confidence.",
  applicationName: "IGNITEHUB",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ScrollToTop />{children}<BottomNav /></body></html>;
}
