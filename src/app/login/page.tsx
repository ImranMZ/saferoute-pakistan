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
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace("/start");
          router.refresh();
        } else {
          setMessage("Account created. Check your email for the confirmation link, then sign in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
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
    <main id="main-content" className="auth-experience">
      <section className="auth-visual" aria-label="SafePath journey overview">
        <div className="auth-visual-grid" aria-hidden="true" />
        <div className="auth-topline">
          <Link className="auth-brand auth-brand-light" href="/" aria-label="SafePath home">
            <span className="auth-brand-mark">S</span>
            <span>SafePath <small>PAKISTAN</small></span>
          </Link>
          <span className="auth-location-pill"><i /> MADE FOR EVERYDAY JOURNEYS</span>
        </div>

        <div className="auth-hero-copy">
          <p className="auth-eyebrow">MOVE WITH MORE CONFIDENCE</p>
          <h1>Every journey<br /><em>starts with a plan.</em></h1>
          <p>Explore places, plan journeys and access community safety information — all in one thoughtful space.</p>
          <div className="auth-hero-points">
            <span><b>01</b> Explore your surroundings</span>
            <span><b>02</b> Plan your next journey</span>
            <span><b>03</b> Stay informed along the way</span>
          </div>
        </div>

        <div className="auth-map-art" aria-hidden="true">
          <div className="auth-map-orbit orbit-one" />
          <div className="auth-map-orbit orbit-two" />
          <svg className="auth-route-svg" viewBox="0 0 720 420" fill="none">
            <path className="auth-road road-wide" d="M-20 300 C105 285 112 155 235 177 S370 340 475 258 565 90 745 112" />
            <path className="auth-road road-thin" d="M-20 300 C105 285 112 155 235 177 S370 340 475 258 565 90 745 112" />
            <path className="auth-road road-secondary" d="M95 -30 C145 65 260 72 298 160 S338 300 450 450 M505 -20 C455 65 510 140 610 185 S700 260 750 320 M-20 90 C100 115 155 80 225 20 M250 430 C290 335 420 350 470 290" />
            <path className="auth-route-line" d="M-20 300 C105 285 112 155 235 177 S370 340 475 258 565 90 745 112" />
          </svg>
          <span className="auth-map-label label-a">OLD CITY</span>
          <span className="auth-map-label label-b">YOUR DESTINATION</span>
          <span className="auth-map-pin pin-a"><i /></span>
          <span className="auth-map-pin pin-b"><i /></span>
          <span className="auth-map-pulse pulse-a" />
          <span className="auth-map-pulse pulse-b" />
          <div className="auth-map-caption"><span className="auth-caption-dot" /> A clearer view of the way ahead</div>
        </div>
        <p className="auth-visual-foot">EXPLORE · PLAN · STAY INFORMED</p>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-mobile-brand">
            <span className="auth-brand-mark">S</span><span>SafePath <small>PAKISTAN</small></span>
          </div>
          <div className="auth-form-heading">
            <p className="auth-eyebrow">WELCOME TO SAFEPATH</p>
            <h2 id="auth-title">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p>{mode === "signin" ? "Sign in to pick up where your journey begins." : "A few details and you’re ready to get started."}</p>
          </div>

          <div className="auth-tabs" role="group" aria-label="Account action">
            <button type="button" className={mode === "signin" ? "selected" : ""} aria-pressed={mode === "signin"} onClick={() => { setMode("signin"); setError(""); setMessage(""); }}>Sign in</button>
            <button type="button" className={mode === "signup" ? "selected" : ""} aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>Create account</button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder="At least 8 characters" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
            {mode === "signup" && <>
              <label htmlFor="confirm-password">Confirm password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" placeholder="Enter your password again" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            </>}
            {error && <p className="auth-feedback error" role="alert">{error}</p>}
            {message && <p className="auth-feedback success" role="status">{message}</p>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"} <span aria-hidden="true">↗</span></button>
          </form>

          {mode === "signin" && <Link className="auth-forgot" href="/forgot-password">Forgot your password?</Link>}
          <div className="auth-divider"><span>OR</span></div>
          <button className="auth-guest" type="button" onClick={continueAsGuest}>Continue as guest <span aria-hidden="true">→</span></button>
          <p className="auth-guest-note">Explore without creating an account. Guest activity stays on this device; some features require sign-in.</p>
          <p className="auth-privacy">Email and password only. No phone number, SMS, or phone OTP is required.</p>
          <Link className="auth-back" href="/">← Back to map</Link>
        </div>
      </section>
    </main>
  );
}
