// Версия 9, до первой отрисовки, сразу после guard.js. «Скрыть сайт» срабатывает, даже если site.js ещё не загрузился.
(() => {
  const html = document.documentElement;
  html.classList.add('v9-js');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
  // первый экран: подписи «Детокс → Реабилитация → Возвращение» и тонкая полоса идут вместе с распутыванием узла; подсказка прячется после первой прокрутки
  document.addEventListener('DOMContentLoaded', () => {
    const hero = document.querySelector('.v9-hero'), stage = hero && hero.querySelector('.v9-stage'); if (!stage) return;
    const steps = [...hero.querySelectorAll('.v9-steps li')], bar = hero.querySelector('.v9-prog i');
    const read = () => {
      const r = hero.getBoundingClientRect(), run = r.height - stage.clientHeight, p = Math.min(1, Math.max(0, run > 40 ? -r.top / run : -r.top / r.height));
      if (bar) bar.style.transform = `scaleX(${p})`;
      const k = Math.min(steps.length - 1, Math.floor(p * steps.length)); steps.forEach((li, i) => li.classList.toggle('is-on', i === k));
      if (scrollY > 8) html.classList.add('v9-moved');
    };
    let wait = 0; addEventListener('scroll', () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; read(); }); }, { passive: true }); read();
  });
})();
