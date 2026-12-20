// Реклама приложения версии 3, движение по ходу прокрутки. q от 0 до 1 — насколько блок прокручен:
// телефоны поднимаются из карточки и выпрямляются, на первом по очереди приходят уведомления и идут часы,
// на втором отмечаются пункты плана. p от -1 до 1 даёт лёгкий наклон, когда блок уходит дальше.
// Значение догоняет прокрутку плавно, поэтому шаги колеса не дают рывков. Только числа в свойствах style и классы:
// без сети, хранилищ и записи текста. При «уменьшить движение» скрипт ничего не делает, всё видно сразу.
{
  const box = document.querySelector('.a3');
  const calm3 = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (box && !calm3 && 'IntersectionObserver' in window) {
    const phones = [...box.querySelectorAll('.a3-ph')], card = box.querySelector('.a3-card');
    const notes = [...box.querySelectorAll('.a3-scr--lock li')], clock = [...box.querySelectorAll('.a3-clock span')], plan = [...box.querySelectorAll('.a3-scr--plan li')];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    box.classList.add('a3-wait', 'a3-scrub');
    let raf = 0, live = false, now = null;
    const goal = () => {
      const r = box.getBoundingClientRect(), mid = r.top + r.height / 2 - innerHeight / 2;
      const p = clamp(mid / (innerHeight / 2 + r.height / 2), -1, 1);
      return Number.isFinite(p) ? p : 0;
    };
    const paint = p => {
      const q = clamp((0.85 - p) / 0.95, 0, 1);
      for (const el of [...phones, card]) { el.style.setProperty('--p', p.toFixed(3)); el.style.setProperty('--q', q.toFixed(3)); }
      const n = q < 0.3 ? 0 : q < 0.5 ? 1 : q < 0.7 ? 2 : 3;
      notes.forEach((li, i) => li.classList.toggle('on', i < n));
      clock.forEach((s, i) => s.classList.toggle('on', i === Math.max(0, n - 1)));
      const d = q < 0.42 ? 0 : q < 0.62 ? 1 : q < 0.82 ? 2 : 3;
      plan.forEach((li, i) => li.classList.toggle('done', i < d));
    };
    const step = () => {
      const to = goal();
      now = now === null ? to : now + (to - now) * 0.14;
      if (Math.abs(to - now) < 0.001) { now = to; raf = 0; } else raf = requestAnimationFrame(step);
      paint(now);
    };
    const ask = () => { if (live && !raf) raf = requestAnimationFrame(step); };
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      if (live) { box.classList.add('a3-in'); ask(); }
    }, { threshold: 0 }).observe(box);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask, { passive: true });
    paint(goal());
  }
}
