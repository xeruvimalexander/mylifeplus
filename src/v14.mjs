// Версия 14: «Стекло». Прокрутка по мотивам polpharmabiologics.com, но в концепте MyLife+: стеклянные круги и плюс бренда в скруглённом
// квадрате, крупные строки тонким шрифтом с засечками (Literata). Сцены: первый экран с кругами, которые расходятся и уступают место
// второй фразе; тёмный блок «С чем приходят», где круги собираются в рамку с фото; «Правило центра» — слово уменьшается, фото проясняется;
// «Всё нужное в одном месте» — четыре группы услуг и спираль из плюсов; путь от первого звонка; таблица сомнений; команда; запись.
// Разметка без style= и без встроенных скриптов (CSP). Тексты только уже утверждённые (v13, content.mjs). Свои классы начинаются с v14-,
// общие блоки (проверка, чат, запись, приложение, карта, подстраницы) берутся из версии 13 как есть. R — путь до docs/v14/, S — до docs/.
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { csp } from './pages.mjs';
import { place, plaque, dock } from './extras.mjs';
import { t, map, tel, logo, PHONE, GO, PLUS, safe, svc, who, credit, pic, icon, head, acts, phones, check, face, ask, zapis, FEARS, ORDER, service13, rehab13, member13, photosOf } from './v13.mjs';

// ===== круги и рамка =====
// стеклянные круги: пустые <i>, размер и место у каждого задаёт v14.css (nth-child)
const bubbles = (cls, n) => `<div class="v14-bubbles ${cls}" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`;
// плюс бренда на ромбе из скруглённого квадрата
const tile = cls => `<div class="v14-tile ${cls}" aria-hidden="true"><span>${PLUS}</span></div>`;
// рамка «круг в скруглённом квадрате»: внутри фото, в углу маленький плюс
const frame = (S, k, sizes, cls = '') => `<figure class="v14-frame${cls ? ` ${cls}` : ''}" aria-hidden="true"><div class="v14-frame__c">${pic(S, k, sizes)}</div><span class="v14-frame__p">${PLUS}</span></figure>`;
const sos = () => '<p class="v13-sos">Экстренная ситуация — <a href="tel:112">112</a></p>';

// ===== 1. первый экран: круги, заголовок по центру; при прокрутке круги расходятся, поднимается вторая фраза и ромб с плюсом =====
const hero = () => `<section class="v14-hero x-noanim" aria-labelledby="h">
    <div class="v14-hero__pin">
      ${bubbles('v14-bubbles--hero', 7)}
      <div class="v13-wrap v14-hero__main">
        <h1 id="h" class="v13-intro v13-split">Зависимость — болезнь. Её лечат врачи</h1>
        <p class="v13-lead v13-intro">Психиатр-нарколог, психолог, терапевт и гепатолог работают в одном центре в Кишинёве.</p>
        <div class="v13-hero__act v13-intro">
          ${acts()}
          ${sos()}
        </div>
      </div>
      <div class="v13-wrap v14-hero__two">
        <p class="v14-hero__say">Врачи, тесты, лечение и реабилитация — в одном центре</p>
        ${tile('v14-tile--hero')}
      </div>
    </div>
  </section>`;

// ===== 2. тёмный блок: четыре врача и цифры; круги собираются в рамку с рассветом, рамка растёт и уводит на светлую страницу =====
const DOCS = ['narkolog', 'psiholog', 'terapevt', 'gepatolog'];
const NUMS = [['695', 'человек завершили программу реабилитации с 2005 года'], ...C.AFTER];
const what = (R, S) => `<section class="v14-what x-noanim" aria-labelledby="what-h">
    <div class="v14-what__pin">
      ${bubbles('v14-bubbles--what', 6)}
      <div class="v13-wrap v14-what__in">
        <div class="v14-what__text">
          <h2 id="what-h" class="v13-split">С чем приходят</h2>
          <ul class="v14-what__docs">${map(DOCS, s => `<li><a href="${svc(s, R)}"><b>${t(SERVICES[s][0])}</b><span>${t(C.PAGES[s].say)}</span>${GO}</a></li>`)}</ul>
        </div>
        ${frame(S, 'bloom', '(max-width: 899px) 80vw, 34vw', 'v14-frame--what')}
        <div class="v14-what__nums">
          <ul>${map(NUMS, ([n, x]) => `<li><b class="x-count">${t(n)}</b><span>${t(x)}</span></li>`)}</ul>
          <p class="v13-src">Данные «Позитивной инициативы» и центра MyLife+</p>
        </div>
      </div>
      <div class="v14-what__wipe" aria-hidden="true"></div>
    </div>
  </section>`;

// ===== 3. «Правило центра» на светлом: крупное слово уменьшается к левому краю, рядом проясняется фото; потом «Ради чего всё это» =====
const KNOW = [
  ['Правило центра', 'Не осуждать. Говорить можно прямо, а решать будете вы.'],
  ['Ради чего всё это', 'Семья, работа, планы. А ещё место, куда можно вернуться за поддержкой.'],
];
const know = S => `<section class="v14-know x-noanim" aria-labelledby="know-h">
    <div class="v14-know__pin">
      <div class="v14-know__shape" aria-hidden="true"></div>
      <div class="v13-wrap v14-know__in">
        <figure class="v14-know__pic" aria-hidden="true">${pic(S, 'family', '(max-width: 899px) 92vw, 40vw')}</figure>
        <div class="v14-know__text">${map(KNOW, ([w, p], i) => `<div class="v14-know__item"><h2 class="v14-know__w"${i ? '' : ' id="know-h"'}>${t(w)}</h2><p class="v14-know__p">${t(p)}</p></div>`)}</div>
      </div>
    </div>
  </section>`;

// ===== 4. «Всё нужное в одном месте»: четыре группы идут слева, справа прилипает спираль из двенадцати плюсов и точки-ромбы =====
const PILLARS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка'], ['reh', 'Реабилитация']];
const groupOf = s => s === 'reabilitaciya' ? 'reh' : SERVICES[s][2];
const KEYS = Object.keys(SERVICES);
for (const [g] of PILLARS) if (!KEYS.some(s => groupOf(s) === g)) throw new Error(`v14: пустая группа ${g}`);
const pillars = (R, S) => `<section class="v13-sec v13-pale v14-pillars x-noanim" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v13-wrap">
      ${head('uslugi-h', 'Всё нужное в одном месте', `Ко всем специалистам записывает один администратор: ${tel()}.`)}
      <div class="v14-pillars__in">
        <ul class="v14-pillars__list">${map(PILLARS, ([g, name]) => `<li class="v14-pillar">
          <h3>${t(name)}</h3>
          <ul>${map(KEYS.filter(s => groupOf(s) === g), s => `<li><a href="${svc(s, R)}"><span class="v14-pillar__ic">${icon(s)}</span><b>${t(SERVICES[s][0])}</b>${C.PAGES[s] && C.PAGES[s].say ? `<span>${t(C.PAGES[s].say)}</span>` : ''}${GO}</a></li>`)}</ul>
        </li>`)}</ul>
        <div class="v14-pillars__side" aria-hidden="true">
          <div class="v14-dna">
            <img class="v14-dna__img" src="${S}img/v14-dna-800.webp" srcset="${S}img/v14-dna-800.webp 800w, ${S}img/v14-dna-1200.webp 1200w" sizes="(max-width: 899px) 92vw, 40vw" width="1200" height="1500" alt="" loading="lazy" decoding="async">
            <canvas class="v14-dna__c"></canvas>
            <div class="v14-dots">${'<i></i>'.repeat(PILLARS.length)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>`;

// ===== 5. путь: стеклянный квадрат с заголовком, ниже на тёмном — прилипшая рамка с дорогой и пять шагов по порядку =====
const STEPS = C.PAGES.narkolog.steps;
const PATH5 = [
  ['Первый шаг', 'Звонок или заявка', `<p>Оставьте телефон, администратор перезвонит и предложит время. Можно назвать только имя или псевдоним. Или позвоните: ${tel()}.</p>`],
  ['Консультация', 'Психиатр-нарколог', `<ol class="v14-path__sub">${map(STEPS, ([a, b]) => `<li><b>${t(a)}</b> ${t(b)}</li>`)}</ol>`],
  ['Если нужно', 'Детокс в дневном стационаре', `<p>${t(C.PATH[0][1])} ${t(C.PATH[0][3])}</p>`],
  ['Девять месяцев', 'Реабилитация', `<p>Терапевтическое сообщество: ${t(F.rehabPlace)}. Участие только добровольное.</p><ul class="v14-path__sub">${map(C.PATH.slice(1), ([title, , when]) => `<li><b>${t(when)}</b> ${t(title)}</li>`)}</ul>`],
  ['Дальше', 'Семья, работа, планы', `<p>${t(C.PATH[4][3])}</p>`],
];
const path = (R, S) => `<section class="v13-sec v13-deep v14-path x-noanim" id="put" aria-labelledby="put-h">
    <div class="v13-wrap v14-path__top">
      <div class="v14-glass">
        <h2 id="put-h" class="v13-split">От первого звонка до новой жизни</h2>
        <p class="v13-rise">Ко всем специалистам записывает один администратор. Без вашего согласия ничего не начнётся.</p>
      </div>
    </div>
    <div class="v13-wrap v14-path__in">
      <div class="v14-path__side">${frame(S, 'pier', '(max-width: 899px) 80vw, 36vw', 'v14-frame--path')}</div>
      <ol class="v14-path__list">${map(PATH5, ([k, h, body], i) => `<li><p class="v14-path__n" aria-hidden="true">0${i + 1}</p><div><p class="v14-path__k">${t(k)}</p><h3>${t(h)}</h3>${body}</div></li>`)}</ol>
    </div>
    <div class="v13-wrap v14-path__more"><a class="v13-link" href="${R}reabilitaciya/">Как устроена программа</a></div>
  </section>`;

// ===== 6. таблица сомнений: что мешает прийти, что можно сделать, с чего начать =====
const fears = () => `<section class="v13-sec v13-white v14-fears x-noanim" aria-labelledby="fears-h">
    <div class="v13-wrap">
      ${head('fears-h', 'Что мешает прийти', 'Так часто думают перед первым звонком. Вот что можно с этим сделать.')}
      <table class="v14-table v13-rise">
        <thead><tr><th scope="col">Сомнение</th><th scope="col">Что можно сделать</th><th scope="col">С чего начать</th></tr></thead>
        <tbody>${map(FEARS, ([q, a, step]) => `<tr><th scope="row">${t(q)}</th><td data-l="Что можно сделать">${t(a)}</td><td data-l="С чего начать"><span class="v14-table__step">${PLUS}${t(step)}</span></td></tr>`)}</tbody>
      </table>
    </div>
  </section>`;

// ===== 7. команда: карточки с фото в круге (круг вырастает при прокрутке) =====
const team = (R, S) => `<section class="v13-sec v13-pale v14-team x-noanim" id="komanda" aria-labelledby="komanda-h">
    <div class="v13-wrap">
      ${head('komanda-h', 'Команда центра', 'Врачи, психологи, социальные работники и равные консультанты. Равные консультанты — люди с личным опытом выздоровления.')}
      <ul class="v14-crew">${map(ORDER, id => { const p = C.PEOPLE[id]; return `<li><a href="${who(id, R)}"><span class="v14-crew__face">${face(S, id)}</span><b>${t(p.name)}</b><span>${t(p.role)}</span></a></li>`; })}</ul>
    </div>
  </section>`;

// ===== близким: светлая мятная полоса =====
const kin = R => `<section class="v13-sec v14-kin x-noanim" aria-labelledby="kin-h">
    ${bubbles('v14-bubbles--kin', 3)}
    <div class="v13-wrap v14-kin__in">
      <h2 id="kin-h" class="v13-split">Близким тоже нужна поддержка</h2>
      <p class="v13-rise">${t(FEARS[3][1])}</p>
      <p class="v13-rise"><a class="v13-pill" href="${svc('psiholog', R)}">Консультация психолога${GO}</a></p>
    </div>
  </section>`;

// главная версии 14
export const home14 = (R = '', S = '../') => `${hero()}
  ${what(R, S)}
  ${know(S)}
  <div class="v14-flow">
  <div class="v14-stage" aria-hidden="true"><canvas class="v14-stage__c"></canvas></div>
  ${pillars(R, S)}
  ${path(R, S)}
  </div>
  ${fears()}
  ${team(R, S)}
  ${check()}
  ${ask()}
  ${kin(R)}
  ${zapis()}`;
const HOME_PICS = ['bloom', 'family', 'pier', 'beach'];

// последний экран перед подвалом: тёмный призыв и фото, которое раскрывается до краёв
const final = (S, zapisHref) => `<section class="v14-final x-noanim" aria-labelledby="final-h">
    <div class="v13-wrap v14-final__in">
      <h2 id="final-h" class="v13-split">Первый шаг — один звонок</h2>
      <p class="v13-rise">Оставьте телефон, администратор перезвонит и предложит время.</p>
      <div class="v13-rise">${acts(zapisHref)}</div>
    </div>
    <div class="v14-final__img" aria-hidden="true">${pic(S, 'beach', '100vw')}</div>
  </section>`;

// оболочка: шапка и подвал как в версии 13 (112 и «Быстрый выход» до меню), свой шрифт и стили, scroll.js = v13 + v14
export function shell14({ v, w, R, S, title, desc, body, photos, zapisHref = '#zapis' }) {
  const home = R || './', chat = body.includes('id="konsultant"'), here = s => chat ? s : `${R}${s}`;
  const all = [...new Set([...photos, 'beach'])];
  for (const k of all) safe(k);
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
<link rel="preload" href="${R}fonts/literata-cyrillic-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v14.css?v=${w}">
</head>
<body class="v14">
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
  ${final(S, zapisHref)}
</main>
<footer class="v13-foot v14-foot">
  <div class="v14-foot__mark" aria-hidden="true"><i></i><i></i><span>${PLUS}</span></div>
  <div class="v13-wrap v13-foot__in">
    <div><a class="v13-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a><p class="v13-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p>Медицинская тайна. Без постановки на учёт.</p><p class="v13-foot__soc"><a href="https://www.facebook.com/mylifeplus.MD" rel="noopener noreferrer">Facebook</a><a href="https://www.instagram.com/mylife.moldova" rel="noopener noreferrer">Instagram</a></p></div>
    <div><p>Экстренная ситуация — <a class="v13-red" href="tel:112">112</a></p><p class="v13-foot__small">Тестовая версия сайта MyLife+.</p></div>
  </div>
  <div class="v13-wrap"><p class="v13-foot__credit">Фотографии иллюстративные, на них не пациенты центра. Снимки с Wikimedia Commons, кадр и размер изменены: ${all.map(credit).join('; ')}.</p></div>
</footer>
${plaque(S, R, '14')}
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

export const page14 = ({ v, w }) => shell14({ v, w, R: '', S: '../', title: 'MyLife+: лечение зависимости в Кишинёве', desc: 'Лечение зависимости в Кишинёве: психиатр-нарколог, психолог, терапевт и гепатолог в одном центре. Детокс, дневной стационар и реабилитация. Медицинская тайна. Без постановки на учёт.', body: home14('', '../'), photos: HOME_PICS });
// подстраницы: блоки версии 13 в оболочке версии 14 (заголовки — тем же шрифтом с засечками)
export const service14 = service13, rehab14 = rehab13, member14 = member13, photos14 = photosOf;
