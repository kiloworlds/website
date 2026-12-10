'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { REPORTS, SITE } from '@/lib/site';

const SHOUT_LINES: Array<{ text: string; taper: number; cls: string }> = [
  { text: 'KILO', taper: 0.1, cls: 'ln ln1' },
  { text: 'WORLDS', taper: -0.04, cls: 'ln ln2' },
];

export function HeroPoster() {
  const heroRef = useRef<HTMLElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const latest = REPORTS[0];

  useEffect(() => {
    const hero = heroRef.current;
    const poster = posterRef.current;
    if (!hero || !poster) return;

    document.documentElement.classList.add('js');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cancelled = false;
    const go = () => {
      if (cancelled) return;
      const ln = hero.querySelector('.ln');
      if (ln) void getComputedStyle(ln).opacity;
      requestAnimationFrame(() => {
        if (!cancelled) hero.classList.add('in');
      });
    };

    const fonts =
      document.fonts && document.fonts.load
        ? document.fonts.load('16px Anton')
        : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1200))]).then(go, go);

    if (still || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return () => {
        cancelled = true;
      };
    }

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;

    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      poster.style.setProperty('--mx', x.toFixed(3));
      poster.style.setProperty('--my', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(step) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(step);
    };

    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section className="hero" ref={heroRef} aria-labelledby="shout">
      <div className="poster" ref={posterRef}>
        <div className="brushes" aria-hidden="true">
          <i className="brush b1" />
          <i className="brush k4 b2" />
          <i className="brush k2 b3" />
          <i className="brush k3 b4" />
          <i className="brush k3 b5" />
        </div>
        <div className="top">
          <header className="mast">
            <Link className="logo" href="/" aria-label={`${SITE.lab}, home`}>
              <span className="logo-mark" aria-hidden="true" />
              <span className="logo-name">
                Kilo
                <br />
                Worlds
              </span>
            </Link>
            <nav aria-label="Main">
              <Link className="navlink" href="/research">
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
          </header>
          <h1 className="shout" id="shout" aria-label={SITE.lab}>
            {SHOUT_LINES.map(({ text, taper, cls }) => {
              const last = text.length - 1;
              return (
                <span key={cls} className={cls} aria-hidden="true">
                  {Array.from(text).map((ch, idx) =>
                    ch === ' ' ? (
                      <i key={idx} className="sp">
                        {' '}
                      </i>
                    ) : (
                      <i
                        key={idx}
                        style={{ '--k': ((idx / last) * taper).toFixed(3) } as CSSProperties}
                      >
                        {ch}
                      </i>
                    ),
                  )}
                </span>
              );
            })}
          </h1>
        </div>
        <div className="stage">
          <div className="art">
            <img
              src="/assets/img/hero-art-1122.webp"
              srcSet="/assets/img/hero-art-1122.webp 1122w, /assets/img/hero-art-2244.webp 2244w"
              sizes="min(100vw, max(880px, min(140vh, 1760px)))"
              width={1122}
              height={874}
              alt="Ink drawing of a player with headphones looking up, beside a brain sketched on graph paper and a joystick"
              fetchPriority="high"
            />
          </div>
          <div className="intro">
            <p className="lede">
              Kiloworlds builds worlds for AI to learn in: playable environments, made from games,
              where agents practice, fail and get better. Our research shows what they learn there,
              starting with roguelites, including what broke along the way.
            </p>
            <p className="torn tag">
              <Link href="/research">
                <span className="tag-h">
                  Research
                  <i aria-hidden="true"> →</i>
                  <svg className="ul" aria-hidden="true">
                    <use href="#underline" />
                  </svg>
                </span>
                <span className="tag-l">
                  Latest, {latest.when}:
                  <br />
                  {latest.title}
                </span>
              </Link>
            </p>
          </div>
          <p className="torn mail">
            <span>
              <span className="say">
                For partnerships, research collaborations
                <br />
                or an interesting conversation:
              </span>
              <a href={`mailto:${SITE.email}`}>
                {SITE.email}
                <svg className="ul" aria-hidden="true">
                  <use href="#underline" />
                </svg>
              </a>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
