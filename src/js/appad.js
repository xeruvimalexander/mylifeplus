// Общие блоки версий 6, 7 и 9 (src/extras.mjs): уведомления на телефоне в рекламе приложения, метка на карте, полосы, которые растут.
// Телефон крутит день по кругу, только пока его видно; метка и полосы появляются один раз. При «уменьшить движение» ничего не движется.
// Скрытые состояния ставит этот же код (is-live, is-wait), поэтому без скриптов всё видно. Без сети и хранилищ, только классы,
// свойства style и textContent (CSP: trusted-types 'none').
{
  const one = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (node, fn) => {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold: 0.25 }).observe(node);
  };
  const once = node => { node.classList.add('is-wait'); let done = false; seen(node, v => { if (v && !done) { done = true; node.classList.remove('is-wait'); } }); };

  if (!still) {
    for (const node of all('.x-map, [data-x-grow]')) once(node);

    for (const phone of all('.x-app__phone')) {
      const notes = all('.x-app__notes li', phone), clock = one('.x-app__clock', phone);
      const mins = notes.map(li => { const [h, m] = (one('time', li)?.textContent ?? '').split(':'); return Number(h) * 60 + Number(m); });
      if (!clock || !notes.length || mins.some(Number.isNaN)) continue;
      const fmt = v => { const m = ((Math.round(v) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
      const GAP = 8, KEEP = 3, STEP = 2400;
      phone.classList.add('is-live');
      let hts = notes.map(li => li.offsetHeight + GAP);
      addEventListener('resize', () => { hts = notes.map(li => li.offsetHeight + GAP); });
      const put = (li, y, s, o) => { li.style.transform = `translateY(${y}px) scale(${s})`; li.style.opacity = String(o); };
      // шаг s: пришло уведомление s, более ранние сдвигаются вниз на высоту тех, что пришли после них, и бледнеют
      const show = s => notes.forEach((li, j) => {
        if (j > s) { put(li, -28, 0.94, 0); return; }
        const k = s - j; let y = 0; for (let n = j + 1; n <= s; n++) y += hts[n];
        put(li, y, 1 - k * 0.03, k < KEEP ? 1 - k * 0.18 : 0);
      });
      let now = mins[0], raf = 0, timer = 0, step = -1, on = false;
      const run = (to, ms) => {
        cancelAnimationFrame(raf); const from = now, t0 = performance.now();
        const f = t => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; now = from + (to - from) * e; clock.textContent = fmt(now); if (k < 1) raf = requestAnimationFrame(f); };
        raf = requestAnimationFrame(f);
      };
      const tick = () => {
        timer = 0;
        if (!on || document.hidden) return; // продолжим, когда блок снова на экране
        step += 1;
        if (step < notes.length) {
          if (step) run(mins[step], 800);
          show(step); timer = setTimeout(tick, STEP);
        } else {
          // ночь: уведомления уходят, часы докручиваются до утра, день начинается заново
          notes.forEach(li => { li.style.opacity = '0'; });
          run(mins[0] + 1440, 1100); step = -1;
          timer = setTimeout(() => { now = mins[0]; show(-1); timer = setTimeout(tick, 400); }, 1500);
        }
      };
      show(-1);
      seen(phone, v => { on = v; if (v && !timer) timer = setTimeout(tick, 300); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && on && !timer) timer = setTimeout(tick, 300); });
    }
  }
}
