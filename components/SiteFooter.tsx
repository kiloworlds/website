import Link from 'next/link';
import { SITE } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="rip up t5" aria-hidden="true" />
      <div className="wrap foot-in">
        <Link className="logo" href="/" aria-label={`${SITE.lab}, home`}>
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-name">
            Kilo
            <br />
            Worlds
          </span>
        </Link>
        <p className="foot-line">{SITE.tagline}</p>
        <nav className="foot-nav" aria-label="Footer">
          <Link href="/research">Research</Link>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </nav>
        <p className="foot-c">© 2026 {SITE.lab}</p>
      </div>
    </footer>
  );
}
