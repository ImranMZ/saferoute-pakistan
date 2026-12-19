"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function continueAsGuest() {
    try {
      window.localStorage.setItem("safepath.guest-session.v1", "true");
    } catch {
      setError("Guest access needs browser storage enabled. Please allow site storage or sign in.");
      return;
    }
    router.replace("/start");
    router.refresh();
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "confirmation") {
      setError("Email confirmation could not be completed. The link may have expired or already been used. Request a new confirmation email and try again.");
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "signup") {
        window.localStorage.removeItem("safepath.guest-session.v1");
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (authError) throw authError;

        if (data.session) {
          router.replace("/start");
          router.refresh();
        } else {
          setMessage("Account created. Check your email for the confirmation link, then sign in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        router.replace("/start");
        router.refresh();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main-content" className="auth-page" data-theme="cream-teal">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/" aria-label="SafePath home">
          <span className="auth-brand-mark">S</span>
          <span>SafePath <small>PAKISTAN</small></span>
        </Link>
        <p className="auth-eyebrow">YOUR JOURNEY, BETTER INFORMED</p>
        <h1 id="auth-title">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-description">
          {mode === "signin"
            ? "Sign in to continue to your SafePath workspace."
            : "Create an account with your email and a password."}
        </p>

        <div className="auth-tabs" role="group" aria-label="Account action">
          <button type="button" className={mode === "signin" ? "selected" : ""} aria-pressed={mode === "signin"} onClick={() => { setMode("signin"); setError(""); setMessage(""); }}>
            Sign in
          </button>
          <button type="button" className={mode === "signup" ? "selected" : ""} aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder="At least 8 characters" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
          {mode === "signup" && (
            <>
              <label htmlFor="confirm-password">Confirm password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" placeholder="Enter your password again" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            </>
          )}
          {error && <p className="auth-feedback error" role="alert">{error}</p>}
          {message && <p className="auth-feedback success" role="status">{message}</p>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        {mode === "signin" && <Link className="auth-back" href="/forgot-password">Forgot your password?</Link>}
        <div className="auth-guest-divider"><span>OR</span></div>
        <button className="auth-guest" type="button" onClick={continueAsGuest}>Continue as guest <span aria-hidden="true">→</span></button>
        <p className="auth-guest-note">Explore without creating an account. Guest activity stays on this device; submitting reports, saving items to an account and trusted-contact features require sign-in.</p>
        <p className="auth-privacy">Email and password only. No phone number, SMS, or phone OTP is required.</p>
        <Link className="auth-back" href="/">← Back to map</Link>
      </section>
    </main>
  );
}
