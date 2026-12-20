"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Public-only controls should not be rendered inside the restricted admin workspace. */
export default function PublicSiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
