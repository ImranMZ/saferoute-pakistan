"use client";

import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";

const topics = [
  { id: "data", number: "01", title: "Understanding data", description: "What missing information means — and what it does not mean." },
  { id: "reports", number: "02", title: "Community reports", description: "How submitted reports move through human moderation." },
  { id: "privacy", number: "03", title: "Privacy & location", description: "How SafePath handles personal information and deliberate sharing." },
  { id: "limits", number: "04", title: "What SafePath is not", description: "Important limits to understand before relying on the app." },
];

function Answer({ children }: { children: React.ReactNode }) {
  return <div className="help-answer">{children}</div>;
}

export default function HelpCentrePage() {
  return (
    <main id="main-content" className="saved-workspace help-workspace">
      <WorkspaceNavigation />
      <section className="saved-panel help-panel">
        <header className="help-hero">
          <div>
            <span className="section-kicker">SAFEPATH GUIDE</span>
            <h1>Help Centre</h1>
            <p>Clear answers about SafePath data, community reports, privacy and the limits of the service.</p>
          </div>
          <span className="help-static-label">Reviewed help content</span>
        </header>

        <nav className="help-topic-grid" aria-label="Help topics">
          {topics.map((topic) => (
            <a className="help-topic-card" href={`#${topic.id}`} key={topic.id}>
              <span>{topic.number}</span>
              <strong>{topic.title}</strong>
              <small>{topic.description}</small>
              <span className="help-topic-arrow" aria-hidden="true">↘</span>
            </a>
          ))}
        </nav>

        <section className="help-section" id="data">
          <header><span className="section-kicker">01 · UNDERSTANDING DATA</span><h2>When information is missing</h2><p>SafePath should be transparent about what it can and cannot show.</p></header>
          <div className="help-questions">
            <details className="help-question" open>
              <summary>What does “no data” mean?</summary>
              <Answer><p>It means SafePath does not currently have usable information to show for that place or context. It does not mean the area is safe, and it does not mean the area is dangerous. The correct interpretation is <strong>unknown</strong>.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Does a blank map or an area with few reports mean it is safer?</summary>
              <Answer><p>No. A lack of reports can reflect missing coverage, limited submissions or unavailable information. It must never be treated as proof that an area is safe or as a reason to rank one locality above another.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Are SafePath’s map and community records always complete or current?</summary>
              <Answer><p>No. Coverage can be incomplete and information may become outdated. Check the source and any freshness information shown in the app, and use your own judgement. SafePath does not guarantee that every relevant event or place is represented.</p></Answer>
            </details>
          </div>
        </section>

        <section className="help-section" id="reports">
          <header><span className="section-kicker">02 · COMMUNITY REPORTS</span><h2>How reports are moderated</h2><p>Reports are reviewed by people; moderation is not the same as independent incident verification.</p></header>
          <div className="help-questions">
            <details className="help-question" open>
              <summary>What happens after I submit a report?</summary>
              <Answer><p>Your report enters the review process. Its status may show that it is pending, under review, needs more information, approved or rejected. A moderator may request additional information where needed. Please do not include passwords or information unrelated to the report.</p><p>You can check the status of your own submissions in <Link href="/my-reports">My Reports</Link>.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Does “approved” mean the incident has been independently verified?</summary>
              <Answer><p>No. Approval is a moderation outcome: it means the submission met the applicable publication or moderation criteria. It is not, by itself, proof that an incident has been independently corroborated or verified by an external authority.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Can a moderator ask me for more information?</summary>
              <Answer><p>Yes. A report can be marked as needing information when clarification is required. Check the report status and any update shown in your account. Do not submit sensitive personal details unless they are genuinely necessary.</p></Answer>
            </details>
          </div>
        </section>

        <section className="help-section" id="privacy">
          <header><span className="section-kicker">03 · PRIVACY & LOCATION</span><h2>You stay in control of sharing</h2><p>Location sharing and emergency contact actions must be deliberate.</p></header>
          <div className="help-questions">
            <details className="help-question" open>
              <summary>Does SafePath share my live location automatically?</summary>
              <Answer><p>No. SafePath does not start location sharing in the background as an automatic emergency action. Location access depends on your browser permission and the feature you choose to use.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Will pressing SOS automatically call or message someone?</summary>
              <Answer><p>No. SafePath does not automatically dispatch responders, place emergency calls or send SMS messages. Any location-sharing message must be initiated by you, using the available sharing flow and your chosen contact.</p><p>Open <Link href="/sos">SOS & trusted contacts</Link> to review the available tools.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Who can access report details or uploaded evidence?</summary>
              <Answer><p>Report information and evidence are subject to access controls. Access to restricted review material is limited to authorized moderation workflows. Avoid putting passwords, financial details or unrelated sensitive information into a report.</p></Answer>
            </details>
          </div>
        </section>

        <section className="help-section" id="limits">
          <header><span className="section-kicker">04 · SERVICE LIMITS</span><h2>What SafePath is — and is not</h2><p>Use SafePath as an information tool, not as a substitute for emergency response.</p></header>
          <div className="help-notice">
            <strong>SafePath is not an emergency service.</strong>
            <p>It does not dispatch police, rescue teams or medical responders. If someone is in immediate danger or needs urgent medical help, contact the appropriate local emergency service directly.</p>
          </div>
          <div className="help-questions">
            <details className="help-question" open>
              <summary>Can SafePath guarantee that a route or area is safe?</summary>
              <Answer><p>No. SafePath cannot guarantee personal safety, certify a route as safe or identify a “safest” area. Conditions can change, and available information may be incomplete or outdated. No safety score should be inferred from missing data or unverified reports.</p></Answer>
            </details>
            <details className="help-question">
              <summary>Can I rely on SafePath instead of contacting emergency services?</summary>
              <Answer><p>No. SafePath is an informational and community-reporting tool. It does not replace emergency services, professional advice or your own judgement in an urgent situation.</p></Answer>
            </details>
          </div>
        </section>

        <footer className="help-footer">
          <div><strong>Need to find something in SafePath?</strong><p>Go back to the map, review your reports or open the emergency tools.</p></div>
          <div className="help-footer-links"><Link href="/">Dashboard</Link><Link href="/my-reports">My reports</Link><Link href="/sos">SOS tools</Link><Link href="/data-methodology">Data methodology</Link></div>
        </footer>
      </section>
    </main>
  );
}
