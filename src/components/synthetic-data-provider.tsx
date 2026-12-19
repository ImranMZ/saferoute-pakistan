"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "safepath.internal-demo.enabled.v2";

type SyntheticDataContextValue = {
  enabled: boolean;
  ready: boolean;
  setEnabled: (enabled: boolean) => void;
};

const SyntheticDataContext = createContext<SyntheticDataContextValue | null>(null);

export function SyntheticDataProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setEnabledState(window.localStorage.getItem(STORAGE_KEY) === "true");
    } catch {
      setEnabledState(false);
    }
    setReady(true);

    function syncPreference(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setEnabledState(event.key === null ? false : event.newValue === "true");
      }
    }
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, "true");
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The in-memory setting still works for this page session if storage is unavailable.
    }
  }, []);

  return (
    <SyntheticDataContext.Provider value={{ enabled, ready, setEnabled }}>
      {children}
    </SyntheticDataContext.Provider>
  );
}

export function useSyntheticData() {
  const context = useContext(SyntheticDataContext);
  if (!context) throw new Error("useSyntheticData must be used inside SyntheticDataProvider.");
  return context;
}
