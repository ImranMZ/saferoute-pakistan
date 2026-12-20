"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { createSimulatedReport } from "@/lib/synthetic/workspace";

const categories = [
  ["harassment", "Harassment"],
  ["theft", "Theft"],
  ["assault", "Physical assault"],
  ["suspicious_activity", "Suspicious activity"],
  ["road_hazard", "Road hazard"],
  ["infrastructure", "Street or infrastructure issue"],
  ["other", "Other"],
] as const;
const evidenceTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const evidenceExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const maxEvidenceBytes = 5 * 1024 * 1024;

export default function ReportPage() {
  const { enabled: syntheticEnabled } = useSyntheticData();
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [category, setCategory] = useState<string>("harassment");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [occurredAt, setOccurredAt] = useState("");
  const [evidence, setEvidence] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    if (syntheticEnabled) { setAuthLoading(false); return () => { active = false; }; }
    const params = new URLSearchParams(window.location.search);
    const lat = params.get("lat");
    const lng = params.get("lng");
    if (lat && Number.isFinite(Number(lat))) setLatitude(Number(lat).toFixed(6));
    if (lng && Number.isFinite(Number(lng))) setLongitude(Number(lng).toFixed(6));

    createSupabaseBrowserClient().auth.getUser().then(({ data }) => {
      if (!active) return;
      setUserId(data.user?.id ?? null);
      setAuthLoading(false);
    }).catch(() => {
      if (active) setAuthLoading(false);
    });

    return () => { active = false; };
  }, [syntheticEnabled]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError("Enter a valid latitude and longitude.");
      return;
    }
    if (description.trim().length < 10 || description.trim().length > 2000) {
      setError("Description must be between 10 and 2,000 characters.");
      return;
    }
    if (!syntheticEnabled && !userId) {
      setError("Sign in before submitting a report.");
      return;
    }
    if (evidence && (!evidenceTypes.includes(evidence.type) || evidence.size > maxEvidenceBytes || evidence.size === 0)) {
      setError("Evidence must be a JPG, PNG, WebP, or PDF file no larger than 5 MB.");
      return;
    }

    setSubmitting(true);
    try {
      if (syntheticEnabled) {
        createSimulatedReport({ category, description: description.trim(), latitude: lat, longitude: lng, occurred_at: occurredAt ? new Date(occurredAt).toISOString() : null, evidence_name: evidence ? evidence.name : null, evidence_type: evidence ? evidence.type : null, evidence_size: evidence ? evidence.size : null });
        setSuccess("Illustrative observation submitted to the local simulation queue. No real report or evidence file was created.");
        setDescription(""); setOccurredAt(""); setEvidence(null); setFileInputKey((key) => key + 1);
        return;
      }
      if (!userId) throw new Error("Sign in before submitting a report.");
      const supabase = createSupabaseBrowserClient();
      const { data: report, error: insertError } = await supabase
        .from("community_reports")
        .insert({
          reporter_id: userId,
          category,
          description: description.trim(),
          latitude: lat,
          longitude: lng,
          occurred_at: occurredAt ? new Date(occurredAt).toISOString() : null,
        })
        .select("id")
        .single();
      if (insertError) throw insertError;

      let evidenceNotice = "";
      if (evidence) {
        const objectPath = `${userId}/${report.id}/${crypto.randomUUID()}.${evidenceExtensions[evidence.type]}`;
        const { error: uploadError } = await supabase.storage
          .from("community-report-evidence")
          .upload(objectPath, evidence, { contentType: evidence.type, upsert: false });

        if (uploadError) {
          evidenceNotice = " The report was saved, but the evidence file could not be uploaded; no public link was created.";
        } else {
          const { error: metadataError } = await supabase.from("community_report_evidence").insert({
            report_id: report.id,
            reporter_id: userId,
            object_path: objectPath,
            content_type: evidence.type,
            byte_size: evidence.size,
          });
          if (metadataError) {
            await supabase.storage.from("community-report-evidence").remove([objectPath]);
            evidenceNotice = " The report was saved, but the evidence could not be attached and the uploaded file was removed.";
          }
        }
      }

      setSuccess(`Your report has been submitted privately for review. It will not appear as verified safety information.${evidenceNotice}`);
      setDescription("");
      setOccurredAt("");
      setEvidence(null);
      setFileInputKey((key) => key + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The report could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" className="report-page report-workspace" data-theme="cream-teal">
      <WorkspaceNavigation />
      <section className="report-card" aria-labelledby="report-title">
        <p className="report-eyebrow">COMMUNITY CONTRIBUTION</p>
        <h1 id="report-title">Submit an observation</h1>
        <p className="report-intro">Share a time-stamped, location-based observation to help build a reviewed information base.</p>
        {syntheticEnabled && <p className="report-notice" role="status">Sample data mode is on. This submission is simulated and will not create a real report or upload a file.</p>}

        {authLoading ? (
          <p className="report-notice" role="status">Checking your account…</p>
        ) : !userId && !syntheticEnabled ? (
          <div className="report-notice">
            <p>Sign in with your email and password to submit a report.</p>
            <Link className="report-submit" href="/login">Sign in</Link>
          </div>
        ) : (
          <form className="report-form" onSubmit={handleSubmit}>
            <label htmlFor="report-category">Category</label>
            <select id="report-category" value={category} onChange={(event) => setCategory(event.target.value)} required>
              {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>

            <label htmlFor="report-description">What did you observe?</label>
            <textarea id="report-description" value={description} onChange={(event) => setDescription(event.target.value)} minLength={10} maxLength={2000} rows={5} placeholder="Describe only what you observed. Avoid names, phone numbers, or other personal details." required />
            <span className="report-hint">{description.length}/2,000 characters</span>

            <div className="report-coordinate-grid">
              <div>
                <label htmlFor="report-latitude">Latitude</label>
                <input id="report-latitude" type="number" step="any" min="-90" max="90" value={latitude} onChange={(event) => setLatitude(event.target.value)} required />
              </div>
              <div>
                <label htmlFor="report-longitude">Longitude</label>
                <input id="report-longitude" type="number" step="any" min="-180" max="180" value={longitude} onChange={(event) => setLongitude(event.target.value)} required />
              </div>
            </div>

            <label htmlFor="report-occurred-at">When did it happen? <span>(optional)</span></label>
            <input id="report-occurred-at" type="datetime-local" value={occurredAt} onChange={(event) => setOccurredAt(event.target.value)} />

            <label htmlFor="report-evidence">Evidence attachment <span>(optional, max 5 MB)</span></label>
            <input key={fileInputKey} id="report-evidence" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setEvidence(event.target.files?.[0] ?? null)} />
            <span className="report-hint">JPG, PNG, WebP, or PDF. Files are stored privately and are not publicly accessible.</span>

            <p className="report-privacy">Privacy: reports and attachments are private to your account while pending. They are not shown publicly, do not create a safety score, and are not treated as verified information. Do not include identifying or highly sensitive personal details.</p>
            {error && <p className="report-feedback error" role="alert">{error}</p>}
            {success && <p className="report-feedback success" role="status">{success}</p>}
            <button className="report-submit" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit for review"}</button>
          </form>
        )}
      </section>
    </main>
  );
}
