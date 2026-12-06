// Версия 8, до первой отрисовки, сразу после guard.js. «Скрыть сайт» срабатывает, даже если site.js ещё не загрузился.
// Класс v8-anim прячет то, что потом покажет GSAP. Его нет без скриптов и при «уменьшить движение»,
// а если motion.js не отметился за 3 секунды (GSAP не загрузился), класс снимается и всё видно сразу.
(() => {
  const html = document.documentElement;
  html.classList.add('v8-js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    html.classList.add('v8-anim');
    setTimeout(() => { if (!html.classList.contains('v8-ready')) html.classList.remove('v8-anim'); }, 3000);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
})();
