// Загружается до страницы: после «Скрыть сайт» кнопка «Назад» покажет пустой экран, а не сайт.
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
})();
