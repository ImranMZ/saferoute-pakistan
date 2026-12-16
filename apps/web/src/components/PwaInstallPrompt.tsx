"use client";

import { useEffect, useState } from "react";

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => setDismissed(true);

  if (installed || dismissed) return null;
  if (!deferredPrompt) return null;

  return (
    <div style={{ position: "fixed", bottom: 16, left: 16, right: 16, zIndex: 60, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: 12, boxShadow: "var(--shadow-elev)", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "var(--type-small-size)" }}>
      <span style={{ color: "var(--fg-primary)" }}>Install SafeRoute app?</span>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={handleInstall} style={{ padding: "6px 10px", background: "#2d7d32", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "var(--type-small-size)", cursor: "pointer" }}>Install</button>
        <button onClick={handleDismiss} style={{ padding: "6px 10px", background: "transparent", color: "var(--fg-muted)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", fontSize: "var(--type-small-size)", cursor: "pointer" }}>Dismiss</button>
      </div>
    </div>
  );
}
