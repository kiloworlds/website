import { SiteHeader } from '@/components/SiteHeader';
import { SITE } from '@/lib/site';
import { ArrowRight } from 'lucide-react';
export default function ResearchLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="atlas">
      <SiteHeader />
      {children}
      <footer>
        <a href="/research">
          All research <ArrowRight />
        </a>
        <a href={'mailto:' + SITE.email}>{SITE.email}</a>
      </footer>
    </div>
  );
}
