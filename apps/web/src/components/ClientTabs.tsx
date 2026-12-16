"use client";

import { usePathname, useRouter } from "next/navigation";

const CITIES = ["islamabad", "multan", "muzaffargarh"] as const;

function getCityFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/([a-z]+)/);
  if (match && CITIES.includes(match[1] as any)) return match[1];
  return null;
}

export default function ClientTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const city = getCityFromPathname(pathname);
  const isActive = (c: string) => pathname === `/${c}` || pathname.startsWith(`/${c}/`);

  return (
    <nav style={{ display: "flex", gap: 6, marginLeft: 24 }}>
      {CITIES.map((c) => (
        <a
          key={c}
          href={`/${c}`}
          onClick={(e) => { e.preventDefault(); router.push(`/${c}`); }}
          style={{ fontSize: "var(--type-small-size)", lineHeight: "var(--type-small-lh)", color: isActive(c) ? "var(--accent-safety)" : "var(--fg-secondary)", padding: "6px 10px", borderRadius: "var(--radius-sm)", border: isActive(c) ? "1px solid var(--accent-safety)" : "1px solid transparent", fontWeight: isActive(c) ? 600 : 400 }}
        >
          {c.charAt(0).toUpperCase() + c.slice(1)}
        </a>
      ))}
    </nav>
  );
}
