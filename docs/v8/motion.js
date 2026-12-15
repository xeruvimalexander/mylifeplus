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
    let cur = '', last = total;
    const choose = k => {
      cur = cur === k ? '' : k;
      needs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v8Need === cur)));
      const key = cur && `v8${cur[0].toUpperCase()}${cur.slice(1)}`;
      const rank = c => key && c.dataset[key] != null ? Number(c.dataset[key]) : Infinity;
      const state = Flip && !calm ? Flip.getState(cards, { props: 'opacity' }) : null;
      box.append(...[...cards].sort((a, b) => rank(a) - rank(b) || cards.indexOf(a) - cards.indexOf(b)));
      let n = 0;
      for (const c of cards) { const hit = rank(c) !== Infinity; n += hit; c.classList.toggle('is-hit', hit); c.classList.toggle('is-off', Boolean(cur) && !hit); }
      if (status) {
        const say = cur ? `Подходят ${n} из ${total}, они первые в списке.` : `Показаны все ${total} направлений.`;
        const sr = document.createElement('span'), shown = document.createElement('span'), num = document.createElement('b');
        sr.className = 'x-sr'; sr.textContent = say; shown.setAttribute('aria-hidden', 'true');
        const to = cur ? n : total; num.textContent = String(to);
        shown.append(cur ? 'Подходят ' : 'Показаны все ', num, cur ? ` из ${total}, они первые в списке.` : ' направлений.');
        status.replaceChildren(sr, shown);
        if (g && !calm) { const o = { v: last }; g.to(o, { v: to, duration: 0.5, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(o.v)); } }); }
        last = to;
      }
      if (state) Flip.from(state, { duration: 0.6, ease: 'power3.inOut', stagger: 0.012 });
    };
    needs.forEach(b => b.addEventListener('click', () => choose(b.dataset.v8Need)));
  }

  // реклама приложения: уведомления дня приходят по одному сверху, старые сдвигаются вниз, часы идут к времени уведомления.
  // Крутится по кругу, только пока блок на экране. Без GSAP и при «уменьшить движение» остаётся готовый кадр из разметки
  const phone = $('.v8-app__phone');
  if (phone && g && window.ScrollTrigger && !calm) {
    const notes = $$('.v8-app__notes li', phone), clock = $('.v8-app__clock', phone);
    try {
      const mins = notes.map(li => { const [h, m] = $('time', li).textContent.split(':'); return Number(h) * 60 + Number(m); });
      const fmt = v => { const m = Math.round(v) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
      phone.classList.add('is-live');
      const hts = notes.map(li => li.offsetHeight + 8), STEP = 2.4, KEEP = 3;
      const below = (j, i) => hts.slice(j + 1, i + 1).reduce((a, b) => a + b, 0); // сколько места заняли уведомления новее j
      g.set(notes, { autoAlpha: 0, y: -28, scale: 0.94 });
      const o = { m: mins[0] }, tick = () => { clock.textContent = fmt(o.m); };
      const loop = g.timeline({ paused: true, repeat: -1, repeatDelay: 0.3 });
      notes.forEach((li, i) => {
        const at = 0.3 + i * STEP;
        if (i) loop.to(o, { m: mins[i], duration: 0.9, ease: 'power1.inOut', onUpdate: tick }, at - 0.9);
        notes.slice(0, i).forEach((p, j) => { const k = i - j; loop.to(p, { y: below(j, i), scale: 1 - k * 0.03, autoAlpha: k < KEEP ? 1 - k * 0.18 : 0, duration: 0.55, ease: 'power3.inOut' }, at); });
        loop.to(li, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, at);
      });
      // ночь: уведомления уходят, часы докручиваются до утра, круг начинается заново
      const end = 0.3 + notes.length * STEP + 0.8;
      loop.to(notes, { autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, end)
        .to(o, { m: mins[0] + 1440, duration: 1.1, ease: 'power2.inOut', onUpdate: tick }, end + 0.2)
        .set(notes, { y: -28, scale: 0.94 }, end + 1.4);
      window.ScrollTrigger.create({ trigger: phone, start: 'top bottom', end: 'bottom top', onToggle: s => (s.isActive ? loop.play() : loop.pause()) });
    } catch {
      phone.classList.remove('is-live'); g.set(notes, { clearProps: 'all' }); clock.textContent = notes[0] ? $('time', notes[0]).textContent : clock.textContent;
    }
  }

  if (!g || !window.ScrollTrigger || !html.classList.contains('v8-anim')) return;
  const ST = window.ScrollTrigger;
  try {
    // первый экран: лента, слова заголовка, остальное следом
    const tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.set('.v8-rib', { visibility: 'visible' }, 0);
    const rib = $$('.v8-rib').find(s => getComputedStyle(s).display !== 'none');
    if (rib && window.DrawSVGPlugin) {
      tl.fromTo($('.v8-rib__body', rib), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.4, ease: 'power2.inOut' }, 0)
        .fromTo($('.v8-rib__head', rib), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.4 }, 1.4);
      g.to(rib, { scale: 1.04, transformOrigin: '0% 100%', ease: 'none', scrollTrigger: { trigger: '.v8-hero', start: 'top top', end: 'bottom top', scrub: true } });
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
      $('.v8-stages').forEach(st => { const dots = $('li', st);
        g.fromTo($('.v8-stages__line i', st), { [axis]: 0 }, { [axis]: 1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 55%', scrub: 0.5, onUpdate: s => dots.forEach((li, i) => li.classList.toggle('is-lit', s.progress >= i / dots.length)) } }); });
    });

    // числа бегут один раз; ширина зафиксирована, чтобы строка не прыгала
    $$('[data-v8-n]').forEach(b => {
      const n = Number(b.dataset.v8N), done = b.textContent, o = { v: 0 }, fmt = x => Math.round(x).toLocaleString('ru-RU');
      b.style.minWidth = `${Math.ceil(b.getBoundingClientRect().width)}px`;
      b.dataset.v8Done = done; b.textContent = fmt(0);
      g.to(o, { v: n, duration: 1.2, ease: 'power2.out', onUpdate: () => { b.textContent = fmt(o.v); }, onComplete: () => { b.textContent = done; }, scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
    });
  } catch {
    // что-то пошло не так: показываем всё как есть
    html.classList.remove('v8-anim');
    g.set('[data-v8-rise], [data-v8-hero], .v8-hero h1 .v8-w > span, .v8-rib', { clearProps: 'all' });
    $$('[data-v8-n]').forEach(b => { b.textContent = b.dataset.v8Done || b.textContent; });
  }
})();
