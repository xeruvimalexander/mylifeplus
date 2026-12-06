// Версия 6, до первой отрисовки, сразу после guard.js. «Скрыть сайт» срабатывает, даже если site.js ещё не загрузился.
(() => {
  const html = document.documentElement;
  html.classList.add('v6-js');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
})();
