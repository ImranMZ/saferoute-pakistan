"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSyntheticData } from "@/components/synthetic-data-provider";

type Preferences = {
  theme: "system" | "light" | "dark";
  textSize: "standard" | "large" | "largest";
  mapLabels: boolean;
  compactLayout: boolean;
  reducedMotion: boolean;
  reportUpdates: boolean;
  moderationUpdates: boolean;
  savedAreaUpdates: boolean;
  trustedContactUpdates: boolean;
  locationSharingDefault: boolean;
  profileDiscoverability: boolean;
  rememberTravelMode: boolean;
  travelMode: "driving" | "walking" | "cycling";
  preferMainRoads: boolean;
  avoidUnpaved: boolean;
  stepFree: boolean;
  emergencyNote: string;
};
const KEY = "safepath.preferences.v1";
const defaults: Preferences = {
  theme: "system", textSize: "standard", mapLabels: true, compactLayout: false, reducedMotion: false,
  reportUpdates: true, moderationUpdates: true, savedAreaUpdates: false, trustedContactUpdates: true,
  locationSharingDefault: false, profileDiscoverability: false, rememberTravelMode: true,
  travelMode: "driving", preferMainRoads: true, avoidUnpaved: true, stepFree: false, emergencyNote: "",
};

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="settings-toggle-row"><span className="settings-toggle-copy"><strong>{label}</strong>{description && <small>{description}</small>}</span><input type="checkbox" role="switch" checked={checked} onChange={event => onChange(event.target.checked)} /><span className="settings-toggle-track" aria-hidden="true" /></label>;
}
function Section({ id, eyebrow, title, description, children }: { id: string; eyebrow: string; title: string; description: string; children: React.ReactNode }) {
  return <section className="settings-section" id={id}><header><span className="section-kicker">{eyebrow}</span><h2>{title}</h2><p>{description}</p></header><div className="settings-section-body">{children}</div></section>;
}

export default function SettingsPage() {
  const { enabled, ready, setEnabled, records, dataLoading, dataError } = useSyntheticData();
  const [prefs, setPrefs] = useState<Preferences>(defaults);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setPrefs({ ...defaults, ...JSON.parse(raw) as Partial<Preferences> });
    } catch { /* Keep safe defaults if stored preferences are unavailable. */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* Preferences remain active for this session. */ }
    document.body.dataset.spTheme = prefs.theme;
    document.body.dataset.spTextSize = prefs.textSize;
    document.body.dataset.spMotion = prefs.reducedMotion ? "reduced" : "normal";
    document.body.dataset.spDensity = prefs.compactLayout ? "compact" : "comfortable";
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1800);
    return () => window.clearTimeout(timer);
  }, [prefs, loaded]);

  const update = useCallback(<K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs(current => ({ ...current, [key]: value }));
  }, []);
  const reset = () => setPrefs(defaults);

  return <main id="main-content" className="saved-workspace settings-workspace" data-theme="cream-teal">
    <nav className="nav-rail" aria-label="Main navigation">
      <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link><div className="rail-divider" />
      <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link><Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link><Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link><Link className="rail-item" href="/saved" aria-label="Saved" title="Saved">☆</Link><Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
      <div className="rail-spacer" /><Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
    </nav>
    <section className="saved-panel settings-panel">
      <header className="settings-hero"><div><span className="section-kicker">YOUR SAFEPATH</span><h1>Settings & preferences</h1><p>Shape how SafePath looks, keeps you informed and supports your journeys. Preferences are saved in this browser.</p></div><span className="settings-save-state" role="status">{!loaded ? "Loading…" : saved ? "✓ Preferences saved" : "Up to date"}</span></header>
      <nav className="settings-jump-nav" aria-label="Settings sections">
        <a href="#appearance">Appearance</a><a href="#notifications">Notifications</a><a href="#privacy">Privacy</a><a href="#journeys">Journeys</a><a href="#emergency">Emergency</a><a href="#accessibility">Accessibility</a><a href="#data">Data</a><a href="#account">Account</a>
      </nav>

      <Section id="appearance" eyebrow="01 · DISPLAY" title="Appearance" description="Choose a comfortable visual layout for SafePath.">
        <div className="settings-control-grid">
          <label className="settings-field"><span>Colour theme</span><select value={prefs.theme} onChange={e => update("theme", e.target.value as Preferences["theme"])}><option value="system">Follow device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
          <label className="settings-field"><span>Interface density</span><select value={prefs.compactLayout ? "compact" : "comfortable"} onChange={e => update("compactLayout", e.target.value === "compact")}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>
        </div>
        <Toggle label="Show map place labels" description="Keep useful place names visible on map views." checked={prefs.mapLabels} onChange={v => update("mapLabels", v)} />
      </Section>

      <Section id="notifications" eyebrow="02 · UPDATES" title="Notifications" description="Choose which in-app updates you want SafePath to prepare for you.">
        <Toggle label="My report updates" description="Status changes and requests for more information." checked={prefs.reportUpdates} onChange={v => update("reportUpdates", v)} />
        <Toggle label="Moderation updates" description="Updates when a submitted report moves through review." checked={prefs.moderationUpdates} onChange={v => update("moderationUpdates", v)} />
        <Toggle label="Saved-area updates" description="In-app updates related to places you have saved." checked={prefs.savedAreaUpdates} onChange={v => update("savedAreaUpdates", v)} />
        <Toggle label="Trusted-contact activity" description="Show updates related to consent-based contact sharing." checked={prefs.trustedContactUpdates} onChange={v => update("trustedContactUpdates", v)} />
        <p className="settings-inline-note">These preferences control the SafePath interface only. They do not enable SMS, email or background push delivery.</p>
        <Link className="settings-inline-link" href="/notifications">Open notifications →</Link>
      </Section>

      <Section id="privacy" eyebrow="03 · CONTROL" title="Privacy & security" description="Set conservative defaults for personal information and location sharing.">
        <Toggle label="Allow location sharing by default" description="Off is recommended. Location sharing should remain an intentional, per-session action." checked={prefs.locationSharingDefault} onChange={v => update("locationSharingDefault", v)} />
        <Toggle label="Make my profile discoverable" description="Keep off unless a future connected feature explicitly needs profile discovery." checked={prefs.profileDiscoverability} onChange={v => update("profileDiscoverability", v)} />
        <p className="settings-inline-note">These are saved preferences, not server-side access controls. Actual location sharing still requires your explicit action and browser permission.</p>
        <div className="settings-link-grid"><Link href="/account">Profile & password <span>→</span></Link><Link href="/sos">Trusted contacts & sharing <span>→</span></Link></div>
      </Section>

      <Section id="journeys" eyebrow="04 · TRAVEL" title="Journey preferences" description="Set defaults to use when planning a route. These preferences do not guarantee road or accessibility conditions.">
        <label className="settings-field"><span>Default travel mode</span><select value={prefs.travelMode} onChange={e => update("travelMode", e.target.value as Preferences["travelMode"])}><option value="driving">Driving</option><option value="walking">Walking</option><option value="cycling">Cycling</option></select></label>
        <Toggle label="Remember my travel mode" checked={prefs.rememberTravelMode} onChange={v => update("rememberTravelMode", v)} />
        <Toggle label="Prefer main roads" description="Preference only; route availability depends on the routing provider." checked={prefs.preferMainRoads} onChange={v => update("preferMainRoads", v)} />
        <Toggle label="Avoid unpaved roads where possible" checked={prefs.avoidUnpaved} onChange={v => update("avoidUnpaved", v)} />
        <Toggle label="Prefer step-free access" description="A planning preference, not a verified accessibility guarantee." checked={prefs.stepFree} onChange={v => update("stepFree", v)} />
        <Link className="settings-inline-link" href="/routes">Plan a journey →</Link>
      </Section>

      <Section id="emergency" eyebrow="05 · PREPAREDNESS" title="Emergency settings" description="Keep trusted contacts and useful personal instructions easy to reach. SafePath does not dispatch emergency services.">
        <label className="settings-field"><span>Personal emergency note (stored on this device)</span><textarea rows={3} maxLength={500} value={prefs.emergencyNote} onChange={e => update("emergencyNote", e.target.value)} placeholder="Optional: details you may want to remember in an emergency. Avoid passwords or highly sensitive information." /></label>
        <div className="settings-link-grid"><Link href="/sos">Manage trusted contacts <span>→</span></Link><Link href="/sos">Open emergency tools <span>→</span></Link></div>
        <p className="settings-inline-note">For immediate danger in Pakistan, contact the appropriate local emergency service directly. SafePath is not an emergency-response service.</p>
      </Section>

      <Section id="accessibility" eyebrow="06 · INCLUSION" title="Accessibility" description="Adjust readability and motion to make the interface easier to use.">
        <label className="settings-field"><span>Text size</span><select value={prefs.textSize} onChange={e => update("textSize", e.target.value as Preferences["textSize"])}><option value="standard">Standard</option><option value="large">Large</option><option value="largest">Largest</option></select></label>
        <Toggle label="Reduce motion" description="Limit decorative transitions and motion effects." checked={prefs.reducedMotion} onChange={v => update("reducedMotion", v)} />
        <p className="settings-inline-note">Keyboard navigation and visible focus indicators remain available independently of these preferences.</p>
      </Section>

      <Section id="data" eyebrow="07 · DATA & TRANSPARENCY" title="Data management" description="Understand the information shown by SafePath and control the illustrative dataset experience.">
        <div className="settings-synthetic-card">
          <div><span className="synthetic-setting-eyebrow">SITE-WIDE DATA DISPLAY</span><h3>Illustrative dataset mode</h3><p>ON loads isolated Lahore and Punjab illustrative records into supported map and walkthrough features. OFF returns to the normal real-data view. Illustrative records are never verified incidents.</p></div>
          <div className="settings-synthetic-action"><strong className={enabled ? "settings-enabled" : ""}>{!ready ? "Loading…" : enabled ? "ON · Illustrative" : "OFF · Real-data view"}</strong><button type="button" role="switch" aria-checked={enabled} aria-label="Illustrative dataset mode" className={"synthetic-switch" + (enabled ? " is-on" : "")} disabled={!ready} onClick={() => setEnabled(!enabled)}><span /></button></div>
        </div>
        <p className="settings-inline-note">{enabled ? dataLoading ? "Loading illustrative records…" : dataError || `${records.length} illustrative records loaded.` : "Illustrative data is currently disabled."} The preference is stored on this device and does not change database permissions.</p>
        <div className="settings-link-grid"><Link href="/data-methodology">Data methodology & limitations <span>→</span></Link>{enabled && <Link href="/punjab-demo">Punjab illustrative dataset <span>→</span></Link>}{enabled && <Link href="/demo">Lahore illustrative dataset <span>→</span></Link>}{enabled && <Link href="/simulation/moderation">Practice moderation <span>→</span></Link>}</div>
      </Section>

      <Section id="account" eyebrow="08 · ACCOUNT" title="Account" description="Manage your sign-in details and personal SafePath records.">
        <div className="settings-link-grid"><Link href="/account">Profile & password <span>→</span></Link><Link href="/my-reports">My reports <span>→</span></Link><Link href="/saved">Saved places & routes <span>→</span></Link><Link href="/forgot-password">Reset password <span>→</span></Link></div>
        <p className="settings-inline-note">Account deletion and export are not currently available in this screen. No account or database records are deleted when resetting preferences.</p>
      </Section>

      <footer className="settings-footer"><span>Preferences are stored locally in this browser.</span><button type="button" className="trip-secondary" onClick={reset}>Reset preferences</button><Link href="/">Back to SafePath map →</Link></footer>
    </section>
  </main>;
}
