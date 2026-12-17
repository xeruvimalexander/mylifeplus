// Версия 12: «Отказ». Первый экран тёмный: слева серый мир (таблетки, бутылка, шприц — линиями), справа бирюза бренда.
// При прокрутке бирюзовая волна вытесняет серое за край, текст меняется в три шага. Волна потом проходит через всю страницу
// границами между тёмными и светлыми частями. Акценты: бегущее число 695 и линия пути реабилитации.
// Разметка без style= и без встроенных скриптов (CSP). Свои классы начинаются с v12-; общий site.js ищет .log, .say, .pad, .req,
// .tiles, .quiz и другие по всей странице. R — путь до docs/v12/, S — путь до docs/ (guard.js, site.js, картинки).
// Без анимации (скрипты выключены, «уменьшить движение», печать) страница целиком видна в покое: волна стоит, все три шага списком.
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { appAd, place, plaque, dock } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const logo = `<svg class="v12-logo__svg" viewBox="0 0 282 100" width="100" height="36" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v12-logo__plus" d="${LOGO.plus}"/></svg>`;
const PHONE = '<svg class="v12-phone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
const GO = '<svg class="v12-go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6"/></svg>';

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v12: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const p of Object.values(C.PEOPLE)) safe(p.to);
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;

// линейные значки направлений (те же формы, что в версиях 7 и 10)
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
for (const s of Object.keys(SERVICES)) if (!ICONS[s]) throw new Error(`v12: нет значка у услуги ${s}`);
const icon = (s, cls = 'v12-ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[s]}"/></svg>`;

// ===== волна =====
// одна формула и здесь (положение в покое), и в wave.js (движение): край серого и границы секций
const r1 = n => Math.round(n * 10) / 10;
export const edge = (p = 0) => {
  const e = p < .12 ? 0 : Math.min(1, (p - .12) / .8), X = 640 - e * 820, ph = p * 14, pts = [];
  for (let y = -20; y <= 920; y += 20) pts.push(`${r1(X + Math.sin(y / 120 + ph) * 46 + Math.sin(y / 47 - ph * .6) * 14)} ${y}`);
  return { line: `M${pts.join(' L')}`, fill: `M-200 -20 L${pts.join(' L')} L-200 920 Z` };
};
export const band = (ph = 0) => {
  const pts = [];
  for (let x = 0; x <= 1440; x += 40) pts.push(`${x} ${r1(40 + Math.sin(x / 170 + ph) * 14 + Math.sin(x / 63 - ph * .7) * 5)}`);
  return `M0 80 L${pts.join(' L')} L1440 80 Z`;
};
// граница между тёмной и светлой частями: волна цвета следующей секции, фаза сдвигается при прокрутке
const wave = (from, to) => `<svg class="v12-wave v12-from-${from} v12-to-${to}" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${band(0)}"/></svg>`;

// серый мир: предметы линиями (свои рисунки)
const THINGS = `<g class="v12-things">
      <g transform="translate(170 300) rotate(-28)"><rect x="-70" y="-24" width="140" height="48" rx="24"/><path d="M0 -24v48"/></g>
      <g transform="translate(330 470)"><circle r="34"/><path d="M-24 0h48"/></g>
      <g transform="translate(150 610) rotate(-12)"><path d="M-30 -110h60v26l20 34v150a10 10 0 0 1-10 10h-80a10 10 0 0 1-10-10v-150l20-34z"/><path d="M-40 -10h80M-40 60h80"/></g>
      <g transform="translate(400 700) rotate(-35)"><rect x="-90" y="-16" width="150" height="32" rx="4"/><path d="M-90 0h-50M-140 -22v44M60 0h80M-60 -16v10M-30 -16v10M0 -16v10M30 -16v10"/></g>
      <g transform="translate(470 250) rotate(18)"><rect x="-40" y="-14" width="80" height="28" rx="14"/></g>
      <g transform="translate(470 420)"><path d="M-34 -60h68l-8 58a26 26 0 0 1-52 0zM0 24v54M-26 78h52"/></g>
      <g transform="translate(70 450)"><circle r="12"/></g><g transform="translate(260 160)"><circle r="9"/></g><g transform="translate(560 600)"><circle r="14"/><path d="M-10 0h20"/></g>
    </g>`;
const art = (cls = '', p = 0) => { const e = edge(p); return `<svg class="v12-art${cls ? ` ${cls}` : ''}" viewBox="0 0 1440 900" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="v12-lg"><stop class="v12-light__s1" offset="0"/><stop class="v12-light__s2" offset="1"/></radialGradient>
      <linearGradient id="v12-lb" x1="0" y1="0" x2="0" y2="1"><stop class="v12-light__s3" offset="0"/><stop class="v12-light__s4" offset="1"/></linearGradient>
    </defs>
    <g class="v12-light">
      <ellipse class="v12-light__a" cx="360" cy="560" rx="600" ry="440" fill="url(#v12-lg)"/>
      <ellipse class="v12-light__b" cx="120" cy="170" rx="420" ry="320" fill="url(#v12-lg)"/>
      <g class="v12-light__rays"><polygon points="-40,-40 70,-40 820,940 600,940" fill="url(#v12-lb)"/><polygon points="120,-40 180,-40 620,940 500,940" fill="url(#v12-lb)"/><polygon points="-40,120 20,60 980,940 820,940" fill="url(#v12-lb)"/></g>
    </g>
    <path class="v12-ash" d="${e.fill}"/>
    ${THINGS}
    <path class="v12-edge" d="${e.line}"/>
  </svg>`; };

// соты помощи справа: шесть ячеек пирамидой со значками направлений и бледные ячейки фоном (свой рисунок)
const HR = 70, HW = r1(HR * Math.sqrt(3));
const hexPts = (x, y) => [[0, -HR], [HW / 2, -HR / 2], [HW / 2, HR / 2], [0, HR], [-HW / 2, HR / 2], [-HW / 2, -HR / 2]].map(([a, b]) => `${r1(x + a)},${r1(y + b)}`).join(' ');
const PLUS_PATH = 'M12 5v14M5 12h14';
const CELLS = [[HW, 0, 'psiholog'], [0, 0, 'terapevt'], [HW / 2, -1.5 * HR, 'detoks'], [-HW, 0, 'gepatolog'], [-HW / 2, -1.5 * HR, 'narkolog'], [0, -3 * HR, 'plus']];
const GHOSTS = [[1.5 * HW, -1.5 * HR], [HW, -3 * HR], [-1.5 * HW, -1.5 * HR], [2 * HW, 0], [-HW, -3 * HR], [0.5 * HW, -4.5 * HR]];
// шестиугольник со скруглёнными углами: углы срезаны дугой, путь замкнут (pathLength=1 даёт бегущий по краю свет)
const hexD = (x, y, R, rr = 12) => { const c = [0, 1, 2, 3, 4, 5].map(k => { const t = (k * 60 - 90) * Math.PI / 180; return [x + R * Math.cos(t), y + R * Math.sin(t)]; });
  const at = (p, q, t) => `${r1(p[0] + (q[0] - p[0]) * t)} ${r1(p[1] + (q[1] - p[1]) * t)}`, k = rr / R;
  return c.map((p, i) => `${i ? 'L' : 'M'}${at(p, c[(i + 5) % 6], k)} Q${r1(p[0])} ${r1(p[1])} ${at(p, c[(i + 1) % 6], k)}`).join(' ') + ' Z'; };
// искры над сотами: x, y, радиус
const DOTS = [[-170, -40, 2.4], [150, -120, 1.8], [-60, -250, 2], [210, -20, 2.6], [40, -330, 1.6], [-230, -150, 1.8], [100, 30, 2], [-120, 40, 1.6], [250, -200, 2.2], [-20, -180, 1.4]];
const HEX_NAME = { narkolog: 'Нарколог', psiholog: 'Психолог', terapevt: 'Терапевт', gepatolog: 'Гепатолог', detoks: 'Детокс', plus: 'Все услуги' };
const hexes = (R = '') => `<svg class="v12-hex" viewBox="-320 -400 640 520" role="group" aria-label="Направления помощи">
      <defs>
        <linearGradient id="v12-hf" x1="0" y1="0" x2="1" y2="1"><stop class="v12-hex__s1" offset="0"/><stop class="v12-hex__s2" offset="1"/></linearGradient>
        <linearGradient id="v12-hs" x1="0" y1="0" x2="0" y2="1"><stop class="v12-hex__s3" offset="0"/><stop class="v12-hex__s4" offset=".55"/></linearGradient>
        <radialGradient id="v12-hr"><stop class="v12-hex__s5" offset="0"/><stop class="v12-hex__s6" offset="1"/></radialGradient>
      </defs>
      <ellipse class="v12-hex__aura" aria-hidden="true" cx="0" cy="-120" rx="330" ry="270" fill="url(#v12-hr)"/>
      <path class="v12-hex__base" aria-hidden="true" d="M-2400 ${HR + 40} H900"/>
      ${GHOSTS.map(([x, y]) => `<path class="v12-hex__bg" aria-hidden="true" d="${hexD(x, y, HR - 4)}"/>`).join('')}
      <g class="v12-hex__dots" aria-hidden="true">${DOTS.map(([x, y, r]) => `<circle class="v12-hex__dot" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      ${CELLS.map(([x, y, i]) => { const d = hexD(x, y, HR - 4); const href = i === 'plus' ? '#uslugi' : svc(i, R), name = i === 'plus' ? 'Все направления помощи' : SERVICES[i][0];
        return `<g class="v12-hex__c"><g class="v12-hex__f"><a class="v12-hex__a" href="${href}" aria-label="${t(name)}">
        <path class="v12-hex__g1" d="${d}"/><path class="v12-hex__g2" d="${d}"/>
        <path class="v12-hex__body" d="${d}" fill="url(#v12-hf)"/><circle class="v12-hex__core" cx="${r1(x)}" cy="${r1(y)}" r="46" fill="url(#v12-hr)"/><path class="v12-hex__shine" d="${d}" fill="url(#v12-hs)"/>
        <path class="v12-hex__rim" d="${d}"/><path class="v12-hex__run2" d="${d}" pathLength="1"/><path class="v12-hex__run" d="${d}" pathLength="1"/>
        <g transform="translate(${r1(x - 24.2)} ${r1(y - 36)}) scale(2.02)" aria-hidden="true"><path class="v12-hex__ic" d="${i === 'plus' ? PLUS_PATH : ICONS[i]}" pathLength="1"/></g>
        <text class="v12-hex__t" x="${r1(x)}" y="${r1(y + 36)}" aria-hidden="true">${HEX_NAME[i]}</text>
      </a></g></g>`; }).join('')}
    </svg>`;

const RING = [[HW, 0], [-HW, 0], [HW / 2, -1.5 * HR], [-HW / 2, -1.5 * HR], [HW / 2, 1.5 * HR], [-HW / 2, 1.5 * HR]];
const RING2 = [[2 * HW, 0], [-2 * HW, 0], [1.5 * HW, -1.5 * HR], [1.5 * HW, 1.5 * HR], [-1.5 * HW, -1.5 * HR], [-1.5 * HW, 1.5 * HR], [HW, -3 * HR], [0, -3 * HR], [-HW, -3 * HR], [HW, 3 * HR], [0, 3 * HR], [-HW, 3 * HR]];
const badge = key => { const d = hexD(0, 0, HR - 4); return `<svg class="v12-badge" viewBox="-320 -300 640 600" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="v12-hf" x1="0" y1="0" x2="1" y2="1"><stop class="v12-hex__s1" offset="0"/><stop class="v12-hex__s2" offset="1"/></linearGradient>
        <linearGradient id="v12-hs" x1="0" y1="0" x2="0" y2="1"><stop class="v12-hex__s3" offset="0"/><stop class="v12-hex__s4" offset=".55"/></linearGradient>
        <radialGradient id="v12-hr"><stop class="v12-hex__s5" offset="0"/><stop class="v12-hex__s6" offset="1"/></radialGradient>
      </defs>
      <ellipse class="v12-hex__aura" cx="0" cy="0" rx="260" ry="250" fill="url(#v12-hr)"/>
      ${RING2.map(([x, y]) => `<path class="v12-hex__bg v12-hex__bg2" d="${hexD(x, y, HR - 4)}"/>`).join('')}
      ${RING.map(([x, y]) => `<path class="v12-hex__bg" d="${hexD(x, y, HR - 4)}"/>`).join('')}
      <g class="v12-hex__dots">${DOTS.slice(0, 7).map(([x, y, r]) => `<circle class="v12-hex__dot" cx="${r1(x * .6)}" cy="${r1(y * .5 + 60)}" r="${r}"/>`).join('')}</g>
      <g class="v12-hex__c"><g class="v12-hex__f">
        <path class="v12-hex__g1" d="${d}"/><path class="v12-hex__g2" d="${d}"/>
        <path class="v12-hex__body" d="${d}" fill="url(#v12-hf)"/><circle class="v12-hex__core" cx="0" cy="0" r="46" fill="url(#v12-hr)"/><path class="v12-hex__shine" d="${d}" fill="url(#v12-hs)"/>
        <path class="v12-hex__rim" d="${d}"/><path class="v12-hex__run2" d="${d}" pathLength="1"/><path class="v12-hex__run" d="${d}" pathLength="1"/>
        <g transform="translate(-26.4 -26.4) scale(2.2)"><path class="v12-hex__ic" d="${ICONS[key]}" pathLength="1"/></g>
      </g></g>
    </svg>`; };

const head = (id, h, lead = '') => `<div class="v12-head"><h2 id="${id}">${h}</h2>${lead ? `<p class="v12-head__lead">${lead}</p>` : ''}</div>`;

// ===== первый экран =====
const SAYS = [
  ['Бросить в одиночку трудно', 'Тяга, ломка, бессонница — это не слабость характера. С этим работают врачи.'],
  ['Первые дни — рядом врач', 'Детокс в дневном стационаре: тело приходит в себя под наблюдением.'],
  ['Дальше — жизнь без этого', 'Девять месяцев реабилитации рядом с людьми, которые прошли этот путь сами.'],
];
const hero = (R = '') => `<section class="v12-hero x-noanim" aria-labelledby="h">
    <div class="v12-stage">
      ${art()}
      ${hexes(R)}
      <div class="v12-wrap v12-hero__in">
        <div class="v12-hero__text">
          <h1 id="h">Лечение зависимости в Кишинёве</h1>
          <p class="v12-lead">Психиатр-нарколог, детокс и реабилитация в одном центре. Первый шаг — консультация, решать будете вы.</p>
          <p class="v12-acts"><a class="v12-btn" href="#zapis">Записаться на консультацию${GO}</a>${tel('v12-tel')}</p>
          <p class="v12-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
        </div>
        <ol class="v12-says">${map(SAYS, ([a, b], i) => `<li><h2>${t(a)}</h2><p>${t(b)}</p>${i === SAYS.length - 1 ? `<p class="v12-acts"><a class="v12-btn" href="#zapis">Начать с консультации${GO}</a></p>` : ''}</li>`)}</ol>
      </div>
    </div>
  </section>`;

// цифры центра: бегут от нуля, когда полоса появляется на экране (numbers.js из общего site.js)
const NUMS = [C.AFTER[3], [String(Object.keys(SERVICES).length), 'направлений помощи в одном центре'], C.AFTER[0], C.AFTER[1], C.AFTER[2]];
const nums = () => `<section class="v12-sec v12-deep v12-nums x-noanim" aria-labelledby="nums-h">
    <div class="v12-wrap">
      <h2 id="nums-h">С 2005 года рядом с теми, кто решил остановиться</h2>
      <ul class="v12-nums__list">${map(NUMS, ([n, s]) => `<li class="v12-in-u"><b class="x-count">${t(n)}</b><span>${t(s)}</span></li>`)}</ul>
      <p class="v12-nums__src">Данные «Позитивной инициативы» и центра MyLife+</p>
    </div>
  </section>`;

// ===== светлая часть =====
const DOORS = [
  ['tel', 'Позвонить', `Ответит администратор, ${F.phone}`, `tel:${F.tel}`],
  ['testy', 'Проверить себя', 'Пара минут, ответы остаются на вашем экране', '#proverka'],
  ['konsultaciya', 'Спросить в чате', 'Без имени и телефона', '#konsultant'],
];
const TEL_IC = '<svg class="v12-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
const start = () => `${wave('deep', 'pale')}
  <section class="v12-sec v12-pale v12-start x-noanim" aria-labelledby="start-h">
    <div class="v12-wrap v12-start__in">
      <h2 id="start-h">С чего начать</h2>
      <ul class="v12-doors">${map(DOORS, ([i, a, b, h]) => `<li class="v12-in-l"><a href="${h}">${i === 'tel' ? TEL_IC : icon(i)}<b>${t(a)}</b><span>${t(b)}</span></a></li>`)}</ul>
    </div>
  </section>`;

const menu = R => `<section class="v12-sec v12-pale v12-menu x-noanim" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v12-wrap">
      ${head('uslugi-h', 'С чем вы пришли?', `Выберите направление — откроется страница о том, как проходит приём. Ко всем специалистам записывает один администратор: ${tel()}.`)}
      <ul class="v12-grid">${map(Object.keys(SERVICES), s => `<li class="v12-in-pop"><a href="${svc(s, R)}">${icon(s)}<b>${t(SERVICES[s][0])}</b></a></li>`)}</ul>
    </div>
  </section>`;

// «Проверка»: тот же опрос, что в версии 3 (разметку и поведение берёт общий checks.js)
const check = () => `<section class="v12-sec v12-white v12-check x-noanim" id="proverka" aria-labelledby="proverka-h">
    <div class="v12-wrap v12-check__in">
      ${head('proverka-h', 'Узнайте своё состояние за пару минут', 'Вопросы, которыми пользуются врачи. Ответы остаются на вашем экране и нигде не сохраняются.')}
      <div class="tiles q4-box v12-q js-only v12-in-r"><div class="q4-in">
        <p class="q4-ask">Когда вы в последний раз <span class="q4-roll">${map(C.LAST, (x, i) => `<b${i ? ' aria-hidden="true"' : ' class="on"'}>${t(x)}</b>`)}</span></p>
        <p class="q4-line" aria-hidden="true"><i></i><span>Сегодня</span><span>Давно</span><span>Уже не помню</span></p>
        <button type="button" class="v12-btn q4-go">Начать опрос${GO}</button></div>
        <div class="quiz" role="region" aria-label="Проверка" translate="no" hidden></div></div>
      <p class="no-js">Опрос работает с включёнными скриптами. Можно сразу позвонить: ${tel()}.</p>
    </div>
  </section>`;

// «Что мешает прийти» — на тёмном, как первый экран: сомнение серым, ответ светлым. Без медицины, гарантий и цен.
const FEARS = [
  ['Стыдно, вдруг осудят', 'Не осуждать — правило центра. Вы точно не первый, кто пришёл с этим. Говорить можно своими словами.', 'Начать с короткого разговора'],
  ['А вдруг не поможет', 'Чуда никто не обещает. Есть понятный путь, врачи и люди, которые сами его прошли.', 'Разговор с равным консультантом'],
  ['Боюсь бросать резко', 'Это вопрос к врачу, и его стоит задать до того, как бросать. Если пьёте каждый день, резко бросать без врача бывает опасно.', 'Консультация психиатра-нарколога'],
  ['Близкий не хочет лечиться', 'Уговаривать в одиночку не нужно. Начните с консультации для себя: психолог поможет понять, что можно сделать и где ваши границы.', 'Консультация для семьи'],
  ['Нет времени, потом', 'Первый шаг — это разговор, он ни к чему не обязывает. Чем раньше, тем проще.', 'Записаться на удобный день'],
  ['Сколько это стоит', `Стоимость администратор назовёт по телефону ${F.phone}, ещё до записи.`, 'Позвонить и спросить'],
];
const fears = () => `${wave('white', 'deep')}
  <section class="v12-sec v12-deep v12-fears x-noanim" aria-labelledby="fears-h">
    <div class="v12-wrap">
      ${head('fears-h', 'Что мешает прийти', 'Так часто думают перед первым звонком. Вот что можно с этим сделать.')}
      <ul class="v12-fears__list">${map(FEARS, ([q, a, step]) => `<li class="v12-in-l"><h3>${t(q)}</h3><div><p>${t(a)}</p><p class="v12-fears__step">${t(step)}</p></div></li>`)}</ul>
    </div>
  </section>`;

// «Путь»: девять месяцев реабилитации; линия-волна рядом с этапами дорисовывается при прокрутке
const path = (R, more = true) => `${wave('deep', 'pale')}
  <section class="v12-sec v12-pale v12-path x-noanim" id="put" aria-labelledby="put-h">
    <div class="v12-wrap v12-path__in">
      <div class="v12-path__side">${head('put-h', 'Реабилитация: девять месяцев, пять этапов', `Терапевтическое сообщество: ${t(F.rehabPlace)}. Участие только добровольное.`)}
        <p class="v12-big v12-in-u"><b class="x-count">695</b><span>человек завершили программу с 2005 года</span></p>
        <p class="v12-src">Данные «Позитивной инициативы»</p>${more ? `\n        <p><a class="v12-link" href="${R}reabilitaciya/">Как устроена программа</a></p>` : ''}</div>
      <div class="v12-path__run">
        <svg class="v12-thread" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="1" d="M20 0 C 36 60, 4 140, 20 200 S 36 340, 20 400 S 4 540, 20 600 S 36 740, 20 800 S 4 940, 20 1000"/></svg>
        <ol class="v12-path__list">${map(C.PATH, ([title, , when, text]) => `<li class="v12-in-r"><p class="v12-path__when">${t(when)}</p><h3>${t(title)}</h3><p>${t(text)}</p></li>`)}</ol>
      </div>
    </div>
  </section>`;

const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const team = (R, skip = '') => `<section class="v12-sec ${skip ? 'v12-pale' : 'v12-white'} v12-team x-noanim" id="komanda" aria-labelledby="komanda-h">
    <div class="v12-wrap v12-team__in">
      ${head('komanda-h', skip ? 'Вся команда' : 'Команда центра', 'Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.')}
      <ul class="v12-team__list">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li class="v12-in-u"><a href="${who(id, R)}"><b>${t(p.name)}</b><span>${t(p.role)}</span>${GO}</a></li>`; })}</ul>
    </div>
  </section>`;

// чат и частые вопросы на тёмном (разметка чата та же, что в версиях 10 и 3)
const CHIPS = [
  ['Близкий пьёт. Как начать разговор?', 'Муж пьёт. Как с ним поговорить, чтобы не было скандала?'],
  ['Риск ВИЧ после контакта', 'Был секс без презерватива. Я мог заразиться ВИЧ?'],
  ['Панические атаки', 'Накрывает паника. К кому идти?'],
  ['После срыва', 'Был срыв, и стыдно возвращаться. Что делать?'],
];
const qa = list => `<div class="v12-qa">${map(list, ([q, a]) => `<details><summary><span>${t(q)}</span><i aria-hidden="true"></i></summary><div class="v12-qa__a"><p>${t(a)}</p></div></details>`)}</div>`;
const ask = () => `${wave('white', 'deep')}
  <section class="v12-sec v12-deep v12-ask x-noanim" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v12-wrap v12-ask__in">
      <div class="v12-chat v12-in-l">
        <div class="v12-chat__bar"><h2 id="konsultant-h">Вопрос без имени и телефона</h2><p>Ответ сформирует ИИ-ассистент на основе материалов центра. Это не врач.</p></div>
        <div class="route js-only"><div class="log" aria-live="polite" translate="no"></div></div>
        <form class="say js-only">
          <div class="chips">${CHIPS.map(([s, v]) => `<button type="button" value="${t(v)}">${t(s)}</button>`).join('')}</div>
          <div class="pad"><textarea id="say" rows="2" maxlength="600" placeholder="Опишите ситуацию своими словами" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><button type="button" class="link wipe">Стереть</button><button class="v12-send">Спросить</button></div>
          <p class="v12-chat__note"><label for="say">Текст остаётся на вашем экране, пока вы сами не согласитесь отправить его нейросети.</label> Экстренная ситуация — <a class="v12-red" href="tel:112">112</a>.</p>
        </form>
        <p class="no-js v12-chat__nojs">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}. Экстренная ситуация — <a class="v12-red" href="tel:112">112</a>.</p>
      </div>
      <div class="v12-faq v12-in-r">${head('faq-h', 'Частые вопросы')}${qa(C.FAQ)}</div>
    </div>
  </section>`;

const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = (pick = '', from = 'deep') => `${from === 'deep' ? wave('deep', 'white') : ''}
  <section class="v12-sec v12-white v12-zapis x-noanim" id="zapis" aria-labelledby="zapis-h">
    <div class="v12-wrap v12-zapis__in">
      <div>${head('zapis-h', 'Записаться на консультацию', 'Оставьте телефон, администратор перезвонит и предложит время. Можно назвать только имя или псевдоним.')}<p class="v12-zapis__tel">Или позвоните: ${tel()}</p></div>
      <form class="req v12-form v12-in-r" autocomplete="off">
        <div class="js-only v12-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false"><small>Можно только имя или псевдоним</small></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <div class="v12-form__go"><button class="v12-btn">Записаться на консультацию${GO}</button><p class="x-privacy">Номер нужен только для обратного звонка.</p></div>
        </div>
        <p class="v12-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// ===== подстраницы: тот же серый край с волной, на нём значок направления =====
const urgent = u => u ? `<p class="v12-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';
const top = ({ h1, lead, act, actHref = '#zapis', mark, role = '', note = '' }) => `<section class="v12-hero v12-sub x-noanim" aria-labelledby="h">
    <div class="v12-stage">
      ${art('v12-art--sub', 1)}
      ${badge(mark)}
      <div class="v12-wrap v12-hero__in">
        <div class="v12-hero__text">
          <h1 id="h">${h1}</h1>${role ? `\n          <p class="v12-role">${role}</p>` : ''}
          <p class="v12-lead">${lead}</p>${note}
          <p class="v12-acts"><a class="v12-btn" href="${actHref}">${act}${GO}</a>${tel('v12-tel')}</p>
          <p class="v12-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
        </div>
      </div>
    </div>
  </section>
  ${wave('deep', 'pale')}`;
const said = (list, h) => `<section class="v12-sec v12-pale v12-said x-noanim" aria-labelledby="said-h">
    <div class="v12-wrap v12-split">
      ${head('said-h', h, 'Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.')}
      <ul class="v12-said__list">${map(list, x => `<li class="v12-in-l">${t(x)}</li>`)}</ul>
    </div>
  </section>`;
const steps = list => `<section class="v12-sec v12-white v12-steps x-noanim" aria-labelledby="steps-h">
    <div class="v12-wrap">
      ${head('steps-h', 'Как это проходит', 'Без вашего согласия ничего не начнётся.')}
      <ol class="v12-steps__list">${map(list, ([a, b], i) => `<li class="v12-in-u"><span class="v12-steps__n" aria-hidden="true">${i + 1}</span><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;
const faqSec = list => `<section class="v12-sec v12-pale v12-faqsec x-noanim" aria-labelledby="faq-h">
    <div class="v12-wrap v12-split">
      ${head('faq-h', 'Частые вопросы', `Не нашли свой вопрос — позвоните ${tel()}.`)}
      ${qa(list)}
    </div>
  </section>`;
const more = (R, skip) => `<section class="v12-sec v12-pale v12-menu x-noanim" aria-labelledby="more-h">
    <div class="v12-wrap">
      ${head('more-h', 'Что ещё есть в центре', `Если понадобится другой специалист, записывает тот же администратор: ${tel()}.`)}
      <ul class="v12-grid">${map(Object.keys(SERVICES).filter(s => s !== skip), s => `<li class="v12-in-pop"><a href="${svc(s, R)}">${icon(s)}<b>${t(SERVICES[s][0])}</b></a></li>`)}</ul>
    </div>
  </section>`;

// главная версии 12
export const home12 = (R = '') => `${hero(R)}
  ${nums()}
  ${start()}
  ${menu(R)}
  ${check()}
  ${fears()}
  ${path(R)}
  ${team(R)}
  ${ask()}
  ${zapis()}`;

export function service12(slug, R) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug];
  return `${top({ h1: t(name), lead: t(p.lead), act: t(`Записаться ${to}`), note: urgent(p.urgent), mark: slug })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faqSec(p.faq)}
  ${zapis(slug, 'pale')}
  ${more(R, slug)}`;
}

export function rehab12(R) {
  const p = C.PAGES.reabilitaciya;
  return `${top({ h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', mark: 'reabilitaciya' })}
  ${path(R, false).replace(wave('deep', 'pale'), '')}
  ${said(p.when, 'С чем приходят')}
  ${faqSec(p.faq)}
  ${zapis('reabilitaciya', 'pale')}
  ${more(R, 'reabilitaciya')}`;
}

export function member12(id, R) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  return `${top({ h1: t(p.name), role: t(p.role), lead: t(p.say), act: t(`Записаться ${to}`), actHref: `${svc(p.to, R)}#zapis`, mark: p.to })}
  <section class="v12-sec v12-pale v12-said x-noanim" aria-labelledby="does-h">
    <div class="v12-wrap v12-split">
      ${head('does-h', 'Чем поможет', `Первый разговор ни к чему не обязывает. Направление: <a class="v12-link" href="${svc(p.to, R)}">${t(where)}</a>.`)}
      <ul class="v12-said__list">${map(p.does, x => `<li class="v12-in-l">${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${team(R, id)}`;
}

// общая оболочка: полоса 112 и «Быстрый выход» до меню, тёмная шапка, подвал, скрипты (wave.js — последним)
export function shell12({ v, w, R, S, title, desc, body, zapisHref = '#zapis' }) {
  const home = R || './', chat = body.includes('id="konsultant"'), here = s => chat ? s : `${R}${s}`;
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp(chat)}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t(title)}</title>
<meta name="description" content="${t(desc)}">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#06302f">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${R}fonts/manrope-cyrillic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v12.css?v=${w}">
</head>
<body>
<header class="v12-top">
  <div class="v12-strip"><div class="v12-wrap v12-strip__in"><p class="v12-top__sos">Экстренная ситуация — <a href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div></div>
  <div class="v12-wrap v12-bar">
    <a class="v12-skip" href="#top">К содержанию</a>
    <a class="v12-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v12-nav" aria-label="Разделы">
      <a href="${here('#uslugi')}">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${here('#komanda')}">Команда</a><a href="${here('#proverka')}">Проверка</a><a href="${here('#konsultant')}">Спросить</a><a href="${here('#adres')}">Адрес</a>
    </nav>
    <a class="v12-top__tel" href="tel:${F.tel}" aria-label="Позвонить ${F.phone}">${PHONE}<b>${F.phone}</b></a>
    <a class="v12-btn v12-btn--s" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
  ${chat ? wave('white', 'pale') : ''}
  ${appAd(S, false)}
  ${place(S, 'map-cuza', false)}
</main>
${wave('white', 'deep')}
<footer class="v12-foot">
  <div class="v12-wrap v12-foot__in">
    <div><a class="v12-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a><p class="v12-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p>Медицинская тайна. Без постановки на учёт.</p><p class="v12-foot__soc"><a href="https://www.facebook.com/mylifeplus.MD" rel="noopener noreferrer">Facebook</a><a href="https://www.instagram.com/mylife.moldova" rel="noopener noreferrer">Instagram</a></p></div>
    <div><p>Экстренная ситуация — <a class="v12-red" href="tel:112">112</a></p><p class="v12-foot__small">Тестовая версия сайта MyLife+.</p></div>
  </div>
</footer>
${plaque(S, R, '12')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>
<script src="${R}wave.js?v=${w}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

export const page12 = ({ v, w }) => shell12({ v, w, R: '', S: '../', title: 'MyLife+: лечение зависимости в Кишинёве', desc: 'Лечение зависимости в Кишинёве: психиатр-нарколог, психолог, терапевт и гепатолог в одном центре. Детокс, дневной стационар и реабилитация. Медицинская тайна. Без постановки на учёт.', body: home12('') });
