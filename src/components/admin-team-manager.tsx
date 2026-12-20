"use client";

import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";

type Role = "super_admin" | "admin" | "senior_moderator" | "moderator" | "data_reviewer" | "read_only_auditor";

type RoleRequest = {
  request_id: string;
  target_user_id: string;
  requested_role: Role;
  operation: "grant" | "revoke";
  requested_by: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  decided_by: string | null;
  decision_reason: string | null;
  created_at: string;
  decided_at: string | null;
};

const emptyForm: { target: string; role: Role; operation: "grant" | "revoke"; reason: string } = { target: "", role: "moderator", operation: "grant", reason: "" };

function explainError(error: unknown) {
  const message = error instanceof Error ? error.message : String((error as { message?: string })?.message ?? "The request could not be completed.");
  if (/function .* does not exist|schema cache|could not find the function/i.test(message)) {
    return "The role-management migrations are not applied yet. Apply the Phase 7 administrator-access migration, then the Phase 8 role-change workflow migration in order.";
  }
  return message;
}

export default function AdminTeamManager() {
  const { enabled: syntheticMode, dataLoading: syntheticLoading, dataError: syntheticError } = useSyntheticData();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [requests, setRequests] = useState<RoleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [decisionReasons, setDecisionReasons] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db = supabase as any;
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) throw new Error("Your session is unavailable. Sign in again.");
      const { data: admin, error: adminError } = await db.rpc("has_admin_access");
      if (adminError) throw adminError;
      setIsAdmin(Boolean(admin));
      if (!admin) { setRequests([]); setIsSuperAdmin(false); return; }
      const { data: superAdmin, error: superAdminError } = await db.rpc("has_super_admin_access");
      if (superAdminError) throw superAdminError;
      setIsSuperAdmin(Boolean(superAdmin));
      if (syntheticMode) { if (syntheticLoading) return; if (syntheticError) throw new Error(syntheticError); setRequests([{request_id:"synthetic-role-001",target_user_id:"synthetic-user-001",requested_role:"moderator",operation:"grant",requested_by:"synthetic-admin-001",reason:"Synthetic training request for moderator onboarding and access review.",status:"pending",decided_by:null,decision_reason:null,created_at:new Date().toISOString(),decided_at:null},{request_id:"synthetic-role-002",target_user_id:"synthetic-user-002",requested_role:"data_reviewer",operation:"grant",requested_by:"synthetic-admin-002",reason:"Synthetic training request for data quality review.",status:"approved",decided_by:"synthetic-admin-003",decision_reason:"Approved in synthetic training scenario.",created_at:new Date(Date.now()-86400000).toISOString(),decided_at:new Date().toISOString()}]); return; }
      const { data, error: listError } = await db.rpc("get_admin_role_change_requests", { p_limit: 100 });
      if (listError) throw listError;
      setRequests((data ?? []) as RoleRequest[]);
    } catch (cause) {
      setError(explainError(cause));
      if (isAdmin === null) setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, syntheticMode, syntheticLoading, syntheticError]);

  useEffect(() => { void load(); }, [load]);

  async function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (syntheticMode) { setNotice("Synthetic Mode is read-only. No role request was submitted."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const supabase = createSupabaseBrowserClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: rpcError } = await (supabase as any).rpc("request_admin_role_change", {
        p_target_user_id: form.target.trim(),
        p_role: form.role,
        p_operation: form.operation,
        p_reason: form.reason.trim(),
      });
      if (rpcError) throw rpcError;
      setForm(emptyForm);
      setNotice("Role-change request submitted. A different administrator must decide it.");
      await load();
    } catch (cause) { setError(explainError(cause)); }
    finally { setBusy(false); }
  }

  async function decide(requestId: string, decision: "approve" | "reject") {
    if (syntheticMode) { setNotice("Synthetic Mode is read-only. No role decision was written."); return; }
    const reason = (decisionReasons[requestId] ?? "").trim();
    if (reason.length < 20) { setError("Add a decision reason of at least 20 characters before deciding."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const supabase = createSupabaseBrowserClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: rpcError } = await (supabase as any).rpc("decide_admin_role_change", {
        p_request_id: requestId,
        p_decision: decision,
        p_reason: reason,
      });
      if (rpcError) throw rpcError;
      setDecisionReasons((current) => ({ ...current, [requestId]: "" }));
      setNotice(decision === "approve" ? "Request approved and role change recorded." : "Request rejected.");
      await load();
    } catch (cause) { setError(explainError(cause)); }
    finally { setBusy(false); }
  }

  if (loading && isAdmin === null) return <section className="admin-panel"><p className="admin-note">Checking administrator permissions…</p></section>;

  return (
    <>
      {error && <p className="admin-alert error" role="alert">{error}</p>}
      {notice && <p className="admin-alert success" role="status">{notice}</p>}
      {isAdmin ? (
        <>
          <section className="admin-team-manager-grid">
            <form className="admin-panel admin-team-request" onSubmit={submitRequest}>
              <div className="admin-panel-heading"><h2>Request a role change</h2><span>{syntheticMode ? "Synthetic · read-only" : "Admin only"}</span></div>
              <p className="admin-note">Use the target account&apos;s Supabase Auth UUID. This tool does not search for or expose staff email addresses.</p>
              <label>Target Auth user ID<input required value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value })} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" /></label>
              <div className="admin-team-fields">
                <label>Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as Role })}>
                  <option value="super_admin" disabled={!isSuperAdmin}>Super Admin (Super Admin access required)</option>
                  <option value="admin">Admin</option><option value="senior_moderator">Senior Moderator</option>
                  <option value="moderator">Moderator</option><option value="data_reviewer">Data Reviewer</option>
                  <option value="read_only_auditor">Read-only Auditor</option></select></label>
                <label>Operation<select value={form.operation} onChange={(event) => setForm({ ...form, operation: event.target.value as "grant" | "revoke" })}><option value="grant">Grant role</option><option value="revoke">Revoke role</option></select></label>
              </div>
              <label>Reason (20–1000 characters)<textarea required minLength={20} maxLength={1000} rows={4} value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Explain the operational need and authorization for this change." /></label>
              <button className="admin-button" type="submit" disabled={syntheticMode || busy || form.reason.trim().length < 20 || !form.target.trim()}>{busy ? "Submitting…" : "Submit approval request"}</button>
            </form>
            <aside className="admin-panel admin-team-safeguards">
              <p className="admin-kicker">SEPARATION OF DUTIES</p><h2>Two-person approval</h2>
              <ul>
                <li>The requester cannot approve or reject their own request.</li>
                <li>Only a second administrator can decide a pending request.</li>
                <li>Role mutation and its private audit record are committed together.</li>
                <li>The final administrator cannot be removed.</li>
              </ul>
              <p className="admin-note">The six roles are defined by the Phase 10 capability matrix. Super Admin changes require an existing Super Admin to request and a different Super Admin to decide. Role access remains subject to each workspace permission gate.</p>
            </aside>
          </section>
          <section className="admin-panel admin-team-requests">
            <div className="admin-panel-heading"><div><h2>{syntheticMode ? "Synthetic role-change requests" : "Role-change requests"}</h2><p>Latest 100 requests, pending items first.</p></div><button className="admin-button secondary" type="button" onClick={() => void load()} disabled={loading || busy}>Refresh</button></div>
            {loading ? <p className="admin-note">Loading approval queue…</p> : requests.length === 0 ? <div className="admin-empty"><strong>No role-change requests</strong><p>New requests will appear here after submission.</p></div> : (
              <div className="admin-team-request-list">
                {requests.map((request) => <article key={request.request_id}>
                  <div className="admin-team-request-top">
                    <div><span className="admin-kicker">{request.operation === "grant" ? "ROLE GRANT" : "ROLE REVOCATION"}</span><h3>{{ super_admin: "Super Admin", admin: "Admin", senior_moderator: "Senior Moderator", moderator: "Moderator", data_reviewer: "Data Reviewer", read_only_auditor: "Read-only Auditor" }[request.requested_role]}</h3></div>
                    <span className={"admin-governance-state " + (request.status === "approved" ? "enforced" : request.status === "pending" ? "pending" : "rejected")}>{request.status}</span>
                  </div>
                  <dl><div><dt>Target account</dt><dd>{request.target_user_id}</dd></div><div><dt>Requested by</dt><dd>{request.requested_by}</dd></div><div><dt>Submitted</dt><dd>{new Date(request.created_at).toLocaleString()}</dd></div></dl>
                  <p className="admin-team-reason">{request.reason}</p>
                  {request.status !== "pending" && <p className="admin-team-decision">Decision by {request.decided_by}: {request.decision_reason}</p>}
                  {request.status === "pending" && <div className="admin-team-decision-form">{request.requested_role === "super_admin" && !isSuperAdmin && <p className="admin-note">Only a Super Admin can decide this request.</p>}<label htmlFor={"decision-" + request.request_id}>Decision reason (minimum 20 characters)</label><textarea disabled={syntheticMode} id={"decision-" + request.request_id} rows={2} minLength={20} maxLength={1000} value={decisionReasons[request.request_id] ?? ""} onChange={(event) => setDecisionReasons((current) => ({ ...current, [request.request_id]: event.target.value }))} placeholder="Record the basis for approval or rejection." /><div><button type="button" className="admin-button" disabled={syntheticMode || busy || (request.requested_role === "super_admin" && !isSuperAdmin) || (decisionReasons[request.request_id] ?? "").trim().length < 20} onClick={() => void decide(request.request_id, "approve")}>Approve</button><button type="button" className="admin-button secondary" disabled={syntheticMode || busy || (request.requested_role === "super_admin" && !isSuperAdmin) || (decisionReasons[request.request_id] ?? "").trim().length < 20} onClick={() => void decide(request.request_id, "reject")}>Reject</button></div></div>}
                </article>)}
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="admin-panel admin-team-admin-gate">
          <p className="admin-kicker">PRIVILEGED CONTROLS</p><h2>Administrator access required</h2>
          <p>This workspace is available to administrators only. Moderator access does not grant permission to view or manage role-change requests.</p>
        </section>
      )}
    </>
  );
}
