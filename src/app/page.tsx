import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import AccountStatus from "@/components/account-status";

const workspaces = [
  { href: "/safety-map", number: "01", title: "Safety map", description: "View area-level safety information and understand the context around places.", action: "Open Safety Map", symbol: "⌖" },
  { href: "/routes", number: "02", title: "Plan a journey", description: "Compare available routes and organise your saved journeys.", action: "Plan journey", symbol: "↗" },
  { href: "/nearby", number: "03", title: "Get help", description: "Find nearby help, view emergency options or request assistance.", action: "Find help", symbol: "✚" },
  { href: "/my-reports", number: "04", title: "Community reports", description: "Submit a community report and check the status of your submissions.", action: "View my reports", symbol: "▤" },
];

export default function Home() {
  return (
    <main id="main-content" className="workspace dashboard-overview-page">
      <WorkspaceNavigation />
      <section className="dashboard-overview">
        <header className="dashboard-overview-header">
          <div>
            <span className="section-kicker">SAFEPATH · YOUR STARTING POINT</span>
            <h1>What would you like to do?</h1>
            <p>Start with a map, plan a journey, find help or take part in community reporting.</p>
          </div>
          <AccountStatus />
        </header>
        <div className="dashboard-workspace-grid">
          {workspaces.map((item) => (
            <Link className="dashboard-workspace-card" href={item.href} key={item.href}>
              <span className="dashboard-workspace-number">{item.number}</span>
              <span className="dashboard-workspace-symbol" aria-hidden="true">{item.symbol}</span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <span className="dashboard-workspace-action">{item.action} <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
        <section className="dashboard-safety-note">
          <strong>Use safety information with care</strong>
          <p>Generated scenarios are illustrative only. They are not verified hazards, incident reports, live police information or a guarantee of safety. Always follow official emergency guidance.</p>
          <Link href="/data-methodology">Understand SafePath data and limitations →</Link>
        </section>
        <footer className="dashboard-overview-footer">
          <span>SafePath · Explore, plan and find help</span>
          <Link href="/help">Help Centre</Link>
        </footer>
      </section>
    </main>
  );
}
