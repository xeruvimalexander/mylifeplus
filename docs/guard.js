// Загружается до страницы: после «Быстрого выхода» кнопка «Назад» покажет пустой экран, а не сайт.
// Esc делает то же, что «Быстрый выход», но не мешает закрыть окно, меню, опрос и не трогает поля ввода.
(() => {
  const root = document.documentElement; root.classList.add('js');
  const left = () => { try { return sessionStorage.getItem('x') === '1'; } catch { return false; } };
  const cover = () => {
    document.title = 'Новая вкладка';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Открыть страницу'; b.className = 'reopen';
    b.addEventListener('click', () => { try { sessionStorage.removeItem('x'); } catch { /* без хранилища */ } location.reload(); });
    document.body.replaceChildren(b); root.classList.add('covered'); root.classList.remove('gone');
  };
  if (left()) root.classList.add('gone');
  addEventListener('DOMContentLoaded', () => { if (left()) cover(); });
  addEventListener('pagehide', () => root.classList.add('gone'));
  addEventListener('pageshow', e => { if (left()) { if (e.persisted) cover(); } else root.classList.remove('gone'); });
  const busy = () => { const f = document.activeElement;
    return Boolean((f && f.closest && f.closest('input, textarea, select, [contenteditable], dialog, .quiz')) || document.querySelector('dialog[open], details[open]:is(.menu, .x-vers, [class*="menu"]), .quiz:not([hidden])')); };
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.isComposing || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || busy()) return;
    const x = document.querySelector('a.exit'); if (x) { e.preventDefault(); x.click(); }
  }, true);
})();
