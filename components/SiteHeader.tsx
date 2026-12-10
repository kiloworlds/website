import Link from 'next/link';
import { SITE } from '@/lib/site';

interface SiteHeaderProps {
  active?: 'research';
}

export function SiteHeader({ active }: SiteHeaderProps) {
  return (
    <header className="bar">
      <div className="wrap mast">
        <Link className="logo" href="/" aria-label={`${SITE.lab}, home`}>
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-name">
            Kilo
            <br />
            Worlds
          </span>
        </Link>
        <nav aria-label="Main">
          <Link className={`navlink${active === 'research' ? ' on' : ''}`} href="/research">
            Research
            <svg className="ul" aria-hidden="true">
              <use href="#underline" />
            </svg>
          </Link>
          <a className="navlink" href={`mailto:${SITE.email}`}>
            Contact
            <svg className="ul" aria-hidden="true">
              <use href="#underline" />
            </svg>
          </a>
        </nav>
      </div>
    </header>
  );
}
