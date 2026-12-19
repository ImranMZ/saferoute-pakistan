"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    createSupabaseBrowserClient().auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      setAllowed(!authError && Boolean(data.user));
      setChecking(false);
    }).catch(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 8) { setError("Use at least 8 characters."); return; }
    setSaving(true);
    try {
      const { error: updateError } = await createSupabaseBrowserClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setPassword(""); setConfirm("");
      setMessage("Your password has been updated. You can continue to your SafePath account.");
      window.setTimeout(() => { router.replace("/"); router.refresh(); }, 900);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update your password. Request a new reset link.");
    } finally { setSaving(false); }
  }

  return <main id="main-content" className="auth-page" data-theme="cream-teal">
    <section className="auth-card" aria-labelledby="reset-title">
      <Link className="auth-brand" href="/"><span className="auth-brand-mark">S</span><span>SafePath <small>PAKISTAN</small></span></Link>
      <p className="auth-eyebrow">ACCOUNT RECOVERY</p>
      <h1 id="reset-title">Choose a new password</h1>
      {checking ? <p className="auth-description" role="status">Checking your recovery session…</p> : !allowed ? <div className="auth-description"><p>This reset link is invalid or expired. Request a new one to continue.</p><Link className="auth-back" href="/forgot-password">Request another reset link</Link></div> : <form className="auth-form" onSubmit={submit}>
        <label htmlFor="new-password">New password</label>
        <input id="new-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
        <label htmlFor="confirm-new-password">Confirm new password</label>
        <input id="confirm-new-password" type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={(event) => setConfirm(event.target.value)} required />
        {error && <p className="auth-feedback error" role="alert">{error}</p>}
        {message && <p className="auth-feedback success" role="status">{message}</p>}
        <button className="auth-submit" type="submit" disabled={saving}>{saving ? "Updating…" : "Update password"}</button>
      </form>}
      <p className="auth-privacy">Email recovery only. No phone OTP or SMS is used.</p>
      <Link className="auth-back" href="/login">← Back to sign in</Link>
    </section>
  </main>;
}
