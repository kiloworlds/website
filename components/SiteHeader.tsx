import { ArrowUpRight } from 'lucide-react';
import { SITE, REPORTS } from '@/lib/site';
function Mark() {
  return (
    <svg viewBox="0 0 44 40" fill="currentColor" aria-hidden>
      <path d="M0 0h10v40H0zM13 14h9V7h9V0h12v10h-9v7h-8v6h8v7h9v10H31v-7h-9v-7h-9z" />
    </svg>
  );
}
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header>
      <a href="/" aria-label="KiloWorlds home">
        <Mark />
        {home ? 'Independent AI research lab' : 'KiloWorlds'}
      </a>
      <nav>
        <a href="/research">
          Research <sup>{String(REPORTS.length).padStart(2, '0')}</sup>
        </a>
        <a href={'mailto:' + SITE.email}>
          Contact <ArrowUpRight size={18} />
        </a>
      </nav>
    </header>
  );
}
