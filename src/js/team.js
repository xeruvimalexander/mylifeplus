// Окно о человеке поверх сайта. Без скрипта карточка ведёт на отдельную страницу.
const whoBox = $('.who-box');
if (whoBox?.showModal) {
  const shut = () => whoBox.open && whoBox.close();
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-person]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault(); const x = button('shut', '', shut); x.setAttribute('aria-label', 'Закрыть');
    const out = link('https://www.meteo.md/', 'exit', 'Быстрый выход'); out.rel = 'noreferrer';
    whoBox.replaceChildren(x, el('p', 'who-safe', 'Опасно? Звоните ', link('tel:112', '', '112'), out), document.getElementById('p-' + a.dataset.person).content.cloneNode(true)); whoBox.showModal();
  });
  whoBox.addEventListener('click', e => { if (e.target === whoBox) shut(); }); onWipe(shut);
}
// Варианты на выбор
$$('.pick').forEach(p => p.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { p.parentNode.dataset.v = b.value; press(p, b.value); } }));
// один раз показываем, что врачи нажимаются
const calls = $('.calls'); if (calls) seen(calls, () => calls.classList.add('ping'), 0.5);
