"use client";

import Link from "next/link";
import AdminNavigation from "@/components/admin-navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Row = { id: string; status: string; reviewed_at: string | null; expires_at: string | null; review_checklist: Record<string, unknown> | null; serious_case: boolean };
const shortId = (id: string) => id.slice(0, 8);
const date = (value: string | null) => value ? new Date(value).toLocaleDateString() : "Not recorded";

export default function VerificationPage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { setAllowed(false); return; }
      // The permission RPC is newer than the generated client schema.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: access, error: accessError } = await (supabase as any).rpc("has_permission", { p_permission: "verification.review" });
      if (accessError) throw accessError;
      if (!access) { setAllowed(false); return; }
      setAllowed(true);
      const { data, error: queryError } = await supabase.from("community_reports")
        .select("id,status,reviewed_at,expires_at,review_checklist,serious_case")
        .order("reviewed_at", { ascending: false }).limit(250);
      if (queryError) throw queryError;
      setRows((data ?? []) as Row[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Verification records could not be loaded.");
      setRows([]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const metrics = useMemo(() => {
    const now = Date.now();
    const finalised = rows.filter((r) => r.status === "approved" || r.status === "rejected");
    const due = rows.filter((r) => r.status === "approved" && r.expires_at && new Date(r.expires_at).getTime() <= now);
    const independentlyCorroborated = finalised.filter((r) => r.review_checklist?.corroboration === "independent").length;
    const unresolved = rows.filter((r) => ["pending", "under_review", "needs_information"].includes(r.status)).length;
    return { finalised: finalised.length, due: due.length, corroborated: independentlyCorroborated, unresolved };
  }, [rows]);

  if (loading || allowed === null) return <main className="admin-shell"><p className="admin-state" role="status">Checking moderator access…</p></main>;
  if (!allowed) return <main className="admin-shell"><section className="admin-denied"><h1>Moderator access required</h1><p>This workspace is restricted to assigned moderators and administrators.</p><Link className="admin-button secondary" href="/">Return to map</Link></section></main>;

  return <main className="admin-shell">
    <AdminNavigation />
    <section className="admin-main">
      <aside className="admin-review-boundary" role="note"><strong>SYNTHETIC MODE AVAILABLE · VERIFICATION</strong><span>Use the isolated training workspace to operate fictional verification data, test workflows and view simulated outcomes. These actions never modify real records or operational systems. <a href="/admin/demo?tab=verification">Open synthetic verification workspace →</a></span></aside>
      
      <header className="admin-heading">
        <div><p className="admin-kicker">EVIDENCE GOVERNANCE</p><h1>Verification workspace</h1><p>Track the state of human review without treating a moderation decision as independent incident confirmation.</p></div>
        <button className="admin-button secondary" type="button" onClick={() => void load()} disabled={loading}>Refresh records</button>
      </header>
      <aside className="admin-review-boundary" role="note"><strong>Two distinct decisions</strong><span>Moderation determines whether a community submission meets the platform&apos;s review requirements. Independent incident verification requires separately traceable corroboration. This workspace reports checklist metadata only; it does not certify an incident or publish a safety claim.</span></aside>
      {error && <p className="admin-alert error" role="alert">{error}</p>}
      <div className="admin-verification-metrics">
        <article><span>Final moderation decisions</span><strong>{metrics.finalised}</strong><small>Approved or rejected</small></article>
        <article><span>Re-review due</span><strong>{metrics.due}</strong><small>Approval expiry has passed</small></article>
        <article><span>Independent corroboration noted</span><strong>{metrics.corroborated}</strong><small>Checklist metadata only</small></article>
        <article><span>Still in review</span><strong>{metrics.unresolved}</strong><small>Pending, active or awaiting information</small></article>
      </div>
      <section className="admin-panel admin-verification-panel">
        <div className="admin-panel-heading"><h2>Recent verification records</h2><span>{rows.length} loaded · maximum 250</span></div>
        {rows.length ? <div className="admin-verification-list">{rows.map((row) => <article key={row.id}>
          <div><strong>Report {shortId(row.id)}</strong><small>{row.serious_case ? "Serious case" : "Standard case"} · Reviewed {date(row.reviewed_at)}</small></div>
          <span className={"admin-status-pill " + row.status}>{row.status.replaceAll("_", " ")}</span>
          <div className="admin-verification-meta"><span>Source basis <strong>{String(row.review_checklist?.first_hand_basis ?? "Not recorded").replaceAll("_", " ")}</strong></span><span>Corroboration <strong>{String(row.review_checklist?.corroboration ?? "Not recorded").replaceAll("_", " ")}</strong></span><span>Expiry <strong>{date(row.expires_at)}</strong></span></div>
        </article>)}</div> : <div className="admin-empty"><strong>{error ? "Records unavailable" : "No verification records yet"}</strong><p>Only real community-report records are shown. Synthetic demonstration scenarios are excluded.</p></div>}
      </section>
      <footer className="admin-audit-footer"><span>Checklist fields are moderator-recorded metadata, not external verification.</span><Link href="/admin/reports">Open moderation queue →</Link></footer>
    </section>
  </main>;
}
