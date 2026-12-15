// «Проверить себя»: кнопка «Начать опрос» раскрывается в проверку на том же месте.
const tilesBox = $('.tiles'), quiz = $('.quiz'), poll = tilesBox && $('.q4-go', tilesBox);
let openCheck = () => {};
if (tilesBox && poll) {
  let id, answers, trail, opener;
  const fit = () => { tilesBox.style.minHeight = ''; tilesBox.style.minHeight = Math.max(tilesBox.offsetHeight, quiz.firstElementChild?.scrollHeight + 1 || 0) + 'px'; };
  const close = () => { if (quiz.hidden) return; quiz.hidden = true; tilesBox.classList.remove('open'); quiz.replaceChildren(); quiz.className = 'quiz'; tilesBox.style.minHeight = ''; id = null; answers = []; trail = []; opener?.focus({ preventScroll: true }); opener = null; };
  const screen = (...kids) => { quiz.replaceChildren(el('div', 'quiz-in', el('p', 'quiz-top', el('b', '', id ? CHECKS[id].title : 'Опрос'), button('link', 'Закрыть', close)), ...kids)); if (!calm) quiz.firstElementChild.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }); fit(); const h = $('h3', quiz); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  const ask = n => {
    const c = CHECKS[id], q = c.questions[n], bar = el('span', 'track', el('i')); bar.firstChild.style.width = `${(n + 1) / c.questions.length * 100}%`;
    const list = el('div', 'opts', ...q.a.map(([label], k) => button('', label, () => { answers.length = n; answers[n] = k; const next = nextQuestion(id, answers); if (next == null) result(); else { trail.push(next); ask(next); } })));
    screen(el('span', 'quiz-n', `Вопрос ${trail.length} из ${c.questions.length}`), bar, c.lead && n === 0 ? el('p', 'hint', nb(c.lead)) : c.lead ? el('p', 'hint', 'За последние две недели') : null, el('h3', '', nb(q.t)), list, el('p', 'quiz-foot', q.hint ? c.hint : c.source, trail.length > 1 ? button('link', 'Назад', () => { trail.pop(); ask(trail[trail.length - 1]); }) : button('link', 'Назад', first)));
  };
  const result = () => {
    const c = CHECKS[id], r = scoreCheck(id, answers), alarm = r.crisis ? sos(r.crisis) : null, to = SERVICES[r.service]?.[1] ?? '';
    if (r.crisis === 'suicide') return screen(alarm, el('p', 'quiz-foot', 'Вы честно ответили на трудный вопрос. С этим не нужно оставаться наедине.'));
    const steps = el('div', 'scale', el('div', '', ...c.levels.map((_, n) => el('i', n <= r.level ? 'on' : ''))), el('span', '', 'Спокойно'), el('span', '', 'Нужна помощь')); steps.setAttribute('role', 'img'); steps.setAttribute('aria-label', `Уровень ${r.level + 1} из ${c.levels.length}: от «спокойно» до «нужна помощь»`);
    screen(alarm, r.urgent ? el('p', 'hint', nb('Если пожелтели глаза или кожа, покажитесь врачу сегодня.')) : null, steps, el('h3', '', nb(r.title)), el('p', 'quiz-text', nb(r.text)),
      el('p', 'acts', button('btn', `Записаться ${to}`, () => { const s = r.service; close(); book(s); }), link('tel:' + FACTS.tel, 'btn w', FACTS.phone)), el('p', 'quiz-foot', `${c.source}. Это не диагноз, его ставит врач.`, button('link', 'Другая проверка', first)));
  };
  // раскрывается от того, на что нажали; второй экран уже не раскрывается заново
  const unfold = (from, cls, show) => {
    if (!quiz.hidden) { quiz.className = 'quiz ' + cls; return show(); }
    opener = from; const a = tilesBox.getBoundingClientRect(), b = from.getBoundingClientRect();
    quiz.className = 'quiz ' + cls; quiz.hidden = false; show(); quiz.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    const opened = () => tilesBox.classList.toggle('open', !quiz.hidden); if (calm) opened();
    else quiz.animate([{ clipPath: innerWidth < 700 ? 'inset(0 0 70% 0 round 24px)' : `inset(${b.top - a.top}px ${a.right - b.right}px ${a.bottom - b.bottom}px ${b.left - a.left}px round 24px)` }, { clipPath: 'inset(0 round 24px)' }], { duration: 560, easing: 'cubic-bezier(.2,.75,.2,1)' }).onfinish = opened;
  };
  openCheck = which => { if (!CHECKS[which]) return; unfold(poll, `c-${which}`, () => { id = which; answers = []; trail = [0]; ask(0); }); };
  // опрос начинается с того, что волнует. Опасность и свежий риск ВИЧ не ждут вопросов.
  const CARE = [['Сколько я пью', 'alcohol'], ['Наркотики или таблетки', 'drugs'], ['Тревога и плохой сон', 'anxiety'], ['Нет сил и радости', 'mood'], ['Зависимость у близкого', 'close'], ['Печень и гепатиты', 'liver']];
  const hiv = () => { id = null; screen(el('h3', '', nb('Важно, сколько прошло времени')), el('p', 'quiz-text', nb(PINNED.hiv)), el('p', 'acts', link('tel:080011111', 'btn', '0 800 11 111'), button('btn w', 'Записаться на тест', () => { close(); book('testy'); })), el('p', 'quiz-foot', button('link', 'Назад', first))); };
  function first() {
    unfold(poll, 'c-close', () => { id = null; answers = []; trail = []; screen(el('h3', '', nb('Что сейчас волнует больше всего?')),
      el('div', 'opts q4-opts', ...CARE.map(([label, to]) => button('', label, () => openCheck(to))), button('', nb('Мог быть контакт с ВИЧ'), hiv), button('', 'Мне сейчас опасно', () => { id = null; screen(sos('unsure'), el('p', 'quiz-foot', button('link', 'Назад', first))); })),
      el('p', 'quiz-foot', nb('Ответы остаются на вашем экране и нигде не сохраняются.'))); });
  }
  $('.q4-in', tilesBox).addEventListener('click', first);
  quiz.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('resize', () => { if (!quiz.hidden) fit(); });
  onWipe(close);
}
