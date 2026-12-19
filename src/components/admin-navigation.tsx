"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const items = [
  { href: "/admin", label: "Overview", symbol: "▦", exact: true },
  { href: "/admin/reports", label: "Moderation", symbol: "▤" },
  { href: "/admin/verification", label: "Verification", symbol: "✓" },
  { href: "/admin/team", label: "Team & permissions", symbol: "♙" },
  { href: "/admin/data", label: "Data Centre", symbol: "▧" },
  { href: "/admin/health", label: "System Health", symbol: "⌁" },
  { href: "/admin/scoring", label: "Data & methodology", symbol: "◈" },
  { href: "/admin/audit", label: "Audit logs", symbol: "≡" },
  { href: "/admin/settings", label: "Settings", symbol: "⚙" },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(true);
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <header className={expanded ? "admin-topbar is-expanded" : "admin-topbar is-collapsed"}>
      <Link href="/" className="admin-topbar-brand" aria-label="SafePath map workspace">
        <span className="admin-brand-mark">S</span>
        <span className="admin-topbar-brand-copy"><strong>SafePath</strong><small>Admin console</small></span>
      </Link>
      <nav className="admin-topbar-links" aria-label="Admin navigation">
        {items.map((item) => (
          <Link key={item.href} href={item.href}
            className={isActive(item.href, item.exact) ? "admin-topbar-link active" : "admin-topbar-link"}
            aria-current={isActive(item.href, item.exact) ? "page" : undefined}
            title={item.label}>
            <span aria-hidden="true">{item.symbol}</span>
            <span className="admin-topbar-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="admin-topbar-actions">
        <span className="admin-topbar-private"><span className="admin-status-dot" /> Restricted workspace</span>
        <Link href="/" className="admin-topbar-map">Map workspace ↗</Link>
        <button type="button" className="admin-topbar-toggle" onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded} aria-label={expanded ? "Collapse admin navigation" : "Expand admin navigation"}
          title={expanded ? "Collapse navigation" : "Expand navigation"}>
          {expanded ? "↖" : "↘"}
        </button>
      </div>
    </header>
  );
}
