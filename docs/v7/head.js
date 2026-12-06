// Версия 7, до первой отрисовки, сразу после guard.js. «Скрыть сайт» срабатывает, даже если site.js ещё не загрузился.
(() => {
  const html = document.documentElement;
  html.classList.add('v7-js');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.exit');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; html.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href);
  }, true);
  // пример переписки в чате проигрывается, когда телефон виден, а не за краем экрана
  document.addEventListener('DOMContentLoaded', () => {
    const phone = document.querySelector('.v7-phone');
    if (!phone) return;
    if (!('IntersectionObserver' in window)) { phone.classList.add('is-on'); return; }
    const io = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) { phone.classList.add('is-on'); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(phone);
  });
})();
