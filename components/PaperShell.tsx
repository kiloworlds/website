'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';

export interface TocItem {
  id: string;
  label: string;
}

export interface PaperMetaItem {
  dt: string;
  dd: string;
}

interface PaperShellProps {
  kickerBold: string;
  kickerRest: string;
  title: ReactNode;
  dek: string;
  meta: PaperMetaItem[];
  coverClassName?: string;
  cover: ReactNode;
  coverCaption: ReactNode;
  toc: TocItem[];
  children: ReactNode;
}

export function PaperShell({
  kickerBold,
  kickerRest,
  title,
  dek,
  meta,
  coverClassName = 'cover',
  cover,
  coverCaption,
  toc,
  children,
}: PaperShellProps) {
  const [activeId, setActiveId] = useState<string>(toc[0]?.id ?? '');
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const body = bodyRef.current;
    if (body) {
      body.querySelectorAll<HTMLTableElement>('table.stack').forEach((table) => {
        const headers = Array.from(table.querySelectorAll('thead th')).map((th) =>
          (th.textContent ?? '').trim(),
        );
        table.querySelectorAll('tbody tr').forEach((tr) => {
          Array.from(tr.children).forEach((td, i) => {
            if (headers[i]) td.setAttribute('data-l', headers[i]);
          });
        });
      });
    }

    const headings = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headings.length === 0) return;

    const mark = () => {
      let cur = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top < 140) cur = h.id;
      }
      setActiveId(cur);
    };

    mark();
    window.addEventListener('scroll', mark, { passive: true });
    return () => window.removeEventListener('scroll', mark);
  }, [toc]);

  return (
    <>
      <SiteHeader active="research" />
      <main id="main">
        <article className="sheet paper-page">
          <div className="wrap p-head">
            <Link className="back" href="/research">
              ← Research
            </Link>
            <p className="kicker">
              <b>{kickerBold}</b>
              <span className="kicker-meta">{kickerRest}</span>
            </p>
            <h1 className="p-title">{title}</h1>
            <p className="dek">{dek}</p>
            <dl className="meta">
              {meta.map((item) => (
                <div key={item.dt}>
                  <dt>{item.dt}</dt>
                  <dd>{item.dd}</dd>
                </div>
              ))}
            </dl>
            <figure className={coverClassName}>
              <div className="taped">{cover}</div>
              <figcaption>{coverCaption}</figcaption>
            </figure>
          </div>

          <div className="wrap paper">
            <nav className="toc" aria-label="On this page">
              <b>Contents</b>
              {toc.map((item) => (
                <a
                  key={item.id}
                  className={activeId === item.id ? 'on' : undefined}
                  href={`#${item.id}`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <details className="toc-m">
              <summary>Contents</summary>
              <nav className="toc-m-list" aria-label="On this page">
                {toc.map((item) => (
                  <a
                    key={item.id}
                    className={activeId === item.id ? 'on' : undefined}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      const details = e.currentTarget.closest('details');
                      if (details) details.open = false;
                    }}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </details>

            <div className="body" ref={bodyRef}>
              {children}
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
