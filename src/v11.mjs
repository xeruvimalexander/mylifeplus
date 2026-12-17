// Версия 11: «Светлая приёмная». Раскладка по мотивам сайта японской клиники (pegasus-clinic.com): воздух, тонкие линии,
// разрядка, овальные фото, бледные слова-водяные знаки, колонка связи справа. Код, тексты и картинки свои: тексты из content.mjs
// и facts.js, фото из src/img. Вместо звёздочки на концах линий — фирменный плюс, вместо фиолетового — бирюза брендбука.
// Разметка без style= и без встроенных скриптов (CSP). Свои классы начинаются с v11-; общий site.js ищет .log, .say, .pad, .req,
// .tiles, .quiz и другие по всей странице. R — путь до docs/v11/, S — путь до docs/ (guard.js, site.js, фотографии).
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { appAd, place, plaque, dock } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const logo = `<svg class="v11-logo__svg" viewBox="0 0 282 100" width="100" height="36" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v11-logo__plus" d="${LOGO.plus}"/></svg>`;
const PLUS = cls => `<svg class="${cls}" viewBox="232 -4 53 53" aria-hidden="true" focusable="false"><path d="${LOGO.plus}"/></svg>`;
const PHONE = '<svg class="v11-phone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
const PEN = '<svg class="v11-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>';
const GO = '<svg class="v11-go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6"/></svg>';

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v11: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const p of Object.values(C.PEOPLE)) safe(p.to);
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;
// фотография крупно — только у психиатра-нарколога (решение пользователя: согласие остальных на фото не подтверждено)
const STAR = 'mironov';

// фото из src/img: обработанные снимки CC0, без людей из центра
// имя → ширина и высота большого файла, ширины малого и большого файлов
const PHOTO = { kapelnicy: [1600, 1063], psiholog: [1600, 983], terapevt: [1600, 1063], gepatolog: [1600, 1067], reabilitaciya: [1600, 1872], detoks: [1600, 1067], bereg: [2000, 1146, 1000, 2000], rassvet: [2400, 1600, 1400, 2400] };
const pic = (f, S, sizes, { eager = false, cls = '' } = {}) => { const [w, h, a = 800, b = 1600] = PHOTO[safe(f)]; return `<img${cls ? ` class="${cls}"` : ''} src="${S}img/${f}-${a}.webp" srcset="${S}img/${f}-${a}.webp ${a}w, ${S}img/${f}-${b}.webp ${b}w" sizes="${sizes}" alt="" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`; };
const star = (S, sizes, eager = false) => `<img src="${S}img/doc-mironov.webp" alt="" width="645" height="860" sizes="${sizes}"${eager ? '' : ' loading="lazy"'}>`;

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
for (const s of Object.keys(SERVICES)) if (!ICONS[s]) throw new Error(`v11: нет значка у услуги ${s}`);
const icon = (s, cls = 'v11-ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[s]}"/></svg>`;

// заголовок секции, как у референса: вразрядку, под ним короткая черта и пояснение (без подписи над заголовком)
const head = (id, h, lead = '') => `<div class="v11-head"><h2 id="${id}">${h}</h2>${lead ? `<p class="v11-head__lead">${lead}</p>` : ''}</div>`;
const ghost = (w, cls = '') => `<span class="v11-ghost${cls ? ` ${cls}` : ''}" aria-hidden="true">${w}</span>`;
const rule = (end = false) => `<div class="v11-rule${end ? ' v11-rule--end' : ''}" aria-hidden="true">${PLUS('v11-orn')}</div>`;

// ===== первый экран =====
const hero = S => `<section class="v11-hero" aria-labelledby="h">
    <div class="v11-wrap v11-hero__in">
      <div class="v11-hero__text">
        <h1 id="h">Лечение зависимости <span>в Кишинёве</span></h1>
        <p class="v11-lead">Психиатр-нарколог, психолог, терапевт и гепатолог в одном центре на бульваре Куза-Водэ. Детокс, дневной стационар и реабилитация в Берёзках.</p>
        <p class="v11-acts"><a class="v11-btn" href="#zapis">Записаться на консультацию${GO}</a>${tel('v11-tel')}</p>
        <p class="v11-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
      </div>
      <figure class="v11-oval v11-oval--hero">${pic('gepatolog', S, '(max-width: 759px) 80vw, 420px', { eager: true })}</figure>
      <div class="v11-hero__side">
        ${PLUS('v11-mark')}
        <p>Без осуждения и без спешки. Сначала выслушаем, потом вместе составим план. Без вашего согласия ничего не начнётся.</p>
      </div>
    </div>
  </section>`;

// строка «С чего начать» на месте новостей референса: две двери без звонка
const start = () => `<section class="v11-start" aria-labelledby="start-h">
    <div class="v11-wrap">
      ${rule()}
      <div class="v11-start__in">
        <h2 id="start-h">С чего начать</h2>
        <a class="v11-start__a" href="#proverka"><span class="v11-start__c">${icon('testy')}</span><span><span class="v11-start__k">Пара минут <i>Проверка</i></span><b>Вопросы, которыми пользуются врачи. Ответы остаются на вашем экране</b></span></a>
        <a class="v11-start__a" href="#konsultant"><span class="v11-start__c">${icon('konsultaciya')}</span><span><span class="v11-start__k">Без звонка <i>Чат</i></span><b>Спросите на сайте, без имени и телефона</b></span></a>
      </div>
    </div>
  </section>`;

// «Слово»: обращение центра
const word = S => `<section class="v11-msg" aria-labelledby="msg-h">
    <div class="v11-wrap v11-msg__in">
      <div><p class="v11-big" aria-hidden="true">Слово</p><p class="v11-msg__sub">Всё нужное в одном месте, и никто не читает мораль</p></div>
      <div><h2 id="msg-h">Помощь без осуждения</h2>
        <p>Мы центр помощи при зависимости, ВИЧ и гепатитах. Здесь работают врачи, психологи и равные консультанты: люди, которые сами прошли путь восстановления. Можно прийти самому или прийти за близкого. Темп выбираете вы.</p></div>
    </div>
    <figure class="v11-oval v11-oval--mid">${pic('psiholog', S, '(max-width: 759px) 60vw, 300px')}</figure>
  </section>`;

// врач крупно, как директор у референса
const doctor = (R, S) => { const p = C.PEOPLE[STAR]; return `<section class="v11-doc" id="vrach" aria-labelledby="vrach-h">
    <div class="v11-wrap v11-doc__in">
      <figure class="v11-doc__ph">${star(S, '(max-width: 759px) 90vw, 560px')}</figure>
      <div class="v11-doc__text">
        <p class="v11-doc__who"><span class="v11-doc__tag">Врач</span><span><b id="vrach-h">${t(p.name)}</b><small>${t(p.role)}</small></span></p>
        <p class="v11-doc__say">${t(p.say)}</p>
        <ul class="v11-dots">${map(p.does, x => `<li>${t(x)}</li>`)}</ul>
        <p class="v11-pills"><a class="v11-pill" href="${svc(p.to, R)}">Записаться к психиатру-наркологу${GO}</a><a class="v11-pill" href="${who(STAR, R)}">Подробнее о враче${GO}</a></p>
      </div>
    </div>
    ${ghost('Врач')}
  </section>`; };

// «Обещание»: что будет на первой встрече (только то, что уже есть на сайте)
const PROMISE = [
  ['Без осуждения', 'Говорите своими словами. Здесь не стыдят и не читают нотаций.'],
  ['Без спешки', 'Сначала выслушаем и разберёмся, что происходит. План — потом.'],
  ['Без давления', 'Решать будете вы. Без вашего согласия ничего не начнётся.'],
  ['Медицинская тайна', 'О вашем обращении никому не сообщают без вашего согласия. Без постановки на учёт.'],
];
const promise = () => `<section class="v11-sec v11-promise" aria-labelledby="promise-h">
    <div class="v11-wrap v11-promise__in">
      ${head('promise-h', 'Что обещаем на первой встрече')}
      <ol class="v11-promise__list">${map(PROMISE, ([a, b]) => `<li>${PLUS('v11-orn')}<h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;

// «Почему мы»: три причины с фото, большие бледные номера
const REASONS = [
  ['kapelnicy', 'Всё в одном центре', 'Психиатр-нарколог, психолог, терапевт и гепатолог работают вместе. Экспресс-тесты на ВИЧ и гепатиты, детокс, дневной стационар и реабилитация — там же.'],
  ['bereg', 'Рядом те, кто прошёл это сам', 'Равные консультанты сами прошли путь восстановления. С ними можно говорить своими словами, а к врачу пойти потом.'],
  ['reabilitaciya', 'С 2005 года', '695 человек завершили программу реабилитации. Данные «Позитивной инициативы».'],
];
const reasons = S => `<section class="v11-sec v11-why" aria-labelledby="why-h">
    <div class="v11-wrap">
      ${head('why-h', 'Почему выбирают MyLife+', 'Опытные врачи и люди с личным опытом выздоровления.')}
      <ol class="v11-why__list">${map(REASONS, ([f, a, b], i) => `<li><span class="v11-why__n" aria-hidden="true">0${i + 1}</span><figure class="v11-why__ph">${pic(f, S, '(max-width: 759px) 90vw, 30vw')}</figure><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
    ${ghost('Почему', 'v11-ghost--left')}
  </section>`;

// «Первый шаг»: три услуги, с которых обычно начинают, фото в капсулах
const FIRST = [['konsultaciya', 'terapevt', ['для себя', 'для близкого']], ['testy', 'rassvet', ['ВИЧ', 'гепатиты', '15–20 минут']], ['detoks', 'detoks', ['под наблюдением врача']]];
const first = (R, S) => `<section class="v11-sec v11-first" aria-labelledby="first-h">
    <div class="v11-wrap">
      <div class="v11-first__top">${head('first-h', 'С чего обычно начинают')}<p class="v11-first__note">Не знаете, что выбрать? Начните с консультации или позвоните: ${tel()}.</p></div>
      <ol class="v11-first__list">${map(FIRST, ([s, f, tags], i) => { const [name] = SERVICES[s], p = C.PAGES[s]; return `<li><div class="v11-first__text"><h3><span aria-hidden="true">0${i + 1}</span>${t(name)}</h3><p class="v11-tags">${map(tags, x => `<i>${t(x)}</i>`)}</p><p>${t(p?.lead ?? p?.say ?? '')}</p><p class="v11-pills"><a class="v11-pill" href="${svc(s, R)}">Подробнее${GO}</a><a class="v11-pill" href="#zapis">Записаться${GO}</a></p></div><figure class="v11-cap">${pic(f, S, '(max-width: 759px) 90vw, 40vw')}</figure></li>`; })}</ol>
    </div>
  </section>`;

// «Меню»: с чем пришли — все направления кружками в большой скруглённой рамке
const menu = R => `<section class="v11-sec v11-menu" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v11-wrap">
      <div class="v11-menu__frame">
        <div class="v11-menu__head">${head('uslugi-h', 'С чем вы пришли?', `Выберите направление — откроется страница с тем, как проходит приём. Ко всем специалистам записывает один администратор: ${tel()}.`)}
          <p class="v11-pills v11-pills--c"><a class="v11-pill" href="#proverka">Пройти проверку${GO}</a><a class="v11-pill" href="#konsultant">Спросить в чате${GO}</a></p></div>
        <ul class="v11-menu__grid">${map(Object.keys(SERVICES), s => `<li><a href="${svc(s, R)}"><span class="v11-menu__c">${icon(s)}</span><b>${t(SERVICES[s][0])}</b></a></li>`)}</ul>
        ${ghost('Услуги', 'v11-ghost--side')}
      </div>
    </div>
  </section>`;

// «Проверка»: тот же опрос, что в версии 3 (разметку и поведение берёт общий checks.js)
const check = () => `<section class="v11-sec v11-check" id="proverka" aria-labelledby="proverka-h">
    ${ghost('Проверка', 'v11-ghost--top')}
    <div class="v11-wrap v11-check__in">
      ${head('proverka-h', 'Узнайте своё состояние за пару минут', 'Вопросы, которыми пользуются врачи. Ответы остаются на вашем экране и нигде не сохраняются.')}
      <div class="tiles q4-box v11-q js-only"><div class="q4-in">
        <p class="q4-ask">Когда вы в последний раз <span class="q4-roll">${map(C.LAST, (x, i) => `<b${i ? ' aria-hidden="true"' : ' class="on"'}>${t(x)}</b>`)}</span></p>
        <p class="q4-line" aria-hidden="true"><i></i><span>Сегодня</span><span>Давно</span><span>Уже не помню</span></p>
        <button type="button" class="v11-btn q4-go">Начать опрос${GO}</button></div>
        <div class="quiz" role="region" aria-label="Проверка" translate="no" hidden></div></div>
      <p class="no-js">Опрос работает с включёнными скриптами. Можно сразу позвонить: ${tel()}.</p>
    </div>
  </section>`;

// «Что мешает прийти»: частые страхи и что с ними можно сделать. Без медицины, без гарантий и без цен.
const FEARS = [
  ['Стыдно, вдруг осудят', 'сам', 'Не осуждать — правило центра. Вы точно не первый, кто пришёл с этим. Говорить можно своими словами.', 'Начать с короткого разговора'],
  ['А вдруг не поможет', 'сам', 'Чуда никто не обещает. Есть понятный путь, врачи и люди, которые сами его прошли. Можно сначала поговорить с равным консультантом.', 'Разговор с равным'],
  ['Боюсь, что будет плохо без алкоголя или таблеток', 'сам', 'Это вопрос к врачу, и его стоит задать до того, как бросать. Если пьёте каждый день, не бросайте резко без врача: это бывает опасно.', 'Консультация психиатра-нарколога'],
  ['Он не будет слушать', 'близкий', 'Уговаривать в одиночку не нужно. Начните с консультации для себя: психолог поможет понять, что можно сделать и где ваши границы.', 'Консультация для семьи'],
  ['Нет времени, потом', 'сам', 'Первый шаг — это разговор, он ни к чему не обязывает. Чем раньше, тем проще.', 'Записаться на удобный день'],
  ['Сколько это стоит', 'сам и близкий', `Стоимость администратор назовёт по телефону ${F.phone}, ещё до записи.`, 'Позвонить и спросить'],
];
const fears = () => `<section class="v11-sec v11-fears" aria-labelledby="fears-h">
    <div class="v11-wrap">
      ${head('fears-h', 'Что мешает прийти', 'Так часто думают перед первым звонком. Вот что можно с этим сделать.')}
      <ul class="v11-fears__list">${map(FEARS, ([q, who, a, step]) => `<li><h3>${t(q)}</h3><dl><div><dt>Кому</dt><dd>${t(who)}</dd></div><div><dt>Что можно сделать</dt><dd>${t(a)}</dd></div><div><dt>Первый шаг</dt><dd>${t(step)}</dd></div></dl></li>`)}</ul>
    </div>
  </section>`;

// «Путь»: девять месяцев реабилитации списком, как колонка статей у референса
const path = (R, more = true) => `<section class="v11-sec v11-path" id="put" aria-labelledby="put-h">
    <div class="v11-wrap v11-path__in">
      <div class="v11-path__side">${head('put-h', 'Реабилитация: девять месяцев, пять этапов', `Терапевтическое сообщество: ${t(F.rehabPlace)}. Участие только добровольное.`)}
        <ul class="v11-tally">${map([['695', 'человек завершили программу'], ...C.AFTER.slice(0, 3)], ([n, s]) => `<li><b class="x-count">${t(n)}</b><span>${t(s)}</span></li>`)}</ul>
        <p class="v11-src">С 2005 года, данные «Позитивной инициативы»</p>${more ? `\n        <p><a class="v11-link" href="${R}reabilitaciya/">Как устроена программа</a></p>` : ''}</div>
      <ol class="v11-path__list">${map(C.PATH, ([title, , when, text]) => `<li><p class="v11-path__when"><i>${t(when)}</i></p><h3>${t(title)}</h3><p>${t(text)}</p></li>`)}</ol>
    </div>
  </section>`;

// команда: имена и роли без фото (решение пользователя), крупно только врач выше
const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const team = (R, skip = '') => `<section class="v11-sec v11-team" id="komanda" aria-labelledby="komanda-h">
    <div class="v11-wrap v11-team__in">
      ${head('komanda-h', skip ? 'Вся команда' : 'Команда центра', 'Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.')}
      <ul class="v11-team__list">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li><a href="${who(id, R)}"><b>${t(p.name)}</b><span>${t(p.role)}</span>${GO}</a></li>`; })}</ul>
    </div>
  </section>`;

// вопрос без имени и телефона + частые вопросы (разметка чата та же, что в версии 10)
const CHIPS = [
  ['Близкий пьёт. Как начать разговор?', 'Муж пьёт. Как с ним поговорить, чтобы не было скандала?'],
  ['Риск ВИЧ после контакта', 'Был секс без презерватива. Я мог заразиться ВИЧ?'],
  ['Панические атаки', 'Накрывает паника. К кому идти?'],
  ['После срыва', 'Был срыв, и стыдно возвращаться. Что делать?'],
];
const qa = list => `<div class="v11-qa">${map(list, ([q, a]) => `<details><summary><span>${t(q)}</span><i aria-hidden="true"></i></summary><div class="v11-qa__a"><p>${t(a)}</p></div></details>`)}</div>`;
const ask = () => `<section class="v11-sec v11-ask" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v11-wrap v11-ask__in">
      <div class="v11-chat">
        <div class="v11-chat__bar"><h2 id="konsultant-h">Вопрос без имени и телефона</h2><p>Ответ сформирует ИИ-ассистент на основе материалов центра. Это не врач.</p></div>
        <div class="route js-only"><div class="log" aria-live="polite" translate="no"></div></div>
        <form class="say js-only">
          <div class="chips">${CHIPS.map(([s, v]) => `<button type="button" value="${t(v)}">${t(s)}</button>`).join('')}</div>
          <div class="pad"><textarea id="say" rows="2" maxlength="600" placeholder="Опишите ситуацию своими словами" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><button type="button" class="link wipe">Стереть</button><button class="v11-send">Спросить</button></div>
          <p class="v11-chat__note"><label for="say">Текст остаётся на вашем экране, пока вы сами не согласитесь отправить его нейросети.</label> Экстренная ситуация — <a class="v11-red" href="tel:112">112</a>.</p>
        </form>
        <p class="no-js v11-chat__nojs">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}. Экстренная ситуация — <a class="v11-red" href="tel:112">112</a>.</p>
      </div>
      <div class="v11-faq">${head('faq-h', 'Частые вопросы')}${qa(C.FAQ)}</div>
    </div>
  </section>`;

// три большие плитки, как «меню / цены / акции» у референса
const tiles = R => `<nav class="v11-tiles" aria-label="Разделы центра">
    <a href="#uslugi"><b>Все направления</b><span>${Object.keys(SERVICES).length} направлений, один администратор</span></a>
    <a href="${R}reabilitaciya/"><b>Реабилитация</b><span>Девять месяцев в Берёзках</span></a>
    <a href="#komanda"><b>Команда центра</b><span>Врачи, психологи, равные консультанты</span></a>
  </nav>`;

// запись
const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = (pick = '') => `<section class="v11-sec v11-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v11-wrap v11-zapis__in">
      <div>${head('zapis-h', 'Записаться на консультацию', 'Оставьте телефон, администратор перезвонит и предложит время. Можно назвать только имя или псевдоним.')}<p class="v11-zapis__tel">Или позвоните: ${tel()}</p></div>
      <form class="req v11-form" autocomplete="off">
        <div class="js-only v11-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false"><small>Можно только имя или псевдоним</small></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <div class="v11-form__go"><button class="v11-btn">Записаться на консультацию${GO}</button><p class="x-privacy">Номер нужен только для обратного звонка.</p></div>
        </div>
        <p class="v11-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// ===== подстраницы =====
const urgent = u => u ? `<p class="v11-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';
const top = ({ h1, lead, act, actHref = '#zapis', fig, role = '', note = '', ghost: g = '' }) => `<section class="v11-hero v11-sub" aria-labelledby="h">
    <div class="v11-wrap v11-hero__in">
      <div class="v11-hero__text">
        <h1 id="h">${h1}</h1>${role ? `\n        <p class="v11-role">${role}</p>` : ''}
        <p class="v11-lead">${lead}</p>${note}
        <p class="v11-acts"><a class="v11-btn" href="${actHref}">${act}${GO}</a>${tel('v11-tel')}</p>
        <p class="v11-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
      </div>
      ${fig}
    </div>${g ? `\n    ${ghost(g, 'v11-ghost--hero')}` : ''}
  </section>
  <div class="v11-wrap">${rule()}</div>`;
const SVC_PHOTO = ['kapelnicy', 'psiholog', 'terapevt', 'gepatolog', 'reabilitaciya', 'detoks'];
const figOf = (slug, S) => SVC_PHOTO.includes(slug) ? `<figure class="v11-oval v11-oval--sub">${pic(slug, S, '(max-width: 759px) 70vw, 360px', { eager: true })}</figure>` : `<figure class="v11-oval v11-oval--sub v11-oval--ic">${icon(slug, 'v11-ic v11-ic--big')}</figure>`;
const said = (list, h) => `<section class="v11-sec v11-said" aria-labelledby="said-h">
    <div class="v11-wrap v11-split">
      ${head('said-h', h, 'Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.')}
      <ul class="v11-said__list">${map(list, x => `<li>${PLUS('v11-orn')}${t(x)}</li>`)}</ul>
    </div>
  </section>`;
const steps = list => `<section class="v11-sec v11-steps" aria-labelledby="steps-h">
    <div class="v11-wrap">
      ${head('steps-h', 'Как это проходит', 'Без вашего согласия ничего не начнётся.')}
      <ol class="v11-steps__list">${map(list, ([a, b], i) => `<li><span class="v11-steps__n" aria-hidden="true">0${i + 1}</span><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;
const faqSec = list => `<section class="v11-sec v11-faqsec" aria-labelledby="faq-h">
    <div class="v11-wrap v11-split">
      ${head('faq-h', 'Частые вопросы', `Не нашли свой вопрос — позвоните ${tel()}.`)}
      ${qa(list)}
    </div>
  </section>`;
const more = (R, skip) => `<section class="v11-sec v11-menu v11-more" aria-labelledby="more-h">
    <div class="v11-wrap">
      <div class="v11-menu__frame">
        <div class="v11-menu__head">${head('more-h', 'Что ещё есть в центре', `Если понадобится другой специалист, записывает тот же администратор: ${tel()}.`)}</div>
        <ul class="v11-menu__grid">${map(Object.keys(SERVICES).filter(s => s !== skip), s => `<li><a href="${svc(s, R)}"><span class="v11-menu__c">${icon(s)}</span><b>${t(SERVICES[s][0])}</b></a></li>`)}</ul>
      </div>
    </div>
  </section>`;

// главная версии 11
export const home11 = (R = '', S = '../') => `${hero(S)}
  ${start()}
  ${word(S)}
  ${doctor(R, S)}
  ${promise()}
  ${reasons(S)}
  ${first(R, S)}
  ${menu(R)}
  ${check()}
  ${fears()}
  ${path(R)}
  ${team(R)}
  ${ask()}
  ${tiles(R)}
  ${zapis()}`;

export function service11(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug];
  return `${top({ ghost: 'Приём', h1: t(name), lead: t(p.lead), act: t(`Записаться ${to}`), note: urgent(p.urgent), fig: figOf(slug, S) })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faqSec(p.faq)}
  ${zapis(slug)}
  ${more(R, slug)}`;
}

export function rehab11(R, S) {
  const p = C.PAGES.reabilitaciya;
  return `${top({ ghost: 'Путь', h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', fig: figOf('reabilitaciya', S) })}
  ${path(R, false)}
  ${said(p.when, 'С чем приходят')}
  ${faqSec(p.faq)}
  ${zapis('reabilitaciya')}
  ${more(R, 'reabilitaciya')}`;
}

export function member11(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  const fig = id === STAR ? `<figure class="v11-oval v11-oval--sub">${star(S, '(max-width: 759px) 70vw, 360px', true)}</figure>` : `<figure class="v11-oval v11-oval--sub v11-oval--ic">${icon(p.to, 'v11-ic v11-ic--big')}</figure>`;
  return `${top({ ghost: 'Врач', h1: t(p.name), role: t(p.role), lead: t(p.say), act: t(`Записаться ${to}`), actHref: `${svc(p.to, R)}#zapis`, fig })}
  <section class="v11-sec v11-said" aria-labelledby="does-h">
    <div class="v11-wrap v11-split">
      ${head('does-h', 'Чем поможет', `Первый разговор ни к чему не обязывает. Направление: <a class="v11-link" href="${svc(p.to, R)}">${t(where)}</a>.`)}
      <ul class="v11-said__list">${map(p.does, x => `<li>${PLUS('v11-orn')}${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${team(R, id)}`;
}

// общая оболочка: полоса 112 и «Быстрый выход» до меню, шапка, колонка связи справа, подвал, скрипты
export function shell11({ v, w, R, S, title, desc, body, zapisHref = '#zapis' }) {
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
<meta name="theme-color" content="#f5faf9">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${R}fonts/old-standard-tt-cyrillic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v11.css?v=${w}">
</head>
<body>
<header class="v11-top">
  <div class="v11-strip"><div class="v11-wrap v11-strip__in"><p class="v11-top__sos">Экстренная ситуация — <a href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div></div>
  <div class="v11-bar">
    <a class="v11-skip" href="#top">К содержанию</a>
    <a class="v11-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v11-nav" aria-label="Разделы">
      <a href="${here('#uslugi')}">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${here('#komanda')}">Команда</a><a href="${here('#proverka')}">Проверка</a><a href="${here('#konsultant')}">Спросить</a><a href="${here('#adres')}">Адрес</a>
    </nav>
    <a class="v11-btn v11-btn--s" href="${zapisHref}">Записаться</a>
    <a class="v11-top__tel" href="tel:${F.tel}" aria-label="Позвонить ${F.phone}">${PHONE}<b>${F.phone}</b><small>Регистратура ${F.desk}</small></a>
  </div>
</header>
<nav class="v11-rail" aria-label="Связаться">
  <a href="${here('#konsultant')}"><i class="v11-rail__c v11-rail__c--g">${icon('konsultaciya')}</i>Спросить<br>в чате</a>
  <a href="${zapisHref}"><i class="v11-rail__c">${PEN}</i>Запись<br>на приём</a>
  <a href="${here('#proverka')}"><i class="v11-rail__c">${icon('testy')}</i>Проверка<br>за 2 минуты</a>
</nav>
<main id="top">
  ${body}
  ${appAd(S, false)}
  ${place(S, 'map-cuza', false)}
</main>
<footer class="v11-foot">
  <div class="v11-wrap v11-foot__in">
    <div><a class="v11-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a><p class="v11-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p>Медицинская тайна. Без постановки на учёт.</p><p class="v11-foot__soc"><a href="https://www.facebook.com/mylifeplus.MD" rel="noopener noreferrer">Facebook</a><a href="https://www.instagram.com/mylife.moldova" rel="noopener noreferrer">Instagram</a></p></div>
    <div><p>Экстренная ситуация — <a class="v11-red" href="tel:112">112</a></p><p class="v11-foot__small">Тестовая версия сайта MyLife+.</p></div>
  </div>
</footer>
${plaque(S, R, '11')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

export const page11 = ({ v, w }) => shell11({ v, w, R: '', S: '../', title: 'MyLife+: лечение зависимости в Кишинёве', desc: 'Лечение зависимости в Кишинёве: психиатр-нарколог, психолог, терапевт и гепатолог в одном центре. Детокс, дневной стационар и реабилитация. Медицинская тайна. Без постановки на учёт.', body: home11('', '../') });
