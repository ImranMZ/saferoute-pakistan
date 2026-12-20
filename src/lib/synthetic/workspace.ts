"use client";

import type { SyntheticRecord } from "@/components/synthetic-data-provider";

const KEY = "safepath.synthetic-workspace.v1";

export type SimulatedReport = {
  id: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  occurred_at: string | null;
  created_at: string;
  status: "pending" | "under_review" | "needs_information" | "approved" | "rejected";
  evidence_name: string | null;
  evidence_type: string | null;
  evidence_size: number | null;
  evidence_reviewed: boolean;
  review_note: string | null;
};

export type SimulatedSavedItem = {
  id: string;
  item_type: "place" | "route";
  title: string;
  payload: Record<string, unknown>;
  created_at: string;
};

export type SimulatedAssistanceRequest = {
  id: string;
  service_type: string;
  category: string;
  description: string;
  status: "pending" | "reviewing" | "assigned" | "closed";
  created_at: string;
  latitude: number;
  longitude: number;
};

export type SimulatedNotification = {
  id: string;
  title: string;
  message: string;
  created_at: string;
  read: boolean;
};

export type SyntheticAuditEntry = {
  id: string;
  report_id: string;
  action: string;
  note: string | null;
  created_at: string;
  reviewer_label: string;
};

export type SyntheticWorkspace = {
  reports: SimulatedReport[];
  savedItems: SimulatedSavedItem[];
  notifications: SimulatedNotification[];
  assistanceRequests: SimulatedAssistanceRequest[];
  audit: SyntheticAuditEntry[];
  adminReportOverrides: Record<string, Record<string, unknown>>;
};

const emptyWorkspace = (): SyntheticWorkspace => ({ reports: [], savedItems: [], notifications: [], assistanceRequests: [], audit: [], adminReportOverrides: {} });

export function readSyntheticWorkspace(): SyntheticWorkspace {
  if (typeof window === "undefined") return emptyWorkspace();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyWorkspace();
    const value = JSON.parse(raw) as Partial<SyntheticWorkspace>;
    return {
      reports: Array.isArray(value.reports) ? value.reports : [],
      savedItems: Array.isArray(value.savedItems) ? value.savedItems : [],
      notifications: Array.isArray(value.notifications) ? value.notifications : [],
      assistanceRequests: Array.isArray(value.assistanceRequests) ? value.assistanceRequests : [],
      audit: Array.isArray(value.audit) ? value.audit : [],
      adminReportOverrides: value.adminReportOverrides && typeof value.adminReportOverrides === "object" ? value.adminReportOverrides : {},
    };
  } catch {
    return emptyWorkspace();
  }
}

export function writeSyntheticWorkspace(workspace: SyntheticWorkspace): void {
  if (typeof window === "undefined") throw new Error("Synthetic workspace is available only in a browser.");
  window.localStorage.setItem(KEY, JSON.stringify(workspace));
  window.dispatchEvent(new CustomEvent("safepath:synthetic-workspace"));
}

export function createSimulatedReport(input: Omit<SimulatedReport, "id" | "created_at" | "status" | "review_note" | "evidence_reviewed">): SimulatedReport {
  const workspace = readSyntheticWorkspace();
  const report: SimulatedReport = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString(), status: "pending", evidence_reviewed: false, review_note: null };
  workspace.reports.unshift(report);
  workspace.notifications.unshift({ id: crypto.randomUUID(), title: "Observation submitted", message: "Your illustrative observation is in the simulated review queue.", created_at: report.created_at, read: false });
  writeSyntheticWorkspace(workspace);
  return report;
}

export function createSimulatedAssistanceRequest(input: Omit<SimulatedAssistanceRequest, "id" | "created_at" | "status">): SimulatedAssistanceRequest {
  const workspace = readSyntheticWorkspace();
  const request: SimulatedAssistanceRequest = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString(), status: "pending" };
  workspace.assistanceRequests.unshift(request);
  workspace.notifications.unshift({
    id: crypto.randomUUID(),
    title: "Sample assistance request saved",
    message: "This request is stored in the local sample workflow. No dispatcher was notified and no unit was assigned.",
    created_at: request.created_at,
    read: false,
  });
  writeSyntheticWorkspace(workspace);
  return request;
}

export function updateSimulatedAssistanceRequest(id: string, patch: Partial<SimulatedAssistanceRequest> & { assigned_unit_id?: string | null }): void {
  const workspace = readSyntheticWorkspace();
  const request = workspace.assistanceRequests.find((item) => item.id === id);
  if (!request) return;
  Object.assign(request, patch);
  const created_at = new Date().toISOString();
  workspace.notifications.unshift({ id: crypto.randomUUID(), title: "Sample assistance request updated", message: `The local sample request is now ${request.status.replaceAll("_", " ")}. No dispatcher was notified.`, created_at, read: false });
  writeSyntheticWorkspace(workspace);
}

export function createSimulatedSavedItem(input: Omit<SimulatedSavedItem, "id" | "created_at">): SimulatedSavedItem {
  const workspace = readSyntheticWorkspace();
  const item = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
  workspace.savedItems.unshift(item);
  writeSyntheticWorkspace(workspace);
  return item;
}

export function updateSimulatedReport(id: string, status: SimulatedReport["status"], review_note: string | null): void {
  const workspace = readSyntheticWorkspace();
  const report = workspace.reports.find((item) => item.id === id);
  if (!report) throw new Error("The simulated report could not be found.");
  report.status = status;
  report.review_note = review_note;
  const created_at = new Date().toISOString();
  workspace.audit.unshift({ id: crypto.randomUUID(), report_id: id, action: status, note: review_note, created_at, reviewer_label: "Local simulation workflow" });
  workspace.notifications.unshift({ id: crypto.randomUUID(), title: "Review status updated", message: `Your illustrative observation is now marked “${status.replaceAll("_", " ")}”.`, created_at, read: false });
  writeSyntheticWorkspace(workspace);
}

export function markSimulatedEvidenceReviewed(id: string): void {
  const workspace = readSyntheticWorkspace();
  const report = workspace.reports.find((item) => item.id === id);
  if (!report || !report.evidence_name) throw new Error("No simulated evidence label is attached to this observation.");
  report.evidence_reviewed = true;
  const created_at = new Date().toISOString();
  workspace.audit.unshift({ id: crypto.randomUUID(), report_id: id, action: "evidence_reviewed", note: "Illustrative attachment metadata reviewed; no file content was stored.", created_at, reviewer_label: "Local simulation workflow" });
  workspace.notifications.unshift({ id: crypto.randomUUID(), title: "Illustrative evidence reviewed", message: "The attachment label was marked reviewed in the local simulation.", created_at, read: false });
  writeSyntheticWorkspace(workspace);
}

export function removeSimulatedSavedItem(id: string): void {
  const workspace = readSyntheticWorkspace();
  workspace.savedItems = workspace.savedItems.filter((item) => item.id !== id);
  writeSyntheticWorkspace(workspace);
}

export function markSyntheticNotificationRead(id: string): void {
  const workspace = readSyntheticWorkspace();
  workspace.notifications = workspace.notifications.map((item) => item.id === id ? { ...item, read: true } : item);
  writeSyntheticWorkspace(workspace);
}

export function updateSyntheticAdminReport(id: string, patch: Record<string, unknown>, action: string, note: string | null = null): void {
  const workspace = readSyntheticWorkspace();
  workspace.adminReportOverrides[id] = { ...(workspace.adminReportOverrides[id] ?? {}), ...patch };
  const created_at = new Date().toISOString();
  workspace.audit.unshift({ id: crypto.randomUUID(), report_id: id, action, note, created_at, reviewer_label: "Local simulation workflow" });
  workspace.notifications.unshift({ id: crypto.randomUUID(), title: "Sample report workflow updated", message: `A sample report action was recorded: ${action.replaceAll("_", " ")}. No production record was changed.`, created_at, read: false });
  writeSyntheticWorkspace(workspace);
}

export function syntheticFeed(records: SyntheticRecord[]): SimulatedReport[] {
  return records.map((record) => ({
    id: `dataset-${record.id}`,
    category: record.category,
    description: record.scenario,
    latitude: 0,
    longitude: 0,
    occurred_at: record.incident_date,
    created_at: record.incident_date,
    status: "approved",
    evidence_name: null,
    evidence_type: null,
    evidence_size: null,
    evidence_reviewed: false,
    review_note: "Pre-generated illustrative dataset entry. This is not a real report or a moderation outcome.",
  }));
}
