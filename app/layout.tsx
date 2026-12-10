import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IGNITEHUB — From zero to launched",
  description: "Discover an opportunity. Build your business. Launch with confidence.",
  applicationName: "IGNITEHUB",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
