"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const groups = [
  { label: "COMMAND", items: [
    { href: "/admin", label: "Overview", icon: "OV", exact: true },
    { href: "/admin/demo", label: "Synthetic demo", icon: "SD" },
    { href: "/admin/patrol", label: "Patrol operations", icon: "PT" },
    { href: "/admin/reports", label: "Moderation", icon: "MO" },
    { href: "/admin/verification", label: "Verification", icon: "VR" },
  ]},
  { label: "MANAGEMENT", items: [
    { href: "/admin/team", label: "Team & permissions", icon: "TM" },
    { href: "/admin/data", label: "Data centre", icon: "DT" },
    { href: "/admin/health", label: "System health", icon: "SY" },
  ]},
  { label: "GOVERNANCE", items: [
    { href: "/admin/scoring", label: "Data & methodology", icon: "DM" },
    { href: "/admin/audit", label: "Audit logs", icon: "AU" },
    { href: "/admin/settings", label: "Settings", icon: "ST" },
  ]},
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const active = (href: string, exact?: boolean) => exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
  return <aside className={collapsed ? "sp-admin-sidebar is-collapsed" : "sp-admin-sidebar"} aria-label="SafePath administration navigation">
    <Link href="/admin" className="sp-sidebar-brand"><span className="sp-brand-symbol">S</span><span className="sp-brand-copy"><strong>SafePath</strong><small>ADMIN CONSOLE</small></span></Link>
    <div className="sp-admin-security"><span className="sp-admin-security-dot"/><span><strong>Restricted workspace</strong><small>Authorised staff only</small></span></div>
    <div className="sp-sidebar-scroll">
      {groups.map(group => <section className="sp-admin-nav-section" key={group.label}>
        <p className="sp-nav-section-label">{group.label}</p>
        <nav aria-label={group.label}>{group.items.map(item => {
          const selected = active(item.href, item.exact);
          return <Link key={item.href} href={item.href} className={selected ? "sp-nav-link is-active" : "sp-nav-link"} aria-current={selected ? "page" : undefined}>
            <span className="sp-admin-nav-monogram" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
          </Link>;
        })}</nav>
      </section>)}
    </div>
    <div className="sp-sidebar-bottom">
      <Link href="/" className="sp-admin-return"><span aria-hidden="true">↗</span><span>Return to user workspace</span></Link>
      <button type="button" className="sp-collapse-button" onClick={() => setCollapsed(value => !value)} aria-expanded={!collapsed}><span aria-hidden="true">{collapsed ? "›" : "‹"}</span><span>Collapse menu</span></button>
    </div>
    <nav className="sp-mobile-nav" aria-label="Admin quick navigation">
      {groups.flatMap(group => group.items).map(item => <Link key={item.href} href={item.href} className={active(item.href,item.exact) ? "sp-nav-link is-active" : "sp-nav-link"}><span className="sp-admin-nav-monogram">{item.icon}</span><span>{item.label}</span></Link>)}
      <Link href="/" className="sp-admin-mobile-return">User app</Link>
    </nav>
  </aside>;
}
