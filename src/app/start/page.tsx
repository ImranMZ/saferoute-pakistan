"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { readStartPreferences } from "@/lib/start-preferences";

type Role = "user" | "official";
type Destination = "route" | "map";

const cities = ["Faisalabad", "Lahore", "Islamabad", "Rawalpindi", "Karachi", "Multan", "Peshawar", "Quetta"];

export default function StartWizardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [role, setRole] = useState<Role>("user");
  const [city, setCity] = useState("Faisalabad");
  const [destination, setDestination] = useState<Destination>("map");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = readStartPreferences();
    if (saved.city && cities.includes(saved.city)) setCity(saved.city);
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
    return () => { active = false; };
  }, [router]);

  function continueToWorkspace() {
    setError("");
    try {
      window.localStorage.setItem("safepath.start-preferences.v1", JSON.stringify({ role, city, destination }));
    } catch {
      setError("Your browser could not save this selection. Allow site storage and try again.");
      return;
    }
    if (role === "official") {
      setError("Official workspace access is restricted. Selecting this role does not grant admin permissions; use an approved moderator account once your organisation has provisioned access.");
      return;
    }
    router.push(destination === "route" ? "/routes" : "/");
  }

  if (!ready) {
    return <main className="start-loading" aria-live="polite">Preparing your SafePath workspace…</main>;
  }

  return (
    <main className="start-page" id="main-content">
      <header className="start-header">
        <Link href="/" className="start-brand"><span className="start-brand-mark">S</span><span>SafePath <small>PAKISTAN</small></span></Link>
        <span className="start-step">PERSONALISE YOUR START</span>
      </header>
      <section className="start-shell" aria-labelledby="start-title">
        <div className="start-intro">
          <p className="start-eyebrow">A CLEARER WAY TO BEGIN</p>
          <h1 id="start-title">Where would you like to start?</h1>
          <p>Choose your access, set your city and open the SafePath tool you need. You can change these choices later.</p>
        </div>

        <section className="start-step-section" aria-labelledby="role-title">
          <div className="start-step-heading"><span>01</span><div><h2 id="role-title">How are you using SafePath?</h2><p>Select the option that best describes your visit.</p></div></div>
          <div className="start-choice-grid">
            <button type="button" className={role === "user" ? "start-choice selected" : "start-choice"} aria-pressed={role === "user"} onClick={() => setRole("user")}>
              <span className="start-choice-icon" aria-hidden="true">◎</span><strong>Public user</strong><span>Explore the map, plan journeys and use community features.</span><em>Personal use</em>
            </button>
            <button type="button" className={role === "official" ? "start-choice selected" : "start-choice"} aria-pressed={role === "official"} onClick={() => setRole("official")}>
              <span className="start-choice-icon" aria-hidden="true">▣</span><strong>Official / Admin</strong><span>Open the moderation workspace if your account has approved staff access.</span><em>Restricted access</em>
            </button>
          </div>
          {role === "official" && <p className="start-security-note" role="note">Choosing Official / Admin does not grant privileges. SafePath must verify your existing authorised account; unauthorised access will be blocked.</p>}
        </section>

        <section className="start-step-section" aria-labelledby="city-title">
          <div className="start-step-heading"><span>02</span><div><h2 id="city-title">Choose your city</h2><p>Set the area you want to explore first.</p></div></div>
          <label className="start-city-label" htmlFor="start-city">Your starting city</label>
          <select id="start-city" value={city} onChange={(event) => setCity(event.target.value)}>
            {cities.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <p className="start-city-hint">You can search for a specific neighbourhood or address inside the map and journey planner.</p>
        </section>

        {role === "user" && <section className="start-step-section" aria-labelledby="destination-title">
          <div className="start-step-heading"><span>03</span><div><h2 id="destination-title">What would you like to do?</h2><p>Choose where SafePath should take you next.</p></div></div>
          <div className="start-choice-grid start-destination-grid">
            <button type="button" className={destination === "route" ? "start-choice selected" : "start-choice"} aria-pressed={destination === "route"} onClick={() => setDestination("route")}>
              <span className="start-choice-icon" aria-hidden="true">↗</span><strong>Plan a route</strong><span>Choose an origin and destination, compare available travel options and review directions.</span><em>Journey planner</em>
            </button>
            <button type="button" className={destination === "map" ? "start-choice selected" : "start-choice"} aria-pressed={destination === "map"} onClick={() => setDestination("map")}>
              <span className="start-choice-icon" aria-hidden="true">⌖</span><strong>Explore the map</strong><span>Search places, inspect the map and explore available area information.</span><em>Map workspace</em>
            </button>
          </div>
        </section>}

        {error && <p className="start-error" role="alert">{error}</p>}
        <div className="start-actions">
          <button type="button" className="start-continue" onClick={continueToWorkspace}>{role === "official" ? "Check official access" : destination === "route" ? "Open journey planner" : "Open map"} <span aria-hidden="true">→</span></button>
          <Link href="/settings">More preferences and settings</Link>
        </div>
        <p className="start-footnote">SafePath provides information and planning tools; it does not dispatch emergency services or guarantee that a route is safe.</p>
      </section>
    </main>
  );
}
