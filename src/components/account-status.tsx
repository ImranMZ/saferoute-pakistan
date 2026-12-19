"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AccountStatus() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [guest, setGuest] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    const syncGuest = () => {
      const isGuest = window.localStorage.getItem("safepath.guest-session.v1") === "true";
      if (!active) return;
      setGuest(isGuest);
      if (isGuest) setEmail(null);
    };

    syncGuest();
    window.addEventListener("storage", syncGuest);

    if (window.localStorage.getItem("safepath.guest-session.v1") === "true") {
      setLoading(false);
    } else {
      try {
        const supabase = createSupabaseBrowserClient();
        supabase.auth.getUser().then(({ data, error: authError }) => {
          if (!active) return;
          if (authError) setError("Account status could not be loaded.");
          setEmail(data.user?.email ?? null);
          setLoading(false);
        }).catch(() => {
          if (!active) return;
          setError("Account status could not be loaded.");
          setLoading(false);
        });

        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          setEmail(session?.user.email ?? null);
          setLoading(false);
          setError("");
        });
        unsubscribe = () => listener.subscription.unsubscribe();
      } catch {
        setError("Account status could not be loaded.");
        setLoading(false);
      }
    }

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("storage", syncGuest);
    };
  }, []);

  async function signOut() {
    setError("");
    if (guest) {
      window.localStorage.removeItem("safepath.guest-session.v1");
      window.location.assign("/login");
      return;
    }

    try {
      const { error: authError } = await createSupabaseBrowserClient().auth.signOut();
      if (authError) {
        setError("Could not sign out. Please try again.");
        return;
      }
      setEmail(null);
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }

  if (loading) return <span className="account-status">Checking account…</span>;

  if (guest) {
    return (
      <span className="account-status">
        <span className="account-email">Guest session · this device</span>
        <Link className="account-link" href="/login">Sign in / Register</Link>
        <button className="account-link account-signout" type="button" onClick={signOut}>Exit guest</button>
      </span>
    );
  }

  if (!email) {
    return (
      <span className="account-status">
        {error && <span role="status">{error} </span>}
        <Link className="account-link" href="/login">Sign in / Create account</Link>
      </span>
    );
  }

  return (
    <span className="account-status">
      <Link className="account-link" href="/account">Profile</Link>
      <span className="account-email" title={email}>{email}</span>
      <button className="account-link account-signout" type="button" onClick={signOut}>Sign out</button>
      {error && <span role="status">{error}</span>}
    </span>
  );
}
