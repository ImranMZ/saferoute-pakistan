"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage(""); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin + "/auth/callback?next=/reset-password",
      });
      if (resetError) throw resetError;
      setMessage("If an account exists for that email, a password reset link has been sent. Check your inbox.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not request a password reset.");
    } finally { setLoading(false); }
  }

  return <main id="main-content" className="auth-page" data-theme="cream-teal">
    <section className="auth-card" aria-labelledby="reset-request-title">
      <Link className="auth-brand" href="/"><span className="auth-brand-mark">S</span><span>SafePath <small>PAKISTAN</small></span></Link>
      <p className="auth-eyebrow">ACCOUNT RECOVERY</p>
      <h1 id="reset-request-title">Reset your password</h1>
      <p className="auth-description">Enter the email address on your account. We will send a secure password reset link if the account exists.</p>
      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="reset-email">Email address</label>
        <input id="reset-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        {error && <p className="auth-feedback error" role="alert">{error}</p>}
        {message && <p className="auth-feedback success" role="status">{message}</p>}
        <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Sending…" : "Send reset link"}</button>
      </form>
      <p className="auth-privacy">Email recovery only. No SMS or phone OTP is used.</p>
      <Link className="auth-back" href="/login">← Back to sign in</Link>
    </section>
  </main>;
}
