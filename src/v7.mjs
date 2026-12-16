// Версия 7: «Первый шаг — одно сообщение». Страница — экран мессенджера в ночных цветах: настоящий чат в первом экране,
// ниже услуги как список чатов, реабилитация как закреплённый пост, команда как контакты, вопросы пузырями.
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
// Все свои классы начинаются с v7-: общий site.js ищет .log, .say, .pad, .msg, .req, .menu и другие по всей странице.
// R — путь до docs/v7/, S — путь до docs/ (там guard.js, site.js и фотографии).
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { appAd, place, versions, plaque, dock, hot } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const OSM = `https://www.openstreetmap.org/search?query=${encodeURIComponent('бульвар Куза-Водэ 1/5, Кишинёв')}`;
const logo = `<svg class="v7-logo__svg" viewBox="0 0 282 100" width="104" height="37" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v7-logo__plus" d="${LOGO.plus}"/></svg>`;
const ME = `<svg class="v7-ava__plus" viewBox="233 -1 51 48" width="22" height="21" aria-hidden="true"><path d="${LOGO.plus}"/></svg>`;
const GO = '<svg class="v7-go" viewBox="0 0 10 16" width="10" height="16" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg>';
const PIN = '<svg class="v7-pin" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10.5 1.5l4 4-2 1-2.5 2.5.5 3-1.5 1.5-3-3L2 14.5 1.5 14l4-4-3-3L4 5.5l3 .5L9.5 3.5z"/></svg>';

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v7: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const [id, p] of Object.entries(C.PEOPLE)) { safe(p.img ?? `team-${id}`); safe(p.to); }
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;

// фотография человека из PEOPLE: имя в alt берём только оттуда, без догадок; alt="" там, где имя уже написано рядом
const photo = (id, S, { cls = 'v7-ava', eager = false, alt = true, sizes = '56px' } = {}) => {
  const p = C.PEOPLE[id], f = p.img ?? `team-${id}`, [w, h] = p.img ? [645, 860] : [395, 690];
  return `<img class="${cls}" src="${S}img/${f}-300.webp" srcset="${S}img/${f}-300.webp 300w, ${S}img/${f}.webp ${w}w" sizes="${sizes}" alt="${alt ? t(p.name) : ''}" width="${w}" height="${h}"${eager ? '' : ' loading="lazy"'}>`;
};
// чья фотография у услуги: ищем человека по имени файла из content.mjs (face или третий элемент team)
const faceOf = p => { const f = p?.face ?? p?.team?.[2]; return f ? Object.keys(C.PEOPLE).find(id => (C.PEOPLE[id].img ?? `team-${id}`) === f) : undefined; };
// фото ставим только если в строке «к кому» стоит именно этот человек
const own = (p, id) => Boolean(id) && C.PEOPLE[id].name === p.team[0];
const named = (p, id, R) => own(p, id) ? `<a href="${who(id, R)}">${t(p.team[0])}</a>` : t(p.team[0]);
// в списке услуг вместо фотографий — свой линейный значок у каждого направления; у реабилитации фирменная стрелка 45°
const ICONS = {
  narkolog: 'M6 3v6a5 5 0 0 0 10 0V3M11 14v2a4 4 0 0 0 8 0v-3M19 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  psiholog: 'M4 5h11v8H9l-4 3v-3H4zM15 9h5v8h-1v3l-4-3h-4v-2',
  terapevt: 'M3 12h4l2-4 3 8 2-4h7',
  gepatolog: 'M12 3c3.5 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.5 6-11zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5',
  testy: 'M9 3h6M10 3v13a2 2 0 0 0 4 0V3M10 11h4',
  analizy: 'M4 20l4-4M7 13l4 4M8 12l7-7 4 4-7 7zM14 6l4 4M17 3l4 4',
  obsledovanie: 'M3 5h18v12H3zM8 21h8M6 11h3l1.5-3 3 6 1.5-3H18',
  stacionar: 'M3 18V7M3 13h18v5M21 18v-3M7 13v-2a2 2 0 0 1 2-2h8a4 4 0 0 1 4 4',
  detoks: 'M12 21v-8M12 13c0-4 3-7 8-7 0 5-3 7-8 7zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z',
  kapelnicy: 'M8 3h8v9a4 4 0 0 1-8 0zM12 16v3M12 19c0 1.5 1 2 3 2M10 7h4',
  konsultaciya: 'M4 5h16v11H11l-5 4v-4H4zM9 10.5h.01M12 10.5h.01M15 10.5h.01',
  reabilitaciya: 'M5 19L19 5M9 5h10v10',
};
for (const s of Object.keys(SERVICES)) if (!ICONS[s]) throw new Error(`v7: нет значка у услуги ${s}`);
const icon = s => `<span class="v7-ava v7-ava--ic${s === 'reabilitaciya' ? ' v7-ava--go' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${ICONS[s]}"/></svg></span>`;

// первый экран: часы, заголовок и настоящий чат в панели телефона
const CHIPS = [
  ['Что сказать ему?', 'Муж пьёт. Как с ним поговорить, чтобы не было скандала?'],
  ['Мог ли я заразиться ВИЧ?', 'Был секс без презерватива. Я мог заразиться ВИЧ?'],
  ['Накрывает паника', 'Накрывает паника. К кому идти?'],
  ['Был срыв', 'Был срыв, и стыдно возвращаться. Что делать?'],
];
// Пример переписки: подписан «Пример», выглядит иначе, чем настоящие сообщения, и прячется, как только человек начал печатать.
// Ответ опирается на FAQ «Нужно приводить близкого…? Нет, приходите одни». Телефон из facts.js.
const demo = () => `<div class="v7-demo" role="group" aria-label="Пример переписки">
          <p class="v7-day">Пример переписки</p>
          <p class="v7-b v7-b--q"><span class="v7-b__tag">пример вопроса</span>Муж опять пьёт. Я не сплю третью ночь. Это вообще лечится?</p>
          <p class="v7-b v7-b--a"><span class="v7-dots" aria-hidden="true"><i></i><i></i><i></i><em>печатает…</em></span><span class="v7-b__txt"><span class="v7-b__tag">пример ответа</span>Да. С зависимостью работают, и с близкими тоже: можно прийти одной, без него. Записать к врачу можно по телефону ${tel()}.</span></p>
        </div>`;

const phone = () => `<section class="v7-phone" id="konsultant" aria-labelledby="konsultant-h">
        <div class="v7-phone__bar"><span class="v7-ava v7-ava--me" aria-hidden="true">${ME}</span><div><h2 id="konsultant-h">Спросить письменно</h2><p>отвечает ИИ-ассистент, это не врач</p></div></div>
        <div class="route js-only">
          ${demo()}
          <div class="log" aria-live="polite" translate="no"></div>
        </div>
        <form class="say js-only">
          <div class="chips">${CHIPS.map(([s, v]) => `<button type="button" value="${t(v)}">${t(s)}</button>`).join('')}</div>
          <div class="pad"><textarea id="say" rows="2" maxlength="600" placeholder="Опишите ситуацию своими словами" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><button type="button" class="link wipe">Стереть</button><button class="v7-send">Спросить</button></div>
          <p class="v7-phone__note"><label for="say">Текст остаётся у вас на экране, пока вы сами не согласитесь отправить его нейросети.</label> Экстренная ситуация — <a class="v7-sos" href="tel:112">112</a>.</p>
        </form>
        <p class="no-js v7-phone__nojs">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}. Если опасно прямо сейчас, звоните <a class="v7-sos" href="tel:112">112</a>.</p>
      </section>`;

// список чатов: группы как плашки-разделители, у каждого направления свой значок (фотографий здесь нет по просьбе пользователя)
const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const row = (slug, R, S) => {
  const [title] = SERVICES[slug], p = C.PAGES[slug], id = faceOf(p), face = p && own(p, id);
  const pre = [face ? C.PEOPLE[id].name : '', p?.say ?? ''].filter(Boolean).join(' · ');
  return `<li><a class="v7-chat" href="${svc(slug, R)}">${icon(slug)}<span class="v7-chat__t">${t(title)}</span>${pre ? `<span class="v7-chat__p">${t(pre)}</span>` : ''}${GO}</a></li>`;
};
const book = (R, S, skip = '') => `<section class="v7-sec v7-list" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="uslugi-h">${skip ? 'Что ещё есть в центре' : 'Все услуги центра'}</h2><p>${skip ? 'Если понадобится другой специалист, записывает тот же администратор' : 'Ко всем специалистам записывает один администратор'}: ${tel()}.</p></div>
      <div class="v7-chats">${map(GROUPS, ([g, name]) => `<p class="v7-day">${name}</p><ul>${map(Object.keys(SERVICES).filter(s => SERVICES[s][2] === g && s !== skip), s => row(s, R, S))}</ul>`)}</div>
    </div>
  </section>`;

// реабилитация: закреплённый пост канала. Этапы — сообщения с отметкой времени, итоги — строки под постом.
const nine = (R, more = true) => `<section class="v7-sec v7-post" id="put" aria-labelledby="put-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="put-h">Девять месяцев в Берёзках</h2><p>Реабилитация в терапевтическом сообществе: ${t(F.rehabPlace)}. Программа только добровольная.</p>${more ? `<p><a class="v7-link" href="${R}reabilitaciya/">Как устроена программа и как на неё попасть</a></p>` : ''}</div>
      <article class="v7-card" aria-label="Путь по программе">
        <p class="v7-card__by"><span class="v7-ava v7-ava--me" aria-hidden="true">${ME}</span><b>MyLife+</b><span>${PIN}закреплено</span></p>
        <ol class="v7-thread">${map(C.PATH, ([title, , when, text]) => `<li class="v7-b v7-b--a"><h3>${t(title)}</h3><p>${t(text)}</p><span class="v7-time">${t(when.toLowerCase())}</span></li>`)}</ol>
        <div class="v7-tally">
          <h3>Итоги, которые опубликовала организация</h3>
          <ul>${map([['695', 'завершили программу реабилитации'], ...C.AFTER], ([n, s]) => `<li><b class="x-count">${t(n)}</b><span>${t(s)}</span></li>`)}</ul>
        </div>
      </article>
    </div>
  </section>`;

// команда: контакты с круглыми фото
const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const people = (R, S, skip = '') => `<section class="v7-sec v7-people" id="lyudi" aria-labelledby="lyudi-h">
    <div class="v7-wrap">
      <div class="v7-head v7-head--wide"><h2 id="lyudi-h">${skip ? 'Вся команда' : 'Команда центра'}</h2><p>Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.</p></div>
      <ul class="v7-contacts">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li><a class="v7-contact" href="${who(id, R)}">${photo(id, S, { alt: false })}<span class="v7-contact__n">${t(p.name)}</span><span class="v7-contact__r">${t(p.role)}</span></a></li>`; })}</ul>
    </div>
  </section>`;

// вопросы — пузыри справа, ответы — слева
const faq = (list, h = 'Что обычно спрашивают') => `<section class="v7-sec v7-faq" aria-labelledby="faq-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="faq-h">${h}</h2><p>Не нашли свой вопрос — спросите в чате или позвоните ${tel()}.</p></div>
      <div class="v7-qa">${map(list, ([q, a]) => `<details><summary><span>${t(q)}</span></summary><p class="v7-b v7-b--a">${t(a)}</p></details>`)}</div>
    </div>
  </section>`;

// запись: карточка-композер. Поля и подписи те же, что у book.js
const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = (pick = '') => `<section class="v7-sec v7-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="zapis-h">Записаться на консультацию</h2><p>Оставьте телефон, администратор перезвонит и предложит день. Можно назвать только имя или псевдоним.</p></div>
      <form class="req v7-form" autocomplete="off">
        <div class="js-only v7-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно только имя или псевдоним"></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <button class="v7-btn">Записаться на консультацию</button>
          <p class="x-privacy">Номер нужен только для обратного звонка.</p>
        </div>
        <p class="v7-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// «С чем приходят»: входящие сообщения, кавычки внутри становятся „лапками“
const said = (list, h) => `<section class="v7-sec v7-said" aria-labelledby="said-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="said-h">${h}</h2><p>Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.</p></div>
      <ul class="v7-said v7-said--me">${map(list, x => `<li class="v7-b v7-b--a">${t(x.replace(/«/g, '„').replace(/»/g, '“'))}</li>`)}</ul>
    </div>
  </section>`;

const steps = list => `<section class="v7-sec v7-steps" aria-labelledby="steps-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="steps-h">Как это проходит</h2><p>Без вашего согласия ничего не начнётся.</p></div>
      <ol class="v7-steps">${map(list, ([a, b], i) => `<li><span class="v7-steps__n" aria-hidden="true">${i + 1}</span><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;

const urgent = u => u ? `<p class="v7-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';

// карточка профиля, как в мессенджере: круглое фото, имя, строки «о себе». Полей ввода нет.
const profile = ({ id, S, R, title, sub, rows, cap = false }) => `<div class="v7-profile">
        ${id ? `<figure class="v7-profile__face">${photo(id, S, { cls: 'v7-ava v7-ava--big', eager: true, sizes: '160px' })}${cap ? `<figcaption><a href="${who(id, R)}">${t(C.PEOPLE[id].name)}</a></figcaption>` : ''}</figure>` : `<span class="v7-ava v7-ava--big v7-ava--me" aria-hidden="true">${ME}</span>`}
        <p class="v7-profile__t">${title}</p>${sub ? `<p class="v7-profile__s">${sub}</p>` : ''}
        <dl class="v7-profile__rows">${rows.map(([k, v, small]) => `<div><dt>${k}</dt><dd>${v}${small ? `<small>${small}</small>` : ''}</dd></div>`).join('')}</dl>
      </div>`;

const top = ({ h1, lead, act, actHref = '#zapis', side, role = '', note = '' }) => `<section class="v7-hero v7-sub" aria-labelledby="h">
    <div class="v7-wrap v7-hero__in">
      <div class="v7-hero__text">
        <h1 id="h">${h1}</h1>${role ? `\n        <p class="v7-role">${role}</p>` : ''}
        <p class="v7-lead">${lead}</p>${note}
        <p class="v7-acts"><a class="v7-btn v7-btn--big" href="${actHref}">${act}</a>${tel('v7-tel')}</p>
      </div>
      ${side}
    </div>
  </section>`;

// отметки «прочитано», как в мессенджере: путь от сообщения до лечения
const TICKS = '<svg class="v7-ticks" viewBox="0 0 28 16" aria-hidden="true" focusable="false"><path d="M1.5 8.5l4.5 4.5L15 3.5M10 12.5l.5.5L20 3.5"/></svg>';

// главная версии 7
export const home7 = (R = '', S = '../') => `<section class="v7-hero" aria-labelledby="h">
    <div class="v7-wrap v7-hero__in">
      <div class="v7-hero__text">
        <h1 id="h">Лечение зависимости в Кишинёве. <span class="v7-h1-2">Первый шаг — одно сообщение</span></h1>
        <p class="v7-lead">Психиатр-нарколог, психолог, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре. Медицинская тайна. Без постановки на учёт.</p>
        <ol class="v7-path" aria-label="Как всё начинается"><li>${TICKS}<span>Сообщение</span></li><li>${TICKS}<span>Консультация</span></li><li>${TICKS}<span>Лечение и реабилитация</span></li></ol>
        <p class="v7-acts"><a class="v7-btn v7-btn--big" href="#zapis">Записаться на консультацию</a>${tel('v7-tel')}</p>
      </div>
      ${phone()}
    </div>
  </section>
  ${book(R, S)}
  ${nine(R)}
  ${people(R, S)}
  ${faq(C.FAQ)}
  ${zapis()}`;

// страница услуги: R = '../../', S = '../../../'
export function service7(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug], id = faceOf(p);
  const rows = [['К кому', named(p, id, R), t(p.team[1])], p.steps && ['Сначала', t(p.steps[0][0])], ['Записаться', tel()]].filter(Boolean);
  return `${top({ h1: t(name), lead: t(p.lead), act: t(`Записаться ${to}`), note: urgent(p.urgent), side: profile({ id, S, R, title: 'Приём', sub: p.say ? t(p.say) : '', rows, cap: id && !own(p, id) }) })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faq(p.faq, 'Частые вопросы')}
  ${zapis(slug)}
  ${book(R, S, slug)}`;
}

// реабилитация: R = '../', S = '../../'
export function rehab7(R, S) {
  const p = C.PAGES.reabilitaciya, id = faceOf(p);
  const rows = [['С кем', named(p, id, R), t(p.team[1])], ['Где', t(F.rehabPlace), 'участие только добровольное'], ['Записаться', tel()]];
  return `${top({ h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', side: profile({ id, S, R, title: 'Встреча', sub: p.say ? t(p.say) : '', rows, cap: id && !own(p, id) }) })}
  ${nine(R, false)}
  ${said(p.when, 'С чем приходят')}
  ${faq(p.faq, 'Частые вопросы')}
  ${zapis('reabilitaciya')}
  ${book(R, S, 'reabilitaciya')}`;
}

// страница человека из команды: R = '../../', S = '../../../'
export function member7(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  const rows = [['Где', t(F.address), 'центр MyLife+'], ['Направление', `<a href="${svc(p.to, R)}">${t(where)}</a>`], ['Записаться', tel()]];
  return `${top({ h1: t(p.name), role: t(p.role), lead: t(p.say), act: t(`Записаться ${to}`), actHref: `${svc(p.to, R)}#zapis`, side: profile({ id, S, R, title: 'Где найти', rows }) })}
  <section class="v7-sec v7-does" aria-labelledby="does-h">
    <div class="v7-wrap v7-split">
      <div class="v7-head"><h2 id="does-h">Чем поможет</h2><p>Первый разговор ни к чему не обязывает. Решать, что делать дальше, будете вы.</p></div>
      <ul class="v7-said">${map(p.does, x => `<li class="v7-b v7-b--a">${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${people(R, S, id)}`;
}

// общая оболочка: строка состояния с 112 и «Скрыть сайт», шапка, подвал, скрипты
export function shell7({ v, w, R, S, title, desc, body, zapisHref = '#zapis' }) {
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp(body.includes('id="konsultant"'))}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t(title)}</title>
<meta name="description" content="${t(desc)}">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#062b2c">
<meta name="color-scheme" content="dark">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${R}fonts/onest-cyrillic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v7.css?v=${w}">
</head>
<body>
<header class="v7-top">
  <div class="v7-wrap v7-safe"><p>Экстренная ситуация — <a class="v7-sos v7-sos--box" href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div>
  <div class="v7-wrap v7-bar">
    <a class="v7-skip" href="#top">К содержанию</a>
    <a class="v7-logo" href="${R || './'}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v7-nav" aria-label="Разделы">
      <a href="${R}#konsultant">Спросить</a><a href="${R}#uslugi">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${R}#lyudi">Команда</a>
    </nav>
    <a class="v7-btn" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
  ${appAd(S)}
  ${place(S, 'map-cuza-night')}
</main>
<footer class="v7-foot">
  <div class="v7-wrap v7-foot__in">
    <div><p class="v7-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p><a href="${OSM}" rel="noopener noreferrer">Открыть на карте</a></p></div>
    <div><p>Экстренная ситуация — <a class="v7-sos" href="tel:112">112</a></p><p class="v7-foot__small">${versions(S, R, '7')}</p></div>
  </div>
</footer>
${plaque(S, R, '7')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

// главная для сборки
export const page7 = ({ v, w }) => shell7({ v, w, R: '', S: '../', title: 'MyLife+: помощь при зависимости в Кишинёве', desc: 'Спросите письменно то, о чём неловко сказать вслух. Психиатр-нарколог, психолог, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре в Кишинёве.', body: home7('', '../') });
