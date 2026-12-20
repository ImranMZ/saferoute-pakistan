"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { readStartPreferences } from "@/lib/start-preferences";

type Role = "user" | "official";
type Destination = "route" | "map";
type Step = 0 | 1 | 2;

const cities = [
  { name: "Faisalabad", mark: "◉", detail: "Clock Tower · Punjab" },
  { name: "Lahore", mark: "✦", detail: "Cultural capital · Punjab" },
  { name: "Islamabad", mark: "⌂", detail: "Capital Territory" },
  { name: "Rawalpindi", mark: "▦", detail: "Potohar · Punjab" },
  { name: "Karachi", mark: "≈", detail: "Coastal city · Sindh" },
  { name: "Multan", mark: "✧", detail: "City of Saints · Punjab" },
  { name: "Peshawar", mark: "◇", detail: "Khyber Pakhtunkhwa" },
  { name: "Quetta", mark: "△", detail: "Balochistan" },
];

export default function StartWizardPage() {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const [role, setRole] = useState<Role>("user");
  const [city, setCity] = useState("Faisalabad");
  const [destination, setDestination] = useState<Destination>("map");
  const [selected, setSelected] = useState("");
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = readStartPreferences();
    if (saved.city && cities.some((item) => item.name === saved.city)) setCity(saved.city);
    if (saved.role) setRole(saved.role);
    if (saved.destination) setDestination(saved.destination);
    let active = true;
    async function verifyEntry() {
      try {
        if (window.localStorage.getItem("safepath.guest-session.v1") === "true") {
          if (active) setReady(true);
          return;
        }
        const { data } = await createSupabaseBrowserClient().auth.getUser();
        if (data.user) {
          if (active) setReady(true);
        } else {
          router.replace("/login");
        }
      } catch {
        router.replace("/login");
      }
    }
    void verifyEntry();
    return () => {
      active = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [router]);

  function savePreferences(nextDestination: Destination = destination) {
    try {
      window.localStorage.setItem("safepath.start-preferences.v1", JSON.stringify({ role, city, destination: nextDestination }));
      return true;
    } catch {
      setError("Your browser could not save this selection. Allow site storage and try again.");
      return false;
    }
  }

  function choose(nextStep: Step, value: string, update: () => void) {
    if (timer.current) clearTimeout(timer.current);
    setError("");
    setSelected(value);
    setIsAdvancing(true);
    update();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => {
      setSelected("");
      setIsAdvancing(false);
      setStep(nextStep);
    }, reducedMotion ? 250 : 280);
  }

  async function finish() {
    if (!savePreferences()) return;
    if (role === "official") {
      setError("");
      setIsAdvancing(true);
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: auth, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!auth.user) {
          router.push("/login?next=%2Fstart");
          return;
        }
        const { data: hasAccess, error: accessError } = await supabase.rpc("has_moderator_access");
        if (accessError) throw accessError;
        if (!hasAccess) {
          setError("This account is not assigned moderator or administrator permissions. Contact an approved SafePath administrator.");
          return;
        }
        router.push("/admin");
        return;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not verify official access. Please try again.");
        return;
      } finally {
        setIsAdvancing(false);
      }
    }
    router.push(destination === "route" ? "/routes" : "/");
  }

  function chooseDestination(value: Destination) {
    if (timer.current) clearTimeout(timer.current);
    setError("");
    setSelected(value);
    setIsAdvancing(true);
    setDestination(value);
    timer.current = setTimeout(() => {
      setSelected("");
      setIsAdvancing(false);
      if (savePreferences(value)) router.push(value === "route" ? "/routes" : "/");
    }, 280);
  }

  function goBack() {
    if (timer.current) clearTimeout(timer.current);
    setSelected("");
    setIsAdvancing(false);
    setError("");
    setStep((current) => (current === 2 ? 1 : 0));
  }

  if (!ready) {
    return <main className="start-loading" aria-live="polite">Preparing your SafePath workspace…</main>;
  }

  const progress = step === 0 ? "33.33%" : step === 1 ? "66.66%" : "100%";

  return (
    <main className="start-page" id="main-content">
      <header className="start-header">
        <Link href="/" className="start-brand"><span className="start-brand-mark">S</span><span>SafePath <small>PAKISTAN</small></span></Link>
        <span className="start-step">PERSONALISE YOUR START</span>
      </header>

      <section className="start-shell" aria-labelledby="start-title">
        <div className="start-intro">
          <p className="start-eyebrow">A CLEARER WAY TO BEGIN</p>
          <h1 id="start-title">Make SafePath yours.</h1>
          <p>Choose a few preferences and we’ll take you straight to the tools you need.</p>
        </div>
        <div className="start-wizard-progress" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
          <span style={{ width: progress }} />
        </div>

        <div className="start-wizard-stage" key={step} aria-live="polite" aria-busy={isAdvancing}>
          {step > 0 && <button type="button" className="start-wizard-back" onClick={goBack}>← Back</button>}

          {step === 0 && <>
            <div className="start-step-heading"><span>01</span><div><h2>How will you use SafePath?</h2><p>Choose the option that best describes you.</p></div></div>
            <div className="start-wizard-grid">
              <button type="button" className={`start-wizard-card ${selected === "user" ? "is-selected" : ""}`} aria-pressed={role === "user"} disabled={isAdvancing} onClick={() => choose(1, "user", () => setRole("user"))}>
                {selected === "user" && <span className="start-wizard-check" aria-hidden="true">✓</span>}
                <span className="start-wizard-symbol" aria-hidden="true">◎</span><strong>Public user</strong><small>Explore the map, plan journeys and use community features.</small><em>Personal use</em>
              </button>
              <button type="button" className={`start-wizard-card ${selected === "official" ? "is-selected" : ""}`} aria-pressed={role === "official"} disabled={isAdvancing} onClick={() => choose(1, "official", () => setRole("official"))}>
                {selected === "official" && <span className="start-wizard-check" aria-hidden="true">✓</span>}
                <span className="start-wizard-symbol" aria-hidden="true">▣</span><strong>Official / Admin</strong><small>For staff with an existing, approved SafePath account.</small><em>Restricted access</em>
              </button>
            </div>
          </>}

          {step === 1 && <>
            <div className="start-step-heading"><span>02</span><div><h2>Which city should we start with?</h2><p>We’ll use this as your initial map and journey-planning area.</p></div></div>
            <div className="start-wizard-grid">
              {cities.map((item) => (
                <button key={item.name} type="button" className={`start-wizard-card start-wizard-city ${selected === item.name ? "is-selected" : ""}`} aria-pressed={city === item.name} disabled={isAdvancing} onClick={() => choose(2, item.name, () => setCity(item.name))}>
                  {selected === item.name && <span className="start-wizard-check" aria-hidden="true">✓</span>}
                  <span className="start-wizard-symbol" aria-hidden="true">{item.mark}</span><strong>{item.name}</strong><small>{item.detail}</small>
                </button>
              ))}
            </div>
            <p className="start-city-hint">You can still search for any neighbourhood or address inside SafePath.</p>
          </>}

          {step === 2 && role === "user" && <>
            <div className="start-step-heading"><span>03</span><div><h2>What would you like to do first?</h2><p>Choose your starting point. You can visit the other tool anytime.</p></div></div>
            <div className="start-wizard-grid">
              <button type="button" className={`start-wizard-card ${selected === "route" ? "is-selected" : ""}`} aria-pressed={destination === "route"} disabled={isAdvancing} onClick={() => chooseDestination("route")}>
                {selected === "route" && <span className="start-wizard-check" aria-hidden="true">✓</span>}
                <span className="start-wizard-symbol" aria-hidden="true">↗</span><strong>Plan a journey</strong><small>Set your origin and destination and review available directions.</small><em>Journey planner</em>
              </button>
              <button type="button" className={`start-wizard-card ${selected === "map" ? "is-selected" : ""}`} aria-pressed={destination === "map"} disabled={isAdvancing} onClick={() => chooseDestination("map")}>
                {selected === "map" && <span className="start-wizard-check" aria-hidden="true">✓</span>}
                <span className="start-wizard-symbol" aria-hidden="true">⌖</span><strong>Explore the map</strong><small>Search places and explore available information around your area.</small><em>Map workspace</em>
              </button>
            </div>
          </>}

          {step === 2 && role === "official" && <>
            <div className="start-step-heading"><span>03</span><div><h2>Official access requires verification</h2><p>Your city preference is saved. Continue only if your account has already been authorised.</p></div></div>
            <p className="start-wizard-note" role="note">Selecting Official / Admin never grants privileges. SafePath checks the permissions attached to your signed-in account; unauthorised access remains blocked.</p>
            <div className="start-actions" style={{ marginTop: 22 }}>
              <button type="button" className="start-continue" onClick={finish}>Check official access →</button>
            </div>
          </>}
        </div>

        {error && <p className="start-error" role="alert">{error}</p>}
        <div className="start-wizard-foot"><span>Choose a card to continue automatically · brief selection feedback</span><Link href="/settings">More preferences and settings</Link></div>
        <p className="start-footnote">SafePath provides information and planning tools; it does not dispatch emergency services or guarantee that a route is safe.</p>
      </section>
    </main>
  );
}
