// Версия 4, «Моя жизнь +»: чего не хватает, то и показываем. Выбор нигде не запоминается.
{
  const box = $('.sum');
  if (box) {
    const picks = $$('.wish button', box), panes = $$('.pane', box), pics = $$('.sum-pic img', box); let i = 0, on = true, auto = !calm, z = 1;
    const show = n => {
      i = n; picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n))); panes.forEach((p, k) => p.classList.toggle('on', k === n));
      pics.forEach((x, k) => { if (k !== n) return; x.style.zIndex = ++z; x.classList.remove('grow'); void x.offsetWidth; x.classList.add('grow'); });
    };
    const stopAuto = () => { auto = false; box.classList.remove('auto'); $('.panes', box).setAttribute('aria-live', 'polite'); };
    picks.forEach((b, n) => b.addEventListener('click', () => { stopAuto(); if (n !== i) show(n); }));
    if (auto) {
      box.classList.add('auto'); new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { threshold: 0.3 }).observe(box);
      // следующий плюс приходит, когда дошла полоска под текущим: так она и картинка не расходятся
      box.addEventListener('animationend', e => { if (e.animationName === 'wait' && auto) { if (on && !document.hidden) show((i + 1) % picks.length); else stopAuto(); } });
      box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) stopAuto(); });
    }
    onWipe(() => { stopAuto(); show(0); });
  }
  $$('.cross,.day').forEach(x => seen(x, () => x.classList.add('on'), 0.25));
}
