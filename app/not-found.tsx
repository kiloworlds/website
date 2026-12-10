import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="dark lead lost" aria-labelledby="lead-h">
          <div className="brushes" aria-hidden="true">
            <i className="brush k3 r1" />
            <i className="brush k4 r2" />
          </div>
          <div className="wrap">
            <p className="kicker">
              <b>Error 404</b>
            </p>
            <h1 className="tilt" id="lead-h">
              <span>This page</span> <span className="r">does not exist.</span>
            </h1>
            <p className="lede-s">
              The address may be mistyped, or the page may have moved. The home page and the
              research archive are linked below.
            </p>
            <p className="cta">
              <Link className="btn inv" href="/">
                Home
              </Link>
              <Link className="btn ghost" href="/research">
                Research
              </Link>
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
