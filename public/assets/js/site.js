/* Shared behaviour: the poster's entrance, a little give under the pointer, sections arriving on scroll,
   and the research list's filter by kind.
   Everything here is decoration; with scripts off the pages read the same. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hero = document.querySelector('.hero');
  if (hero) {
    // read the entrance pose first, so the browser has drawn it and the change to .in is animated
    const go = () => { getComputedStyle(hero.querySelector('.ln')).opacity; requestAnimationFrame(() => hero.classList.add('in')); };
    const fonts = document.fonts && document.fonts.load ? document.fonts.load('16px Anton') : Promise.resolve();
    Promise.race([fonts, new Promise(r => setTimeout(r, 1200))]).then(go, go);

    if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const poster = hero.querySelector('.poster');
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
      const step = () => {
        x += (tx - x) * .08; y += (ty - y) * .08;
        poster.style.setProperty('--mx', x.toFixed(3)); poster.style.setProperty('--my', y.toFixed(3));
        raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(step) : 0;
      };
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
        if (!raf) raf = requestAnimationFrame(step);
      });
      hero.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(step); });
    }
  }

  const rise = document.querySelectorAll('.ledger li');
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rise.forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;      // already on screen: leave it, hiding it now would flicker
      const sibs = el.parentElement.children.length > 1 && el.matches('li') ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', Math.min(sibs, 5) * .06 + 's');
      el.classList.add('rise'); io.observe(el);
    });
  }

  // build.py only writes the filter when the list holds more than one kind of work
  const kinds = document.querySelector('.kinds');
  if (kinds) {
    const rows = [...document.querySelectorAll('.ledger li')];
    kinds.hidden = false;
    kinds.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      kinds.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      rows.forEach(r => { r.hidden = !!b.dataset.kind && r.dataset.kind !== b.dataset.kind; r.classList.remove('rise'); });
    });
  }
})();
