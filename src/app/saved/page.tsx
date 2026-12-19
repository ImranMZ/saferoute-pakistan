"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AccountStatus from "@/components/account-status";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { readSyntheticWorkspace, removeSimulatedSavedItem } from "@/lib/synthetic/workspace";

type SavedItem = {
  id: string;
  item_type: string;
  title: string;
  payload: { [key: string]: unknown };
  created_at: string;
};

export default function SavedPage() {
  const { enabled: syntheticEnabled } = useSyntheticData();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (syntheticEnabled) { setItems(readSyntheticWorkspace().savedItems); return; }
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error("Sign in to access your saved places and routes.");
      const { data, error: queryError } = await supabase.from("saved_items")
        .select("id,item_type,title,payload,created_at")
        .order("created_at", { ascending: false });
      if (queryError) throw queryError;
      setItems((data ?? []) as unknown as SavedItem[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load saved items.");
    } finally {
      setLoading(false);
    }
  }, [syntheticEnabled]);

  useEffect(() => { void load(); }, [load]);

  async function remove(id: string) {
    setError("");
    if (syntheticEnabled) { removeSimulatedSavedItem(id); setItems((current) => current.filter((item) => item.id !== id)); return; }
    const { error: deleteError } = await createSupabaseBrowserClient()
      .from("saved_items").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <main id="main-content" className="saved-workspace" data-theme="cream-teal">
      <nav className="nav-rail" aria-label="Main navigation">
        <Link className="brand-mark" href="/" aria-label="SafePath home">S</Link><div className="rail-divider" />
        <Link className="rail-item" href="/" aria-label="Map" title="Map">⌖</Link>
        <Link className="rail-item" href="/routes" aria-label="Routes" title="Routes">↗</Link>
        <Link className="rail-item" href="/trip" aria-label="Trip mode" title="Trip">◷</Link>
        <Link className="rail-item" href="/explore" aria-label="Explore" title="Explore">◎</Link>
        <Link className="rail-item active" aria-current="page" href="/saved" aria-label="Saved places and routes" title="Saved">☆</Link>
        <Link className="rail-item" href="/my-reports" aria-label="My reports" title="My reports">▤</Link>
        <div className="rail-spacer" /><Link className="rail-sos" href="/sos" aria-label="SOS">SOS</Link>
      </nav>
      <section className="saved-panel">
        <header className="saved-header"><span className="section-kicker">YOUR LIBRARY</span><h1>Saved places & routes</h1><p>{syntheticEnabled ? "Illustrative items are stored only in this browser simulation." : "Private to your account. Save a place from Explore or a route after comparing directions."}</p></header>
        <div className="saved-actions"><Link href="/explore">Explore places →</Link><Link href="/routes">Plan a route →</Link></div>
        {error && <p className="saved-message" role="alert">{error}</p>}
        {loading ? <p className="saved-empty" role="status">Loading your saved items…</p> : items.length ? (
          <div className="saved-list">{items.map((item) => {
            const origin = typeof item.payload.originLabel === "string" ? item.payload.originLabel : "";
            const destination = typeof item.payload.destinationLabel === "string" ? item.payload.destinationLabel : "";
            const coordinates = Array.isArray(item.payload.coordinates) ? item.payload.coordinates : [];
            const originCoordinates = Array.isArray(item.payload.originCoordinates) ? item.payload.originCoordinates : [];
            const destinationCoordinates = Array.isArray(item.payload.destinationCoordinates) ? item.payload.destinationCoordinates : [];
            const mode = typeof item.payload.mode === "string" ? item.payload.mode : "driving";
            const href = item.item_type === "route" && originCoordinates.length === 2 && destinationCoordinates.length === 2
              ? `/routes?originLabel=${encodeURIComponent(origin)}&originLng=${originCoordinates[0]}&originLat=${originCoordinates[1]}&destinationLabel=${encodeURIComponent(destination)}&destinationLng=${destinationCoordinates[0]}&destinationLat=${destinationCoordinates[1]}&mode=${mode}`
              : item.item_type === "route" ? "/routes" : typeof coordinates[0] === "number" && typeof coordinates[1] === "number" ? `/explore?lng=${coordinates[0]}&lat=${coordinates[1]}` : "/explore";
            return <article className="saved-card" key={item.id}>
              <div className="saved-card-icon">{item.item_type === "route" ? "↗" : "⌖"}</div>
              <div className="saved-card-content"><span className="section-kicker">{item.item_type === "route" ? "SAVED ROUTE" : "SAVED PLACE"}</span><h2>{item.title}</h2>{item.item_type === "route" && <p>{origin} → {destination}</p>}<time dateTime={item.created_at}>Saved {new Date(item.created_at).toLocaleDateString()}</time></div>
              <div className="saved-card-actions"><Link href={href}>Open</Link><button type="button" onClick={() => void remove(item.id)}>Remove</button></div>
            </article>;
          })}</div>
        ) : <div className="saved-empty"><strong>Nothing saved yet</strong><p>Save places you want to revisit and routes you use often. They will appear here on your account.</p><Link href="/explore">Find a place →</Link></div>}
        <footer className="saved-footer"><span className="status-dot" /> Your saved items are private <AccountStatus /></footer>
      </section>
    </main>
  );
}
