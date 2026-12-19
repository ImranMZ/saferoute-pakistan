"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function QuickSosAccess() {
  const pathname = usePathname();
  if (pathname === "/sos" || pathname.startsWith("/admin") || pathname.startsWith("/auth")) return null;
  return <Link className="quick-sos-access" href="/sos" aria-label="Open SOS emergency tools"><span aria-hidden="true">!</span><span>SOS</span></Link>;
}
