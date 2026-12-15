// Версия 9: «Узел». Первый экран — красно-белый шнур в 3D (knot.js на three.js), завязанный в узел; при прокрутке он распутывается.
// Реабилитация — спокойный график девяти месяцев: этапы строками, полосы по месяцам. Остальное — плотные разделы, настоящие фото команды.
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
// Свои классы начинаются с v9-: общий site.js ищет .log, .say, .pad, .msg, .req, .menu по всей странице.
// R — путь до docs/v9/, S — путь до docs/ (там guard.js, site.js и фотографии).
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { appAd, place, versions, plaque, dock, hot } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const OSM = `https://www.openstreetmap.org/search?query=${encodeURIComponent('бульвар Куза-Водэ 1/5, Кишинёв')}`;
const logo = `<svg class="v9-logo__svg" viewBox="0 0 282 100" width="104" height="37" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v9-logo__plus" d="${LOGO.plus}"/></svg>`;
const GO = '<svg class="v9-go" viewBox="0 0 24 12" width="24" height="12" aria-hidden="true"><path d="M1 6h21M17 1.5 22 6l-5 4.5"/></svg>';

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v9: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const [id, p] of Object.entries(C.PEOPLE)) { safe(p.img ?? `team-${id}`); safe(p.to); }
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;

// фотография человека из PEOPLE: имя в alt берём только оттуда; alt="" там, где имя написано рядом
const photo = (id, S, { eager = false, alt = true, sizes = '(max-width: 759px) 46vw, 240px' } = {}) => {
  const p = C.PEOPLE[id], f = p.img ?? `team-${id}`, [w, h] = p.img ? [645, 860] : [395, 690];
  return `<img class="v9-photo" src="${S}img/${f}-300.webp" srcset="${S}img/${f}-300.webp 300w, ${S}img/${f}.webp ${w}w" sizes="${sizes}" alt="${alt ? t(p.name) : ''}" width="${w}" height="${h}"${eager ? '' : ' loading="lazy"'}>`;
};
const faceOf = p => { const f = p?.face ?? p?.team?.[2]; return f ? Object.keys(C.PEOPLE).find(id => (C.PEOPLE[id].img ?? `team-${id}`) === f) : undefined; };
const own = (p, id) => Boolean(id) && C.PEOPLE[id].name === p.team[0];
const named = (p, id, R) => own(p, id) ? `<a href="${who(id, R)}">${t(p.team[0])}</a>` : t(p.team[0]);

const head = (id, h, p = '', cls = '') => `<div class="v9-head${cls}"><h2 id="${id}">${h}</h2>${p ? `<p>${p}</p>` : ''}</div>`;

// чат: общий контракт site.js (form.say > .pad > #say, .wipe, .chips; .route > .log)
const CHIPS = ['Муж пьёт каждый вечер, а я уже не сплю', 'Был секс без презерватива. Я мог заразиться ВИЧ?', 'Был срыв, и стыдно возвращаться. Что делать?', 'Накрывает паника. К кому идти?'];
const chat = () => `<section class="v9-sec v9-ask" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v9-wrap v9-ask__in">
      <div class="v9-ask__side">
        ${head('konsultant-h', 'Спросите <em>без</em> имени и телефона')}
        <p class="v9-ask__lead js-only"><label for="say">О ВИЧ, алкоголе, наркотиках, тревоге, близких. Ответ сформирует ИИ-ассистент на основе материалов центра. Это не консультация врача. Текст остаётся у вас на экране, пока вы сами не согласитесь отправить его нейросети.</label></p>
        <p class="v9-ask__sos">Экстренная ситуация — <a class="v9-sos" href="tel:112">112</a>. Поговорить с человеком: ${tel()}.</p>
      </div>
      <div class="v9-ask__box js-only">
        <form class="say">
          <div class="pad"><textarea id="say" rows="4" maxlength="600" placeholder="Опишите ситуацию своими словами" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><p class="v9-pad__foot"><button type="button" class="link wipe">Стереть</button><button class="v9-btn">Спросить</button></p></div>
          <div class="chips">${CHIPS.map(s => `<button type="button" value="${t(s)}">${t(s)}</button>`).join('')}</div>
        </form>
        <div class="route"><div class="log" aria-live="polite" translate="no"></div></div>
      </div>
      <p class="no-js">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}.</p>
    </div>
  </section>`;

// услуги: три колонки, строки ведут на страницы v9
const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const book = (R, skip = '') => `<section class="v9-sec v9-list" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v9-wrap">
      ${head('uslugi-h', skip ? 'Что ещё есть в центре' : 'Двенадцать направлений, <em>один</em> администратор', `${skip ? 'Если понадобится другой специалист, записывает тот же администратор' : 'Ко всем специалистам записывают по одному номеру'}: ${tel()}.`, ' v9-head--row')}
      <div class="v9-cols">${map(GROUPS, ([g, name]) => `<div class="v9-col"><h3>${name}</h3><ul>${map(Object.keys(SERVICES).filter(s => SERVICES[s][2] === g && s !== skip), s => `<li><a class="v9-row" href="${svc(s, R)}"><span class="v9-row__t">${t(SERVICES[s][0])}</span>${C.PAGES[s]?.say ? `<span class="v9-row__p">${t(C.PAGES[s].say)}</span>` : ''}${GO}</a></li>`)}</ul></div>`)}</div>
    </div>
  </section>`;

// реабилитация: график девяти месяцев. Слева этап и что в нём происходит, справа полоса по месяцам (сетка из 36 недель-четвертей),
// под полосой короткое пояснение. Полосы растут один раз, когда график виден (data-x-grow, общий site.js); без скриптов видны сразу.
// Ниже — опубликованные итоги: 695 крупно, остальные числа рядом
const KIND = ['d', 'a', 'p', 'b', 'r']; // детокс, первые три месяца, три дня дома, ещё три месяца, возвращение
if (C.PATH.length !== KIND.length) throw new Error('v9: этапов реабилитации должно быть пять');
const nine = (R, more = true) => `<section class="v9-sec v9-path" id="put" aria-labelledby="put-h">
    <div class="v9-wrap">
      ${head('put-h', '<em>Девять</em> месяцев в Берёзках', `Реабилитация в терапевтическом сообществе: ${t(F.rehabPlace)}. Программа только добровольная. Так она идёт, месяц за месяцем.`, ' v9-head--row')}
      <div class="v9-plan" data-x-grow>
        <ol class="v9-plan__months" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<li>${i + 1}<span> мес.</span></li>`).join('')}</ol>
        <ol class="v9-plan__rows">${map(C.PATH, ([title, short, when, text], i) => `<li class="v9-plan__row">
          <div class="v9-plan__name"><p class="v9-plan__when">${t(when)}</p><h3>${t(title)}</h3><p>${t(text)}</p></div>
          <div class="v9-plan__lane"><div class="v9-plan__track" aria-hidden="true"><span class="v9-plan__bar v9-plan__bar--${KIND[i]}"></span></div><p class="v9-plan__note">${t(short)}</p></div>
        </li>`)}</ol>
      </div>
      <div class="v9-sum">
        <p class="v9-sum__cap">Итоги, которые опубликовала организация</p>
        <p class="v9-sum__big"><b class="x-count">695</b><span>человек завершили программу реабилитации</span></p>
        <ul class="v9-sum__list">${map(C.AFTER, ([n, s]) => `<li><b class="x-count">${t(n)}</b><span>${t(s)}</span></li>`)}</ul>
      </div>
      ${more ? `<p class="v9-more"><a class="v9-link" href="${R}reabilitaciya/">Как устроена программа и как на неё попасть</a></p>` : ''}
    </div>
  </section>`;

// команда: настоящие фотографии
const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const people = (R, S, skip = '') => `<section class="v9-sec v9-team" id="lyudi" aria-labelledby="lyudi-h">
    <div class="v9-wrap">
      ${head('lyudi-h', skip ? 'Вся <em>команда</em>' : 'Команда <em>центра</em>', 'Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.', ' v9-head--row')}
      <ul class="v9-faces">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li><a class="v9-face" href="${who(id, R)}"><span class="v9-face__img">${photo(id, S, { alt: false })}</span><span class="v9-face__n">${t(p.name)}</span><span class="v9-face__r">${t(p.role)}</span></a></li>`; })}</ul>
    </div>
  </section>`;

const faq = (list, h = 'Что обычно спрашивают') => `<section class="v9-sec v9-faq" aria-labelledby="faq-h">
    <div class="v9-wrap v9-split">
      ${head('faq-h', h, `Не нашли свой вопрос? Позвоните ${tel()}.`)}
      <div class="v9-faq__list">${map(list, ([q, a]) => `<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`)}</div>
    </div>
  </section>`;

const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = (pick = '') => `<section class="v9-sec v9-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v9-wrap v9-split">
      ${head('zapis-h', 'Записаться на <em>консультацию</em>', 'Оставьте телефон, администратор перезвонит и предложит день. Можно назвать только имя или псевдоним.')}
      <form class="req v9-form" autocomplete="off">
        <div class="js-only v9-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно только имя или псевдоним"></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <button class="v9-btn v9-btn--big">Записаться на консультацию</button>
          <p class="x-privacy">Номер нужен только для обратного звонка.</p>
        </div>
        <p class="v9-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

const said = (list, h) => `<section class="v9-sec v9-said" aria-labelledby="said-h">
    <div class="v9-wrap v9-split">
      ${head('said-h', h, 'Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.')}
      <ul class="v9-quotes">${map(list, x => `<li>${t(x.replace(/«/g, '„').replace(/»/g, '“'))}</li>`)}</ul>
    </div>
  </section>`;

const steps = list => `<section class="v9-sec v9-steps" aria-labelledby="steps-h">
    <div class="v9-wrap v9-split">
      ${head('steps-h', 'Как это <em>проходит</em>', 'Без вашего согласия ничего не начнётся.')}
      <ol class="v9-steps__list">${map(list, ([a, b], i) => `<li><span class="v9-steps__n" aria-hidden="true">${i + 1}</span><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;

const urgent = u => u ? `<p class="v9-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';

// карточка справа на внутренних страницах: большое фото, если в строке «к кому» именно этот человек, и строки записи
const card = ({ id, S, R, rows, cap = false }) => `<div class="v9-card${id ? '' : ' v9-card--bare'}">
        ${id ? `<figure class="v9-card__face">${photo(id, S, { eager: true, sizes: '(max-width: 759px) 90vw, 360px' })}${cap ? `<figcaption><a href="${who(id, R)}">${t(C.PEOPLE[id].name)}</a></figcaption>` : ''}</figure>` : ''}
        <dl class="v9-card__rows">${rows.map(([k, v, small]) => `<div><dt>${k}</dt><dd>${v}${small ? `<small>${small}</small>` : ''}</dd></div>`).join('')}</dl>
      </div>`;

const top = ({ h1, lead, act, actHref = '#zapis', side, role = '', note = '' }) => `<section class="v9-sub" aria-labelledby="h">
    <div class="v9-wrap v9-sub__in">
      <div class="v9-sub__text" data-enter>
        <h1 id="h">${h1}</h1>${role ? `\n        <p class="v9-role">${role}</p>` : ''}
        <p class="v9-lead">${lead}</p>${note}
        <p class="v9-acts"><a class="v9-btn v9-btn--big" href="${actHref}">${act}</a>${tel('v9-tel')}</p>
      </div>
      ${side}
    </div>
  </section>`;

// главная версии 9: первый экран со шнуром, ниже обычные разделы
export const home9 = (R = '', S = '../') => `<section class="v9-hero" aria-labelledby="h">
    <div class="v9-stage">
      <div class="v9-knot"><canvas aria-hidden="true"></canvas></div>
      <div class="v9-wrap v9-rail" aria-hidden="true"><ol class="v9-steps"><li class="is-on">Детокс</li><li>Реабилитация</li><li>Возвращение</li></ol><span class="v9-prog"><i></i></span></div>
      <p class="v9-hint" aria-hidden="true">Прокрутите</p>
      <div class="v9-wrap v9-hero__in" data-enter>
        <h1 id="h">Узел зависимости можно <em>развязать</em></h1>
        <p class="v9-lead">Психиатр-нарколог, психолог, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре в Кишинёве. Медицинская тайна. Без постановки на учёт.</p>
        <p class="v9-fact">695 человек завершили программу реабилитации (с 2005 года, данные «Позитивной инициативы»).</p>
        <p class="v9-acts"><a class="v9-btn v9-btn--big" href="#zapis">Записаться на консультацию</a>${tel('v9-tel')}</p>
      </div>
    </div>
  </section>
  <section class="v9-sec v9-hot" aria-labelledby="hot-h">
    <div class="v9-wrap">${head('hot-h', 'С чего <em>начать</em>')}${hot(x => svc(x, R))}</div>
  </section>
  ${book(R)}
  ${chat()}
  ${nine(R)}
  ${people(R, S)}
  ${faq(C.FAQ)}
  ${zapis()}`;

// страница услуги: R = '../../', S = '../../../'
export function service9(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug], id = faceOf(p);
  const rows = [['К кому', named(p, id, R), t(p.team[1])], p.steps && ['Сначала', t(p.steps[0][0])], ['Записаться', tel()]].filter(Boolean);
  return `${top({ h1: t(name), lead: t(p.lead), act: t(`Записаться ${to}`), note: urgent(p.urgent), side: card({ id, S, R, rows, cap: id && !own(p, id) }) })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faq(p.faq, 'Частые вопросы')}
  ${zapis(slug)}
  ${book(R, slug)}`;
}

// реабилитация: R = '../', S = '../../'
export function rehab9(R, S) {
  const p = C.PAGES.reabilitaciya, id = faceOf(p);
  const rows = [['С кем', named(p, id, R), t(p.team[1])], ['Где', t(F.rehabPlace), 'участие только добровольное'], ['Записаться', tel()]];
  return `${top({ h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', side: card({ id, S, R, rows, cap: id && !own(p, id) }) })}
  ${nine(R, false)}
  ${said(p.when, 'С чем приходят')}
  ${faq(p.faq, 'Частые вопросы')}
  ${zapis('reabilitaciya')}
  ${book(R, 'reabilitaciya')}`;
}

// страница человека: R = '../../', S = '../../../'
export function member9(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  const rows = [['Где', t(F.address), 'центр MyLife+'], ['Направление', `<a href="${svc(p.to, R)}">${t(where)}</a>`], ['Записаться', tel()]];
  return `${top({ h1: t(p.name), role: t(p.role), lead: t(p.say), act: t(`Записаться ${to}`), actHref: `${svc(p.to, R)}#zapis`, side: card({ id, S, R, rows }) })}
  <section class="v9-sec v9-does" aria-labelledby="does-h">
    <div class="v9-wrap v9-split">
      ${head('does-h', 'Чем <em>поможет</em>', 'Первый разговор ни к чему не обязывает. Решать, что делать дальше, будете вы.')}
      <ul class="v9-quotes v9-quotes--plain">${map(p.does, x => `<li>${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${people(R, S, id)}`;
}

// оболочка: 112 и «Скрыть сайт» первыми, подвал, скрипты. knot.js — только на главной
export function shell9({ v, w, R, S, title, desc, body, zapisHref = '#zapis' }) {
  const knot = body.includes('class="v9-knot"');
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
<meta name="theme-color" content="#f4f1ea">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${R}fonts/literata-cyrillic-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v9.css?v=${w}">
</head>
<body>
<header class="v9-top">
  <div class="v9-wrap v9-safe"><p>Экстренная ситуация — <a class="v9-sos" href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div>
  <div class="v9-wrap v9-bar">
    <a class="v9-skip" href="#top">К содержанию</a>
    <a class="v9-logo" href="${R || './'}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v9-nav" aria-label="Разделы">
      <a href="${R}#konsultant">Спросить</a><a href="${R}#uslugi">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${R}#lyudi">Команда</a>
    </nav>
    <a class="v9-btn" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
  ${appAd(S)}
  ${place(S, 'map-cuza-paper')}
</main>
<footer class="v9-foot">
  <div class="v9-wrap v9-foot__in">
    <div><p class="v9-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p><a href="${OSM}" rel="noopener noreferrer">Открыть на карте</a></p></div>
    <div><p>Экстренная ситуация — <a class="v9-sos" href="tel:112">112</a></p><p class="v9-foot__small">${versions(S, R, '9')}</p><p class="v9-foot__small">3D: three.js (MIT). Шрифты Literata и Commissioner (OFL).</p></div>
  </div>
</footer>
${plaque(S, R, '9')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>${knot ? `\n<script type="module" src="${R}knot.js?v=${w}"></script>` : ''}
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

export const page9 = ({ v, w }) => shell9({ v, w, R: '', S: '../', title: 'MyLife+: помощь при зависимости в Кишинёве', desc: 'Психиатр-нарколог, психолог, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре в Кишинёве. Программу реабилитации прошли 695 человек.', body: home9('', '../') });
