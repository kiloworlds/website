import { SiteHeader } from '@/components/SiteHeader';
export default function NotFound() {
  return (
    <div className="atlas">
      <SiteHeader />
      <main id="main" className="pf-paper">
        <div className="pf-title">
          <div>Error 404</div>
          <h1>Page not found</h1>
        </div>
        <p>
          <a href="/">← KiloWorlds home</a>
        </p>
      </main>
    </div>
  );
}
