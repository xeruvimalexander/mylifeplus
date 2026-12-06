// Версия 8: движение на GSAP 3.15.1 (vendor/*.min.js грузятся перед этим файлом).
// Лента в первом экране прорисовывается один раз и стоит. Блоки появляются один раз при прокрутке,
// линия этапов заполняется по мере чтения, опубликованные числа бегут один раз. «Что беспокоит?» переставляет карточки (Flip).
// Без сети и хранилищ. Разметку не вставляем строками: только textContent, classList и свойства style (CSP, trusted-types 'none').
(() => {
  const html = document.documentElement, g = window.gsap;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Flip = g && window.Flip;
  if (g) { g.registerPlugin(...[window.ScrollTrigger, window.DrawSVGPlugin, Flip].filter(Boolean)); html.classList.add('v8-ready'); }

  // «Что беспокоит?»: подходящие направления выходят вперёд в порядке из data-v8-<ключ>, остальные бледнеют, но остаются ссылками
  const box = $('#v8-cards'), status = $('#v8-status'), needs = $$('[data-v8-need]');
  if (box && needs.length) {
    const cards = $$('.v8-card', box), total = cards.length;
    let cur = '';
    const choose = k => {
      cur = cur === k ? '' : k;
      needs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v8Need === cur)));
      const key = cur && `v8${cur[0].toUpperCase()}${cur.slice(1)}`;
      const rank = c => key && c.dataset[key] != null ? Number(c.dataset[key]) : Infinity;
      const state = Flip && !calm ? Flip.getState(cards, { props: 'opacity' }) : null;
      box.append(...[...cards].sort((a, b) => rank(a) - rank(b) || cards.indexOf(a) - cards.indexOf(b)));
      let n = 0;
      for (const c of cards) { const hit = rank(c) !== Infinity; n += hit; c.classList.toggle('is-hit', hit); c.classList.toggle('is-off', Boolean(cur) && !hit); }
      if (status) status.textContent = cur ? `Подходят ${n} из ${total}, они первые в списке.` : `Показаны все ${total} направлений.`;
      if (state) Flip.from(state, { duration: 0.6, ease: 'power3.inOut', stagger: 0.012 });
    };
    needs.forEach(b => b.addEventListener('click', () => choose(b.dataset.v8Need)));
  }

  if (!g || !window.ScrollTrigger || !html.classList.contains('v8-anim')) return;
  const ST = window.ScrollTrigger;
  try {
    // первый экран: лента, слова заголовка, остальное следом
    const tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.set('.v8-rib', { visibility: 'visible' }, 0);
    const rib = $$('.v8-rib').find(s => getComputedStyle(s).display !== 'none');
    if (rib && window.DrawSVGPlugin) {
      tl.fromTo($('.v8-rib__body', rib), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.5, ease: 'power2.inOut' }, 0)
        .fromTo($('.v8-rib__head', rib), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.45 }, 1.35);
    }
    tl.fromTo('.v8-hero h1 .v8-w > span', { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.8, stagger: 0.05 }, 0.1)
      .fromTo('[data-v8-hero]', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.4);

    // блоки ниже: один раз, коротко
    const show = els => g.to(els, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power2.out', overwrite: true });
    const rise = $$('[data-v8-rise]');
    g.set(rise, { autoAlpha: 0, y: 18 });
    ST.batch(rise, { start: 'top 92%', once: true, onEnter: show, onLeave: show });

    // линия этапов заполняется по мере чтения: на широком экране слева направо, на телефоне сверху вниз
    g.matchMedia().add({ wide: '(min-width: 760px)', narrow: '(max-width: 759px)' }, ctx => {
      const axis = ctx.conditions.wide ? 'scaleX' : 'scaleY';
      $$('.v8-stages').forEach(st => g.fromTo($('.v8-stages__line i', st), { [axis]: 0 }, { [axis]: 1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 55%', scrub: 0.5 } }));
    });

    // числа бегут один раз; ширина зафиксирована, чтобы строка не прыгала
    $$('[data-v8-n]').forEach(b => {
      const n = Number(b.dataset.v8N), done = b.textContent, o = { v: 0 }, fmt = x => Math.round(x).toLocaleString('ru-RU');
      b.style.minWidth = `${Math.ceil(b.getBoundingClientRect().width)}px`;
      b.dataset.v8Done = done; b.textContent = fmt(0);
      g.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => { b.textContent = fmt(o.v); }, onComplete: () => { b.textContent = done; }, scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
    });
  } catch {
    // что-то пошло не так: показываем всё как есть
    html.classList.remove('v8-anim');
    g.set('[data-v8-rise], [data-v8-hero], .v8-hero h1 .v8-w > span, .v8-rib', { clearProps: 'all' });
    $$('[data-v8-n]').forEach(b => { b.textContent = b.dataset.v8Done || b.textContent; });
  }
})();
