"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSyntheticData } from "@/components/synthetic-data-provider";
import { markSyntheticNotificationRead, readSyntheticWorkspace, type SimulatedNotification } from "@/lib/synthetic/workspace";

export default function NotificationsPage() {
  const { enabled } = useSyntheticData();
  const [items, setItems] = useState<SimulatedNotification[]>([]);
  const refresh = useCallback(() => setItems(readSyntheticWorkspace().notifications), []);
  useEffect(() => {
    refresh();
    const sync = () => refresh();
    window.addEventListener("safepath:synthetic-workspace", sync);
    return () => window.removeEventListener("safepath:synthetic-workspace", sync);
  }, [refresh]);
  function markRead(id: string) {
    markSyntheticNotificationRead(id);
    refresh();
  }
  return <main id="main-content" className="saved-workspace" data-theme="cream-teal">
    <section className="saved-panel">
      <header className="saved-header"><span className="section-kicker">UPDATES</span><h1>Notifications</h1><p>{enabled ? "Simulation notifications are stored only in this browser." : "Notifications from real account workflows will appear here when available."}</p></header>
      {!enabled ? <div className="saved-empty"><strong>Simulation is off</strong><p>Turn on Illustrative dataset mode in Settings to view the local notification walkthrough.</p><Link href="/settings">Open settings →</Link></div> : items.length ? <div className="saved-list">{items.map(item => <article className="saved-card" key={item.id}><div className="saved-card-content"><span className="section-kicker">{item.read ? "READ" : "NEW"}</span><h2>{item.title}</h2><p>{item.message}</p><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time></div>{!item.read && <div className="saved-card-actions"><button type="button" onClick={() => markRead(item.id)}>Mark read</button></div>}</article>)}</div> : <div className="saved-empty"><strong>No notifications yet</strong><p>Submit an illustrative observation or complete a simulated review to generate an update.</p><Link href="/report">Submit an observation →</Link></div>}
      <div className="saved-actions"><Link href="/my-reports">My reports</Link><Link href="/settings">Settings</Link></div>
    </section>
  </main>;
}
