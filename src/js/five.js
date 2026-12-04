// Версия 5: пульт вариантов. Выбор живёт только в памяти страницы, в буфер попадают одни цифры.
{
  const list = $$('.f[data-n]');
  if (list.length) {
    const name = el('b'), nums = el('span', 'pult-n'), code = el('output'), mine = el('ol'), copy = button('link', 'Скопировать', () => navigator.clipboard?.writeText(code.textContent).then(() => { copy.textContent = 'Скопировано'; }, () => {}));
    const all = el('details', 'pult-all', el('summary', '', 'Мой выбор'), mine, el('p', '', code, copy)), bar = el('aside', 'pult', name, nums, all); let now = list[0];
    bar.setAttribute('aria-label', 'Варианты оформления'); nums.setAttribute('role', 'group'); nums.setAttribute('aria-label', 'Вариант блока');
    const draw = () => {
      name.textContent = now.dataset.name; nums.replaceChildren(...Array.from({ length: +now.dataset.n }, (_, i) => button('', String(i + 1), () => set(now, i + 1), i + 1))); press(nums, now.dataset.v);
      code.textContent = list.map(x => x.dataset.v).join('-'); copy.textContent = 'Скопировать';
      mine.replaceChildren(...list.map(x => el('li', '', button('', `${x.dataset.name}: ${x.dataset.v}`, () => { all.open = false; x.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }))));
    };
    const set = (x, v) => { x.dataset.v = v; draw(); $(`button:nth-child(${v})`, nums).focus({ preventScroll: true }); if (x.getBoundingClientRect().top < 0) x.scrollIntoView({ behavior: 'instant' }); };
    const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target !== now) { now = e.target; draw(); } }), { rootMargin: '-45% 0px -54% 0px' }); list.forEach(x => eye.observe(x));
    draw(); document.body.append(bar); onWipe(() => { all.open = false; list.forEach(x => { x.dataset.v = '1'; }); draw(); });
  }
}
