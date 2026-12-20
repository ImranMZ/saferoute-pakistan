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
      <strong>{isAdmin ? "Admin Synthetic Mode is ON" : "Illustrative data mode is ON"}</strong>
      <span>{dataLoading ? "Loading synthetic datasets…" : dataError ? "Dataset unavailable — no synthetic records are being shown." : isAdmin ? `${records.length} fictional records are active across admin read views. Production mutations and dispatch are blocked.` : `${records.length} map and community examples are active. Open Exhibition Mode for connected workflows.`}</span>
      <span className="synthetic-mode-disclaimer">Generated examples, not verified real incidents or measured safety conditions.</span>
    </aside>
  );
}
