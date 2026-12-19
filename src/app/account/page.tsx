"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AccountStatus from "@/components/account-status";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";

export default function AccountPage() {
  const router = useRouter();
  const { enabled: syntheticEnabled } = useSyntheticData();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        if (syntheticEnabled) {
          const profile = JSON.parse(window.localStorage.getItem("safepath.synthetic-profile.v1") || "{}") as { displayName?: string };
          if (!active) return;
          setEmail(""); setDisplayName(profile.displayName || "");
          return;
        }
        const supabase = createSupabaseBrowserClient();
        const { data, error: authError } = await supabase.auth.getUser();
        if (authError || !data.user) throw new Error("Sign in to manage your account.");
        const { data: profile, error: profileError } = await supabase
          .from("profiles").select("display_name").eq("id", data.user.id).maybeSingle();
        if (profileError) throw profileError;
        if (!active) return;
        setEmail(data.user.email ?? "");
        setDisplayName(profile?.display_name ?? (typeof data.user.user_metadata?.display_name === "string" ? data.user.user_metadata.display_name : ""));
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load your profile.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [syntheticEnabled]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      if (syntheticEnabled) {
        window.localStorage.setItem("safepath.synthetic-profile.v1", JSON.stringify({ displayName: displayName.trim() }));
        setPassword("");
        setMessage("Illustrative profile preference saved in this browser only. No account or password was created or changed.");
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) throw new Error("Your session has expired. Sign in again.");
      const updates: { data?: { display_name: string }; password?: string } = { data: { display_name: displayName.trim() } };
      if (password.trim()) updates.password = password;
      const { error: updateError } = await supabase.auth.updateUser(updates);
      if (updateError) throw updateError;
      const { data: profile, error: profileError } = await supabase.from("profiles")
        .upsert({ id: auth.user.id, display_name: displayName.trim() }, { onConflict: "id" }).select("id").maybeSingle();
      if (profileError) throw profileError;
      if (!profile) throw new Error("Profile record is missing. Your account metadata was updated, but the profile could not be synchronized.");
      setPassword("");
      setMessage("Account details saved to Supabase Auth and your private profile.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update account details.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    if (syntheticEnabled) { setMessage("There is no signed-in account in simulation mode."); return; }
    const { error: signOutError } = await createSupabaseBrowserClient().auth.signOut();
    if (signOutError) { setError("Could not sign out. Please try again."); return; }
    router.replace("/login");
    router.refresh();
  }

  return (
    <main id="main-content" className="saved-workspace" data-theme="cream-teal">
      <nav className="nav-rail" aria-label="Main navigation">
        <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link><div className="rail-divider" />
        <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link>
        <Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link>
        <Link className="rail-item" href="/saved" aria-label="Saved" title="Saved">☆</Link>
        <Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
        <Link className="rail-item" href="/settings" aria-label="Settings" title="Settings">⚙</Link>
        <div className="rail-spacer" /><Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </nav>
      <section className="saved-panel account-panel">
        <header className="saved-header"><span className="section-kicker">ACCOUNT</span><h1>Profile & settings</h1><p>{syntheticEnabled ? "Practice profile preferences are stored only in this browser; no account is created." : "Manage the profile details attached to your SafePath sign-in."}</p></header>
        {loading ? <p className="saved-empty" role="status">Loading account…</p> : error && !email ? <div className="saved-empty" role="alert"><strong>{syntheticEnabled ? "Simulation profile" : "Sign in required"}</strong><p>{error}</p><Link href="/login">Sign in</Link></div> : (
          <form className="account-form" onSubmit={saveProfile}>
            {!syntheticEnabled && <><label htmlFor="account-email">Email address</label><input id="account-email" type="email" value={email} readOnly /></>}
            <label htmlFor="display-name">Display name</label>
            <input id="display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} placeholder="How your name appears in SafePath" />
            {!syntheticEnabled && <><label htmlFor="new-password">Change password <span>(optional)</span></label><input id="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} autoComplete="new-password" placeholder="Leave blank to keep your current password" /></>}
            {error && <p className="saved-message" role="alert">{error}</p>}
            {message && <p className="saved-message" role="status">{message}</p>}
            <button className="trip-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save account details"}</button>
          </form>
        )}
        {!syntheticEnabled && <button className="trip-secondary" type="button" onClick={() => void signOut()}>Sign out</button>}
        <p className="trip-offline-note">SafePath uses email and password authentication. Phone OTP and SMS are not used. Account deletion is not available in this screen.</p>
        <footer className="saved-footer"><span className="status-dot" /> {syntheticEnabled ? "Local simulation profile" : <AccountStatus />}</footer>
      </section>
    </main>
  );
}
