import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" className="site-footer-logo" aria-label="SafePath home">S</Link>
          <div>
            <strong>SafePath Pakistan</strong>
            <p>Explore with awareness. Plan with confidence. Know where to get help.</p>
          </div>
        </div>
        <nav className="site-footer-links" aria-label="Footer navigation">
          <Link href="/about">About the founder</Link>
          <Link href="/help">Help centre</Link>
          <Link href="/data-methodology">Data methodology</Link>
        </nav>
        <a className="site-footer-social" href="https://www.linkedin.com/in/imran-mazhar-a8a514407/" target="_blank" rel="noreferrer noopener" aria-label="Imran Mazhar on LinkedIn">
          <span aria-hidden="true">in</span> Founder on LinkedIn ↗
        </a>
      </div>
      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} SafePath Pakistan</span>
        <span>Independent public-safety technology initiative</span>
      </div>
    </footer>
  );
}
