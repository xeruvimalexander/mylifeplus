// Версия 6: страница-календарь «Трезвость считают по дням. Первый — сегодня» и её страницы услуг, реабилитации и команды.
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
// Классы календаря начинаются с v6-: общий site.js ищет .log, .say, .pad, .msg, .day, .cross, .run, .menu по всей странице.
// R — путь до docs/v6/, S — путь до docs/ (там guard.js, site.js и фотографии).
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { appAd, place, versions, plaque, dock, hot } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const OSM = `https://www.openstreetmap.org/search?query=${encodeURIComponent('бульвар Куза-Водэ 1/5, Кишинёв')}`;
const logo = `<svg class="v6-logo__svg" viewBox="0 0 282 100" width="104" height="37" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v6-logo__plus" d="${LOGO.plus}"/></svg>`;

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v6: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const [id, p] of Object.entries(C.PEOPLE)) { safe(p.img ?? `team-${id}`); safe(p.to); }
safe(F.tel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;

// фотография человека из PEOPLE: имя в alt берём только оттуда, без догадок
const photo = (id, S, eager = false) => {
  const p = C.PEOPLE[id], f = p.img ?? `team-${id}`, [w, h] = p.img ? [645, 860] : [395, 690];
  return `<img class="v6-print__img" src="${S}img/${f}-300.webp" srcset="${S}img/${f}-300.webp 300w, ${S}img/${f}.webp ${w}w" sizes="(max-width: 759px) 42vw, 220px" alt="${t(p.name)}" width="${w}" height="${h}"${eager ? '' : ' loading="lazy"'}>`;
};
// чья фотография у услуги: ищем человека по имени файла из content.mjs (face или третий элемент team)
const faceOf = p => { const f = p.face ?? p.team?.[2]; return f ? Object.keys(C.PEOPLE).find(id => (C.PEOPLE[id].img ?? `team-${id}`) === f) : undefined; };

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// Лист месяца на день сборки. cal.js пересобирает его на месяц посетителя и отмечает «сегодня».
function sheet(now) {
  const y = now.getFullYear(), m = now.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(''), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push('');
  return `<div class="v6-sheet" id="v6-sheet" aria-labelledby="v6-month">
        <div class="v6-sheet__head v6-sheet__head--cal"><p class="v6-sheet__month" id="v6-month">${MONTHS[m]}</p><div class="v6-sheet__brand" aria-hidden="true"><span class="v6-sheet__ring"></span><svg class="v6-sheet__logo" viewBox="0 0 282 100" width="76" height="27" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v6-logo__plus" d="${LOGO.plus}"/></svg><span class="v6-sheet__ring"></span></div><p class="v6-sheet__year" id="v6-year">${y}</p></div>
        <div class="v6-wd" aria-hidden="true">${WD.map(w => `<span>${w}</span>`).join('')}</div>
        <ol class="v6-grid" id="v6-grid">${cells.map((d, i) => `<li class="v6-cell${d ? '' : ' v6-cell--off'}${i % 7 > 4 ? ' v6-cell--we' : ''}"><span class="v6-cell__n">${d}</span></li>`).join('')}</ol>
        <ol class="v6-plan" id="v6-plan" aria-label="План на ближайшие дни">
          <li><b>Сегодня</b> Позвоните ${tel()} или <a href="#konsultant">спросите в чате</a></li>
          <li><b>На приёме</b> ${t(C.PAGES.narkolog.steps[0][1])}</li>
          <li><b>Дальше</b> ${t(C.PAGES.narkolog.steps[2][1])}</li>
        </ol>
        <p class="v6-sheet__foot">Пример плана. День и время приёма назначит администратор по телефону.</p>
      </div>`;
}

// Девять месяцев реабилитации: листки месяцев, недели по рядам. Значения: d детокс, c в сообществе, h дома, l ведёте группы, t неделя в городе
const NINE = [
  ['dddcccc', 'ccccccc', 'ccccccc', 'ccccccc'], ['ccccccc', 'ccccccc', 'ccccccc', 'ccccccc'], ['ccccccc', 'ccccccc', 'ccccccc', 'cccchhh'],
  ['lllllll', 'lllllll', 'lllllll', 'lllllll'], ['lllllll', 'lllllll', 'lllllll', 'lllllll'], ['lllllll', 'lllllll', 'lllllll', 'lllllll'],
  ['ttttttt', 'ccccccc', 'ttttttt', 'ccccccc'], ['ttttttt', 'ccccccc', 'ttttttt', 'ccccccc'], ['ttttttt', 'ccccccc', 'ttttttt', 'ccccccc'],
];
const KEY = [['d', 'детокс'], ['c', 'в сообществе'], ['h', 'три дня дома'], ['l', 'помогаете новичкам'], ['t', 'неделя в городе']];

const nine = (R, more = true) => `<section class="v6-sec v6-path" id="put" aria-labelledby="put-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="put-h">Девять месяцев в Берёзках</h2><p>Реабилитация в терапевтическом сообществе: ${t(F.rehabPlace)}. Программа только добровольная. Девять листков ниже — это вся программа, неделя за неделей.</p></div>
      <ol class="v6-months" aria-hidden="true">${NINE.map((weeks, i) => `<li class="v6-mini"><span class="v6-mini__n">${i + 1}</span><span class="v6-mini__g">${weeks.map(w => [...w].map(k => `<i class="v6-k v6-k--${k}"></i>`).join('')).join('')}</span></li>`).join('')}</ol>
      <ul class="v6-key" aria-hidden="true">${KEY.map(([k, n]) => `<li><i class="v6-k v6-k--${k}"></i>${n}</li>`).join('')}</ul>
      <ol class="v6-stages">${map(C.PATH, ([title, , when, text]) => `<li><h3>${t(title)}</h3><p class="v6-stages__when">${t(when.toLowerCase())}</p><p>${t(text)}</p></li>`)}</ol>
      <div class="v6-tally">
        <h3 class="v6-tally__cap">Итоги, которые опубликовала организация</h3>
        <ul class="v6-tally__list">${map([['695', 'завершили программу реабилитации'], ...C.AFTER], ([n, s]) => `<li><span>${t(s[0].toUpperCase() + s.slice(1))}</span><i class="v6-dots" aria-hidden="true"></i><b class="x-count">${t(n)}</b></li>`)}</ul>
      </div>
      ${more ? `<p class="v6-more"><a class="v6-link" href="${R}reabilitaciya/">Как устроена программа и как на неё попасть</a></p>` : ''}
    </div>
  </section>`;

const CHIPS = ['Был секс без презерватива. Я мог заразиться ВИЧ?', 'Муж пьёт каждый вечер, а я уже не сплю', 'Накрывает паника. К кому идти?'];
const chat = () => `<section class="v6-sec v6-notes" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="konsultant-h">Спросите без имени и телефона</h2><p class="js-only"><label for="say">О ВИЧ, алкоголе, наркотиках, тревоге, близких. Ответ сформирует ИИ-ассистент на основе материалов центра. Это не консультация врача. Текст остаётся у вас на экране, пока вы сами не согласитесь отправить его нейросети.</label></p></div>
      <div class="v6-notes__grid js-only">
        <form class="say">
          <div class="pad"><textarea id="say" rows="5" maxlength="600" placeholder="Был срыв, и стыдно возвращаться. Что делать?" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><p class="pad-foot"><button type="button" class="link wipe">Стереть</button><button class="v6-btn">Спросить</button></p></div>
          <div class="chips">${CHIPS.map(s => `<button type="button" value="${t(s)}">${t(s)}</button>`).join('')}</div>
          <p class="v6-notes__sos">Если опасно прямо сейчас, звоните <a href="tel:112">112</a>. Поговорить с человеком: ${tel()}</p>
        </form>
        <div class="route"><div class="log" aria-live="polite" translate="no"></div></div>
      </div>
      <p class="no-js">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}.</p>
    </div>
  </section>`;

const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const ARROW = '<svg class="v6-dir__go" viewBox="0 0 32 16" width="32" height="16" aria-hidden="true"><path d="M2 8.5 C 10 7.6, 19 8.4, 28 8"/><path d="M21 2.5 C 24 5, 26.5 6.8, 29 8 C 26 9.6, 23.6 11.4, 21.5 13.8"/></svg>';
// справочник услуг: на главной все, на странице услуги остальные
const book = (R, skip = '') => `<section class="v6-sec v6-book" aria-labelledby="uslugi-h" id="uslugi">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="uslugi-h">${skip ? 'Что ещё есть в центре' : 'Полезные телефоны и адреса'}</h2><p>${skip ? 'Если понадобится другой специалист, записывает тот же администратор.' : 'Всё, что есть в центре. Ко всем специалистам записывает один администратор.'}</p></div>
      <div class="v6-sheet v6-dirsheet"><div class="v6-sheet__head"><p class="v6-dirsheet__t">Запись к любому специалисту</p>${tel('v6-dirsheet__tel')}</div>
      <div class="v6-dir">${map(GROUPS, ([g, name]) => `<div class="v6-dir__col"><h3>${name}</h3><ul>${map(Object.entries(SERVICES).filter(([s, x]) => x[2] === g && s !== skip), ([slug, [title]]) => `<li><a class="v6-dir__row" href="${svc(slug, R)}"><span class="v6-dir__name">${t(title)}</span><span class="v6-dir__dots" aria-hidden="true"></span>${ARROW}</a>${C.PAGES[slug]?.say ? `<p>${t(C.PAGES[slug].say)}</p>` : ''}</li>`)}</ul></div>`)}</div></div>
    </div>
  </section>`;

const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const people = (R, skip = '') => `<section class="v6-sec v6-people" id="lyudi" aria-labelledby="lyudi-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="lyudi-h">${skip ? 'Вся команда' : 'Команда центра'}</h2><p>Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.</p></div>
      <ul class="v6-names">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li><a href="${who(id, R)}"><span class="v6-names__who">${t(p.name)}</span><span class="v6-names__role">${t(p.role)}</span></a><p>${t(p.say)}</p></li>`; })}</ul>
    </div>
  </section>`;

const faq = (list, h = 'Что обычно спрашивают', side = false) => `<section class="v6-sec v6-faq" aria-labelledby="faq-h">
    <div class="v6-wrap${side ? ' v6-said__in' : ''}">
      <div class="${side ? 'v6-said__head' : 'v6-sec__head'}"><h2 id="faq-h">${h}</h2></div>
      <div class="v6-faq__list">${map(list, ([q, a]) => `<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`)}</div>
    </div>
  </section>`;

const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = (pick = '') => `<section class="v6-sec v6-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v6-wrap v6-zapis__in">
      <div class="v6-sec__head"><h2 id="zapis-h">Записать в календарь</h2><p>Оставьте телефон, администратор перезвонит и предложит день. Можно назвать только имя или псевдоним.</p></div>
      <form class="req v6-form" autocomplete="off">
        <div class="js-only v6-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно только имя или псевдоним"></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <button class="v6-btn">Записаться на консультацию</button>
          <p class="x-privacy">Номер нужен только для обратного звонка.</p>
        </div>
        <p class="v6-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// Талон на приём: лист с бирюзовой шапкой, строки заполнены от руки, фото человека приколото сбоку. Только текст, полей ввода нет.
const slip = ({ head, id, rows, S, R, cap = false, foot = 'День и время приёма назначит администратор по телефону.' }) => `<div class="v6-sheet v6-slip">
        <div class="v6-sheet__head"><p class="v6-sheet__month">${head}</p></div>
        <div class="v6-slip__body${id ? '' : ' v6-slip__body--bare'}">
          ${id ? `<figure class="v6-print">${photo(id, S, true)}${cap ? `<figcaption><a href="${who(id, R)}">${t(C.PEOPLE[id].name)}</a></figcaption>` : ''}</figure>` : ''}
          <dl class="v6-slip__rows">${rows.map(([k, v, small]) => `<div><dt>${k}</dt><dd>${v}${small ? `<small>${small}</small>` : ''}</dd></div>`).join('')}</dl>
        </div>
        ${foot ? `<p class="v6-sheet__foot">${foot}</p>` : ''}
      </div>`;

// цитаты стоят в «ёлочках», поэтому кавычки внутри цитаты становятся „лапками“
const said = (list, h) => `<section class="v6-sec v6-said" aria-labelledby="said-h">
    <div class="v6-wrap v6-said__in">
      <div class="v6-said__head"><h2 id="said-h">${h}</h2><p>Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.</p></div>
      <ul class="v6-said__pad">${map(list, x => `<li>${t(x.replace(/«/g, '„').replace(/»/g, '“'))}</li>`)}</ul>
    </div>
  </section>`;

const steps = list => `<section class="v6-sec v6-steps" aria-labelledby="steps-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="steps-h">Как это проходит</h2><p>Без вашего согласия ничего не начнётся.</p></div>
      <ol class="v6-steps__list">${map(list, ([a, b], i) => `<li><span class="v6-steps__n" aria-hidden="true">${i + 1}</span><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;

const urgent = u => u ? `
        <p class="v6-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';

// срочная заметка о ВИЧ стоит сразу под вводным текстом: на телефоне она видна до талона
const top = ({ h1, lead, act, actHref = '#zapis', side, role = '', note = '' }) => `<section class="v6-hero v6-sub" aria-labelledby="h">
    <div class="v6-wrap v6-hero__in">
      <div class="v6-hero__text">
        <h1 id="h">${h1}</h1>${role ? `\n        <p class="v6-hand">${role}</p>` : ''}
        <p class="v6-lead">${lead}</p>${note}
        <p class="v6-acts"><a class="v6-btn v6-btn--big" href="${actHref}">${act}</a>${tel('v6-tel')}</p>
      </div>
      ${side}
    </div>
  </section>`;

// главная версии 6
export const home6 = (now = new Date()) => `<section class="v6-hero" aria-labelledby="h">
    <div class="v6-wrap v6-hero__in">
      <div class="v6-hero__text">
        <h1 id="h"><span class="v6-l">Трезвость считают</span> <span class="v6-l">по дням.</span> <span class="v6-l v6-now">Первый — сегодня</span></h1>
        <p class="v6-lead">Психиатр-нарколог, психолог, терапевт и гепатолог, тесты на ВИЧ и гепатиты, детокс, дневной стационар и реабилитация. Один центр в Кишинёве. Медицинская тайна. Без постановки на учёт.</p>
        <p class="v6-acts"><a class="v6-btn v6-btn--big" href="#zapis">Записаться на консультацию</a>${tel('v6-tel')}</p>
      </div>
      ${sheet(now)}
    </div>
  </section>
  ${chat()}
  ${nine('')}
  ${book('')}
  ${people('')}
  ${faq(C.FAQ)}
  ${zapis()}`;

// имя в талоне ведёт на страницу человека, если в строке «к кому» стоит именно он; иначе имя подписано под фото
const own = (p, id) => Boolean(id) && C.PEOPLE[id].name === p.team[0];
const named = (p, id, R) => own(p, id) ? `<a href="${who(id, R)}">${t(p.team[0])}</a>` : t(p.team[0]);

// страница услуги: R = '../../', S = '../../../'
export function service6(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug], id = faceOf(p);
  const rows = [['К кому', named(p, id, R), t(p.team[1])], p.steps && ['Сначала', t(p.steps[0][0].toLowerCase())], ['Записаться', tel()]].filter(Boolean);
  return `${top({ h1: t(name), lead: t(p.lead), act: t(`Записаться ${to}`), note: urgent(p.urgent), side: slip({ head: 'Приём', id, rows, S, R, cap: !own(p, id) }) })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faq(p.faq, 'Частые вопросы', true)}
  ${zapis(slug)}
  ${book(R, slug)}`;
}

// реабилитация: R = '../', S = '../../'
export function rehab6(R, S) {
  const p = C.PAGES.reabilitaciya, id = faceOf(p);
  const rows = [['С кем', named(p, id, R), t(p.team[1])], ['Где', t(F.rehabPlace), 'участие только добровольное'], ['Записаться', tel()]];
  return `${top({ h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', side: slip({ head: 'Встреча', id, rows, S, R, cap: !own(p, id), foot: 'День встречи назначит администратор по телефону.' }) })}
  ${nine(R, false)}
  ${said(p.when, 'С чем приходят')}
  ${faq(p.faq, 'Частые вопросы', true)}
  ${zapis('reabilitaciya')}
  ${book(R, 'reabilitaciya')}`;
}

// страница человека из команды: R = '../../', S = '../../../'
export function member6(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  const rows = [['Где', t(F.address), 'центр MyLife+'], ['Направление', `<a href="${svc(p.to, R)}">${t(where)}</a>`], ['Записаться', tel()]];
  return `${top({ h1: t(p.name), role: t(p.role), lead: t(p.say), act: t(`Записаться ${to}`), actHref: `${svc(p.to, R)}#zapis`, side: slip({ head: 'Будет рядом', id, rows, S, R: '', foot: '' }) })}
  <section class="v6-sec v6-does" aria-labelledby="does-h">
    <div class="v6-wrap v6-said__in">
      <div class="v6-said__head"><h2 id="does-h">Чем поможет</h2><p>${t('Первый разговор ни к чему не обязывает. Решать, что делать дальше, будете вы.')}</p></div>
      <ul class="v6-does__list">${map(p.does, x => `<li>${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${people(R, id)}`;
}

// общая оболочка страницы: шапка с 112 и «Скрыть сайт», подвал, скрипты
export function shell6({ v, w, R, S, title, desc, body, cal = false, zapisHref = '#zapis' }) {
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
<meta name="theme-color" content="#007a78">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${R}fonts/fira-sans-extra-condensed-cyrillic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v6.css?v=${w}">
</head>
<body>
<header class="v6-top">
  <div class="v6-wrap v6-safe"><p>Экстренная ситуация — <a class="v6-sos" href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div>
  <div class="v6-wrap v6-bar">
    <a class="v6-skip" href="#top">К содержанию</a>
    <a class="v6-logo" href="${R || './'}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v6-nav" aria-label="Разделы">
      <a href="${R}#konsultant">Спросить</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${R}#uslugi">Услуги</a><a href="${R}#lyudi">Команда</a>
    </nav>
    <a class="v6-btn" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
  ${appAd(S)}
  ${place(S)}
</main>
<footer class="v6-foot">
  <div class="v6-wrap v6-foot__in">
    <div><p class="v6-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p><a href="${OSM}" rel="noopener noreferrer">Открыть на карте</a></p></div>
    <div><p>Экстренная ситуация — <a class="v6-sos" href="tel:112">112</a></p><p class="v6-foot__small">${versions(S, R, '6')}</p></div>
  </div>
</footer>
${plaque(S, R, '6')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>${cal ? `\n<script src="${R}cal.js?v=${w}" defer></script>` : ''}
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

// главная для сборки
export const page6 = ({ v, w, now = new Date() }) => shell6({ v, w, R: '', S: '../', cal: true, title: 'MyLife+: помощь при зависимости в Кишинёве', desc: 'Психиатр-нарколог, психолог, терапевт, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре в Кишинёве. Медицинская тайна. Без постановки на учёт.', body: home6(now) });
