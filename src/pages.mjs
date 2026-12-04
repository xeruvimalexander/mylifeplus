// Шаблоны страниц. Обычный HTML: всё важное читается и без скриптов.
import { FACTS as F, SERVICES } from './js/facts.js';
import { AI } from './js/ai.js';
import { CHECKS } from './js/checks-data.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const LOGO = { word: 'M0 82V57.6C0 47.2 7 40.2 17.4 40.2C23.2 40.2 27.9 42.9 30.9 47.7C33.9 42.9 38.7 40.2 44.6 40.2C55 40.2 62 47.2 62 57.6V82H51.3V58C51.3 53.2 48.4 50.2 43.8 50.2C39.2 50.2 36.2 53.2 36.2 58V82H25.8V58C25.8 53.2 22.8 50.2 18.2 50.2C13.6 50.2 10.6 53.2 10.6 58V82ZM65.1 41.5H77.8L88.8 69.6L99.6 41.5H111.3L92.6 86C88.6 95.4 83.3 100 75.4 100H71V90.2H74.6C79 90.2 81.4 87.6 83.5 81.8ZM127.6 20H138.2V66C138.2 71 140.6 73.2 145 73.2H148.1V82C146.6 82.3 145 82.5 143.4 82.5C133.6 82.5 127.6 76.4 127.6 66.4ZM155.6 41.5H166.2V82H155.6ZM154.4 27.2A6.4 6.4 0 1 0 167.2 27.2A6.4 6.4 0 1 0 154.4 27.2ZM177.8 82V36.4C177.8 25.4 184.4 19 195.2 19C198 19 200.8 19.2 203.2 19.8V29H194.2C190.2 29 188.2 31.2 188.2 35.4V41.5H199.2V51.2H188.2V82ZM239.2 77.9C235.2 81 229.8 83 223.6 83C210.6 83 201.8 74.2 201.8 61.6C201.8 49.2 210.4 40.2 222.8 40.2C235 40.2 243 48.8 243 60.8C243 62.3 242.8 63.7 242.4 65H212.5C213.5 70.8 218 74.5 224.6 74.5C228.8 74.5 232.6 73.6 235.6 71.8ZM212.3 58.2H232.4C231.9 52.6 228.2 49 222.6 49C217 49 213 52.8 212.3 58.2Z', plus: 'M252.6 0H263.2V13.4H252.6ZM235.2 19H263.2V45.6H252.6V29H235.2ZM268.9 19H282V29H268.9Z' };
export const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="232 -4 53 53"><path fill="#e62832" d="${LOGO.plus}"/></svg>`;
const logo = `<svg viewBox="0 0 282 100" width="113" height="40" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="plus" d="${LOGO.plus}"/></svg>`;

// сеть открыта только там, где есть чат, и только до одного адреса
const csp = chat => `default-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src ${chat && AI.url ? AI.url : "'none'"}; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'`;
const NAV = ['proverka', 'Проверить себя'], REST = [['uslugi', 'Врачи и услуги'], ['reabilitaciya', 'Реабилитация'], ['komanda', 'Команда'], ['konsultant', 'Спросить'], ['kontakty', 'Контакты']];
const tel = (cls = 'btn', text = F.phone) => `<a class="${cls}" href="tel:${F.tel}">${text}</a>`;
const ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
const STORES = [['https://apps.apple.com/md/app/mylife/id6479359654', 'app-store', 'Загрузить в App Store'], ['https://play.google.com/store/apps/details?id=md.com.patientcabinetsi', 'google-play', 'Скачать в Google Play']];
const stores = root => `<p class="stores">${map(STORES, ([u, i, n]) => `<a href="${u}" rel="noopener noreferrer"><img src="${root}img/${i}-ru.svg" alt="${n}" width="156" height="47" loading="lazy"></a>`)}</p>`;
const qr = root => `<img class="qr" src="${root}img/app-qr.svg" alt="QR-код приложения MyLife+" width="180" height="180" loading="lazy">`;
const get = root => `<div class="get">${qr(root)}<div><p>${t('Наведите камеру или скачайте')}</p>${stores(root)}</div></div>`;
const where = (s, root) => `${root}${s === 'reabilitaciya' ? '' : 'uslugi/'}${s}/`;

export function layout({ root, home, title, desc, body, v, site, ver = 0 }) {
  const links = map([...(ver ? [NAV] : []), ...REST], ([id, n]) => `<a href="${home}#${id}">${n}</a>`), zapis = `${body.includes('id="zapis"') ? '' : home}#zapis`;
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp(body.includes('id="konsultant"'))}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t(title)}</title>
<meta name="description" content="${t(desc)}">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${t(title)}">
<meta property="og:description" content="${t(desc)}">
<meta property="og:image" content="${site}img/og.jpg">
<link rel="icon" href="${root}img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}fonts/head-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}site.css?v=${v}">
${ver === 5 ? `<link rel="stylesheet" href="${root}five.css?v=${v}">\n` : ''}<script src="${root}guard.js?v=${v}"></script>
<script src="${root}site.js?v=${v}" defer></script>
</head>
<body>
<a class="skip" href="#main">К содержанию</a>
<aside class="bar" aria-label="Важно"><span>Опасно прямо сейчас? Звоните <a href="tel:112">112</a></span><span class="vers">Тестовый сайт: <a href="${root}v3/"${ver === 3 ? ' aria-current="page"' : ''}><em>версия </em>3<span>, рассвет</span></a> <a href="${root || './'}"${ver === 4 ? ' aria-current="page"' : ''}><em>версия </em>4<span>, плюс</span></a> <a href="${root}v5/"${ver === 5 ? ' aria-current="page"' : ''}><em>версия </em>5<span>, на выбор</span></a></span></aside>
<header class="top">
<a class="logo" href="${home || './'}" aria-label="MyLife+, на главную">${logo}</a>
<nav class="nav" aria-label="Разделы">${links}</nav>
<a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. История браузера не стирается.">Скрыть<span> сайт</span></a>
${tel('tel', ICON + F.phone)}
<a class="btn s" href="${zapis}">Записаться</a>
<details class="menu"><summary>Меню</summary><nav aria-label="Меню">${links}<a class="btn" href="${zapis}">Записаться</a><p>«Скрыть сайт» откроет прогноз погоды. История браузера при этом не стирается.</p></nav></details>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
<div><h2>Срочная помощь</h2><ul class="sos">
<li><a href="tel:112">112</a> <span>если есть угроза жизни</span></li>
<li><a href="tel:116111">116 111</a> <span>детям и подросткам, бесплатно и круглосуточно</span></li>
<li><a href="tel:080088008">0 8008 8008</a> <span>женщинам, если дома небезопасно, круглосуточно</span></li>
<li><a href="tel:080011111">0 800 11 111</a> <span>о ВИЧ, бесплатно и анонимно</span></li>
<li><a href="https://www.pentruviata.md/" rel="noopener noreferrer">pentruviata.md</a> <span>если легче написать, чем говорить</span></li></ul></div>
<div class="foot-app"><h2>Приложение MyLife+</h2><div>${qr(root)}${stores(root)}</div></div>
<div><p>MyLife+, центр интегрированной помощи. Часть общественной организации «Позитивная инициатива».</p>
<p>Это тестовая версия: заявки с неё не отправляются. Вопрос из чата уходит нейросети, только если вы согласились. Информация на сайте не заменяет приём врача.</p></div>
</footer>
</body>
</html>
`;
}

const faq = list => `<div class="faq">${map(list, ([q, a]) => `<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`)}</div>`;
// Знак «можно нажать»: красный круг с плюсом. Больше нигде не используется.
const GO = '<i class="go" aria-hidden="true"></i>';
const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const inGroup = g => Object.entries(SERVICES).filter(([, s]) => s[2] === g);

// Заявка. В тестовой версии никуда не уходит: куда её отправлять, решат позже.
const form = (slug = '', title = 'Оставить заявку') => `<form class="req" data-service="${slug}" autocomplete="off">
<h2>${title}</h2>
<div class="js-only">
<label>Имя<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно любое"></label>
<label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="060 000 000"></label>
${slug ? '' : `<label>К кому<select name="s"><option value="">Подскажите</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(inGroup(g), ([s, [x]]) => `<option value="${s}">${t(x)}</option>`)}</optgroup>`)}</select></label>`}
<label>Когда удобно<select name="w">${map(['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'], x => `<option>${x}</option>`)}</select></label>
<button class="btn">Оставить заявку</button></div>
<p class="small" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
<p class="hot">Горячая линия ${tel('', F.phone)}</p>
</form>`;

// Реклама приложения: день с телефоном
const app = root => `<section class="app wrap" id="prilozhenie">
<div class="app-card p2" data-s="0"><img src="${root}img/rassvet-2400.webp" alt="" width="2400" height="1600" loading="lazy"><div><h2>${t('Врач на расстоянии сообщения')}</h2><p class="lead">${t('Приложение MyLife+ напомнит про приём и лекарство и передаст ответ специалиста.')}</p>${get(root)}</div>
<div class="lock" aria-hidden="true"><b>08:00</b><ul>${map(C.NOTES, ([i, h, a, b]) => `<li><svg viewBox="0 0 24 24"><path d="${C.ICONS[i]}"/></svg><span><b>${t(a)}</b>${t(b)}</span><time>${h}</time></li>`)}</ul></div></div>
</section>`;

const face = (id, p, root) => `<img src="${root}img/${p.img ?? `team-${id}`}.webp" alt="" width="${p.img ? 645 : 395}" height="${p.img ? 860 : 690}" loading="lazy">`;
const person = (id, root, tag = 'h2') => { const p = C.PEOPLE[id]; return `<div class="per">${face(id, p, root)}<div><${tag}>${t(p.name)}</${tag}><p class="role">${t(p.role)}</p><p class="lead">${t(p.say)}</p><ul class="ticks">${map(p.does, x => `<li>${t(x)}</li>`)}</ul><p class="acts"><a class="btn" href="${where(p.to, root)}#zapis">Записаться ${SERVICES[p.to][1]}</a>${tel('btn l')}</p></div></div>`; };

// Остальные услуги: что есть в центре кроме врачей
const LINE = [
  ['Осмотр', [['ЭКГ'], ['Давление'], ['Пульсометрия'], ['Глюкометрия', 'сахар в крови'], ['Медицинский триаж', 'насколько срочно нужен врач']]],
  ['Анализы', [['Экспресс-тесты', 'ВИЧ, сифилис, гепатиты B и C'], ['Общий анализ крови'], ['Биохимический анализ крови']]],
  ['Лечение', [['Дневной стационар'], ['Детокс'], ['Капельницы']]],
  ['Поддержка', [['Консультирование'], ['Реабилитация']]],
];

// Первый экран третьей версии: рассвет, одна мысль и три спокойных входа
const DAWN = root => `<section class="dawn">
<picture><source media="(max-width:699px)" srcset="${root}img/rassvet-tel.webp" width="1000" height="1444"><img src="${root}img/rassvet-2400.webp" alt="" width="2400" height="1600" fetchpriority="high"></picture><canvas aria-hidden="true"></canvas>
<div class="dawn-tx"><h1>${t('Можно не справляться в одиночку')}</h1>
<p>${t('Врачи, психологи и реабилитация в Кишинёве. Без осуждения и постановки на учёт.')}</p>
<p class="acts"><a class="btn" href="#zapis">Записаться</a>${tel('btn w')}</p></div>
<ul>${map(C.STARTS, ([a, b]) => `<li><a href="#proverka"><b>${t(a)}</b><span>${t(b)}</span>${GO}</a></li>`)}</ul>
</section>`;

const PEOPLE_POP = root => `${map(Object.keys(C.PEOPLE), id => `<template id="p-${id}">${person(id, root)}</template>`)}<dialog class="who-box" aria-label="О специалисте"></dialog>`;
const PEOPLE_BOX = root => `<ul class="faces">${map(Object.entries(C.PEOPLE), ([id, p]) => `<li><a href="${root}komanda/${id}/" data-person="${id}">${face(id, p, root)}${GO}<b>${t(p.name)}</b><span>${t(p.role)}</span></a></li>`)}</ul>
${PEOPLE_POP(root)}`;
const CHAT = () => `<section class="consult" id="konsultant">
<div class="wrap">
<div class="consult-head"><h2>${t('Спросите то, о чём неловко спросить вслух')}</h2>
<p class="lead js-only"><label for="say">${t('О ВИЧ, алкоголе, наркотиках, тревоге, близких. Отвечает нейросеть, без имени и без осуждения.')}</label></p></div>
<div class="consult-grid js-only">
<form class="say">
<div class="pad"><textarea id="say" rows="3" maxlength="600" placeholder="Был секс без презерватива. Я мог заразиться?" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><p class="pad-foot"><button type="button" class="link wipe">Стереть</button><button class="btn">Спросить</button></p></div>
<div class="chips">${map(['Был секс без презерватива. Я мог заразиться ВИЧ?', 'Муж пьёт каждый вечер, а я уже не сплю', 'Накрывает паника. К кому идти?'], s => `<button type="button" value="${s}">${s}</button>`)}</div>
<p class="small always">Если опасно прямо сейчас, звоните <a href="tel:112">112</a>. Поговорить с человеком: ${tel('')}</p>
</form>
<div class="route"><div class="log" aria-live="polite" translate="no"></div></div>
</div>
<p class="no-js">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel('')}.</p>
</div></section>`;
const CONTACTS = () => `<address id="kontakty">
<p class="line"><b>Горячая линия</b>${tel('phone')}</p>
<p><b>Регистратура</b><a href="tel:${F.deskTel}">${F.desk}</a></p>
<p><b>Адрес</b><a href="https://www.openstreetmap.org/search?query=bulevardul%20Cuza%20Vod%C4%83%201%2F5%20Chi%C8%99in%C4%83u" rel="noopener noreferrer">${t(F.address)}</a></p>
<p><b>Часы приёма</b>${F.hours}</p>
<p><b>Почта</b><a href="mailto:${F.mail}">${F.mail}</a></p>
<p><b>Мы в сети</b><a href="https://www.facebook.com/mylifeplus.MD" rel="noopener noreferrer">Facebook</a> <a href="https://www.instagram.com/mylife.moldova" rel="noopener noreferrer">Instagram</a></p>
</address>`;

// ===== Общие блоки обеих версий =====
const SIGN = `<svg class="sign" viewBox="232 -4 53 53" aria-hidden="true"><path d="${LOGO.plus}"/></svg>`;
const pic = (n, root, sizes, cls = '') => { const [f, w, h] = C.PICS[n]; return `<img${cls} src="${root}img/${f}-1600.webp" srcset="${root}img/${f}-800.webp 800w, ${root}img/${f}-1600.webp 1600w" sizes="${sizes}" alt="" width="${w}" height="${h}">`; };
const plusHead = (text, lead = '') => `<div class="plus-head"><h2>${SIGN}${t(text)}</h2>${lead ? `<p class="lead">${t(lead)}</p>` : ''}</div>`;

// Опрос: вопрос, который человек уже задавал себе сам, и одна кнопка
const POLL = () => `<section class="checks q4" id="proverka"><div class="wrap">
${plusHead('Узнайте своё состояние за пару минут', 'Вопросы, которыми пользуются врачи. Ответы остаются на вашем экране.')}
<div class="tiles q4-box js-only"><div class="q4-in">
<p class="q4-ask">Когда вы в\u00a0последний раз <span class="q4-roll">${map(C.LAST, (x, i) => `<b${i ? ' aria-hidden="true"' : ' class="on"'}>${t(x)}</b>`)}</span></p>
<p class="q4-line" aria-hidden="true"><i></i><span>Сегодня</span><span>Давно</span><span>Уже не\u00a0помню</span></p>
<button type="button" class="btn q4-go">Начать опрос</button></div>
<div class="quiz" role="region" aria-label="Проверка" translate="no" hidden></div></div>
<p class="no-js">Опрос работает с включёнными скриптами. Можно сразу позвонить: ${tel('')}.</p>
</div></section>`;

// Статистика реабилитации: лестница из пяти шагов и бегущие числа
const num = ([n, x]) => `<b class="run">${n}</b> <span>${t(x)}</span>`;
const STATS = root => `<section class="stats" id="reabilitaciya">
<div class="st-a wrap"><h2>${t('Девять месяцев до новой жизни')}</h2>
<div class="st-road"><ol>${map(C.PATH, ([a, b]) => `<li><b>${t(a)}</b> ${t(b)}</li>`)}</ol><p class="st-n"><b class="run">695</b> <span>${t('человек уже прошли этот путь')}</span></p></div>
<ul class="st-row">${map(C.AFTER, x => `<li>${num(x)}</li>`)}</ul></div>
<p class="st-end wrap"><a class="btn" href="${root}reabilitaciya/">Как проходит реабилитация</a><span class="src">${t('С 2005 года, данные организации «Позитивная инициатива», positivepeople.md')}</span></p>
</section>`;

const CROSS = root => `<section class="cross" aria-labelledby="vse">
<div class="cross-pic">${pic('sea', root, '100vw')}<h2 id="vse">${SIGN} ${t('Всё нужное в одном месте')}</h2></div>
${map(LINE, ([n, list]) => `<div class="q"><h3>${n}</h3><ul>${map(list, ([a, x]) => `<li>${t(a)}${x ? ` <span>${t(x)}</span>` : ''}</li>`)}</ul></div>`)}
</section>`;
// Версия 3: «Всё нужное в одном месте» на тему рассвета, два оформления на выбор, услуги одни и те же
const DAY = root => `<section class="day" data-v="1" aria-labelledby="vse">
<p class="pick wrap js-only" role="group" aria-label="Варианты блока">Вариант ${map([1, 2], n => `<button type="button" value="${n}" aria-pressed="${n === 1}">${n}</button>`)}</p>
<picture><source media="(max-width:699px)" srcset="${root}img/bereg-1000.webp 1000w, ${root}img/bereg-2000.webp 2000w" sizes="200vw" width="2000" height="1146"><img class="day-pic" src="${root}img/bereg-den-2400.webp" srcset="${root}img/bereg-den-1400.webp 1400w, ${root}img/bereg-den-2400.webp 2400w" sizes="100vw" alt="" width="2400" height="1344" loading="lazy"></picture>
<h2 class="wrap" id="vse">${SIGN} ${t('Всё нужное в одном месте')}</h2>
<div class="day-q">${map(LINE, ([n, list]) => `<div><h3>${n}</h3><ul>${map(list, ([a, x]) => `<li>${t(a)}${x ? ` <span>${t(x)}</span>` : ''}</li>`)}</ul></div>`)}</div>
</section>`;
const TEAM = root => `<section class="team wrap" id="komanda">
${plusHead('Люди, которые будут рядом', 'Нажмите на человека, чтобы узнать, чем он поможет.')}
${PEOPLE_BOX(root)}
</section>`;
// та же команда стеной лиц; на телефоне остаётся первая роль
const short = s => s.replace(/<span>([^,<]+)(,[^<]+)<.span>/g, '<span>$1<i>$2</i></span>');
// окно о человеке стоит снаружи: стили стены на него не действуют
const WALL = root => `${short(TEAM(root).replace(PEOPLE_POP(root), '').replace('class="team wrap"', 'class="team wrap wall"'))}
${PEOPLE_POP(root)}`;
const ASK = () => `<section class="ask wrap"><h2>Что спрашивают до&nbsp;первого звонка</h2>${faq(C.FAQ)}</section>`;
const CHAT4 = () => CHAT().replace(/<h2>.*?<.h2>/, `<h2>${SIGN} ${t('Ответ на вопрос, который неловко задать вслух')}</h2>`);

// ===== Версия 3. «Рассвет»: свой первый экран и клавиши врачей, остальное общее с четвёртой =====
export const home3 = root => `${DAWN(root)}

<section class="services wrap" id="uslugi">
${plusHead('Врач, который не осудит', 'Нажмите на врача, чтобы узнать больше и записаться.')}
<ul class="calls">${map(inGroup('doc'), ([s, [n]]) => { const p = C.PAGES[s], f = shot(p); return `<li><a href="${where(s, root)}"${f ? ' class="pic"' : ''}>${f ? `<img src="${root}img/${f}.webp" alt="" width="645" height="860" loading="lazy">` : ''}<span><b>${n}</b><i>${t(p.say)}</i><em>${t(whom(p))}</em></span>${GO}</a></li>`; })}</ul>
</section>

${DAY(root)}

${POLL()}

${STATS(root)}

${WALL(root)}

${CHAT4()}

${ASK()}

<section class="book" id="zapis"><div class="wrap">
${form('', 'Записаться или просто спросить')}
${CONTACTS()}
</div></section>
${app(root)}`;

// Врачи на телефоне: мозаика из портретов
const shot = p => p.face ?? p.shot, whom = p => p.face ? p.team[0] : 'фото скоро';
const DOCS_M = root => `<div class="d4">
<ul>${map(inGroup('doc'), ([s, [n]]) => { const p = C.PAGES[s]; return `<li><a href="${where(s, root)}"><img src="${root}img/${shot(p)}.webp" alt="" width="645" height="860" loading="lazy"><span><b>${n}</b><em>${t(whom(p))}</em></span>${GO}</a></li>`; })}</ul></div>`;

// ===== Версия 4. «Моя жизнь +»: страница складывается, как сумма =====
export const home4 = root => `<section class="sum">
<h1>Моя жизнь ${SIGN}</h1>
<div class="sum-pic" aria-hidden="true">${map(C.WISHES, (w, i) => pic(w.pic, root, '(min-width:900px) 72vw, 140vw', i ? '' : ' class="grow"'))}</div>
<div class="panes">${map(C.WISHES, (w, i) => `<div class="pane${i ? '' : ' on'}"><p class="big">${t(w.name)}</p><p class="lead">${t(w.say)}</p><p class="acts"><a class="btn" href="${where(w.to, root)}#zapis">Записаться<span>&nbsp;${SERVICES[w.to][1]}</span></a>${tel('btn w')}</p></div>`)}</div>
<div class="wish js-only" role="group" aria-label="Чего не хватает">${map(C.WISHES, (w, i) => `<button type="button" aria-pressed="${!i}"><b>${t(w.name)}</b><span>${t(w.who)}</span>${GO}</button>`)}</div>
</section>

<section class="rows wrap" id="uslugi">
<div>${plusHead('Врач, который не осудит', 'Выберите, с кем поговорить. Можно прийти без диагноза и без направления.')}
<div class="docs4">${map(inGroup('doc'), ([s, [n]]) => { const p = C.PAGES[s]; return `<figure><img class="notch" src="${root}img/${shot(p)}.webp" alt="" width="645" height="860" loading="lazy"><figcaption><b>${t(whom(p))}</b> <span>${n}</span></figcaption></figure>`; })}</div></div>
<ul>${map(inGroup('doc'), ([s, [n]]) => `<li><a href="${where(s, root)}"><b>${n}</b><span>${t(C.PAGES[s].say)}</span>${GO}</a></li>`)}</ul>
</section>
${DOCS_M(root)}

${CROSS(root)}

${POLL()}

${STATS(root)}

${TEAM(root)}

${CHAT4()}

<section class="book total" id="zapis"><div class="wrap">
<h2 class="total-h"><i aria-hidden="true">=</i>${t('Жизнь, в которой вы не одни')}</h2>
${form('', 'Записаться или просто спросить')}
${CONTACTS()}</div></section>
${ASK()}
${app(root)}`;

// ===== Версия 5. Выжимка: у каждого блока несколько оформлений, выбор делается пультом внизу экрана =====
const bare = s => s.replace(/ (id|aria-labelledby)="[^"]*"/g, ''), still = (s, v) => s.replace(/<p class="pick.*?<.p>\n/s, '').replace('data-v="1"', `data-v="${v}"`);
const block = (name, vars, id = '', n = 0) => `<div class="f"${id ? ` id="${id}"` : ''} data-v="1" data-n="${n || vars.length}" data-name="${name}">\n${n ? vars[0] : map(vars, (x, i) => `<div class="v${i + 1}">\n${x}\n</div>`)}\n</div>`;
const docs = f => map(inGroup('doc'), ([s, [n]]) => f(s, n, C.PAGES[s])), port = (p, root) => `<img src="${root}img/${shot(p)}.webp" alt="" width="645" height="860" loading="lazy">`;
const TALK = root => `<section class="talk">
<div class="talk-sky"><picture><source media="(max-width:699px)" srcset="${root}img/razgovor-tel.webp" width="1000" height="1170"><img src="${root}img/razgovor-2600.webp" srcset="${root}img/razgovor-1400.webp 1400w, ${root}img/razgovor-2600.webp 2600w" sizes="100vw" alt="" width="2600" height="1168" fetchpriority="high"></picture>
<div class="talk-tx"><h1>${t('Поговорите с врачом, который не осудит')}</h1>
<p>${t('Психиатр-нарколог, психолог, терапевт и гепатолог принимают в одном центре в Кишинёве. На учёт не ставим.')}</p>
<p class="acts"><a class="btn" href="#zapis">Записаться</a>${tel('btn w')}</p></div></div>
<ul>${map(C.ENTRY, ([a, s]) => `<li><a href="${where(s, root)}"><b>${t(a)}</b>${GO}</a></li>`)}</ul>
</section>`;
const CALLME = root => `<section class="cb">
<div class="cb-tx"><h1>${t('Оставьте номер, и мы подскажем, к кому идти')}</h1>
<form class="req" data-service="" autocomplete="off"><div class="js-only">
<label>Имя<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно любое"></label>
<label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="060 000 000"></label>
<label>Когда удобно<select name="w">${map(['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'], x => `<option>${x}</option>`)}</select></label>
<button class="btn">Перезвоните мне</button></div>
<p class="small" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p><p class="cb-tel">Или позвоните сами: ${tel('')}</p></form></div>
<ul>${docs((s, n, p) => `<li><a href="${where(s, root)}">${port(p, root)}<span><b>${n}</b><em>${t(whom(p))}</em></span>${GO}</a></li>`)}</ul>
</section>`;
const WHO = root => `<section class="who5"><h2 class="wrap">${t('С кем хотите поговорить?')}</h2>
<ul>${docs((s, n, p) => `<li><a href="${where(s, root)}">${port(p, root)}<span><b>${n}</b><em>${t(whom(p))}</em><i>${t(p.say)}</i></span>${GO}</a></li>`)}</ul></section>`;
const SAYS = root => `<section class="say5 wrap"><h2>${t('Что из этого про вас?')}</h2>
<ul>${docs((s, n, p) => `<li><a href="${where(s, root)}"><b>«${t(C.SAYS[s])}»</b>${port(p, root)}<span>${n}<em>${t(whom(p))}</em></span>${GO}</a></li>`)}</ul></section>`;
const KEYS = root => `<section class="services wrap"><h2>${t('С кем хотите поговорить?')}</h2>
<ul class="calls">${docs((s, n, p) => `<li><a href="${where(s, root)}" class="pic">${port(p, root)}<span><b>${n}</b><i>${t(p.say)}</i><em>${t(whom(p))}</em></span>${GO}</a></li>`)}</ul></section>`;
const SRC = root => `<p class="st-end wrap"><a class="btn" href="${root}reabilitaciya/">Как проходит реабилитация</a><span class="src">${t('С 2005 года, данные организации «Позитивная инициатива», positivepeople.md')}</span></p>`;
const HILL = root => `<section class="hill"><div class="hill-sky"><p class="hill-n"><b class="run">695</b></p><img src="${root}img/vmeste.webp" alt="" width="2168" height="350" loading="lazy"></div>
<div class="hill-in"><h2 class="wrap">${t('Столько людей уже прошли реабилитацию')}</h2><ul class="st-row wrap">${map(C.AFTER, x => `<li>${num(x)}</li>`)}</ul>${SRC(root)}</div></section>`;
const AXIS = root => `<section class="axis"><h2 class="wrap">${t('Реабилитация в цифрах')}</h2><ul>${map([['695', 'человек прошли этот путь'], ...C.AFTER], x => `<li>${num(x)}</li>`)}</ul>${SRC(root)}</section>`;
const SMS = root => `<section class="sms wrap"><div class="sms-in"><div><h2>${t('Ответ врача между приёмами')}</h2><p class="lead">${t('Напишите в приложении MyLife+. Специалист ответит там же, а запись сама попадёт в напоминания.')}</p>${get(root)}</div>
<div class="sms-ph" aria-hidden="true"><b>MyLife+</b>${map(C.SMS, (x, i) => `<p${i % 2 ? '' : ' class="me"'}>${t(x)}</p>`)}<div><svg viewBox="0 0 24 24"><path d="${C.ICONS.day}"/></svg><span><b>Четверг, 16:30</b>Психолог, по видео</span></div></div></div></section>`;
const QA = () => `<section class="qa5 wrap"><h2>Что спрашивают до&nbsp;первого звонка</h2><div>${map(C.FAQ, ([q, a]) => `<div><h3>${t(q)}</h3><p>${t(a)}</p></div>`)}</div></section>`;
const two = (s, a, b) => s.replace(`<label>${a}<`, `<label><span><i class="s1">${a}</i><i class="s2">${b}</i></span><`);
const FORM5 = () => [['Имя', 'Меня зовут'], ['Телефон', 'Перезвоните мне на'], ['К кому', 'К кому записать?'], ['Когда удобно', 'Когда?']].reduce((s, x) => two(s, ...x), form('', 'Записаться или просто спросить').replace('<div class="js-only">', `<ul class="why">${map(C.WHY, x => `<li>${t(x)}</li>`)}</ul>$&`));
export const home5 = root => `${block('Первый экран', [TALK(root), DAWN(root), CALLME(root)])}

${block('Врачи', [WHO(root), SAYS(root), KEYS(root)], 'uslugi')}

${block('Всё в одном месте', [still(bare(DAY(root)), 1), bare(CROSS(root)), still(bare(DAY(root)), 2)])}

${block('Опрос', [POLL()], '', 2)}

${block('Реабилитация', [bare(STATS(root)), HILL(root), AXIS(root)], 'reabilitaciya')}

${block('Команда', [short(bare(TEAM(root).replace(PEOPLE_POP(root), '')))], 'komanda', 2)}
${PEOPLE_POP(root)}

${block('Вопрос нейросети', [CHAT4()], '', 2)}

${block('Приложение', [bare(app(root)), SMS(root)], 'prilozhenie')}

${block('Частые вопросы', [ASK(), QA()])}

${block('Заявка', [`<section class="book" id="zapis"><div class="wrap">
${FORM5()}
${CONTACTS()}</div></section>`], '', 3)}`.replaceAll(SIGN, '');

const others = (slug, root) => `<nav class="others wrap" aria-label="Другие услуги"><h2>Другие услуги</h2><p>${map(Object.entries(SERVICES).filter(([s]) => s !== slug), ([s, [n]]) => `<a href="${where(s, root)}">${t(n)}</a>`)}</p></nav>`;

// Страница врача или услуги: заявка стоит рядом с информацией
export function service(slug) {
  const p = C.PAGES[slug], [name] = SERVICES[slug], up = '../../', pic = p.face ?? `${p.pic ?? slug}-800`;
  return `<article class="doc wrap">
<header><img class="${p.face ? 'man' : ''}" src="${up}img/${pic}.webp" alt="" width="${p.face ? 645 : 800}" height="${p.face ? 860 : 533}">
<div><h1${name.length > 16 ? ' class="long"' : ''}>${t(name)}</h1><p class="role">${t(`${p.team[0]}, ${p.team[1]}`)}</p><p class="lead">${t(p.lead)}</p><p class="acts"><a class="btn" href="#zapis">Записаться</a>${tel('btn l')}</p></div></header>
<section class="d-when">${p.urgent ? `<p class="d-now">${t(p.urgent[0])} <a href="tel:${p.urgent[1]}">${p.urgent[2]}</a></p>` : ''}<h2>С чем приходят</h2><ul class="ticks">${map(p.when, x => `<li>${t(x)}</li>`)}</ul></section>
<section class="d-how"><h2>Как это проходит</h2><ol>${map(p.steps, ([a, b]) => `<li><b>${t(a)}</b> ${t(b)}</li>`)}</ol></section>
<section class="d-ask"><h2>Частые вопросы</h2>${faq(p.faq)}</section>
<section class="d-req" id="zapis">${form(slug, t(`Записаться ${SERVICES[slug][1]}`))}</section>
</article>
${others(slug, up)}`;
}

export function rehab() {
  const p = C.PAGES.reabilitaciya, up = '../';
  return `<section class="way-top"><div class="wrap"><h1>Реабилитация</h1><p class="lead">${t(p.lead)}</p><p class="acts"><a class="btn" href="#zapis">Записаться на встречу</a>${tel('btn w')}</p></div></section>
<section class="way" aria-label="Путь реабилитации"><svg class="way-line" aria-hidden="true"></svg>
<ol class="wrap">${map(C.PATH, ([a, b, when, more]) => `<li><i aria-hidden="true"></i><div><span>${t(when)}</span><h2>${t(a)}</h2><p>${t(b)}</p><p class="more">${t(more)}</p></div></li>`)}</ol>
<div class="way-end"><img src="${up}img/reabilitaciya-1600.webp" srcset="${up}img/reabilitaciya-800.webp 800w, ${up}img/reabilitaciya-1600.webp 1600w" sizes="100vw" alt="Двое стоят у озера на закате" width="1600" height="1872" loading="lazy"><p class="wrap">${t('Дальше ваша жизнь. А сообщество остаётся рядом.')}</p></div></section>
<section class="rehab-info wrap">
<div><h2>С чем приходят</h2><ul class="ticks">${map(p.when, x => `<li>${t(x)}</li>`)}</ul><p class="lead">${t(`${F.rehabPlace}. Участие только добровольное.`)}</p></div>
<div><h2>Частые вопросы</h2>${faq(p.faq)}</div>
<div id="zapis">${form('reabilitaciya', 'Записаться на встречу')}</div></section>
${others('reabilitaciya', up)}`;
}

export const member = id => { const up = '../../'; return `<article class="one wrap">${person(id, up, 'h1')}</article>
<nav class="mates wrap" aria-label="Команда"><h2>Вся команда</h2><ul class="faces">${map(Object.entries(C.PEOPLE).filter(([x]) => x !== id), ([x, p]) => `<li><a href="${up}komanda/${x}/">${face(x, p, up)}<b>${t(p.name)}</b></a></li>`)}</ul></nav>`; };

export const notFound = base => `<section class="lost wrap"><h1>Такой страницы нет</h1><p class="lead">${t('Зато есть телефон, по которому подскажут, куда идти.')}</p><p class="acts">${tel()}<a class="btn l" href="${base}">На главную</a></p></section>`;
