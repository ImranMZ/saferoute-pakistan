"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSearchNeighborhoods } from "@/lib/queries";

const CITIES = ["islamabad", "multan", "muzaffargarh"] as const;

function getCityFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/([a-z]+)/);
  if (match && CITIES.includes(match[1] as any)) return match[1];
  return null;
}

export default function ClientSearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const city = getCityFromPathname(pathname);
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const results = useSearchNeighborhoods(city || "", query);

  const handlePick = (n: any) => {
    setQuery("");
    setDropdownOpen(false);
    router.push(`/${city}?nid=${n.neighborhood_id}&fly=1`);
  };

  const handleClear = () => {
    setQuery("");
    setDropdownOpen(false);
  };

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column" }}>
      <input
        placeholder="Search neighbourhood…"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setDropdownOpen(true); }}
        style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", padding: "6px 10px", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", background: "var(--bg-surface)", width: 220, maxWidth: "100%" }}
      />
      {dropdownOpen && query.length >= 2 && results.data && results.data.length > 0 ? (
        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderTop: "none", borderRadius: "0 0 var(--radius-md) var(--radius-md)", boxShadow: "var(--shadow-elev)", zIndex: 100, maxHeight: 300, overflowY: "auto" }}>
          {results.data.map((n) => (
            <div
              key={n.neighborhood_id}
              onClick={() => handlePick(n)}
              style={{ padding: "8px 12px", cursor: "pointer", borderBottom: "1px solid var(--border-subtle)", fontSize: "var(--type-small-size)" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--fg-primary)" }}>{n.neighbourhood_name}</span>
                <span style={{ color: n.safety_index >= 65 ? "#2d7d32" : n.safety_index >= 50 ? "#d97706" : n.safety_index >= 35 ? "#e65100" : "#c62828", fontWeight: 600 }}>{n.safety_index}</span>
              </div>
              <div style={{ color: "var(--fg-muted)", fontSize: "var(--type-caption-size)" }}>{n.risk_band}</div>
            </div>
          ))}
        </div>
      ) : results.data && results.data.length === 0 && query.length >= 2 ? (
        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderTop: "none", borderRadius: "0 0 var(--radius-md) var(--radius-md)", boxShadow: "var(--shadow-elev)", zIndex: 100, padding: "8px 12px", fontSize: "var(--type-small-size)", color: "var(--fg-muted)" }}>
          No neighbourhoods found
        </div>
      ) : null}
      {query.length > 0 && (
        <button onClick={handleClear} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "var(--type-caption-size)", color: "var(--fg-muted)" }}>×</button>
      )}
    </div>
  );
}
