import type { Metadata } from "next";
import "./globals.css";
import "./safepath-fixes.css";
import "./voyager-desktop.css";
import "./voyager-foundation.css";
import "./help-centre.css";
import "./emergency-features.css";
import "./patrol-network.css";
import "./safety-map.css";
import "./safepath-modern.css";
import "./safepath-readability.css";
import { SyntheticDataProvider } from "@/components/synthetic-data-provider";
import SyntheticModeBanner from "@/components/synthetic-mode-banner";
import QuickSosAccess from "@/components/quick-sos-access";

export const metadata: Metadata = {
  title: "SafePath Pakistan — Make informed journeys",
  description: "Explore area-level safety information, compare routes, and stay connected with people you trust.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to main content</a><SyntheticDataProvider><SyntheticModeBanner />{children}<QuickSosAccess /></SyntheticDataProvider></body></html>;
}
