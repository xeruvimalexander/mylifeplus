// Версия 5, до первой отрисовки, сразу после guard.js. Обычный скрипт, не модуль: «Скрыть сайт» работает,
// даже если набор taste-skill не загрузился. Классы m-enter и mo-js нужны входу героя и моментам набора.
(() => {
  const html = document.documentElement;
  html.classList.add('m-enter', 'mo-js');
  setTimeout(() => html.classList.add('m-enter-done'), 700);
  setTimeout(() => html.classList.add('mo-safe'), 2500);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
  // красный плюс первого экрана собирается по ходу прокрутки; фирменная картинка играет, когда видна
  document.addEventListener('DOMContentLoaded', () => {
    const plus = document.querySelector('.v5-bigplus'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (plus && !calm) {
      // логотип собран, когда середина картинки дошла до середины экрана (на компьютере это первые 260 px прокрутки).
      // Значение догоняет прокрутку плавно, поэтому шаги колеса не дают рывков
      const span = () => { const r = plus.getBoundingClientRect(); return Math.max(260, r.top + scrollY + r.height / 2 - innerHeight / 2); };
      const goal = () => Math.min(1, Math.max(0, scrollY / span()));
      let now = goal(), id = 0;
      // две части движения: до 45 % прокрутки плюс уменьшается и отходит влево (--a), дальше едет на место и открывает надпись (--b)
      const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
      const set = v => { plus.style.setProperty('--a', ease(v / 0.45).toFixed(4)); plus.style.setProperty('--b', ease((v - 0.45) / 0.55).toFixed(4)); };
      const step = () => { const to = goal(); now += (to - now) * 0.12; if (Math.abs(to - now) < 0.0005) { now = to; id = 0; } else id = requestAnimationFrame(step); set(now); };
      addEventListener('scroll', () => { if (!id) id = requestAnimationFrame(step); }, { passive: true });
      set(now);
    }
    const frames = document.querySelectorAll('.v5-brand, .v5-appsec'), parts = document.querySelectorAll('.v5-io');
    const phone = document.querySelector('.v5-phone');
    if (!('IntersectionObserver' in window)) { [...frames, ...parts].forEach(f => f.classList.add('is-on')); return; }
    const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } }), { threshold: 0.35 });
    frames.forEach(f => io.observe(f));
    // этапы и карта проявляются, как только край показался: на телефоне блок выше экрана и 35 % может не набраться
    const io2 = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-on'); io2.unobserve(e.target); } }), { threshold: 0.15 });
    parts.forEach(f => io2.observe(f));
    // телефон в блоке приложения: день уведомлений по кругу, только пока телефон виден. Скрипт меняет классы и номер места,
    // тексты уже в разметке. При «меньше движения» остаётся неподвижный список из четырёх уведомлений
    if (phone && !calm) {
      const notes = [...phone.querySelectorAll('.v5-ping')], times = [...phone.querySelectorAll('.v5-phone__time b')], list = phone.querySelector('.v5-notes');
      let n = 0, timer = 0;
      const show = () => {
        notes.forEach((li, i) => { const k = n - i; li.classList.toggle('is-in', k >= 0 && k < 4); li.style.setProperty('--k', String(k < 0 ? 0 : Math.min(k, 4))); });
        times.forEach((b, i) => b.classList.toggle('on', i === n));
      };
      const tick = () => {
        if (!document.body.childElementCount) return;
        if (n < notes.length - 1) { n += 1; show(); timer = setTimeout(tick, 2600); return; }
        list.classList.add('is-out');
        // новый день: список гаснет, уведомления тихо возвращаются наверх, пока их не видно, потом всё сначала
        timer = setTimeout(() => {
          n = 0; notes.forEach(li => { li.classList.remove('is-in'); li.style.setProperty('--k', '0'); });
          timer = setTimeout(() => { list.classList.remove('is-out'); show(); timer = setTimeout(tick, 2600); }, 650);
        }, 700);
      };
      phone.classList.add('is-live'); show();
      new IntersectionObserver(([e]) => { clearTimeout(timer); timer = e.isIntersecting ? setTimeout(tick, 1800) : 0; }, { threshold: 0.3 }).observe(phone);
    }
  });
})();
