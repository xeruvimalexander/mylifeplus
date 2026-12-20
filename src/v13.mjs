// Версия 13: «Плюс». Первый экран светлый: «my life ✚ начинается», красный плюс бренда. При прокрутке плюс растёт, внутри
// появляется рассвет, окно раскрывается на весь экран, и каждое следующее фото открывается через новый плюс из центра
// (разговор, шаг за шагом, новая жизнь). Дальше страница с цифрами, услугами, проверкой, путём реабилитации, чатом и записью.
// Разметка без style= и без встроенных скриптов (CSP). Свои классы начинаются с v13-; общий site.js ищет .log, .say, .pad, .req,
// .tiles, .quiz и другие по всей странице. R — путь до docs/v13/, S — путь до docs/ (guard.js, site.js, шрифты, картинки).
// Без анимации (скрипты выключены, «уменьшить движение», телефон) страница стоит в покое: первый экран и четыре фото блоками.
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { place, plaque, dock } from './extras.mjs';

export const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const map = (list, f) => list.map(f).join('\n');
export const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
export const logo = `<svg class="v13-logo__svg" viewBox="0 0 282 100" width="100" height="36" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v13-logo__plus" d="${LOGO.plus}"/></svg>`;
export const PHONE = '<svg class="v13-phone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
export const GO = '<svg class="v13-go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
// плюс бренда: размах 100, толщина плеча 34 (те же пропорции, что у окон-плюсов в v13.css и scroll.js)
export const PLUS = '<svg class="v13-plus" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><path d="M-17-50H17V-17H50V17H17V50H-17V17H-50V-17H-17Z"/></svg>';

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
export const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v13: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const [id, p] of Object.entries(C.PEOPLE)) { safe(p.to); safe(p.img ?? `team-${id}`); }
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

export const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
export const who = (id, R) => `${R}komanda/${id}/`;

// ===== фото =====
// v13-<имя>-<ширина>.webp сделаны tools/v13photos.mjs из снимков Wikimedia Commons; ширины и высота самого большого файла
const PICS = {
  dawn: [[1200, 1800, 2400], 1600], table: [[1200, 1800, 2400], 1600], steps: [[1200, 1800, 2200], 1487], beach: [[1200, 1800, 2400], 1236],
  road: [[1000, 1800], 1196], fog: [[800, 1600], 1045], hills: [[800, 1600], 1067], seed: [[800, 1600], 2000], river: [[800, 1600], 1027],
  trees: [[800, 1600], 1067], forest: [[800, 1600], 1067],
  // версия 14 (tools/v14photos.mjs): круг «С чем приходят», круг пути, арка «Правило центра»
  bloom: [[1200, 1800, 2200], 2200], pier: [[1000, 1800], 1800], family: [[800, 1200, 1600], 2000],
};
// снимки направлений из прошлых версий (CC0, подписаны в CREDITS.md): ширина и высота файла -1600
const OLD = { psiholog: 982, terapevt: 1063, gepatolog: 1067, detoks: 1067, kapelnicy: 1063 };
// подписи авторов: простой текст, ссылки проверяются при сборке (лицензии CC BY и CC BY-SA требуют автора, ссылку и лицензию)
const LIC = {
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/', 'Public domain': 'https://commons.wikimedia.org/wiki/Commons:Public_domain',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};
const BY = {
  dawn: ['Caleb Riston', 'CC0', 'PalouseFromSteptoeButteMay2023-1.jpg'],
  table: ['Wilfredor', 'CC0', 'Breakfast_in_%C3%8Ele_d%27Orl%C3%A9ans_072.jpg'],
  steps: ['Basile Morin', 'CC BY-SA 4.0', 'Wooden_staircase_steps_in_the_forest_of_Hallasan_Park_Eorimok_Trail_at_dusk_on_Jeju_Island_in_South_Korea.jpg'],
  beach: ['Ferdous', 'CC BY-SA 3.0', 'Family_walking_at_the_evening,_cox%27s_bazar_.jpg'],
  road: ['Vyacheslav Argenberg', 'CC BY 4.0', 'Snostskali_Valley,_Mountain_road,_Khevi,_Georgia.jpg'],
  fog: ['Thomas Bresson', 'CC BY 3.0', 'Vallee-brouillard.jpg'],
  hills: ['Caleb Riston', 'CC BY 4.0', 'PalouseFromSteptoeButteMay2023-2.jpg'],
  seed: ['Timothy A. Gonsalves', 'CC BY-SA 4.0', 'Adenium_Seedling_18day_Uthandi_Aug21_D72_20806.jpg'],
  river: ['George Chernilevsky', 'Public domain', 'Desna_river_Vinn_meadow_2016_G9.jpg'],
  trees: ['Dietmar Rabich', 'CC BY-SA 4.0', 'D%C3%BClmen,_Umland_--_2014_--_7056.jpg'],
  // четвёртое поле — название снимка: CC BY 2.0 требует его, автор пирса просит указывать
  bloom: ['Holly Victoria Norval', 'CC BY 2.0', 'Dandelion_sunset_(14292205986).jpg', 'Dandelion sunset'],
  pier: ['Dietmar Rabich', 'CC BY-SA 4.0', 'M%C3%BCnster,_Aasee,_Pier_--_2020_--_9215-7.jpg', 'Münster, Aasee, Pier -- 2020 -- 9215-7'],
  family: ['Andre Hunter', 'CC0', 'Family_standing_by_lake_(Unsplash).jpg'],
  forest: ['Pudelek (Marcin Szala)', 'CC BY-SA 4.0', 'Slezsk%C3%A9_Beskydy_-_Ryt%C3%AD%C5%99sk%C3%A1_stezka_(cesta_N%C3%BDdek_-_Velk%C3%A1_%C4%8Cantoryje).JPG'],
};
const COMMONS = /^https:\/\/commons\.wikimedia\.org\/wiki\/File:[A-Za-z0-9%._,()-]+$/;
for (const k of Object.keys(PICS)) { if (!BY[k] || !LIC[BY[k][1]]) throw new Error(`v13: нет подписи у фото ${k}`); safe(`https://commons.wikimedia.org/wiki/File:${BY[k][2]}`, COMMONS); }
const ext = (href, text) => `<a href="${href}" rel="noopener noreferrer">${t(text)}</a>`;
export const credit = k => { const [a, l, f, title] = BY[k]; return `${title ? `«${t(title)}», ` : ''}${ext(`https://commons.wikimedia.org/wiki/File:${f}`, a)}, ${ext(LIC[l], l)}`; };

export const pic = (S, k, sizes, { eager = false, cls = 'v13-img' } = {}) => {
  const [ws, h] = PICS[k], big = ws.at(-1);
  return `<img class="${cls}" src="${S}img/v13-${k}-${ws[1]}.webp" srcset="${ws.map(w => `${S}img/v13-${k}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${big}" height="${h}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
const oldPic = (S, k, sizes) => `<img class="v13-img" src="${S}img/${k}-1600.webp" srcset="${S}img/${k}-800.webp 800w, ${S}img/${k}-1600.webp 1600w" sizes="${sizes}" width="1600" height="${OLD[k]}" alt="" fetchpriority="high" decoding="async">`;

// линейные значки направлений (те же формы, что в версиях 7, 10 и 12)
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
for (const s of Object.keys(SERVICES)) if (!ICONS[s]) throw new Error(`v13: нет значка у услуги ${s}`);
export const icon = s => `<svg class="v13-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[s]}"/></svg>`;
// фото в шапке страницы направления: старые снимки, где они есть, иначе новые из набора v13
const SUBPIC = { narkolog: 'fog', psiholog: 'psiholog', terapevt: 'terapevt', gepatolog: 'gepatolog', testy: 'seed', analizy: 'river', obsledovanie: 'trees', stacionar: 'forest', detoks: 'detoks', kapelnicy: 'kapelnicy', konsultaciya: 'hills', reabilitaciya: 'steps' };
for (const s of Object.keys(SERVICES)) if (!PICS[SUBPIC[s]] && !OLD[SUBPIC[s]]) throw new Error(`v13: нет фото у услуги ${s}`);

export const head = (id, h, lead = '') => `<div class="v13-head"><h2 id="${id}" class="v13-split">${h}</h2>${lead ? `<p class="v13-head__lead v13-rise">${lead}</p>` : ''}</div>`;
export const acts = (href = '#zapis', label = 'Записаться на консультацию') => `<p class="v13-acts"><a class="v13-btn" href="${href}">${t(label)}${GO}</a>${tel('v13-tel')}</p>`;

// ===== первый экран и четыре фото =====
const LAYERS = [
  ['dawn', 'Зависимость — болезнь. Её лечат врачи', 'Психиатр-нарколог, психолог, терапевт и гепатолог работают в одном центре.'],
  ['table', 'Первый шаг — разговор', 'Консультация психиатра-нарколога. Говорить можно прямо, а решать будете вы.'],
  ['steps', 'Шаг за шагом', 'Детокс в дневном стационаре, потом девять месяцев реабилитации рядом с людьми, которые прошли этот путь сами.'],
  ['beach', 'Новая жизнь', 'Семья, работа, планы — то, ради чего всё это.'],
];
const DOCS = ['narkolog', 'psiholog', 'terapevt', 'gepatolog'];
const docs = R => `<ul class="v13-docs">${map(DOCS, s => `<li><a href="${svc(s, R)}">${icon(s)}<span>${t(SERVICES[s][0])}</span></a></li>`)}</ul>`;
const layer = (S, R, [k, h, p], i) => `<div class="v13-layer v13-layer--${i + 1}">
        <div class="v13-layer__img">${pic(S, k, '100vw', { eager: i === 0 })}<span class="v13-layer__red" aria-hidden="true"></span></div>
        <div class="v13-wrap v13-layer__in">
          <h2 class="v13-layer__h v13-split">${t(h)}</h2>
          <p class="v13-layer__p">${t(p)}</p>${i === 0 ? `\n          ${docs(R)}` : ''}${i === LAYERS.length - 1 ? `\n          ${acts()}` : ''}
          <p class="v13-layer__n" aria-hidden="true">0${i + 1} / 0${LAYERS.length}</p>
        </div>
      </div>`;
const scene = (S, R) => `<section class="v13-scene x-noanim" aria-labelledby="h">
    <div class="v13-stage">
      <div class="v13-wrap v13-hero">
        <p class="v13-motto v13-intro"><span class="v13-motto__a">my life</span> <span class="v13-motto__p">${PLUS}</span> <span class="v13-motto__b">начинается</span></p>
        <div class="v13-win v13-intro" aria-hidden="true">${pic(S, 'dawn', '(max-width: 899px) 80vw, 1px', { eager: true })}<span class="v13-win__red"></span></div>
        <div class="v13-hero__low">
          <div class="v13-hero__text">
            <h1 id="h" class="v13-intro v13-split">Лечение зависимости в Кишинёве</h1>
            <p class="v13-lead v13-intro">Психиатр-нарколог, детокс и реабилитация в одном центре.</p>
          </div>
          <div class="v13-hero__act v13-intro">
            ${acts()}
            <p class="v13-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
          </div>
        </div>
      </div>
    </div>
    <div class="v13-story">
      ${LAYERS.map((l, i) => layer(S, R, l, i)).join('\n      ')}
    </div>
  </section>`;

// ===== после сцены: день в сообществе, фраза, девять месяцев плюсами, цифры карточками, близкие, услуги дорожкой =====
// Один день в сообществе: слова из описания первых трёх месяцев (content.mjs, PATH), без часов. Светящаяся лента под ними
// заполняется слева направо по ходу прокрутки (scroll.js). Цвета ленты — в v13.css (stop-color), в разметке только классы.
const DAY = [['Первый шаг', 'звонок или заявка'], ['Потом', 'консультация психиатра-нарколога'], ['Если нужно', 'детокс в дневном стационаре'], ['Девять месяцев', 'реабилитация'], ['Дальше', 'семья, работа, планы']];
const RIB = 'M-40 250 C 140 120, 300 110, 460 190 S 760 300, 920 210 S 1220 90, 1380 170 S 1560 260, 1640 220';
const ribbon = cls => `<svg class="v13-rib ${cls}" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${cls}-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0"/><stop offset=".32"/><stop offset=".58"/><stop offset=".8"/><stop offset="1"/></linearGradient></defs><path d="${RIB}" stroke="url(#${cls}-g)"/></svg>`;
// пункты: [подпись, главное] или [подпись, главное, пояснение]; весь текст проходит через t()
const day = ({ id = 'day-h', h = 'От первого звонка до новой жизни', lead = 'Ко всем специалистам записывает один администратор. Без вашего согласия ничего не начнётся.', items = DAY } = {}) => `<section class="v13-day v13-day--${items.length} x-noanim" aria-labelledby="${id}">
    <div class="v13-day__pin">
      <div class="v13-wrap v13-day__in">
        <div class="v13-day__head">
          <h2 id="${id}" class="v13-split">${t(h)}</h2>
          <p class="v13-rise">${t(lead)}</p>
        </div>
        <ol class="v13-day__cols">${map(items, ([w, x, more]) => `<li><span>${t(w)}</span><b>${t(x)}</b>${more ? `<p>${t(more)}</p>` : ''}</li>`)}</ol>
      </div>
      <div class="v13-day__rib">${ribbon('v13-rib--base')}<div class="v13-day__win"><div class="v13-day__lit">${ribbon('v13-rib--lit')}</div></div></div>
    </div>
  </section>`;

// Фраза на тёмном: слова центра (не отзыв), при прокрутке загораются по одному
const say = () => `<section class="v13-say x-noanim" aria-label="Правило центра">
    <div class="v13-say__pin"><div class="v13-wrap">
      <p class="v13-say__t">Не осуждать — правило центра. Говорить можно прямо, а решать будете вы.</p>
      <p class="v13-say__by">${PLUS}Так работает команда MyLife+</p>
    </div></div>
  </section>`;

// Девять месяцев: 36 плюсов поверх фото дороги (9 месяцев по 4 клетки), справа пять этапов; этап на экране закрашивает свои клетки.
// Группы клеток: g0 — первые дни, g1 — до третьего месяца, g3 — месяцы 4–6, g4 — 7–9 (через одну: неделя в городе, неделя в сообществе)
const cell = i => `<i class="${i === 0 ? 'g0' : i < 12 ? 'g1' : i < 24 ? 'g3' : `g4${i % 2 ? ' v13-city' : ''}`}"></i>`;
const weeks = (R, S, home = true) => `<section class="v13-sec v13-white v13-weeks x-noanim" id="put" aria-labelledby="put-h">
    <div class="v13-wrap v13-weeks__in">
      <div class="v13-weeks__side">
        <figure class="v13-weeks__pic" aria-hidden="true">${pic(S, 'road', '(max-width: 899px) 92vw, 46vw')}
          <div class="v13-grid">${Array.from({ length: 36 }, (_, i) => cell(i)).join('')}<span class="v13-weeks__pause">${PLUS}</span></div>
        </figure>
        <p class="v13-weeks__key" aria-hidden="true"><span><i></i>в сообществе</span><span><i class="v13-city"></i>неделя в городе</span><span><i class="v13-red"></i>три дня дома</span></p>
      </div>
      <div class="v13-weeks__text">
        ${head('put-h', 'Девять месяцев, пять этапов', `Терапевтическое сообщество: ${t(F.rehabPlace)}. Участие только добровольное.`)}
        <ol class="v13-weeks__list">${map(C.PATH, ([title, sub, when, text]) => `<li><p class="v13-weeks__when">${t(when)}</p><h3>${t(title)}</h3><p class="v13-weeks__sub">${t(sub)}</p><p>${t(text)}</p></li>`)}</ol>${home ? `
        <p class="v13-rise"><a class="v13-link" href="${R}reabilitaciya/">Как устроена программа</a></p>` : ''}
      </div>
    </div>
  </section>`;

// Цифры карточками: бегут от нуля (numbers.js из общего site.js); источник в той же секции
const GAIN = [['695', 'человек завершили программу реабилитации с 2005 года'], ...[C.AFTER[0], C.AFTER[1], C.AFTER[2]], C.AFTER[3]];
const gain = () => `<section class="v13-sec v13-pale v13-gain x-noanim" aria-labelledby="gain-h">
    <div class="v13-wrap">
      ${head('gain-h', 'С 2005 года рядом с теми, кто решил остановиться')}
      <ul class="v13-gain__list">${map(GAIN, ([n, x]) => `<li class="v13-rise"><b class="x-count">${t(n)}</b><span>${t(x)}</span></li>`)}</ul>
      <p class="v13-src v13-rise">Данные «Позитивной инициативы» и центра MyLife+</p>
    </div>
  </section>`;

// Близкие: фото раскрывается на весь экран по ходу прокрутки, текст на небе
const kin = (R, S) => `<section class="v13-kin x-noanim" aria-labelledby="kin-h">
    <div class="v13-kin__box">
      <div class="v13-kin__img" aria-hidden="true">${pic(S, 'trees', '100vw')}</div>
      <div class="v13-wrap v13-kin__in">
        <h2 id="kin-h" class="v13-split">Близким тоже нужна поддержка</h2>
        <p class="v13-rise">${t(FEARS[3][1])}</p>
        <p class="v13-rise"><a class="v13-pill" href="${svc('psiholog', R)}">Консультация психолога${GO}</a></p>
      </div>
    </div>
  </section>`;

// С чем вы пришли: на широком экране карточки едут вбок, пока страница прокручивается; на телефоне листаются пальцем
const card = (R, s) => `<li><a href="${svc(s, R)}"><span class="v13-card__ic">${icon(s)}</span><b>${t(SERVICES[s][0])}</b>${C.PAGES[s] && C.PAGES[s].say ? `<span class="v13-card__t">${t(C.PAGES[s].say)}</span>` : ''}<span class="v13-card__go"><span>Подробнее</span>${GO}</span></a></li>`;
const svcs = (R, { skip = '', id = 'uslugi', h = 'С чем вы пришли?', lead = `Выберите направление — откроется страница о том, как проходит приём. Ко всем специалистам записывает один администратор: ${tel()}.` } = {}) => `<section class="v13-svc x-noanim" id="${id}" aria-labelledby="${id}-h">
    <div class="v13-svc__pin">
      <div class="v13-wrap">${head(`${id}-h`, h, lead)}</div>
      <div class="v13-svc__view"><ul class="v13-svc__track">${map(Object.keys(SERVICES).filter(s => s !== skip), s => card(R, s))}</ul></div>
    </div>
  </section>`;

const STORES = [['https://apps.apple.com/md/app/mylife/id6479359654', 'app-store', 'Загрузить в App Store'], ['https://play.google.com/store/apps/details?id=md.com.patientcabinetsi', 'google-play', 'Скачать в Google Play']];
const NOTE_IC = { pill: C.ICONS.pill, chat: C.ICONS.chat, cam: C.ICONS.cam };
export const phones = S => { const N = C.NOTES.slice(0, 3); return `<section class="v13-sec v13-pale v13-app a3 x-noanim" id="prilozhenie" aria-labelledby="app-h">
    <div class="v13-wrap v13-app__in">
      <div class="a3-text">
        ${head('app-h', 'Врач на расстоянии сообщения', 'Приложение MyLife+ напомнит про приём и лекарство и передаст ответ специалиста.')}
        <div class="v13-app__get v13-rise"><img class="v13-app__qr" src="${S}img/app-qr.svg" alt="QR-код приложения MyLife+" width="180" height="180" loading="lazy"><div><p>Наведите камеру или скачайте</p><p class="v13-app__stores">${map(STORES, ([u, i, n]) => `<a href="${u}" rel="noopener noreferrer"><img src="${S}img/${i}-ru.svg" alt="${n}" width="156" height="47" loading="lazy"></a>`)}</p></div></div>
      </div>
      <div class="a3-stage" aria-hidden="true"><div class="a3-card"></div>
        <div class="a3-ph a3-ph--a"><div class="a3-ph__in"><div class="a3-scr a3-scr--lock"><b class="a3-clock">${N.map(([, h], k) => `<span${k ? '' : ' class="on"'}>${h}</span>`).join('')}</b><ul>${map(N, ([i, h, x, y]) => `<li><svg viewBox="0 0 24 24"><path d="${NOTE_IC[i]}"/></svg><span><b>${t(x)}</b>${t(y)}</span><time>${h}</time></li>`)}</ul></div></div></div>
        <div class="a3-ph a3-ph--b"><div class="a3-ph__in"><div class="a3-scr a3-scr--plan"><p class="a3-logo">${logo}</p><p class="a3-day">Сегодня</p><ol>${map(N, ([, h, x], k) => `<li${k < 2 ? ' class="done"' : ''}><i></i><span><b>${t(x)}</b><time>${h}</time></span></li>`)}</ol><p class="a3-ask">Написать специалисту</p></div></div></div>
      </div>
    </div>
  </section>`; };

// «Проверка»: тот же опрос, что в версиях 3 и 12 (разметку и поведение берёт общий checks.js)
export const check = () => `<section class="v13-sec v13-pale v13-check x-noanim" id="proverka" aria-labelledby="proverka-h">
    <div class="v13-wrap v13-check__in">
      ${head('proverka-h', 'Узнайте своё состояние за пару минут', 'Вопросы, которыми пользуются врачи. Ответы остаются на вашем экране и нигде не сохраняются.')}
      <div class="tiles q4-box v13-q js-only v13-rise"><div class="q4-in">
        <p class="q4-ask">Когда вы в последний раз <span class="q4-roll">${map(C.LAST, (x, i) => `<b${i ? ' aria-hidden="true"' : ' class="on"'}>${t(x)}</b>`)}</span></p>
        <p class="q4-line" aria-hidden="true"><i></i><span>Сегодня</span><span>Давно</span><span>Уже не помню</span></p>
        <button type="button" class="v13-btn q4-go">Начать опрос${GO}</button></div>
        <div class="quiz" role="region" aria-label="Проверка" translate="no" hidden></div></div>
      <p class="no-js">Опрос работает с включёнными скриптами. Можно сразу позвонить: ${tel()}.</p>
    </div>
  </section>`;

// «Что мешает прийти» — на тёмном: сомнение и ответ. Без медицины, гарантий и цен.
export const FEARS = Object.freeze([
  ['Стыдно, вдруг осудят', 'Не осуждать — правило центра. Вы точно не первый, кто пришёл с этим. Говорить можно своими словами.', 'Начать с короткого разговора'],
  ['А вдруг не поможет', 'Чуда никто не обещает. Есть понятный путь, врачи и люди, которые сами его прошли.', 'Разговор с равным консультантом'],
  ['Боюсь бросать резко', 'Это вопрос к врачу, и его стоит задать до того, как бросать. Если пьёте каждый день, резко бросать без врача бывает опасно.', 'Консультация психиатра-нарколога'],
  ['Близкий не хочет лечиться', 'Уговаривать в одиночку не нужно. Начните с консультации для себя: психолог поможет понять, что можно сделать и где ваши границы.', 'Консультация для семьи'],
  ['Нет времени, потом', 'Первый шаг — это разговор, он ни к чему не обязывает. Чем раньше, тем проще.', 'Записаться на удобный день'],
  ['Сколько это стоит', `Стоимость администратор назовёт по телефону ${F.phone}, ещё до записи.`, 'Позвонить и спросить'],
]);
const fears = () => `<section class="v13-sec v13-deep v13-fears x-noanim" aria-labelledby="fears-h">
    <div class="v13-wrap">
      ${head('fears-h', 'Что мешает прийти', 'Так часто думают перед первым звонком. Вот что можно с этим сделать.')}
      <ul class="v13-fears__list">${map(FEARS, ([q, a, step]) => `<li class="v13-rise"><h3>${t(q)}</h3><div><p>${t(a)}</p><p class="v13-fears__step">${PLUS}${t(step)}</p></div></li>`)}</ul>
    </div>
  </section>`;

export const ORDER = Object.freeze(['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev']);
// Команда: портреты зигзагом в три дорожки; при прокрутке каждый проявляется из размытия и поднимается (фото те же, что в версиях 3, 7 и 10)
export const face = (S, id) => { const p = C.PEOPLE[id], f = safe(p.img ?? `team-${id}`), [w, h] = p.img ? [645, 860] : [395, 690];
  return `<img src="${S}img/${f}.webp" srcset="${S}img/${f}-300.webp 300w, ${S}img/${f}.webp ${w}w" sizes="(max-width: 899px) 46vw, 360px" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`; };
const team = (R, S, skip = '') => `<section class="v13-sec v13-pale v13-team x-noanim" id="komanda" aria-labelledby="komanda-h">
    <div class="v13-wrap">
      <div class="v13-team__head">${head('komanda-h', skip ? 'Вся команда' : 'Команда центра', 'Врачи, психологи, социальные работники и равные консультанты. Равные консультанты — люди с личным опытом выздоровления.')}</div>
      <ul class="v13-crew">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li><a href="${who(id, R)}">${face(S, id)}<span class="v13-crew__t"><b>${t(p.name)}</b><span>${t(p.role)}</span></span></a></li>`; })}</ul>
    </div>
  </section>`;

// чат и частые вопросы на тёмном (разметка чата та же, что в версиях 10 и 12)
const CHIPS = [
  ['Близкий пьёт. Как начать разговор?', 'Муж пьёт. Как с ним поговорить, чтобы не было скандала?'],
  ['Риск ВИЧ после контакта', 'Был секс без презерватива. Я мог заразиться ВИЧ?'],
  ['Панические атаки', 'Накрывает паника. К кому идти?'],
  ['После срыва', 'Был срыв, и стыдно возвращаться. Что делать?'],
];
export const qa = list => `<div class="v13-qa">${map(list, ([q, a]) => `<details class="v13-rise"><summary><span>${t(q)}</span><i aria-hidden="true"></i></summary><div class="v13-qa__a"><p>${t(a)}</p></div></details>`)}</div>`;
export const ask = () => `<section class="v13-sec v13-deep v13-ask x-noanim" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v13-wrap v13-ask__in">
      <div class="v13-chat v13-rise">
        <div class="v13-chat__bar"><h2 id="konsultant-h">Вопрос без имени и телефона</h2><p>Ответ сформирует ИИ-ассистент на основе материалов центра. Это не врач.</p></div>
        <div class="route js-only"><div class="log" aria-live="polite" translate="no"></div></div>
        <form class="say js-only">
          <div class="chips">${CHIPS.map(([s, v]) => `<button type="button" value="${t(v)}">${t(s)}</button>`).join('')}</div>
          <div class="pad"><textarea id="say" rows="2" maxlength="600" placeholder="Опишите ситуацию своими словами" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><button type="button" class="link wipe">Стереть</button><button class="v13-send">Спросить</button></div>
          <p class="v13-chat__note"><label for="say">Текст остаётся на вашем экране, пока вы сами не согласитесь отправить его нейросети.</label> Экстренная ситуация — <a class="v13-red" href="tel:112">112</a>.</p>
        </form>
        <p class="no-js v13-chat__nojs">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}. Экстренная ситуация — <a class="v13-red" href="tel:112">112</a>.</p>
      </div>
      <div class="v13-faq">${head('faq-h', 'Частые вопросы')}${qa(C.FAQ)}</div>
    </div>
  </section>`;

const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
export const zapis = (pick = '') => `<section class="v13-sec v13-white v13-zapis x-noanim" id="zapis" aria-labelledby="zapis-h">
    <div class="v13-wrap v13-zapis__in">
      <div>${head('zapis-h', 'Записаться на консультацию', 'Оставьте телефон, администратор перезвонит и предложит время. Можно назвать только имя или псевдоним.')}<p class="v13-zapis__tel v13-rise">Или позвоните: ${tel()}</p></div>
      <form class="req v13-form v13-rise" autocomplete="off">
        <div class="js-only v13-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false"><small>Можно только имя или псевдоним</small></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <div class="v13-form__go"><button class="v13-btn">Записаться на консультацию${GO}</button><p class="x-privacy">Номер нужен только для обратного звонка.</p></div>
        </div>
        <p class="v13-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// ===== подстраницы: текст слева, справа окно-плюс с фото направления (вырастает из маленького красного плюса) =====
const urgent = u => u ? `<p class="v13-urgent v13-intro">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';
// шапка подстраницы: фото на всю ширину в скруглённой рамке, текст поверх затемнения (на телефоне — под фото); фото открывается плюсом
const top = ({ S, h1, lead, act, actHref = '#zapis', mark, role = '', note = '' }) => {
  const k = SUBPIC[mark], img = PICS[k] ? pic(S, k, '(max-width: 899px) 100vw, 98vw', { eager: true }) : oldPic(S, k, '(max-width: 899px) 100vw, 98vw');
  return `<section class="v13-sub x-noanim" aria-labelledby="h">
    <div class="v13-cover">
      <div class="v13-cover__img" aria-hidden="true">${img}</div>
      <div class="v13-wrap v13-cover__in">
        <h1 id="h" class="v13-intro v13-split">${h1}</h1>${role ? `\n        <p class="v13-role v13-intro">${role}</p>` : ''}
        <p class="v13-lead v13-intro">${lead}</p>${note}
        <div class="v13-intro">${acts(actHref, act)}
        <p class="v13-sos">Экстренная ситуация — <a href="tel:112">112</a></p></div>
      </div>
    </div>
  </section>`;
};
// крупные фразы: загораются по одной, пока страница прокручивается; без движения видны сразу все
const when = (id, h, lead, list) => `<section class="v13-sec v13-white v13-when x-noanim" aria-labelledby="${id}">
    <div class="v13-wrap v13-when__in">
      ${head(id, h, lead)}
      <ul class="v13-when__list">${map(list, x => `<li>${PLUS}<span>${t(x)}</span></li>`)}</ul>
    </div>
  </section>`;
const SAID = 'Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.';
const faqSec = list => `<section class="v13-sec v13-pale v13-faqsec x-noanim" aria-labelledby="faq-h">
    <div class="v13-wrap v13-split2">
      ${head('faq-h', 'Частые вопросы', `Не нашли свой вопрос — позвоните ${tel()}.`)}
      ${qa(list)}
    </div>
  </section>`;
const more = (R, skip) => svcs(R, { skip, id: 'more', h: 'Что ещё есть в центре', lead: `Если понадобится другой специалист, записывает тот же администратор: ${tel()}.` });

// главная версии 13
export const home13 = (R = '', S = '../') => `${scene(S, R)}
  ${day()}
  ${say()}
  ${weeks(R, S)}
  ${gain()}
  ${kin(R, S)}
  ${svcs(R)}
  ${check()}
  ${fears()}
  ${team(R, S)}
  ${ask()}
  ${zapis()}`;
const HOME_PICS = [...LAYERS.map(([k]) => k), 'road', 'trees'];

export function service13(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug];
  return `${top({ S, h1: t(name), lead: t(p.lead), act: `Записаться ${to}`, note: urgent(p.urgent), mark: slug })}
  ${when('said-h', 'С чем приходят', SAID, p.when)}
  ${day({ id: 'steps-h', h: 'Как это проходит', lead: 'Без вашего согласия ничего не начнётся.', items: p.steps.map(([a, b], i) => [`Шаг ${i + 1}`, a, b]) })}
  ${faqSec(p.faq)}
  ${zapis(slug)}
  ${more(R, slug)}`;
}

export function rehab13(R, S) {
  const p = C.PAGES.reabilitaciya;
  return `${top({ S, h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', mark: 'reabilitaciya' })}
  ${day()}
  ${weeks(R, S, false)}
  ${when('said-h', 'С чем приходят', SAID, p.when)}
  ${faqSec(p.faq)}
  ${zapis('reabilitaciya')}
  ${more(R, 'reabilitaciya')}`;
}

export function member13(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  return `${top({ S, h1: t(p.name), role: t(p.role), lead: t(p.say), act: `Записаться ${to}`, actHref: `${svc(p.to, R)}#zapis`, mark: p.to })}
  ${when('does-h', 'Чем поможет', `Первый разговор ни к чему не обязывает. Направление: <a class="v13-link" href="${svc(p.to, R)}">${t(where)}</a>.`, p.does)}
  ${team(R, S, id)}`;
}
// какие фото v13 стоят на странице: их авторы идут в подвал
export const photosOf = ({ home = false, mark = '' } = {}) => home ? HOME_PICS : [SUBPIC[mark], ...(mark === 'reabilitaciya' ? ['road'] : [])].filter(k => PICS[k]);

// общая оболочка: полоса 112 и «Быстрый выход» до меню, светлая шапка, подвал с подписями фото, скрипты (scroll.js — последним)
export function shell13({ v, w, R, S, title, desc, body, photos, zapisHref = '#zapis' }) {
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
<meta name="theme-color" content="#fbfefd">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${S}fonts/head-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v13.css?v=${w}">
</head>
<body>
<header class="v13-top">
  <div class="v13-strip"><div class="v13-wrap v13-strip__in"><p class="v13-top__sos">Экстренная ситуация — <a href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div></div>
  <div class="v13-wrap v13-bar">
    <a class="v13-skip" href="#top">К содержанию</a>
    <a class="v13-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v13-nav" aria-label="Разделы">
      <a href="${here('#uslugi')}">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${here('#komanda')}">Команда</a><a href="${here('#proverka')}">Проверка</a><a href="${here('#konsultant')}">Спросить</a><a href="${here('#adres')}">Адрес</a>
    </nav>
    <a class="v13-top__tel" href="tel:${F.tel}" aria-label="Позвонить ${F.phone}">${PHONE}<b>${F.phone}</b></a>
    <a class="v13-btn v13-btn--s" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
  ${phones(S)}
  ${place(S, 'map-cuza', false)}
</main>
<footer class="v13-foot">
  <div class="v13-wrap v13-foot__in">
    <div><a class="v13-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a><p class="v13-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p>Медицинская тайна. Без постановки на учёт.</p><p class="v13-foot__soc"><a href="https://www.facebook.com/mylifeplus.MD" rel="noopener noreferrer">Facebook</a><a href="https://www.instagram.com/mylife.moldova" rel="noopener noreferrer">Instagram</a></p></div>
    <div><p>Экстренная ситуация — <a class="v13-red" href="tel:112">112</a></p><p class="v13-foot__small">Тестовая версия сайта MyLife+.</p></div>
  </div>${photos.length ? `
  <div class="v13-wrap"><p class="v13-foot__credit">Фотографии иллюстративные, на них не пациенты центра. Снимки с Wikimedia Commons, кадр и размер изменены: ${photos.map(credit).join('; ')}.</p></div>` : ''}
</footer>
${plaque(S, R, '13')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>
<script src="${R}vendor/gsap.min.js?v=${w}" defer></script>
<script src="${R}vendor/ScrollTrigger.min.js?v=${w}" defer></script>
<script src="${R}vendor/lenis.min.js?v=${w}" defer></script>
<script src="${R}scroll.js?v=${w}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

export const page13 = ({ v, w }) => shell13({ v, w, R: '', S: '../', title: 'MyLife+: лечение зависимости в Кишинёве', desc: 'Лечение зависимости в Кишинёве: психиатр-нарколог, психолог, терапевт и гепатолог в одном центре. Детокс, дневной стационар и реабилитация. Медицинская тайна. Без постановки на учёт.', body: home13('', '../'), photos: photosOf({ home: true }) });
