"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const groups = [
  { label: "OPERATIONS", items: [
    { href: "/admin", label: "Overview", icon: "OV", exact: true },
    { href: "/admin/patrol", label: "Assistance", icon: "PT" },
    { href: "/admin/reports", label: "Reports", icon: "MO" },
    { href: "/admin/verification", label: "Verification", icon: "VR" },
  ]},
  { label: "MANAGEMENT", items: [
    { href: "/admin/team", label: "Staff & access", icon: "TM" },
    { href: "/admin/data", label: "Data", icon: "DT" },
    { href: "/admin/health", label: "System health", icon: "SY" },
  ]},
  { label: "PLATFORM", items: [
    { href: "/admin/scoring", label: "Safety methodology", icon: "DM" },
    { href: "/admin/audit", label: "Audit history", icon: "AU" },
    { href: "/admin/settings", label: "Settings", icon: "ST" },
  ]},
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const active = (href: string, exact?: boolean) => exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
  return <aside className={collapsed ? "sp-admin-sidebar is-collapsed" : "sp-admin-sidebar"} aria-label="SafePath administration navigation">
    <Link href="/admin" className="sp-sidebar-brand"><span className="sp-brand-symbol">S</span><span className="sp-brand-copy"><strong>SafePath</strong><small>OPERATIONS</small></span></Link>
    <div className="sp-admin-security"><span className="sp-admin-security-dot"/><span><strong>Staff-only area</strong><small>For approved staff</small></span></div>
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
      <Link href="/" className="sp-admin-return"><span aria-hidden="true">↗</span><span>Open public portal</span></Link>
      <button type="button" className="sp-collapse-button" onClick={() => setCollapsed(value => !value)} aria-expanded={!collapsed}><span aria-hidden="true">{collapsed ? "›" : "‹"}</span><span>Collapse menu</span></button>
    </div>
    <nav className="sp-mobile-nav" aria-label="Administration quick navigation">
      {groups[0].items.slice(0, 3).map(item => <Link key={item.href} href={item.href} className={active(item.href,item.exact) ? "sp-nav-link is-active" : "sp-nav-link"} aria-current={active(item.href,item.exact) ? "page" : undefined}><span className="sp-admin-nav-monogram" aria-hidden="true">{item.icon}</span><span>{item.label}</span></Link>)}
      <button type="button" className={groups.flatMap(group => group.items).slice(3).some(item => active(item.href,item.exact)) || moreOpen ? "sp-mobile-more is-active" : "sp-mobile-more"} onClick={() => setMoreOpen(value => !value)} aria-expanded={moreOpen}><span className="sp-admin-nav-monogram" aria-hidden="true">···</span><span>More</span></button>
      {moreOpen && <div className="sp-mobile-more-menu">{groups.flatMap(group => group.items).slice(3).map(item => <Link key={item.href} href={item.href} className={active(item.href,item.exact) ? "sp-nav-link is-active" : "sp-nav-link"} aria-current={active(item.href,item.exact) ? "page" : undefined}><span className="sp-admin-nav-monogram" aria-hidden="true">{item.icon}</span><span>{item.label}</span></Link>)}<Link href="/" className="sp-admin-mobile-return">Open public portal</Link></div>}
    </nav>
  </aside>;
}
