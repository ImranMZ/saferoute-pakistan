"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { readSyntheticWorkspace, syntheticFeed } from "@/lib/synthetic/workspace";

type Report = {
  id: string;
  category: string;
  description: string;
  occurred_at: string | null;
  created_at: string;
  status: string;
};

const statusCopy: Record<string, string> = {
  pending: "Submitted and waiting for moderator review.",
  under_review: "A moderator is currently reviewing this observation.",
  needs_information: "A moderator needs more information before completing the review.",
  approved: "The observation passed moderation. This does not make it a live safety warning or guarantee its accuracy.",
  rejected: "The observation was not approved for use.",
};

const categoryLabels: Record<string, string> = {
  harassment: "Harassment",
  theft: "Theft",
  assault: "Physical assault",
  suspicious_activity: "Suspicious activity",
  road_hazard: "Road hazard",
  infrastructure: "Street or infrastructure issue",
  other: "Other",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function MyReportsPage() {
  const { enabled: syntheticEnabled, records: syntheticRecords } = useSyntheticData();
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [datasetExamples, setDatasetExamples] = useState<Report[]>([]);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (syntheticEnabled) {
        setSignedIn(true);
        const workspace = readSyntheticWorkspace(); setReports(workspace.reports.map((report) => ({ ...report, ...(workspace.adminReportOverrides[report.id] ?? {}) })) as Report[]);
        setDatasetExamples(syntheticFeed(syntheticRecords).slice(0, 12));
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) {
        setSignedIn(false);
        setReports([]);
        return;
      }
      setSignedIn(true);
      const { data, error: queryError } = await supabase
        .from("community_reports")
        .select("id,category,description,occurred_at,created_at,status")
        .eq("reporter_id", auth.user.id)
        .order("created_at", { ascending: false });
      if (queryError) throw queryError;
      setReports(data ?? []);
      setDatasetExamples([]);
    } catch {
      setError("Your reports could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [syntheticEnabled, syntheticRecords]);

  useEffect(() => { void loadReports(); }, [loadReports]);

  return (
    <main id="main-content" className="report-page report-workspace" data-theme="cream-teal">
      <WorkspaceNavigation />
      <section className="report-card" aria-labelledby="my-reports-title">
        <p className="report-eyebrow">YOUR CONTRIBUTIONS</p>
        <h1 id="my-reports-title">My community reports</h1>
        <p className="report-intro">Track the review status of reports you have submitted to SafePath.</p>
        {syntheticEnabled && <p className="report-notice">Sample data mode is on. These entries are examples, not real submissions.</p>}

        {loading ? <p className="report-notice" role="status">Loading your reports…</p> : !signedIn && !syntheticEnabled ? (
          <div className="report-notice">
            <p>Sign in to view reports submitted from your account.</p>
            <Link className="report-submit" href="/login">Sign in</Link>
          </div>
        ) : error ? (
          <div className="report-notice" role="alert">{error}<button className="report-submit" type="button" onClick={() => void loadReports()}>Try again</button></div>
        ) : reports.length === 0 ? (
          <div className="report-notice">
            <p>You have not submitted any reports yet.</p>
            <Link className="report-submit" href="/report">Submit a report</Link>
          </div>
        ) : (
          <div className="my-reports-list">
            {reports.map((report) => (
              <article className="my-report-item" key={report.id}>
                <div className="my-report-heading">
                  <strong>{categoryLabels[report.category] ?? "Community report"}</strong>
                  <span className={`my-report-status status-${report.status}`}>{report.status.replaceAll("_", " ")}</span>
                </div>
                <p>{report.description}</p>
                <p className="my-report-meta">Submitted {formatDate(report.created_at)}{report.occurred_at ? ` · Observed ${formatDate(report.occurred_at)}` : ""}</p>
                <p className="my-report-status-copy">{statusCopy[report.status] ?? "The current review status is not available."}</p>
              </article>
            ))}
          </div>
        )}

        {syntheticEnabled && datasetExamples.length > 0 && <section className="my-reports-list" aria-labelledby="dataset-examples-title"><h2 id="dataset-examples-title">Sample data examples</h2><p className="report-notice">These generated examples are not your submissions and have not passed moderation.</p>{datasetExamples.map((example) => <article className="my-report-item" key={example.id}><strong>{categoryLabels[example.category] ?? "Illustrative observation"}</strong><p>{example.description}</p><p className="my-report-meta">Generated example · {formatDate(example.created_at)}</p></article>)}</section>}
        <p className="report-privacy">Your reports are private to your account and authorized moderators. Approval is a moderation outcome, not a public safety score or guarantee.</p>
        <Link className="report-location-link" href="/report">Submit another observation</Link>
      </section>
    </main>
  );
}
