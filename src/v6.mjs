// Версия 6: страница-календарь. «Трезвость считают по дням. Первый — сегодня».
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
// Классы календаря начинаются с v6-: общий site.js ищет .log, .say, .pad, .msg, .day, .cross, .run, .menu по всей странице.
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const OSM = `https://www.openstreetmap.org/search?query=${encodeURIComponent('бульвар Куза-Водэ 1/5, Кишинёв')}`;
const logo = `<svg class="v6-logo__svg" viewBox="0 0 282 100" width="104" height="37" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v6-logo__plus" d="${LOGO.plus}"/></svg>`;

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// Лист месяца на день сборки. cal.js пересобирает его на месяц посетителя и отмечает «сегодня».
function sheet(now) {
  const y = now.getFullYear(), m = now.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(''), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push('');
  return `<div class="v6-sheet" id="v6-sheet" aria-labelledby="v6-month">
        <div class="v6-sheet__head"><p class="v6-sheet__month" id="v6-month">${MONTHS[m]}</p><p class="v6-sheet__year" id="v6-year">${y}</p></div>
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

const nine = () => `<section class="v6-sec v6-path" id="put" aria-labelledby="put-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="put-h">Девять месяцев в Берёзках</h2><p>Реабилитация в терапевтическом сообществе: ${t(F.rehabPlace)}. Программа только добровольная. Девять листков ниже — это вся программа, неделя за неделей.</p></div>
      <ol class="v6-months" aria-hidden="true">${NINE.map((weeks, i) => `<li class="v6-mini"><span class="v6-mini__n">${i + 1}</span><span class="v6-mini__g">${weeks.map(w => [...w].map(k => `<i class="v6-k v6-k--${k}"></i>`).join('')).join('')}</span></li>`).join('')}</ol>
      <ul class="v6-key" aria-hidden="true">${KEY.map(([k, n]) => `<li><i class="v6-k v6-k--${k}"></i>${n}</li>`).join('')}</ul>
      <ol class="v6-stages">${map(C.PATH, ([title, , when, text]) => `<li><h3>${t(title)}</h3><p class="v6-stages__when">${t(when.toLowerCase())}</p><p>${t(text)}</p></li>`)}</ol>
      <div class="v6-tally">
        <h3 class="v6-tally__cap">Итоги, которые опубликовала организация</h3>
        <ul class="v6-tally__list">${map([['695', 'прошли этот путь'], ...C.AFTER], ([n, s]) => `<li><span>${t(s[0].toUpperCase() + s.slice(1))}</span><i class="v6-dots" aria-hidden="true"></i><b>${t(n)}</b></li>`)}</ul>
      </div>
      <p class="v6-more"><a class="v6-link" href="../reabilitaciya/">Как устроена программа и как на неё попасть</a></p>
    </div>
  </section>`;

const CHIPS = ['Был секс без презерватива. Я мог заразиться ВИЧ?', 'Муж пьёт каждый вечер, а я уже не сплю', 'Накрывает паника. К кому идти?'];
const chat = () => `<section class="v6-sec v6-notes" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="konsultant-h">Заметки: спросите то, о чём неловко спросить вслух</h2><p class="js-only"><label for="say">О ВИЧ, алкоголе, наркотиках, тревоге, близких. Отвечает нейросеть, без осуждения. Текст остаётся у вас на экране, пока вы сами не согласитесь отправить его нейросети.</label></p></div>
      <div class="v6-notes__grid js-only">
        <form class="say">
          <div class="pad"><textarea id="say" rows="5" maxlength="600" placeholder="Был срыв, и стыдно возвращаться. Что делать?" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><p class="pad-foot"><button type="button" class="link wipe">Стереть</button><button class="v6-btn">Спросить</button></p></div>
          <div class="chips">${CHIPS.map(s => `<button type="button" value="${s}">${t(s)}</button>`).join('')}</div>
          <p class="v6-notes__sos">Если опасно прямо сейчас, звоните <a href="tel:112">112</a>. Поговорить с человеком: ${tel()}</p>
        </form>
        <div class="route"><div class="log" aria-live="polite" translate="no"></div></div>
      </div>
      <p class="no-js">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}.</p>
    </div>
  </section>`;

const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const ARROW = '<svg class="v6-dir__go" viewBox="0 0 32 16" width="32" height="16" aria-hidden="true"><path d="M2 8.5 C 10 7.6, 19 8.4, 28 8"/><path d="M21 2.5 C 24 5, 26.5 6.8, 29 8 C 26 9.6, 23.6 11.4, 21.5 13.8"/></svg>';
const at = s => s === 'reabilitaciya' ? '../reabilitaciya/' : `../uslugi/${s}/`;
const book = () => `<section class="v6-sec v6-book" aria-labelledby="uslugi-h" id="uslugi">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="uslugi-h">Полезные телефоны и адреса</h2><p>Всё, что есть в центре. Ко всем специалистам записывает один администратор.</p></div>
      <div class="v6-sheet v6-dirsheet"><div class="v6-sheet__head"><p class="v6-dirsheet__t">Запись к любому специалисту</p>${tel('v6-dirsheet__tel')}</div>
      <div class="v6-dir">${map(GROUPS, ([g, name]) => `<div class="v6-dir__col"><h3>${name}</h3><ul>${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([slug, [title]]) => `<li><a class="v6-dir__row" href="${at(slug)}"><span class="v6-dir__name">${t(title)}</span><span class="v6-dir__dots" aria-hidden="true"></span>${ARROW}</a>${C.PAGES[slug]?.say ? `<p>${t(C.PAGES[slug].say)}</p>` : ''}</li>`)}</ul></div>`)}</div></div>
    </div>
  </section>`;

const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const people = () => `<section class="v6-sec v6-people" id="lyudi" aria-labelledby="lyudi-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="lyudi-h">Кто будет рядом</h2><p>Врачи, равные консультанты, которые сами прошли путь восстановления, и социальные работники.</p></div>
      <ul class="v6-names">${map(ORDER, id => { const p = C.PEOPLE[id]; return `<li><a href="../komanda/${id}/"><span class="v6-names__who">${t(p.name)}</span><span class="v6-names__role">${t(p.role)}</span></a><p>${t(p.say)}</p></li>`; })}</ul>
    </div>
  </section>`;

const faq = () => `<section class="v6-sec v6-faq" aria-labelledby="faq-h">
    <div class="v6-wrap">
      <div class="v6-sec__head"><h2 id="faq-h">Что обычно спрашивают</h2></div>
      <div class="v6-faq__list">${map(C.FAQ, ([q, a]) => `<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`)}</div>
    </div>
  </section>`;

const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = () => `<section class="v6-sec v6-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v6-wrap v6-zapis__in">
      <div class="v6-sec__head"><h2 id="zapis-h">Записать в календарь</h2><p>Оставьте телефон, администратор перезвонит и предложит день. Имя можно любое.</p></div>
      <form class="req v6-form" autocomplete="off">
        <div class="js-only v6-form__fields">
          <label>Имя<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно любое"></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="060 000 000"></label>
          <label>К кому<select name="s"><option value="">Подскажите</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}">${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <button class="v6-btn">Оставить заявку</button>
        </div>
        <p class="v6-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

const body = now => `<section class="v6-hero" aria-labelledby="h">
    <div class="v6-wrap v6-hero__in">
      <div class="v6-hero__text">
        <h1 id="h">Трезвость считают по дням. Первый — сегодня</h1>
        <p class="v6-lead">Психиатр-нарколог, психолог, терапевт и гепатолог, тесты на ВИЧ и гепатиты, детокс, дневной стационар и реабилитация. Один центр в Кишинёве, без морали и без постановки на учёт.</p>
        <p class="v6-acts"><a class="v6-btn v6-btn--big" href="#zapis">Записаться на приём</a>${tel('v6-tel')}</p>
      </div>
      ${sheet(now)}
    </div>
  </section>
  ${chat()}
  ${nine()}
  ${book()}
  ${people()}
  ${faq()}
  ${zapis()}`;

export function page6({ v, w, now = new Date() }) {
  const main = body(now);
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp(main.includes('id="konsultant"'))}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>MyLife+: помощь при зависимости в Кишинёве</title>
<meta name="description" content="Психиатр-нарколог, психолог, терапевт, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре в Кишинёве. Без осуждения и постановки на учёт.">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#007a78">
<link rel="icon" href="../img/favicon.svg" type="image/svg+xml">
<script src="../guard.js"></script>
<script src="head.js?v=${w}"></script>
<link rel="preload" href="fonts/fira-sans-extra-condensed-cyrillic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="v6.css?v=${w}">
</head>
<body>
<header class="v6-top">
  <div class="v6-wrap v6-safe"><p>Опасно<span> прямо сейчас</span>? Звоните <a class="v6-sos" href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. История браузера не стирается.">Скрыть сайт</a></div>
  <div class="v6-wrap v6-bar">
    <a class="v6-skip" href="#top">К содержанию</a>
    <a class="v6-logo" href="../" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v6-nav" aria-label="Разделы">
      <a href="#konsultant">Спросить</a><a href="#put">Реабилитация</a><a href="#uslugi">Услуги</a><a href="#lyudi">Команда</a>
    </nav>
    <a class="v6-btn" href="#zapis">Записаться</a>
  </div>
</header>
<main id="top">
  ${main}
</main>
<footer class="v6-foot">
  <div class="v6-wrap v6-foot__in">
    <div><p class="v6-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p><a href="${OSM}" rel="noopener noreferrer">Открыть на карте</a></p></div>
    <div><p>Опасно прямо сейчас? Звоните <a class="v6-sos" href="tel:112">112</a></p><p class="v6-foot__small">Тестовый сайт: <a href="../v3/">версия 3</a> · <a href="../">версия 4</a> · <a href="../v5/">версия 5</a> · <span aria-current="page">версия 6</span></p></div>
  </div>
</footer>
<script src="../site.js?v=${v}" defer></script>
<script src="cal.js?v=${w}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}
