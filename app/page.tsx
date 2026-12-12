import { Atlas } from '@/components/atlas/Atlas';
import { SiteHeader } from '@/components/SiteHeader';

export default function HomePage() {
  return (
    <div className="atlas home">
      <SiteHeader home />
      <Atlas />
    </div>
  );
}
