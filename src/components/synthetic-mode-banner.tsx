"use client";

import { useSyntheticData } from "@/components/synthetic-data-provider";

export default function SyntheticModeBanner() {
  const { enabled, ready, records, dataLoading, dataError } = useSyntheticData();
  if (!ready || !enabled) return null;
  return (
    <aside className="synthetic-mode-banner" role="status" aria-live="polite">
      <strong>Illustrative data mode is ON</strong>
      <span>{dataLoading ? "Loading the Punjab dataset…" : dataError ? "Dataset unavailable — no illustrative records are being shown." : `${records.length} illustrative community records are active across SafePath.`}</span>
      <span className="synthetic-mode-disclaimer">Generated examples, not verified real incidents or measured safety conditions.</span>
    </aside>
  );
}
