"use client";

import { useSyntheticData } from "@/components/synthetic-data-provider";
import { usePathname } from "next/navigation";

export default function SyntheticModeBanner() {
  const { enabled, ready, records, dataLoading, dataError } = useSyntheticData();
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  if (!ready || !enabled) return null;
  return (
    <aside className="synthetic-mode-banner" role="status" aria-live="polite">
      <strong>{isAdmin ? "Sample data mode is ON" : "Sample data mode is ON"}</strong>
      <span>{dataLoading ? "Loading sample data…" : dataError ? "Sample data is unavailable, so no sample records are being shown." : isAdmin ? `${records.length} sample records are shown across admin pages. Changes to real records and real dispatch are disabled.` : `${records.length} sample records are available across supported map and community views.`}</span>
      <span className="synthetic-mode-disclaimer">Sample information only. It is not verified incident data or a measure of real-world safety.</span>
    </aside>
  );
}
