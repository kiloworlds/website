import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { REPORTS, SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Research',
  description: `Everything ${SITE.lab} has published, newest first: reports, experiments, demos, recordings, code and notes.`,
};

export default function ResearchIndexPage() {
  return (
    <>
      <SiteHeader active="research" />
      <main id="main">
        <section className="dark lead" aria-labelledby="lead-h">
          <div className="brushes" aria-hidden="true">
            <i className="brush k3 r1" />
            <i className="brush k4 r2" />
          </div>
          <div className="wrap">
            <p className="kicker">
              <b>Research</b>
            </p>
            <h1 className="tilt" id="lead-h">
              <span>Everything we</span> <span className="r">have published.</span>
            </h1>
            <p className="lede-s">
              Reports, experiments, demos, recordings, code and notes, newest first.
            </p>
          </div>
        </section>

        <section className="sheet archive index" aria-label="Published work">
          <div className="rip t3" aria-hidden="true" />
          <div className="wrap">
            <ol className="ledger full">
              {REPORTS.map((entry) => (
                <li key={entry.slug} data-kind={entry.kind.toLowerCase()}>
                  <Link className="entry" href={entry.href}>
                    <span className="no">{entry.num}</span>
                    <span className="t">{entry.title}</span>
                    <span className="when">
                      <b>{entry.kind}</b>
                      {entry.when}
                    </span>
                    <span className="go">
                      Read<i aria-hidden="true"> →</i>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </>
  );
}
