// Чат. Порядок важен: сначала проверка на опасность в браузере, потом согласие, потом нейросеть, потом проверка её ответа.
const area = $('#say'), log = $('.log');
if (area) {
  let agreed, turns, said, danger, ready = 0, run = 0, ctrl = null, clock = 0, typing = 0;
  const halt = () => { run++; ctrl?.abort(); ctrl = null; clearInterval(clock); };
  const p = (cls, ...x) => el('p', cls, ...x), call = () => link('tel:' + FACTS.tel, '', FACTS.phone);
  const post = (...kids) => { const m = el('div', 'msg', ...kids); log.append(m); log.parentNode.scrollTop = log.parentNode.scrollHeight; if (innerWidth < 900) m.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); return m; };
  const alarm = (type, text, latin) => {
    halt(); if (danger) return; danger = type; const box = sos(type, latin); if (/изнасил|насилу/i.test(text)) box.append(p('', nb(PINNED.hiv)));
    log.replaceChildren(); post(box, p('small', nb('Чтобы задать другой вопрос, нажмите «Стереть».')));
  };
  const romanian = text => { const m = post(el('h3', '', 'Vă răspundem și în română'), p('', 'Sunați-ne și spuneți ce se întâmplă. Dacă este pericol acum, sunați la 112.'), p('acts', link('tel:112', 'btn', '112'), link('tel:' + FACTS.tel, 'btn w', FACTS.phone))); m.lang = 'ro'; };
  // куда записаться: решает местный разбор, а не модель
  const step = text => { const f = read(text), s = f.topics.length ? routeFor(f).service : pinned(text) === 'hiv' ? 'testy' : null; return SERVICES[s] && f.topics[0] !== 'grief' ? p('acts', button('btn w s', `Записаться ${SERVICES[s][1]}`, () => book(s))) : null; };
  const warn = text => { const w = pinned(text); return w ? p('pin', nb(PINNED[w])) : null; };
  const local = (text, m, why) => {
    const f = read(text), r = f.topics.length ? routeFor(f) : null; let a = answerFor(text) ?? r?.say ?? (pinned(text) ? null : 'На это лучше ответит человек. Позвоните, подскажем, с чего начать.');
    const kids = [why ? p('small', nb(why)) : null, a ? p('', nb(a)) : null, warn(text), step(text), p('small', nb('Ответ подготовлен заранее, без нейросети. Поговорить с человеком: '), call())];
    if (m) m.replaceChildren(...kids.filter(Boolean)); else post(...kids);
  };
  const wait = (sec, m, id) => new Promise(done => {
    const left = el('span', '', String(sec)); left.setAttribute('aria-hidden', 'true'); m.replaceChildren(p('wait', nb('Бесплатная нейросеть отвечает раз в 45 секунд. Ваш вопрос отправится сам, осталось '), left, '.'));
    clearInterval(clock); clock = setInterval(() => { if (id !== run) return clearInterval(clock); left.textContent = --sec; if (sec < 1) { clearInterval(clock); done(); } }, 1000);
  });
  const send = async text => {
    halt(); const id = run, m = post(p('wait', 'Читаю вопрос…')), ask = scrub(text);
    for (let n = 0; n < 2; n++) {
      const pause = Math.ceil((ready - Date.now()) / 1000); if (pause > 0) await wait(pause, m, id); if (id !== run) return;
      m.replaceChildren(p('wait', 'Пишу ответ…')); ctrl = new AbortController(); const stop = setTimeout(() => ctrl?.abort(), 40000); let status = 0, body = '';
      try {
        const r = await fetch(AI.url, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error', signal: ctrl.signal,
          body: JSON.stringify({ model: AI.model, private: true, messages: [{ role: 'system', content: SYSTEM }, ...turns.slice(-6), { role: 'user', content: ask }] }) });
        status = r.status; body = await r.text();
      } catch { /* нет сети или отмена */ }
      clearTimeout(stop); if (id !== run) return; // ушли со страницы или стёрли: поздний ответ не показываем
      const sec = waitFor(status, body); if (sec != null) { if (n || sec > 60) return local(text, m, 'Нейросеть сейчас занята.'); ready = Date.now() + (sec + 1) * 1000; continue; }
      if (status === 400 || /content_filter/.test(body)) return alarm('unsure', text);
      let got; try { got = JSON.parse(body).choices[0].message; } catch { return local(text, m, 'Нейросеть сейчас не отвечает.'); }
      ready = Date.now() + 46000; const answer = tidy(got.content), type = sosLabel(answer); if (type) return alarm(type, text); if (got.refusal || refused(answer)) return alarm('unsure', text);
      if (unsafe(answer, text)) return local(text, m);
      turns.push({ role: 'user', content: ask }, { role: 'assistant', content: answer });
      m.replaceChildren(...[p('', nb(answer)), warn(text), step(text), p('small', nb('Ответила нейросеть, она может ошибаться. Поговорить с человеком: '), call())].filter(Boolean)); log.parentNode.scrollTop = log.parentNode.scrollHeight; return;
    }
  };
  const consent = text => {
    const m = post(p('', nb('Ответит нейросеть Pollinations (Эстония). Она получит вопрос и последние реплики, сервис увидит ваш IP-адрес. Обработка может идти вне ЕС, ответы могут храниться до 30 дней. «Стереть» убирает текст только с экрана. Не пишите имена, телефоны и адреса, свои и чужие.')),
      p('acts', button('btn w s', 'Мне есть 16, согласен', () => { agreed = true; m.remove(); send(text); }), button('btn w s', 'Ответить без нейросети', () => { m.remove(); local(text); })));
  };
  const submit = () => {
    const text = area.value.trim(); if (!text) { area.focus(); return; } if (danger) return; clearTimeout(typing);
    const type = detectCrisis(`${said} ${text}`); if (type) return alarm(type, text, speaksRomanian(text));
    halt(); $$('.msg', log).forEach(m => { if ($('.wait', m) || $('.acts button:nth-child(2)', m)) m.remove(); }); if (!said) log.replaceChildren(); said += ` ${text}.`; area.value = ''; post(p('', text)).classList.add('me');
    // сервис принимает вопросы с шестнадцати лет, младшим отвечаем сами
    if (speaksRomanian(text)) romanian(text); else if (!AI.url || /(^|[^а-я])мне ([0-9]|1[0-5])(?![0-9])(?! ?(мин|час|дн|раз|из))/i.test(text)) local(text); else if (agreed) send(text); else consent(text);
  };
  const clear = () => { halt(); clearTimeout(typing); agreed = false; turns = []; said = ''; danger = null; area.value = ''; log.replaceChildren(p('wait', nb('Здесь появится ответ. Вопрос не сохраняется на сайте. Нейросеть получит его, только если вы согласитесь.'))); };
  area.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => { const t = area.value, c = detectCrisis(`${said} ${t}`); if (c) alarm(c, t, speaksRomanian(t)); }, 700); });
  area.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });
  $('.say').addEventListener('submit', e => { e.preventDefault(); submit(); });
  $('.say .chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !danger) { area.value = b.value; submit(); } });
  $('.pad .wipe').addEventListener('click', () => { clear(); area.focus({ preventScroll: true }); });
  onWipe(clear); clear();
}
