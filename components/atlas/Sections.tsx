'use client';
import { useMemo, useState, useEffect } from 'react';

import type { TocItem } from '@/components/PaperShell';
export function Sections({ toc, figures }: { toc: TocItem[]; figures?: TocItem[] }) {
  const [show, toggle] = useState(false);
  const entries = figures && show ? figures : toc;
  const active = useSection(useMemo(() => entries.map((t) => t.id), [entries]));
  return (
    <nav aria-label="On this page">
      {figures ? (
        <div className="plate-tabs">
          <button aria-pressed={!show} onClick={() => toggle(false)}>
            Sections
          </button>
          <button aria-pressed={show} onClick={() => toggle(true)}>
            Figures
          </button>
        </div>
      ) : (
        <b>Contents</b>
      )}
      {entries.map((t) => (
        <a key={t.id} href={'#' + t.id} aria-current={active === t.id}>
          {t.label}
        </a>
      ))}
      <select
        aria-label="Contents"
        value={show ? '' : active}
        onChange={(e) => (location.hash = e.target.value)}
      >
        {show && (
          <option disabled value="">
            Jump to figure
          </option>
        )}
        {entries.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
    </nav>
  );
}

function useSection(ids: string[]) {
  const [active, set] = useState(ids[0]);
  useEffect(() => {
    const headings = ids.map((id) => document.getElementById(id));
    function update() {
      let current = ids[0];
      headings.forEach((el) => {
        if (el && el.getBoundingClientRect().top < 125) current = el.id;
      });
      set(current);
    }
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, [ids]);
  return active;
}
