"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const primaryItems = [
  { href: "/", label: "Dashboard", symbol: "⌂", exact: true },
  { href: "/safety-map", label: "Explore Safety", symbol: "⌖" },
  { href: "/routes", label: "Journeys", symbol: "↗" },
  { href: "/nearby", label: "Get Help", symbol: "✚" },
  { href: "/my-reports", label: "Community", symbol: "▤" },
];

const moreItems = [
  { href: "/saved", label: "Saved places", symbol: "☆" },
  { href: "/trip", label: "My trips", symbol: "◷" },
  { href: "/request-assistance", label: "Request assistance", symbol: "＋" },
  { href: "/my-assistance", label: "My assistance requests", symbol: "↗" },
  { href: "/report", label: "Submit a community report", symbol: "▧" },
  { href: "/account", label: "Account", symbol: "◉" },
  { href: "/settings", label: "Settings", symbol: "⚙" },
  { href: "/notifications", label: "Notifications", symbol: "♧" },
  { href: "/data-methodology", label: "Data methodology", symbol: "ⓘ" },
  { href: "/help", label: "Help Centre", symbol: "?" },
];

export default function WorkspaceNavigation() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(true);
  const active = (href: string, exact?: boolean) => exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
  const moreActive = moreItems.some((item) => active(item.href));

  return (
    <nav className={expanded ? "nav-rail nav-horizontal is-expanded" : "nav-rail nav-horizontal is-collapsed"} aria-label="Main navigation">
      <Link className="brand-mark nav-brand" href="/" aria-label="SafePath dashboard"><span aria-hidden="true">S</span><span className="nav-brand-name">SafePath</span></Link>
      <div className="nav-links">
        {primaryItems.map((item) => (
          <Link key={item.href} className={active(item.href, item.exact) ? "rail-item nav-link active" : "rail-item nav-link"} href={item.href} aria-current={active(item.href, item.exact) ? "page" : undefined} title={item.label}>
            <span className="nav-link-symbol" aria-hidden="true">{item.symbol}</span><span className="nav-link-label">{item.label}</span>
          </Link>
        ))}
        <details className="nav-more" open={moreActive}>
          <summary className={moreActive ? "rail-item nav-link active" : "rail-item nav-link"} aria-label="More navigation options" title="More">
            <span className="nav-link-symbol" aria-hidden="true">···</span><span className="nav-link-label">More</span><span className="nav-more-chevron" aria-hidden="true">⌄</span>
          </summary>
          <div className="nav-more-menu">
            {moreItems.map((item) => (
              <Link key={item.href} href={item.href} className={active(item.href) ? "nav-more-link active" : "nav-more-link"} aria-current={active(item.href) ? "page" : undefined}>
                <span aria-hidden="true">{item.symbol}</span>{item.label}
              </Link>
            ))}
          </div>
        </details>
      </div>
      <div className="nav-actions">
        <Link className="rail-sos nav-sos" href="/sos"><span aria-hidden="true">!</span><span className="nav-link-label">SOS</span></Link>
        <button type="button" className="nav-expand-toggle" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} aria-label={expanded ? "Collapse navigation" : "Expand navigation"} title={expanded ? "Collapse navigation" : "Expand navigation"}>
          <span aria-hidden="true">{expanded ? "↖" : "↘"}</span><span className="nav-link-label">{expanded ? "Collapse" : "Expand"}</span>
        </button>
      </div>
    </nav>
  );
}
