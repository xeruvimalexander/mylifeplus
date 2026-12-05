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
})();
