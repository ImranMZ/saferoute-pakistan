import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SafePath Pakistan — Make informed journeys",
  description: "Explore area-level safety information, compare routes, and stay connected with people you trust.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to main content</a>{children}</body></html>;
}
