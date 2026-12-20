"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapSyntheticPoints, type SyntheticMapPoint } from "@/lib/synthetic/map-points";
import { readSyntheticWorkspace } from "@/lib/synthetic/workspace";

const STORAGE_KEY = "safepath.internal-demo.enabled.v2";

export type SyntheticRecord = {
  id: string;
  city_code: string;
  city_label: string;
  district_label: string;
  locality_label: string;
  category: string;
  scenario: string;
  incident_date: string;
};

export type SyntheticAdminReport = SyntheticRecord & {
  latitude: number;
  longitude: number;
  status: "pending" | "under_review" | "needs_information" | "approved" | "rejected";
  serious_case: boolean;
  escalation_status: "none" | "open" | "acknowledged" | "resolved";
  escalation_reason: string | null;
  escalated_at: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  expires_at: string | null;
  review_checklist: Record<string, unknown>;
};

type SyntheticDataContextValue = {
  enabled: boolean;
  ready: boolean;
  setEnabled: (enabled: boolean) => void;
  records: SyntheticRecord[];
  mapPoints: SyntheticMapPoint[];
  adminReports: SyntheticAdminReport[];
  dataLoading: boolean;
  dataError: string;
};

const SyntheticDataContext = createContext<SyntheticDataContextValue | null>(null);

const RECORD_DISCLAIMER = "SYNTHETIC PUNJAB DEMONSTRATION — NOT A REAL INCIDENT";
const MAP_DISCLAIMER = "SYNTHETIC PUNJAB MAP POINT — NOT A REAL INCIDENT LOCATION";

export function SyntheticDataProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(false);
  const [ready, setReady] = useState(false);
  const [records, setRecords] = useState<SyntheticRecord[]>([]);
  const [mapPoints, setMapPoints] = useState<SyntheticMapPoint[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [adminReports, setAdminReports] = useState<SyntheticAdminReport[]>([]);

  useEffect(() => {
    try {
      setEnabledState(window.localStorage.getItem(STORAGE_KEY) === "true");
    } catch {
      setEnabledState(false);
    }
    setReady(true);

    function syncPreference(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setEnabledState(event.key === null ? false : event.newValue === "true");
      }
    }
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  useEffect(() => {
    let active = true;
    if (!ready || !enabled) {
      setRecords([]);
      setMapPoints([]);
      setAdminReports([]);
      setDataError("");
      setDataLoading(false);
      return;
    }

    async function loadDataset() {
      setDataLoading(true);
      setDataError("");
      try {
        const supabase = createSupabaseBrowserClient();
        const [scenarioResult, mapResult, lahoreScenarioResult, lahoreMapResult] = await Promise.all([
          supabase.from("punjab_demo_scenarios")
            .select("id,city_code,city_label,district_label,locality_label,category,scenario,incident_date,synthetic,evidence_tier,publication_status,disclaimer")
            .order("city_code").order("id"),
          supabase.from("punjab_demo_map_points")
            .select("scenario_id,latitude,longitude,demo_area,time_window,synthetic,disclaimer"),
          supabase.from("demo_scenarios")
            .select("id,incident_date,city_label,category,scenario,synthetic,evidence_tier,publication_status,disclaimer")
            .order("incident_date", { ascending: false }).order("id"),
          supabase.from("demo_map_points")
            .select("scenario_id,latitude,longitude,demo_zone,time_window,synthetic,disclaimer"),
        ]);
        if (scenarioResult.error) throw scenarioResult.error;
        if (mapResult.error) throw mapResult.error;
        if (lahoreScenarioResult.error) throw lahoreScenarioResult.error;
        if (lahoreMapResult.error) throw lahoreMapResult.error;

        const rows = scenarioResult.data ?? [];
        const points = mapResult.data ?? [];
        const lahoreRows = lahoreScenarioResult.data ?? [];
        const lahorePoints = lahoreMapResult.data ?? [];
        if (rows.some((row) => row.synthetic !== true || row.evidence_tier !== "synthetic_test" || row.publication_status !== "test_only" || row.disclaimer !== RECORD_DISCLAIMER || !row.locality_label.startsWith("DEMO-AREA-"))) {
          throw new Error("A dataset record failed its integrity checks. No illustrative records were loaded.");
        }
        if (points.some((point) => point.synthetic !== true || point.disclaimer !== MAP_DISCLAIMER || !["morning", "day", "evening", "night"].includes(point.time_window) || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude))) {
          throw new Error("A map location failed its integrity checks. No illustrative locations were loaded.");
        }
        if (lahoreRows.some((row) => row.synthetic !== true || row.evidence_tier !== "synthetic_test" || row.publication_status !== "test_only" || row.disclaimer !== "FICTIONAL TEST DATA — NOT A REAL INCIDENT")) {
          throw new Error("A Lahore dataset record failed its integrity checks. No illustrative records were loaded.");
        }
        if (lahorePoints.some((point) => point.synthetic !== true || point.disclaimer !== "SYNTHETIC DEMO MARKER — NOT A REAL INCIDENT LOCATION" || !["morning", "day", "evening", "night"].includes(point.time_window) || !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude))) {
          throw new Error("A Lahore map location failed its integrity checks. No illustrative locations were loaded.");
        }

        const mapped = mapSyntheticPoints(rows, points, { stripPunjabContext: true });
        const mappedLahore = mapSyntheticPoints(lahoreRows, lahorePoints, { zoneLabel: "Lahore" });
        if (rows.length !== 144 || points.length !== rows.length || mapped.length !== points.length || lahoreRows.length !== 48 || lahorePoints.length !== lahoreRows.length || mappedLahore.length !== lahorePoints.length) {
          throw new Error("The illustrative datasets are incomplete or their records and map locations do not match.");
        }
        if (active) {
          setRecords([
            ...rows.map((row) => ({
              id: row.id,
              city_code: row.city_code,
              city_label: row.city_label.replace(" (synthetic demonstration context)", ""),
              district_label: row.district_label.replace(" (demo context)", ""),
              locality_label: row.locality_label,
              category: row.category,
              scenario: row.scenario,
              incident_date: row.incident_date,
            })),
            ...lahoreRows.map((row) => ({
              id: row.id,
              city_code: "LHR",
              city_label: row.city_label,
              district_label: "Lahore",
              locality_label: "Lahore",
              category: row.category,
              scenario: row.scenario,
              incident_date: row.incident_date,
            })),
          ]);
          const allRows = [
            ...rows.map((row) => ({ id: row.id, city_code: row.city_code, city_label: row.city_label.replace(" (synthetic demonstration context)", ""), district_label: row.district_label.replace(" (demo context)", ""), locality_label: row.locality_label, category: row.category, scenario: row.scenario, incident_date: row.incident_date })),
            ...lahoreRows.map((row) => ({ id: row.id, city_code: "LHR", city_label: row.city_label, district_label: "Lahore", locality_label: "Lahore", category: row.category, scenario: row.scenario, incident_date: row.incident_date })),
          ];
          const pointById = new Map<string, { latitude: number; longitude: number }>();
          for (const point of [...points, ...lahorePoints]) pointById.set(point.scenario_id, { latitude: point.latitude, longitude: point.longitude });
          const statuses = ["pending", "under_review", "needs_information", "approved", "rejected"] as const;
          const savedOverrides = readSyntheticWorkspace().adminReportOverrides;
          setAdminReports(allRows.map((row, index) => {
            const point = pointById.get(row.id);
            const status = statuses[index % statuses.length];
            const serious = index % 7 === 0;
            const base: SyntheticAdminReport = { ...row, latitude: point?.latitude ?? 31.5204, longitude: point?.longitude ?? 74.3587, status, serious_case: serious,
              escalation_status: serious ? (index % 3 === 0 ? "open" : "acknowledged") : "none",
              escalation_reason: serious ? "Synthetic training escalation — no real-world response requested." : null,
              escalated_at: serious ? new Date(Date.now() - (index + 1) * 3600000).toISOString() : null,
              reviewed_at: status === "pending" ? null : new Date(Date.now() - (index + 2) * 86400000).toISOString(),
              review_note: status === "pending" ? null : "Synthetic training review note.",
              expires_at: status === "approved" ? new Date(Date.now() - (index % 4 === 0 ? 86400000 : -86400000)).toISOString() : null,
              review_checklist: { first_hand_basis: "direct_witness", time_checked: true, time_verified: index % 2 === 0, location_checked: true, location_verified: index % 3 !== 0, corroboration: index % 4 === 0 ? "independent" : "single_source", privacy_reviewed: true, evidence_reviewed: true, rationale: "Synthetic example for interface training only." },
            };
            return { ...base, ...(savedOverrides[base.id] ?? {}) } as SyntheticAdminReport;
          }));
          setMapPoints([...mapped, ...mappedLahore]);
        }
      } catch (cause) {
        if (active) {
          setRecords([]);
          setMapPoints([]);
          setAdminReports([]);
          setDataError(cause instanceof Error ? cause.message : "The illustrative dataset could not be loaded.");
        }
      } finally {
        if (active) setDataLoading(false);
      }
    }

    void loadDataset();
    return () => { active = false; };
  }, [enabled, ready]);

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, "true");
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The in-memory setting still works for this page session if storage is unavailable.
    }
  }, []);

  return (
    <SyntheticDataContext.Provider value={{ enabled, ready, setEnabled, records, mapPoints, adminReports, dataLoading, dataError }}>
      {children}
    </SyntheticDataContext.Provider>
  );
}

export function useSyntheticData() {
  const context = useContext(SyntheticDataContext);
  if (!context) throw new Error("useSyntheticData must be used inside SyntheticDataProvider.");
  return context;
}
