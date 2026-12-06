// Версия 5: сайт по правилам taste-skill (тип «service», клиника). Свои страницы под /v5/, версии 3 и 4 не трогает.
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
import { FACTS as F, SERVICES } from './js/facts.js';
import fs from 'node:fs';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const MAIN = 'Записаться на приём', CALL = 'Позвонить в центр';
const OSM = `https://www.openstreetmap.org/search?query=${encodeURIComponent('бульвар Куза-Водэ 1/5, Кишинёв')}`;
const EXT = 'rel="noopener noreferrer"';
const ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
const logo = `<svg class="v5-logo" viewBox="0 0 282 100" width="113" height="40" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v5-plus" d="${LOGO.plus}"/></svg>`;

// где лежит страница услуги внутри v5
const at = (s, r) => `${r}${s === 'reabilitaciya' ? '' : 'uslugi/'}${s}/`;
// фото: портрет врача 645x860, сотрудник 395x690, сцена 1600 в ширину
const SIZE = { doc: [645, 860], team: [395, 690] };
const img = (R, name, alt, extra = '', sizes = '(max-width: 1023px) 100vw, 1100px') => {
  const [w, h] = SIZE[name.split('-')[0]] ?? (name.startsWith('bereg-den') ? [2400, 1344] : name.startsWith('rassvet') ? [2400, 1600] : name.startsWith('reabilitaciya') ? [1600, 1872] : [1600, 1063]);
  return `<img src="${R}img/${name}.webp"${set(R, name, w, sizes)} alt="${t(alt)}" width="${w}" height="${h}"${extra}>`;
};
// уменьшенные копии: сцены 800 px, портреты 300 px; браузер берёт ту, что ближе к размеру на экране
const SMALL = { '-1600': ['-800', 800], '-2400': ['-1400', 1400] };
const HAS = new Set(fs.readdirSync(new URL('./img/', import.meta.url)));
function set(R, name, w, sizes) {
  const [end, [to, sw] = []] = Object.entries(SMALL).find(([e]) => name.endsWith(e)) ?? [];
  const small = end ? [name.slice(0, -end.length) + to, sw] : [`${name}-300`, 300];
  if (!HAS.has(`${small[0]}.webp`)) return '';
  return ` srcset="${R}img/${small[0]}.webp ${small[1]}w, ${R}img/${name}.webp ${w}w" sizes="${sizes}"`;
}

const NAV = r => [['Услуги', `${r}#uslugi`], ['Команда', `${r}komanda/`], ['Реабилитация', `${r}reabilitaciya/`], ['Проверить себя', `${r}#proverka`], ['Спросить', `${r}#konsultant`]];

function layout({ r, R, v, w, title, desc, body, here, moments = [] }) {
  const zapis = `${APP(R)}

  ${VISIT(r, R)}`;
  // короткие предлоги не висят в конце строки ни в одном тексте страницы (скриптов и стилей в разметке нет)
  return page({ r, R, v, w, title, desc, body, here, moments, zapis }).replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}
function page({ r, R, v, w, title, desc, body, here, moments, zapis }) {
  return `<!doctype html>
<html lang="ru" data-type="service" data-radius="soft" data-buttons="solid" data-motion="on">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp(body.includes('id="konsultant"'))}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t(title)}</title>
<meta name="description" content="${t(desc)}">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="page-type" content="service">
<meta name="site-kind" content="other">
<meta name="theme-color" content="#f4f9f9">
<meta property="og:title" content="${t(title)}">
<meta property="og:description" content="${t(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://xeruvimalexander.github.io/mylifeplus/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<!-- canonical: появится с настоящим доменом центра -->
<link rel="icon" href="${R}img/favicon.svg" type="image/svg+xml">
<script src="${R}guard.js"></script>
<script src="${r}head.js?v=${w}"></script>
<link rel="preload" href="${r}fonts/serif-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}kit/system.css?v=${w}">
<link rel="stylesheet" href="${r}kit/ui/cards.css?v=${w}">
<link rel="stylesheet" href="${r}kit/motion/motion.css?v=${w}">
<link rel="stylesheet" href="${r}kit/layout/layout.css?v=${w}">
<link rel="stylesheet" href="${r}v5.css?v=${w}">
${moments.length ? `<link rel="modulepreload" href="${r}kit/moments/moments.js">\n<link rel="modulepreload" href="${r}kit/moments/lib.js">\n${map(moments, m => `<link rel="modulepreload" href="${r}kit/moments/${m}/moment.js">`)}` : ''}
</head>
<body>
<!-- type: service (клиника)
     deal: hero split, nav centre, close photo, footer dark, rhythm space, buttons solid, mark: логотип клиента
     moments: ${moments.join(', ') || 'нет'} -->
<header class="nav nav--centre">
  <div class="wrap v5-safe"><p>Опасно<span> прямо сейчас</span>? Звоните <a class="v5-sos" href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. История браузера не стирается.">Скрыть сайт</a></div>
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">К содержанию</a>
    <a class="nav__logo" href="${r || './'}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="nav__links" aria-label="Разделы">
${map(NAV(r), ([n, h]) => `      <div class="nav__item"><a class="nav__link" href="${h}"${here === n ? ' aria-current="page"' : ''}>${n}</a></div>`)}
    </nav>
    <div class="nav__actions"><a class="btn btn--primary" href="#zapis">${MAIN}</a></div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Меню">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>
<main id="top">
${body}
${zapis}
</main>
${CLOSE(r, R)}
<script src="${R}site.js?v=${v}" defer></script>
<script type="module" src="${r}kit/system.js"></script>
<script type="module" src="${r}kit/motion/motion.js"></script>
</body>
</html>
`;
}

// фирменная картинка первого экрана по брендбуку: фон «море», лента идёт слева направо и вверх и кончается
// стрелкой под 45°, над ней логотип. Один раз: лента прорисовывается, проявляется надпись, последним встаёт плюс
const RIB = 'M-30 560C100 515 210 450 320 425C388 410 418 392 440 370L500 310';
const BRAND = `<svg class="v5-mark" viewBox="0 0 600 660" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs><linearGradient id="v5-rib" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="510" y2="300"><stop offset="0" stop-color="#7fdcd3" stop-opacity="0"/><stop offset=".4" stop-color="#7fdcd3"/><stop offset="1" stop-color="#0c9c92"/></linearGradient></defs>
  <path class="v5-mark__rib" d="${RIB}" pathLength="1" fill="none" stroke="url(#v5-rib)" stroke-width="30"/>
  <path class="v5-mark__tip" d="M440 295H515V370H485V325H440Z" fill="#0c9c92"/>
  <g transform="translate(64 120) scale(1.5)"><path class="v5-mark__word" fill="#06302f" fill-rule="evenodd" d="${LOGO.word}"/><path class="v5-mark__plus" fill="#e62832" d="${LOGO.plus}"/></g>
</svg>`;

// первый экран главной: один красный плюс логотипа. Три его части разведены и собираются, пока страницу крутят колесом (head.js пишет --p)
const PLUS = `<svg class="v5-plus__svg" viewBox="-40 -60 362 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><clipPath id="v5-wcut"><rect class="v5-plus__cut" x="-400" y="-100" width="400" height="300"/></clipPath></defs><path class="v5-plus__word" clip-path="url(#v5-wcut)" fill="#06302f" fill-rule="evenodd" d="${LOGO.word}"/><path class="v5-plus__mark" fill="#e62832" d="${LOGO.plus}"/></svg>`;

// первый экран: слева слова, справа фото с одной карточкой факта
const hero = ({ R, kicker, h1, lead, photo, alt, pos = '', float, urgent, kickerPhone = false, plus = false }) => `<section class="hero hero--split${urgent ? ' v5-hero--urgent' : ''}" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-5">
        <p class="hero__kicker${kickerPhone ? '' : ' v5-kick'}"><span class="dot" aria-hidden="true"></span>${t(kicker)}</p>
        <h1 id="hero-h">${t(h1)}</h1>
        <p class="hero__lead">${t(lead)}</p>
        <div class="btn-row"><a class="btn btn--primary" href="#zapis">${MAIN}${ARROW}</a><a class="btn btn--secondary" href="tel:${F.tel}">${CALL}</a></div>
        ${urgent ? `<p class="v5-urgent">${t(urgent[0])} <a href="tel:${urgent[1]}">${urgent[2]}</a></p>` : ''}
      </div>
      <div class="hero__media span-6 start-7${plus ? ' v5-bigplus' : pos}">
        ${plus ? PLUS : img(R, photo, alt, ' fetchpriority="high" data-source="client"')}
        ${float ? `<div class="ly-float v5-float${float[2] ? ` v5-float--${float[2]}` : ""}"><div class="ly-float__row"><span class="ly-live">${t(float[0])}</span></div><div class="ly-float__title">${float[2] === 'timer' ? '<span class="v5-clock" aria-hidden="true"></span>' : ''}${t(float[1])}</div></div>` : ''}
      </div>
    </div></div>
  </section>`;

const faq = (list, id = 'voprosy', side = '', pic = '') => `<section class="section v5-faq${list.length > 5 ? ' v5-faq--long' : ''}" id="${id}" aria-labelledby="${id}-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5 stack-4"><h2 id="${id}-h">Вопросы до первого звонка</h2>${side}${pic}</div>
      <div class="faq span-6 start-7">${map(list, ([q, a]) => `<div class="faq__item"><h3>${t(q)}</h3><p>${t(a)}</p></div>`)}</div>
    </div></div>
  </section>`;

const SIDE = r => `<p>Не готовы звонить? Задайте вопрос в чате без имени или пройдите короткую самопроверку.</p>
        <p class="v5-links"><a class="link" href="${r}#konsultant">Задать вопрос в чате</a><a class="link" href="${r}#proverka">Пройти самопроверку</a></p>`;

// приложение: телефон с уведомлениями дня; тексты в разметке, скрипт только переключает классы
const GMAPS = 'https://www.google.com/maps/search/?api=1&query=46.98741%2C28.87115';
const OSMAP = 'https://www.openstreetmap.org/?mlat=46.98741&mlon=28.87115#map=17/46.98741/28.87115';
const RIBBON = `<svg class="v5-rib" viewBox="0 0 600 660" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="v5-rib2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7FDCD3"/><stop offset="1" stop-color="#0C9C92"/></linearGradient></defs><path class="v5-rib__line" d="${RIB}" pathLength="1" fill="none" stroke="url(#v5-rib2)" stroke-width="30" stroke-linecap="square"/><path class="v5-rib__tip" d="M440 295H515V370H485V325H440Z" fill="#0C9C92"/></svg>`;
const APP = R => `<section class="section v5-appsec" id="prilozhenie" aria-labelledby="app-h">
    ${RIBBON}
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5 stack-4 v5-appsec__text">
        <h2 id="app-h">Врач на расстоянии сообщения</h2>
        <p class="t-lead">Приложение MyLife+ напомнит про приём и лекарство и передаст ответ специалиста.</p>
        <div class="v5-app"><img class="v5-qr" src="${R}img/app-qr.svg" alt="QR-код приложения MyLife+" width="104" height="104" loading="lazy">
          <p class="v5-stores"><a href="https://apps.apple.com/md/app/mylife/id6479359654" ${EXT}><img src="${R}img/app-store-ru.svg" alt="Загрузить в App Store" width="156" height="47" loading="lazy"></a><a href="https://play.google.com/store/apps/details?id=md.com.patientcabinetsi" ${EXT}><img src="${R}img/google-play-ru.svg" alt="Скачать в Google Play" width="156" height="47" loading="lazy"></a></p></div>
      </div>
      <div class="span-6 start-7 v5-phone-box" aria-hidden="true"><div class="v5-phone"><div class="v5-phone__screen">
        <p class="v5-phone__time">${map(C.NOTES, ([, h], i) => `<b${i ? '' : ' class="on"'}>${h}</b>`).split('\n').join('')}</p>
        <ul class="v5-notes">${map(C.NOTES, ([i, h, x, y], k) => `<li class="v5-ping${k ? '' : ' is-in'}"><svg viewBox="0 0 24 24"><path d="${C.ICONS[i]}"/></svg><span><b>${t(x)}</b>${t(y)}</span><time>${h}</time></li>`).split('\n').join('')}</ul>
      </div></div></div>
    </div></div>
  </section>`;

// запись и адрес: телефоны и своя карта из данных OpenStreetMap (файл на этом же сайте, сторонние серверы не грузятся)
const VISIT = (r, R) => `<section class="section v5-visit" id="zapis" aria-labelledby="zapis-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5">
        <div class="section-head"><h2 id="zapis-h">Запись и адрес центра</h2><p>Администратор подберёт время и назовёт стоимость ещё до записи.</p></div>
        <div class="v5-contacts">
          <div><p class="t-label">Мобильный</p><p class="v5-big"><a href="tel:${F.tel}">${F.phone}</a></p></div>
          <div><p class="t-label">Городской</p><p class="v5-big"><a href="tel:${F.deskTel}">${F.desk}</a></p></div>
          <div><p class="t-label">Адрес</p><address class="visit__address">бульвар Куза-Водэ 1/5, Кишинёв, район Ботаника</address></div>
          <div><p class="t-label">Часы приёма</p><p>${F.hours}</p></div>
        </div>
        <p class="v5-maplinks"><a class="btn btn--primary" href="tel:${F.tel}">${CALL}</a><a class="link" href="${OSMAP}" ${EXT}>Открыть карту</a><a class="link" href="${GMAPS}" ${EXT}>Google Карты</a></p>
        <p class="v5-mapnote">Google Карты могут сохранить поиск в истории вашего аккаунта.</p>
      </div>
      <figure class="v5-map span-6 start-7 v5-io"><img src="${R}img/map-cuza.svg" alt="Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника" width="1000" height="750" loading="lazy">
        <span class="v5-map__street v5-map__street--cuza" aria-hidden="true">бульвар Куза-Водэ</span><span class="v5-map__street v5-map__street--sarm" aria-hidden="true">улица Сармизеджетуса</span>
        <span class="v5-map__pin" aria-hidden="true"><svg viewBox="0 0 40 52"><path d="M20 51C20 51 2 31 2 19a18 18 0 0 1 36 0c0 12-18 32-18 32z" fill="#06302f"/><path d="M17 9h6v7h7v6h-7v7h-6v-7h-7v-6h7z" fill="#e62832"/></svg></span>
        <span class="v5-map__tag" aria-hidden="true"><b>MyLife+</b>Куза-Водэ 1/5</span>
      </figure>
    </div></div>
  </section>`;

const GROUPS = [['Врачи', ['narkolog', 'psiholog', 'terapevt', 'gepatolog']], ['Лечение', ['detoks', 'kapelnicy', 'stacionar', 'reabilitaciya']], ['Тесты и поддержка', ['testy', 'analizy', 'obsledovanie', 'konsultaciya']]];
const ENDS = [['terapevt-1600', 'Руки в вязаном свитере держат стакан горячего чая'], ['kapelnicy-1600', 'Волны в открытом море'], ['rassvet-2400', 'Рассвет над горными хребтами'], ['bereg-den-2400', 'Человек стоит на скале над морем'], ['detoks-1600', 'Человек в капюшоне смотрит на море'], ['gepatolog-1600', 'Человек читает у большого светлого окна'], ['psiholog-1600', 'Двое обнялись и смотрят на осеннее поле'], ['reabilitaciya-1600', 'Двое у воды на закате']];
const pick = used => ENDS.find(([x]) => !used.some(u => u.includes(x)));
const CLOSE = (r, R) => `<footer class="footer closing footer--dark ground-inverse" id="contact" aria-label="Разделы сайта">
  <div class="wrap">
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4"><a class="nav__logo" href="${r || './'}" aria-label="MyLife+, главная">${logo}</a>
          <p class="footer__lede">Центр общественной организации «Позитивная инициатива» в Кишинёве.</p></div>
${map(GROUPS, ([g, list]) => `        <div class="span-2 footer__col"><h3>${g}</h3><ul>${map(list, s => `<li><a href="${at(s, r)}">${t(SERVICES[s][0].replace(/, .*$/, ''))}</a></li>`)}</ul></div>`)}
        <div class="span-2 footer__col"><h3>Сайт</h3><ul><li><a href="${r}komanda/">Команда</a></li><li><a href="${R}">Версия 4</a></li><li><a href="${R}v3/">Версия 3</a></li><li><a href="${R}v6/">Версия 6</a></li><li><a href="${R}v7/">Версия 7</a></li><li><a href="${R}v8/">Версия 8</a></li><li><a href="${R}v9/">Версия 9</a></li></ul></div>
      </div>
      <div class="footer__legal"><span>© 2026 MyLife+</span><span>Фотографии: Wikimedia Commons (CC0) и сотрудники центра. Карта: © участники OpenStreetMap (ODbL). Шрифты Source Serif 4 и Commissioner (OFL).</span></div>
    </div>
  </div>
</footer>`;

// ——— опрос и чат: та же разметка-крючки, что у версий 3 и 4, и тот же общий site.js со всеми его защитами
const TEL = `<a href="tel:${F.tel}">${F.phone}</a>`;
const POLL = () => `<section class="section v5-poll-sec" id="proverka" aria-labelledby="proverka-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5 stack-4"><h2 id="proverka-h">Узнайте своё состояние за пару минут</h2><p class="t-lead">Вопросы, которыми пользуются врачи. Ответы остаются на вашем экране и нигде не сохраняются.</p><p>В конце будет понятно, к кому записаться. Это не диагноз, его ставит врач.</p></div>
      <div class="span-6 start-7">
        <div class="tiles v5-poll js-only"><div class="q4-in"><p class="q4-ask">Когда вы в последний раз <span class="q4-roll">${map(C.LAST, (x, i) => `<b${i ? ' aria-hidden="true"' : ' class="on"'}>${t(x)}</b>`).split('\n').join('')}</span></p><button type="button" class="btn btn--primary q4-go">Начать опрос</button></div>
        <div class="quiz" role="region" aria-label="Проверка" translate="no" hidden></div></div>
        <p class="no-js">Опрос работает с включёнными скриптами. Можно сразу позвонить: ${TEL}.</p>
      </div>
    </div></div>
  </section>`;
const CHIPS = ['Был секс без презерватива. Я мог заразиться ВИЧ?', 'Муж пьёт каждый вечер, а я уже не сплю', 'Накрывает паника. К кому идти?'];
const CHAT = () => `<section class="section v5-ask" id="konsultant" aria-labelledby="konsultant-h">
    <div class="wrap">
      <div class="section-head"><h2 id="konsultant-h">Спросите то, о чём неловко спросить вслух</h2><p class="js-only"><label for="say">О ВИЧ, алкоголе, наркотиках, тревоге, близких. Отвечает нейросеть, без имени и без осуждения.</label></p></div>
      <div class="grid grid--top js-only">
        <form class="say span-5">
          <div class="pad"><textarea id="say" rows="4" maxlength="600" placeholder="Был секс без презерватива. Я мог заразиться?" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><p class="pad-foot"><button type="button" class="link wipe">Стереть</button><button class="btn btn--primary">Спросить</button></p></div>
          <div class="chips">${map(CHIPS, s => `<button type="button" value="${s}">${t(s)}</button>`).split('\n').join('')}</div>
          <p class="v5-note">Если опасно прямо сейчас, звоните <a href="tel:112">112</a>. Поговорить с человеком: ${TEL}</p>
        </form>
        <div class="route span-6 start-7"><div class="log" aria-live="polite" translate="no"></div></div>
      </div>
      <p class="no-js">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${TEL}.</p>
    </div>
  </section>`;

// ——— главная
const ROWS = [['narkolog'], ['psiholog'], ['terapevt'], ['gepatolog'], ['testy', '15–20 минут'], ['detoks']];
const SHORT = { testy: 'Тесты на ВИЧ и гепатиты', detoks: 'Детокс и капельницы' };
const CHAPTERS = [
  ['detoks-1600', 'Человек в капюшоне смотрит на море', 'Детокс, первые дни', `${C.PATH[0][1]} ${C.PATH[0][3]}`],
  ['bereg-den-2400', 'Человек стоит на скале над морем', 'Месяцы 1–6 в сообществе', `${C.PATH[1][1]} ${C.PATH[2][1]} ${C.PATH[3][1]}`],
  ['rassvet-2400', 'Рассвет над горными хребтами', 'Возвращение, месяцы 7–9', `${C.PATH[4][1]} ${C.PATH[4][3]}`],
];

export const home5 = (r, R) => `${hero({ R, kicker: `Приём с ${F.hours.replace('–', ' до ')}, бульвар Куза-Водэ`, h1: 'Помощь при зависимости в Кишинёве',
  lead: 'Психиатр-нарколог, психолог, терапевт и гепатолог в одном центре. Экспресс-тесты на ВИЧ и гепатиты, детокс, дневной стационар и реабилитация в Берёзках.',
  photo: 'psiholog-1600', alt: 'Двое обнялись и смотрят на осеннее поле', pos: ' v5-pos-couple', kickerPhone: true, plus: true, float: ['Экспресс-тест на ВИЧ и гепатиты', 'Результат через 15–20 минут', 'timer'] })}

  <section class="section" id="uslugi" aria-labelledby="uslugi-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5">
        <div class="section-head"><h2 id="uslugi-h">Врачи и услуги центра</h2></div>
        <ul class="rows v5-rows">${map(ROWS, ([s, v]) => `<li><a class="v5-row" href="${at(s, r)}"><span class="rows__name">${t(SHORT[s] ?? SERVICES[s][0])}</span>${v ? `<span class="rows__value">${t(v)}</span>` : ''}<span class="v5-row__say">${t(C.PAGES[s].say)}</span></a></li>`)}</ul>
        <p class="v5-more">Ещё: ${map([['analizy', 'анализы крови'], ['obsledovanie', 'ЭКГ и давление'], ['stacionar', 'дневной стационар'], ['konsultaciya', 'консультирование']], ([s, n]) => `<a href="${at(s, r)}">${n}</a>`).split(String.fromCharCode(10)).join(', ')}.</p>
      </div>
      <div class="frame span-6 start-7 v5-tall v5-brand">${BRAND}</div>
    </div></div>
  </section>

  ${POLL()}

  <section class="section" id="komanda" aria-labelledby="komanda-h">
    <div class="wrap">
      <div class="section-head"><h2 id="komanda-h">Команда центра: 10 человек</h2><p>Врачи, равные консультанты и социальные работники. Равные консультанты сами прошли путь восстановления.</p></div>
      <ul class="v5-wall">${map(Object.entries(C.PEOPLE), ([id, p]) => `<li><a href="${r}komanda/#${id}"><span class="v5-wall__pic">${img(R, p.img ?? `team-${id}`, p.name, ' loading="lazy" data-source="client"', '300px')}</span><b>${t(p.name)}</b><span>${t(p.role.split(',')[0])}</span></a></li>`)}</ul>
    </div>
  </section>

  <section class="section v5-stages" id="put" aria-labelledby="put-h">
    <div class="wrap">
      <div class="section-head"><h2 id="put-h">Реабилитация в Берёзках: 9 месяцев</h2><p>Терапевтическое сообщество в 30 км от Кишинёва. Программа только добровольная. <a class="link" href="${r}reabilitaciya/">Читать о программе</a></p></div>
      <ol class="v5-stages__list">${map(CHAPTERS, ([p, alt, h, x], i) => `<li class="v5-stage v5-io"><figure class="v5-stage__pic">${img(R, p, alt, ' loading="lazy" data-source="client"', '(max-width: 1023px) 100vw, 34vw')}</figure><p class="v5-stage__n" aria-hidden="true">${i + 1}</p><h3>${t(h)}</h3><p>${t(x)}</p></li>`)}</ol>
    </div>
  </section>

  <section class="section" id="blizkim" aria-labelledby="blizkim-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="blizkim-h">Психолог для родственников</h2>
        <p class="t-lead">${t(C.FAQ[2][1])}</p>
        <p>${t(C.PAGES.psiholog.faq[0][1])}</p>
        <p><a class="link" href="${at('psiholog', r)}">Открыть страницу психолога</a></p>
      </div>
      <figure class="develop span-6 start-7 v5-develop" data-moment="picture-develops">${img(R, 'reabilitaciya-1600', 'Двое у воды на закате', ' loading="lazy" data-source="client"')}</figure>
    </div></div>
  </section>

  ${CHAT()}

  ${faq(C.FAQ.filter((_, i) => i !== 2 && i !== 5).map(([q, a]) => [q, a.replace(`по телефону ${F.phone}`, 'по телефону')]), 'voprosy', SIDE(r))}`;

// ——— страница услуги
const SECOND = { narkolog: 'detoks-1600', psiholog: 'doc-mironov', terapevt: 'terapevt-1600', gepatolog: 'gepatolog-1600', kapelnicy: 'detoks-1600', detoks: 'doc-mironov', testy: 'bereg-den-2400', analizy: 'terapevt-1600', obsledovanie: 'doc-avdeeva', stacionar: 'kapelnicy-1600', konsultaciya: 'team-stolyarenko', reabilitaciya: 'team-dodon' };
const ALT = { 'detoks-1600': 'Человек в капюшоне смотрит на море', 'doc-mironov': 'Ольга Миронов, психиатр-нарколог', 'terapevt-1600': 'Руки держат стакан горячего чая', 'gepatolog-1600': 'Человек читает у большого светлого окна', 'bereg-den-2400': 'Человек стоит на скале над морем', 'kapelnicy-1600': 'Волны в открытом море', 'doc-avdeeva': 'Валентина Авдеева, терапевт', 'team-stolyarenko': 'Андрей Столяренко, равный консультант', 'team-dodon': 'Владимир Додон, руководитель терапевтического сообщества', 'psiholog-1600': 'Двое обнялись и смотрят на осеннее поле', 'reabilitaciya-1600': 'Двое у воды на закате', 'doc-avdeeva-h': '', 'doc-kiriakov': 'Галина Кириаков, гепатолог и инфекционист' };
const FIRST = s => { const p = C.PAGES[s]; return p.face ?? (s === 'psiholog' ? 'psiholog-1600' : `${p.pic ?? s}-1600`); };

export const service5 = (s, r, R) => {
  const p = C.PAGES[s], [name] = SERVICES[s], first = FIRST(s), second = SECOND[s], three = pick([first, second]), four = pick([first, second, three[0]]);
  const steps = s === 'reabilitaciya' ? C.PATH.map(([n, x, tag]) => [`${n}, ${tag.toLowerCase()}`, x]) : p.steps;
  return `${hero({ R, kicker: p.say, h1: `${name} в Кишинёве`, lead: p.lead, photo: first, alt: ALT[first] ?? '', pos: first.startsWith('doc-') ? ' v5-pos-face' : '',
    float: [p.team[0], p.team[1]], urgent: p.urgent })}

  <section class="section" id="kogda" aria-labelledby="kogda-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5 stack-4"><h2 id="kogda-h">С чем приходят</h2>
        <ul class="v5-ticks">${map(p.when, x => `<li>${t(x)}</li>`)}</ul></div>
      <figure class="develop span-6 start-7 v5-develop${second.startsWith('doc-') || second.startsWith('team-') ? ' v5-develop--face' : ''}" data-moment="picture-develops">${img(R, second, ALT[second] ?? '', ' loading="lazy" data-source="client"')}</figure>
    </div></div>
  </section>

  <section class="section" id="kak" aria-labelledby="kak-h">
    <div class="wrap"><div class="grid grid--top">
      <div class="span-5"><div class="section-head"><h2 id="kak-h">${s === 'reabilitaciya' ? `Программа: ${steps.length} этапов` : `Как проходит приём: ${steps.length} шага`}</h2>${s === 'reabilitaciya' ? `<p>После программы ${C.AFTER[0][0]} человек ${C.AFTER[0][1]}, ${C.AFTER[1][0]} ${C.AFTER[1][1]}, ${C.AFTER[2][0]} ${C.AFTER[2][1]}.</p>` : ''}</div>
      <ol class="v5-steps">${map(steps, ([h, x], i) => `<li><span class="step-num">${i + 1}</span><div><h3>${t(h)}</h3><p>${t(x)}</p></div></li>`)}</ol></div>
      <div class="frame frame--photo span-6 start-7 v5-tall">${img(R, three[0], three[1], ' loading="lazy" data-source="client"')}</div>
    </div></div>
  </section>

  ${faq(p.faq, 'voprosy', SIDE(r), p.faq.length < 5 ? `<div class="frame frame--photo v5-faq-pic">${img(R, four[0], four[1], ' loading="lazy" data-source="client"')}</div>` : '')}`;
};

// ——— команда
const TEAMS = [['Врачи', ['mironov', 'avdeeva', 'kiriakov']], ['Равные консультанты и социальные работники', ['stolyarenko', 'modyrka-y', 'modyrka-a', 'korotaev', 'pavlenko']], ['Руководители программ', ['dodon', 'kozhokari']]];
export const team5 = (r, R) => `${hero({ R, kicker: `${Object.keys(C.PEOPLE).length} человек, бульвар Куза-Водэ`, h1: 'Команда центра MyLife+ в Кишинёве',
  lead: 'Врачи, равные консультанты, социальные работники и руководители программ. Здесь можно говорить прямо: мораль никто не читает.', photo: 'doc-avdeeva', alt: 'Валентина Авдеева, терапевт', pos: ' v5-pos-face', float: ['Терапевт', 'Валентина Авдеева'] })}
${map(TEAMS, ([g, ids], k) => `
  <section class="section v5-team" id="g${k + 1}" aria-labelledby="g${k + 1}-h">
    <div class="wrap">
      <div class="section-head"><h2 id="g${k + 1}-h">${t(g)}</h2></div>
      <ul class="v5-people v5-people--${ids.length}">${map(ids, id => { const p = C.PEOPLE[id]; return `<li id="${id}" class="tile tile--portrait"><div class="tile__media">${img(R, p.img ?? `team-${id}`, p.name, ' loading="lazy" data-source="client"', `(max-width: 767px) 50vw, ${ids.length === 3 ? 33 : ids.length === 4 ? 25 : 20}vw`)}</div><h3>${t(p.name)}</h3><p class="muted">${t(p.role)}</p><p>${t(p.say)}</p>${p.to ? `<p><a class="link" href="${at(p.to, r)}">Страница услуги</a></p>` : ''}</li>`; })}</ul>
    </div>
  </section>`)}`;

export const layout5 = layout;
export { at as where5 };
