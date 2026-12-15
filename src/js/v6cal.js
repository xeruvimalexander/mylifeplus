// Версия 6: лист календаря на месяц посетителя. Только локальная дата: без сети, без хранилища, текст чата не трогаем.
// Разметка только через createElement и textContent: CSP запрещает вставку строк как HTML (trusted-types 'none').
(() => {
  const grid = document.getElementById('v6-grid'); if (!grid) return;
  const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const SVG = 'http://www.w3.org/2000/svg';
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
  const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const tel = document.querySelector('.v6-tel'); // номер берём из страницы, чтобы он жил в одном месте (facts.js)
  // пометки в клетках — тот же пример плана, что в списке под календарём
  const NOTES = { 1: 'приём врача', 2: 'осмотр, если нужен', 7: 'план вместе с врачом' };

  // прошедший день отмечен галочкой
  const cross = i => {
    const s = document.createElementNS(SVG, 'svg'); s.setAttribute('class', 'v6-x'); s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('aria-hidden', 'true');
    for (const d of ['M6 21 C 10 24, 13 28, 16 31 C 21 22, 27 14, 34 8']) { const p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); s.append(p); }
    s.style.setProperty('--i', String(i)); return s;
  };

  // сетка от понедельника первой недели месяца до воскресенья недели, где кончается месяц или видна последняя пометка плана
  const lastIndex = Math.max(first + days, first + today + 7);
  const total = Math.ceil(lastIndex / 7) * 7, cells = [];
  for (let i = 0; i < total; i++) {
    const date = new Date(y, m, i - first + 1), d = date.getDate(), inMonth = date.getMonth() === m;
    const li = el('li', 'v6-cell'); if (i % 7 > 4) li.classList.add('v6-cell--we');
    if (i < first) { li.classList.add('v6-cell--off'); li.append(el('span', 'v6-cell__n', '')); cells.push(li); continue; }
    if (!inMonth) li.classList.add('v6-cell--next');
    li.append(el('span', 'v6-cell__n', String(d)));
    const ahead = Math.round((date - new Date(y, m, today)) / 864e5);
    if (ahead < 0) { li.classList.add('v6-cell--past'); li.append(cross(today + ahead - 1)); }
    else if (ahead === 0) {
      li.classList.add('v6-cell--today'); li.setAttribute('aria-current', 'date');
      li.append(el('span', 'v6-cell__label', 'сегодня'));
      if (tel) { const a = el('a', 'v6-cell__act', 'позвонить'); a.href = tel.href; li.append(a); }
    } else if (NOTES[ahead]) { const n = el('span', 'v6-cell__note', NOTES[ahead]); n.style.setProperty('--k', String(Object.keys(NOTES).indexOf(String(ahead)))); n.setAttribute('aria-hidden', 'true'); li.append(n); }
    cells.push(li);
  }
  // шаг зачёркивания короче в конце месяца: весь момент укладывается примерно в секунду с небольшим
  const n = Math.max(0, today - 1), step = Math.min(70, Math.round(1800 / Math.max(1, n)));
  grid.style.setProperty('--n', String(n)); grid.style.setProperty('--step', `${step}ms`);
  grid.replaceChildren(...cells);
  const month = document.getElementById('v6-month'), year = document.getElementById('v6-year');
  if (month) month.textContent = MONTHS[m]; if (year) year.textContent = String(y);
  // листки девяти месяцев: квадраты заполняются по порядку, когда блок виден
  const months = document.querySelector('.v6-months');
  if (months && 'IntersectionObserver' in window) {
    let j = 0; for (const k of months.querySelectorAll('.v6-mini__g .v6-k')) k.style.setProperty('--j', String(j++));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { months.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.2 }); io.observe(months);
  } else if (months) months.classList.add('is-in');
  document.documentElement.classList.add('v6-cal-ready');
})();
