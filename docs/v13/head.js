// Версия 13, до первой отрисовки, сразу после guard.js. «Быстрый выход» срабатывает, даже если site.js ещё не загрузился
// (тот же обработчик, что в версиях 7, 10 и 12: одна отметка в хранилище вкладки, пустая страница, replace без новой записи в истории).
// Класс v13-move: можно двигать (нет «уменьшить движение»); первый экран тогда ждёт scroll.js, а если тот не запустится,
// CSS сам покажет всё через 2,6 секунды.
(() => {
  const html = document.documentElement;
  html.classList.add('v13-js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) html.classList.add('v13-move');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
})();
