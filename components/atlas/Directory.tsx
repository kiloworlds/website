'use client';
import { useState } from 'react';
import { Island } from './island';
import { Search, ArrowUpRight } from 'lucide-react';
import { BrotatoCoverCanvas } from '@/components/BrotatoCoverCanvas';
import { REPORTS } from '@/lib/site';

export function Directory() {
  const [search, set] = useState('');
  const list = REPORTS.filter((p) =>
    [p.title, p.finding, p.kind, p.num, p.when, p.desc]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <main id="main" className="pf-index">
      <div className="pf-find">
        <h1>
          Research<sup>({list.length})</sup>
        </h1>
        <Island />
        <label>
          <Search size={18} />
          <input
            type="search"
            placeholder="Search research"
            aria-label="Search research"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      {!list.length && (
        <p role="status">
          No matching publications. <button onClick={() => set('')}>Clear search</button>
        </p>
      )}
      {list.map((p) => {
        const url = p.href;
        return (
          <section key={p.num}>
            <span>
              {p.kind} {p.num}
              <br />
              {p.when}
            </span>
            <div>
              {p.num === '02' ? <BrotatoCoverCanvas /> : <img alt="" src="/assets/img/plate.png" />}
            </div>
            <div>
              <h2>
                <a href={url}>{p.title}</a>
              </h2>
              <p>{p.finding}</p>
              <nav>
                <a href={url + '#p-results'}>Results</a>
                <a href={url + (p.num === '02' ? '#p-replays' : '#patch-report')}>
                  {p.num === '02' ? 'Replays' : 'Patch study'}
                </a>
                <a href={url + '#p-limits'}>Limits</a>
              </nav>
            </div>
            <ArrowUpRight />
          </section>
        );
      })}
    </main>
  );
}
