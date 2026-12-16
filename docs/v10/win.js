// Версия 10 «Окна»: свет в окнах фасада, выбор темы в «С чем вы обращаетесь?», лестница реабилитации, галочка у заявки.
// Только classList, textContent, aria-pressed и IntersectionObserver. Без сети, хранилищ, вставки HTML и адресной строки:
// выбранная тема не попадает ни в адрес, ни в историю. Без скриптов и при «уменьшить движение» всё видно сразу.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Фасад: окна загораются по одному при загрузке, шаг 60 мс
  const fac = $('.v10-fac');
  if (fac && !calm) {
    const lit = $$('.v10-win--on', fac);
    fac.classList.add('v10-wait');
    lit.forEach((w, i) => setTimeout(() => w.classList.add('is-on'), 260 + i * 90));
    setTimeout(() => fac.classList.remove('v10-wait'), 260 + lit.length * 90 + 700);
  }

  // 2. С чем вы обращаетесь: кнопка темы оставляет гореть окна нужных направлений, остальные гаснут до 0.35
  const box = $('.v10-pick');
  if (box) {
    const btns = $$('.v10-topic', box), items = $$('.v10-svc [data-s]', box), out = $('.v10-shown', box), all = items.length;
    const word = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'направление' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'направления' : 'направлений'; };
    let shown = all, stop = 0;
    const say = n => { out.textContent = n === all ? `Показаны все ${all} направлений` : `Подходят ${n} ${word(n)} из ${all}`; };
    const count = to => {
      cancelAnimationFrame(stop); const from = shown; shown = to;
      if (calm || from === to) return say(to);
      const t0 = performance.now(), step = now => { const k = Math.min(1, (now - t0) / 320), e = 1 - Math.pow(1 - k, 3); say(Math.round(from + (to - from) * e)); if (k < 1) stop = requestAnimationFrame(step); };
      stop = requestAnimationFrame(step);
    };
    btns.forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true', keep = on ? new Set(b.dataset.k.split(' ')) : null;
      btns.forEach(x => x.setAttribute('aria-pressed', String(x === b && on)));
      box.classList.toggle('is-picking', on);
      items.forEach(li => { const hit = !keep || keep.has(li.dataset.s); li.classList.toggle('is-off', !hit); li.classList.toggle('is-hit', Boolean(keep) && hit); });
      count(keep ? items.filter(li => keep.has(li.dataset.s)).length : all);
    }));
  }

  // 3. Лестница девяти месяцев: марш открывается слева направо по прокрутке, этап появляется, когда линия до него дошла.
  // На узком экране марш вертикальный: линия опускается вниз вместе с прокруткой, кончик держится на 65% высоты окна.
  // Открытое назад не закрывается: прокрутка вверх ничего не прячет.
  const stair = $('.v10-stair');
  if (stair && !calm && 'IntersectionObserver' in window) {
    const steps = $$('.v10-stair li', stair), n = steps.length, tall = matchMedia('(max-width: 1023px)');
    stair.classList.add('v10-draw');
    let on = false, raf = 0, best = 0;
    const draw = () => {
      raf = 0; const r = stair.getBoundingClientRect(), h = innerHeight;
      const p = tall.matches ? (h * 0.65 - r.top) / r.height : (h * 0.9 - r.top) / (r.height * 0.85);
      best = Math.max(best, Math.max(0, Math.min(1, p)));
      stair.style.setProperty('--p', best.toFixed(3));
      steps.forEach((s, i) => { if (best >= (tall.matches ? (s.offsetTop + 12) / r.height : (i + 0.3) / n)) s.classList.add('is-on'); });
      if (best >= 1) { stair.classList.add('is-done'); removeEventListener('scroll', tick); }
    };
    const tick = () => { if (on && !raf) raf = requestAnimationFrame(draw); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; tick(); }).observe(stair);
    addEventListener('scroll', tick, { passive: true }); draw();
  }

  // 4. Заявка: когда общий site.js показал итог, рисуется галочка. Новый ввод её снимает.
  $$('.v10-form').forEach(f => {
    const st = $('[role=status]', f); if (!st) return;
    new MutationObserver(() => f.classList.toggle('is-sent', Boolean($('b', st)))).observe(st, { childList: true, subtree: true });
    f.addEventListener('input', () => f.classList.remove('is-sent'));
  });
})();
