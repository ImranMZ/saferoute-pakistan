"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const categories = [
  ["harassment", "Harassment"],
  ["theft", "Theft"],
  ["assault", "Physical assault"],
  ["suspicious_activity", "Suspicious activity"],
  ["road_hazard", "Road hazard"],
  ["infrastructure", "Street or infrastructure issue"],
  ["other", "Other"],
] as const;

export default function ReportPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [category, setCategory] = useState<string>("harassment");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [occurredAt, setOccurredAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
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
  }, []);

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
    if (!userId) {
      setError("Sign in before submitting a report.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: insertError } = await supabase.from("community_reports").insert({
        reporter_id: userId,
        category,
        description: description.trim(),
        latitude: lat,
        longitude: lng,
        occurred_at: occurredAt ? new Date(occurredAt).toISOString() : null,
      });
      if (insertError) throw insertError;
      setSuccess("Your report has been submitted privately for review. It will not appear as verified safety information.");
      setDescription("");
      setOccurredAt("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The report could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="report-page" data-theme="night">
      <section className="report-card" aria-labelledby="report-title">
        <Link className="report-back" href="/">← Back to map</Link>
        <p className="report-eyebrow">COMMUNITY CONTRIBUTION</p>
        <h1 id="report-title">Submit an observation</h1>
        <p className="report-intro">Share a time-stamped, location-based observation to help build a reviewed information base.</p>

        {authLoading ? (
          <p className="report-notice" role="status">Checking your account…</p>
        ) : !userId ? (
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

            <p className="report-privacy">Privacy: reports are private to your account while pending. Your report is not shown publicly, does not create a safety score, and is not treated as verified information. Do not include identifying or highly sensitive personal details. Evidence uploads are not enabled yet.</p>
            {error && <p className="report-feedback error" role="alert">{error}</p>}
            {success && <p className="report-feedback success" role="status">{success}</p>}
            <button className="report-submit" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit for review"}</button>
          </form>
        )}
      </section>
    </main>
  );
}
