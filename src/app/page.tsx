import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";
import AccountStatus from "@/components/account-status";

const workspaces = [
  { href: "/safety-map", number: "01", title: "Explore Safety", description: "Explore the unified safety map, generated scenarios, nearby context and community information.", action: "Open Safety Map", symbol: "⌖" },
  { href: "/routes", number: "02", title: "Plan a journey", description: "Compare routes, review journey context and manage saved places and trips.", action: "Plan journey", symbol: "↗" },
  { href: "/nearby", number: "03", title: "Get help", description: "Find nearby emergency facilities, open SOS or request assistance.", action: "Find help", symbol: "✚" },
  { href: "/my-reports", number: "04", title: "Community", description: "Track your submissions and access community reporting tools.", action: "Open community", symbol: "▤" },
];

export default function Home() {
  return (
    <main id="main-content" className="workspace dashboard-overview-page">
      <WorkspaceNavigation />
      <section className="dashboard-overview">
        <header className="dashboard-overview-header">
          <div>
            <span className="section-kicker">SAFEPATH · YOUR SAFETY WORKSPACE</span>
            <h1>Good to have you here.</h1>
            <p>Choose what you need to do. Your key safety tools are organised into four clear workspaces.</p>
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
          <span>SafePath · Explore, plan and get help</span>
          <Link href="/help">Help Centre</Link>
        </footer>
      </section>
    </main>
  );
}
