// Версия 11, до первой отрисовки, сразу после guard.js. «Быстрый выход» срабатывает, даже если site.js ещё не загрузился
// (тот же обработчик, что в версиях 6 и 7: одна отметка в хранилище вкладки, пустая страница, replace без новой записи в истории).
(() => {
  const html = document.documentElement;
  html.classList.add('v11-js');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
})();
