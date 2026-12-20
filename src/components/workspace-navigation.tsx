"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

type Item = { href: string; label: string; icon: string; exact?: boolean };
const primary: Item[] = [
  { href: "/", label: "Home", icon: "home", exact: true },
  { href: "/safety-map", label: "Explore Safety", icon: "map" },
  { href: "/routes", label: "Plan journey", icon: "route" },
  { href: "/nearby", label: "Get help", icon: "life" },
  { href: "/my-reports", label: "Community reports", icon: "users" },
];
const personal: Item[] = [
  { href: "/saved", label: "Saved places", icon: "bookmark" },
  { href: "/trip", label: "My trips", icon: "clock" },
  { href: "/ride-safety", label: "Ride Safety", icon: "shield" },
  { href: "/request-assistance", label: "Ask for assistance", icon: "hand" },
  { href: "/my-assistance", label: "My assistance requests", icon: "history" },
  { href: "/report", label: "Submit a report", icon: "file" },
];
const account: Item[] = [
  { href: "/notifications", label: "Notifications", icon: "bell" },
  { href: "/account", label: "Account", icon: "user" },
  { href: "/settings", label: "Settings", icon: "settings" },
  { href: "/exhibition", label: "Demo and exhibition", icon: "info" },
  { href: "/data-methodology", label: "How safety data works", icon: "info" },
  { href: "/help", label: "Help centre", icon: "help" },
  { href: "/about", label: "About SafePath", icon: "user" },
];

function Icon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/></>,
    route: <><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h3a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3"/></>,
    life: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="M12 8v8m-4-4h8"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    bookmark: <path d="M6 4h12v17l-6-4-6 4z"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/></>,
    hand: <><path d="M8 12V5a2 2 0 0 1 4 0v6-8a2 2 0 0 1 4 0v9-6a2 2 0 0 1 4 0v9c0 4-3 7-7 7h-1c-2 0-4-1-5-3l-3-4a2 2 0 0 1 3-3z"/></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L5.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1L9 7.4h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2z"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.9 1.3-1.9 3m0 3h.01"/></>,
  };
  return <svg className="sp-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.info}</svg>;
}

function NavLink({ item, active }: { item: Item; active: boolean }) {
  return <Link href={item.href} className={active ? "sp-nav-link is-active" : "sp-nav-link"} aria-current={active ? "page" : undefined}>
    <Icon name={item.icon}/><span>{item.label}</span>
  </Link>;
}

export default function WorkspaceNavigation() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const active = (item: Item) => item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
  const secondaryActive = [...personal, ...account].some(active);
  return <aside className={collapsed ? "sp-sidebar is-collapsed" : "sp-sidebar"} aria-label="SafePath workspace navigation">
    <Link className="sp-sidebar-brand" href="/" aria-label="SafePath home"><span className="sp-brand-symbol">S</span><span className="sp-brand-copy"><strong>SafePath</strong><small>SAFETY, WITH CLARITY</small></span></Link>
    <div className="sp-sidebar-scroll">
      <p className="sp-nav-section-label">MAIN</p>
      <nav className="sp-nav-group" aria-label="Main navigation">{primary.map(item => <NavLink key={item.href} item={item} active={active(item)}/>)}</nav>
      <p className="sp-nav-section-label">YOUR ACTIVITY</p>
      <nav className="sp-nav-group" aria-label="Personal navigation">{personal.map(item => <NavLink key={item.href} item={item} active={active(item)}/>)}</nav>
      <p className="sp-nav-section-label">ACCOUNT & HELP</p>
      <nav className="sp-nav-group" aria-label="Account navigation">{account.map(item => <NavLink key={item.href} item={item} active={active(item)}/>)}</nav>
    </div>
    <div className="sp-sidebar-bottom">
      <Link href="/sos" className="sp-sos-link"><span className="sp-sos-icon">!</span><span><strong>Emergency SOS</strong><small>Open emergency options</small></span></Link>
      <button type="button" className="sp-collapse-button" onClick={() => setCollapsed(value => !value)} aria-expanded={!collapsed}><span aria-hidden="true">{collapsed ? "›" : "‹"}</span><span>Collapse menu</span></button>
    </div>
    <div className="sp-mobile-nav">
      {primary.slice(0, 4).map(item => <NavLink key={item.href} item={item} active={active(item)}/>)}
      <button type="button" className={secondaryActive || moreOpen ? "sp-mobile-more is-active" : "sp-mobile-more"} onClick={() => setMoreOpen(value => !value)} aria-expanded={moreOpen}><Icon name="settings"/><span>More</span></button>
      {moreOpen && <div className="sp-mobile-more-menu">{[...primary.slice(4), ...personal, ...account].map(item => <NavLink key={item.href} item={item} active={active(item)}/>)}</div>}
      <Link href="/sos" className="sp-mobile-sos" aria-label="Emergency SOS">SOS</Link>
    </div>
  </aside>;
}
