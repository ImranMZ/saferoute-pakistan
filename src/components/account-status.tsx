"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AccountStatus() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let active = true;

    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError) setError("Account status could not be loaded.");
      setEmail(data.user?.email ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setEmail(session?.user.email ?? null);
      setLoading(false);
      setError("");
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    setError("");
    const { error: authError } = await createSupabaseBrowserClient().auth.signOut();
    if (authError) {
      setError("Could not sign out. Please try again.");
      return;
    }
    setEmail(null);
  }

  if (loading) return <span className="account-status">Checking account…</span>;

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
