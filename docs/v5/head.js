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
      let queued = false;
      // плюс собран, когда середина картинки дошла до середины экрана (на компьютере это первые 240 px прокрутки)
      const span = () => { const r = plus.getBoundingClientRect(); return Math.max(240, r.top + scrollY + r.height / 2 - innerHeight / 2); };
      const put = () => { queued = false; const p = scrollY / span(); plus.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3)); };
      addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(put); } }, { passive: true });
      put();
    }
    const frames = document.querySelectorAll('.v5-brand');
    if (!('IntersectionObserver' in window)) { frames.forEach(f => f.classList.add('is-on')); return; }
    const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } }), { threshold: 0.35 });
    frames.forEach(f => io.observe(f));
  });
})();
