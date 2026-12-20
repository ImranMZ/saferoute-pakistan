import Link from "next/link";
import WorkspaceNavigation from "@/components/workspace-navigation";

export const metadata = {
  title: "About the Founder | SafePath Pakistan",
  description: "Meet Imran Mazhar, the founder of SafePath Pakistan, and learn about the public-service and technology interests behind the project.",
};

export default function AboutPage() {
  return (
    <main id="main-content" className="profile-page-shell">
      <WorkspaceNavigation />
      <div className="profile-page-content">
        <header className="profile-hero">
          <span className="profile-kicker">THE PERSON BEHIND SAFEPATH</span>
          <h1>Technology shaped by public service.</h1>
          <p className="profile-hero-lede">SafePath is an independent project exploring how practical technology can make safety information and help easier to access.</p>
        </header>

        <section className="founder-card" aria-labelledby="founder-name">
          <div className="founder-monogram" aria-hidden="true">IM</div>
          <div className="founder-copy">
            <span className="profile-kicker">FOUNDER</span>
            <h2 id="founder-name">Imran Mazhar</h2>
            <p className="founder-role">IT Support &amp; Front Desk Operations · Punjab Police environment</p>
            <p>I work at the intersection of public service and technology. In my role as a Public Service Assistant (PSA) in a Punjab Police IT environment, my work includes front-desk support, data entry, report processing, system monitoring, database-related tasks and everyday IT support.</p>
            <p>Alongside my work, I am pursuing a BS in Computer Science at Multan University of Science and Technology. I am especially interested in cybersecurity, networking, databases and automation — and in understanding how technology can be improved and protected.</p>
            <p>SafePath brings those interests together. It is a practical exploration of how clearer safety information, journey awareness, community input and access to help can support people in their everyday lives.</p>
            <a className="founder-linkedin" href="https://www.linkedin.com/in/imran-mazhar-a8a514407/" target="_blank" rel="noreferrer noopener">Connect with Imran on LinkedIn <span aria-hidden="true">↗</span></a>
          </div>
        </section>

        <section className="profile-principles" aria-label="SafePath principles">
          <article>
            <span>01</span>
            <h3>Public service perspective</h3>
            <p>Grounded in the importance of careful records, dependable processes and responsible support.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Learning through practice</h3>
            <p>Connecting computer science studies with real-world questions about systems, data and security.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Technology with clear limits</h3>
            <p>Designed to inform and assist — not to replace emergency services, official advice or human judgement.</p>
          </article>
        </section>

        <section className="profile-disclaimer">
          <strong>About this project</strong>
          <p>SafePath is an independent project. It is not an official Punjab Police service, emergency dispatch system or government-endorsed platform. References to public-service experience describe the founder’s background and do not imply institutional affiliation or endorsement.</p>
          <Link href="/data-methodology">Read how SafePath presents safety information →</Link>
        </section>
      </div>
    </main>
  );
}
