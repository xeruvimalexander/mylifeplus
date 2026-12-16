// Версия 10: «Окна. Вечерний Кишинёв». Страница — фасад панельного дома в сумерках: четыре освещённых окна в первом экране —
// горячие входы, ниже этажи того же дома: услуги окнами подъезда, реабилитация лестничным маршем, команда, вопрос и запись.
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
// Свои классы начинаются с v10-: общий site.js ищет .log, .say, .pad, .msg, .req и другие по всей странице.
// R — путь до docs/v10/, S — путь до docs/ (там guard.js, site.js и фотографии).
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { appAd, place, plaque, dock, hot, trust } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const logo = `<svg class="v10-logo__svg" viewBox="0 0 282 100" width="104" height="37" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v10-logo__plus" d="${LOGO.plus}"/></svg>`;
const GO = '<svg class="v10-go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v10: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const [id, p] of Object.entries(C.PEOPLE)) { safe(p.img ?? `team-${id}`); safe(p.to); }
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;

// фотография человека из PEOPLE: имя в alt только оттуда; alt="" там, где имя уже написано рядом
const photo = (id, S, { cls = 'v10-face', eager = false, alt = true, sizes = '240px' } = {}) => {
  const p = C.PEOPLE[id], f = p.img ?? `team-${id}`, [w, h] = p.img ? [645, 860] : [395, 690];
  return `<img class="${cls}" src="${S}img/${f}-300.webp" srcset="${S}img/${f}-300.webp 300w, ${S}img/${f}.webp ${w}w" sizes="${sizes}" alt="${alt ? t(p.name) : ''}" width="${w}" height="${h}"${eager ? '' : ' loading="lazy"'}>`;
};
const faceOf = p => { const f = p?.face ?? p?.team?.[2]; return f ? Object.keys(C.PEOPLE).find(id => (C.PEOPLE[id].img ?? `team-${id}`) === f) : undefined; };
const own = (p, id) => Boolean(id) && C.PEOPLE[id].name === p.team[0];
const named = (p, id, R) => own(p, id) ? `<a href="${who(id, R)}">${t(p.team[0])}</a>` : t(p.team[0]);

// линейные значки направлений (те же формы, что в версии 7), у реабилитации фирменная стрелка 45°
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
for (const s of Object.keys(SERVICES)) if (!ICONS[s]) throw new Error(`v10: нет значка у услуги ${s}`);
const icon = s => `<svg class="v10-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[s]}"/></svg>`;

// «С чем вы обращаетесь?»: тема → направления, которые ей подходят (маршрутизация, без медицинских обещаний)
const TOPICS = [
  ['Зависимость', 'narkolog detoks kapelnicy stacionar reabilitaciya konsultaciya'],
  ['Зависимость у близкого', 'konsultaciya psiholog narkolog reabilitaciya'],
  ['Тревога, бессонница, истощение', 'psiholog narkolog terapevt'],
  ['ВИЧ и гепатиты', 'testy gepatolog analizy konsultaciya'],
  ['Самочувствие, давление, анализы', 'terapevt obsledovanie analizy kapelnicy'],
  ['Нужна консультация, чтобы определиться', 'konsultaciya terapevt psiholog'],
];
for (const [, k] of TOPICS) for (const s of k.split(' ')) if (!SERVICES[s]) throw new Error(`v10: тема ведёт на неизвестную услугу ${s}`);

// ===== первый экран: фасад =====
// декоративные окна: только картинка, без ссылок (честная карта: кликаются только настоящие входы)
const ROW_TOP = [0, 1, 0, 2], ROW_LOW = [2, 0, 1, 0];
const wins = (row, cls) => `<div class="v10-row ${cls}" aria-hidden="true">${row.map(k => `<span class="v10-win${k ? ` v10-win--on v10-win--${k}` : ''}"><i></i></span>`).join('')}</div>`;
const facade = R => `<div class="v10-fac">
        ${wins(ROW_TOP, 'v10-row--top')}
        ${hot(s => svc(s, R), 'С чего начать')}
        ${wins(ROW_LOW, 'v10-row--low')}
      </div>`;

const hero = R => `<section class="v10-hero" aria-labelledby="h">
    <div class="v10-wrap v10-hero__in">
      <div class="v10-hero__text">
        <h1 id="h">Лечение зависимости в Кишинёве <span class="v10-h1-2">Конфиденциально, под наблюдением врачей</span></h1>
        <p class="v10-lead">Психиатр-нарколог, психолог, терапевт и инфекционист в одном центре. Медицинская тайна. Без постановки на учёт.</p>
        <p class="v10-acts"><a class="v10-btn v10-btn--big" href="#zapis">Записаться на консультацию${GO}</a>${tel('v10-tel')}</p>
        <p class="v10-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
      </div>
      ${facade(R)}
    </div>
  </section>`;

// ===== этаж услуг: окна подъезда =====
const svcItem = (slug, R) => {
  const [title] = SERVICES[slug], p = C.PAGES[slug], id = faceOf(p), face = p && own(p, id);
  return `<li data-s="${slug}"><a class="v10-svc__a" href="${svc(slug, R)}">${icon(slug)}<b>${t(title)}</b>${p?.say ? `<span>${t(p.say)}</span>` : ''}${face ? `<small>${t(C.PEOPLE[id].name)}</small>` : ''}</a></li>`;
};
const pick = R => `<section class="v10-sec v10-pick" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v10-wrap">
      <div class="v10-head"><h2 id="uslugi-h">С чем вы обращаетесь?</h2><p>Выберите тему — покажем профильных специалистов. Ко всем записывает один администратор: ${tel()}.</p></div>
      <div class="v10-topics js-only" role="group" aria-label="Темы обращения">${map(TOPICS, ([n, k]) => `<button class="v10-topic" type="button" aria-pressed="false" data-k="${k}">${t(n)}</button>`)}</div>
      <p class="v10-shown js-only" aria-live="polite">Показаны все ${Object.keys(SERVICES).length} направлений</p>
      <ul class="v10-svc">${map(Object.keys(SERVICES), s => svcItem(s, R))}</ul>
    </div>
  </section>`;

// ===== лестничный марш: девять месяцев, пять этапов =====
const nine = (R, more = true) => `<section class="v10-sec v10-nine" id="put" aria-labelledby="put-h">
    <div class="v10-wrap">
      <div class="v10-head"><h2 id="put-h">Программа реабилитации: девять месяцев, пять этапов</h2><p>Терапевтическое сообщество: ${t(F.rehabPlace)}. Участие только добровольное.${more ? ` <a class="v10-link" href="${R}reabilitaciya/">Как устроена программа</a>` : ''}</p></div>
      <div class="v10-stair">
        <ol>${map(C.PATH, ([title, , when, text]) => `<li><span class="v10-when">${t(when)}</span><h3>${t(title)}</h3><p>${t(text)}</p></li>`)}</ol>
      </div>
      <div class="v10-tally">
        <ul>${map([['695', 'человек завершили программу реабилитации'], ...C.AFTER], ([n, s]) => `<li><b class="x-count">${t(n)}</b><span>${t(s)}</span></li>`)}</ul>
        <p class="v10-src">С 2005 года, данные «Позитивной инициативы»</p>
      </div>
    </div>
  </section>`;

// ===== жильцы дома: команда =====
const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const people = (R, S, skip = '') => `<section class="v10-sec v10-people" id="lyudi" aria-labelledby="lyudi-h">
    <div class="v10-wrap">
      <div class="v10-head"><h2 id="lyudi-h">${skip ? 'Вся команда' : 'Команда центра'}</h2><p>Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.</p></div>
      <ul class="v10-team">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li><a class="v10-person" href="${who(id, R)}"><span class="v10-person__ph">${photo(id, S, { alt: false })}</span><b>${t(p.name)}</b><span>${t(p.role)}</span></a></li>`; })}</ul>
    </div>
  </section>`;

// ===== вопрос без имени и телефона + частые вопросы =====
const CHIPS = [
  ['Близкий пьёт. Как начать разговор?', 'Муж пьёт. Как с ним поговорить, чтобы не было скандала?'],
  ['Риск ВИЧ после контакта', 'Был секс без презерватива. Я мог заразиться ВИЧ?'],
  ['Панические атаки', 'Накрывает паника. К кому идти?'],
  ['После срыва', 'Был срыв, и стыдно возвращаться. Что делать?'],
];
const qa = list => `<div class="v10-qa">${map(list, ([q, a]) => `<details><summary><span>${t(q)}</span><i aria-hidden="true"></i></summary><div class="v10-qa__a"><p>${t(a)}</p></div></details>`)}</div>`;
const ask = () => `<section class="v10-sec v10-ask" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v10-wrap v10-ask__in">
      <div class="v10-chat">
        <div class="v10-chat__bar"><h2 id="konsultant-h">Вопрос без имени и телефона</h2><p>Ответ сформирует ИИ-ассистент на основе материалов центра. Это не врач.</p></div>
        <div class="route js-only"><div class="log" aria-live="polite" translate="no"></div></div>
        <form class="say js-only">
          <div class="chips">${CHIPS.map(([s, v]) => `<button type="button" value="${t(v)}">${t(s)}</button>`).join('')}</div>
          <div class="pad"><textarea id="say" rows="2" maxlength="600" placeholder="Опишите ситуацию своими словами" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><button type="button" class="link wipe">Стереть</button><button class="v10-send">Спросить</button></div>
          <p class="v10-chat__note"><label for="say">Текст остаётся на вашем экране, пока вы сами не согласитесь отправить его нейросети.</label> Экстренная ситуация — <a class="v10-red" href="tel:112">112</a>.</p>
        </form>
        <p class="no-js v10-chat__nojs">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}. Экстренная ситуация — <a class="v10-red" href="tel:112">112</a>.</p>
      </div>
      <div class="v10-faq"><h2 id="faq-h">Частые вопросы</h2>${qa(C.FAQ)}</div>
    </div>
  </section>`;

// ===== запись: домофон =====
const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const CHECK = '<svg class="v10-check" viewBox="0 0 52 52" aria-hidden="true" focusable="false"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>';
const zapis = (pick = '') => `<section class="v10-sec v10-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v10-wrap v10-zapis__in">
      <div class="v10-head"><h2 id="zapis-h">Записаться на консультацию</h2><p>Оставьте телефон, администратор перезвонит и предложит время. Можно назвать только имя или псевдоним.</p><p class="v10-zapis__tel">Или позвоните: ${tel()}</p></div>
      <form class="req v10-form" autocomplete="off">
        <div class="js-only v10-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false"><small>Можно только имя или псевдоним</small></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <div class="v10-form__go"><button class="v10-btn v10-btn--big">Записаться на консультацию${GO}</button><p class="x-privacy">Номер нужен только для обратного звонка.</p></div>
        </div>
        <div class="v10-form__done" aria-hidden="true">${CHECK}</div>
        <p class="v10-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// ===== подстраницы =====
const said = (list, h) => `<section class="v10-sec v10-said" aria-labelledby="said-h">
    <div class="v10-wrap v10-split">
      <div class="v10-head"><h2 id="said-h">${h}</h2><p>Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.</p></div>
      <ul class="v10-when-list">${map(list, x => `<li>${t(x)}</li>`)}</ul>
    </div>
  </section>`;
const steps = list => `<section class="v10-sec v10-steps" aria-labelledby="steps-h">
    <div class="v10-wrap v10-split">
      <div class="v10-head"><h2 id="steps-h">Как это проходит</h2><p>Без вашего согласия ничего не начнётся.</p></div>
      <ol class="v10-steps__list">${map(list, ([a, b], i) => `<li><span class="v10-steps__n" aria-hidden="true">${i + 1}</span><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol>
    </div>
  </section>`;
const faqSec = list => `<section class="v10-sec v10-faqsec" aria-labelledby="faq-h">
    <div class="v10-wrap v10-split">
      <div class="v10-head"><h2 id="faq-h">Частые вопросы</h2><p>Не нашли свой вопрос — позвоните ${tel()}.</p></div>
      ${qa(list)}
    </div>
  </section>`;
const more = (R, skip) => `<section class="v10-sec v10-more" aria-labelledby="more-h">
    <div class="v10-wrap">
      <div class="v10-head"><h2 id="more-h">Что ещё есть в центре</h2><p>Если понадобится другой специалист, записывает тот же администратор: ${tel()}.</p></div>
      <ul class="v10-svc v10-svc--more">${map(Object.keys(SERVICES).filter(s => s !== skip), s => svcItem(s, R))}</ul>
    </div>
  </section>`;
const urgent = u => u ? `<p class="v10-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';

// карточка-окно справа в первом экране подстраницы: фото или значок, строки «К кому / Сначала / Записаться»
const card = ({ id, S, R, title, sub, rows, cap = false, slug = '' }) => `<div class="v10-card">
        ${id ? `<figure class="v10-card__face">${photo(id, S, { cls: 'v10-face', eager: true, sizes: '200px' })}${cap ? `<figcaption><a href="${who(id, R)}">${t(C.PEOPLE[id].name)}</a></figcaption>` : ''}</figure>` : `<span class="v10-card__ic">${icon(slug || 'konsultaciya')}</span>`}
        <p class="v10-card__t">${title}</p>${sub ? `<p class="v10-card__s">${sub}</p>` : ''}
        <dl class="v10-card__rows">${rows.map(([k, v, small]) => `<div><dt>${k}</dt><dd>${v}${small ? `<small>${small}</small>` : ''}</dd></div>`).join('')}</dl>
      </div>`;
// подстраница — фрагмент того же фасада: ряд окон над освещённым окном с фактами
const pane = c => `<div class="v10-fac v10-fac--sub">
        ${wins([1, 0, 2, 0], 'v10-row--top')}
        ${c}
      </div>`;
const top = ({ h1, lead, act, actHref = '#zapis', side, role = '', note = '' }) => `<section class="v10-hero v10-sub" aria-labelledby="h">
    <div class="v10-wrap v10-hero__in">
      <div class="v10-hero__text">
        <h1 id="h">${h1}</h1>${role ? `\n        <p class="v10-role">${role}</p>` : ''}
        <p class="v10-lead">${lead}</p>${note}
        <p class="v10-acts"><a class="v10-btn v10-btn--big" href="${actHref}">${act}${GO}</a>${tel('v10-tel')}</p>
        <p class="v10-sos">Экстренная ситуация — <a href="tel:112">112</a></p>
      </div>
      ${side}
    </div>
  </section>`;

// главная версии 10
export const home10 = (R = '', S = '../') => `${hero(R)}
  ${trust()}
  ${pick(R)}
  ${nine(R)}
  ${people(R, S)}
  ${ask()}
  ${zapis()}`;

export function service10(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug], id = faceOf(p);
  const rows = [['К кому', named(p, id, R), t(p.team[1])], p.steps && ['Сначала', t(p.steps[0][0])], ['Записаться', tel()]].filter(Boolean);
  return `${top({ h1: t(name), lead: t(p.lead), act: t(`Записаться ${to}`), note: urgent(p.urgent), side: pane(card({ S, R, slug, title: 'Приём', sub: p.say ? t(p.say) : '', rows })) })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faqSec(p.faq)}
  ${zapis(slug)}
  ${more(R, slug)}`;
}

export function rehab10(R, S) {
  const p = C.PAGES.reabilitaciya, id = faceOf(p);
  const rows = [['С кем', named(p, id, R), t(p.team[1])], ['Где', t(F.rehabPlace), 'участие только добровольное'], ['Записаться', tel()]];
  return `${top({ h1: 'Реабилитация', lead: t(p.lead), act: 'Записаться на встречу', side: pane(card({ S, R, slug: 'reabilitaciya', title: 'Встреча', sub: p.say ? t(p.say) : '', rows })) })}
  ${nine(R, false)}
  ${said(p.when, 'С чем приходят')}
  ${faqSec(p.faq)}
  ${zapis('reabilitaciya')}
  ${more(R, 'reabilitaciya')}`;
}

export function member10(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  const rows = [['Где', t(F.address), 'центр MyLife+'], ['Направление', `<a href="${svc(p.to, R)}">${t(where)}</a>`], ['Записаться', tel()]];
  return `${top({ h1: t(p.name), role: t(p.role), lead: t(p.say), act: t(`Записаться ${to}`), actHref: `${svc(p.to, R)}#zapis`, side: pane(card({ id, S, R, title: 'Где найти', rows })) })}
  <section class="v10-sec v10-does" aria-labelledby="does-h">
    <div class="v10-wrap v10-split">
      <div class="v10-head"><h2 id="does-h">Чем поможет</h2><p>Первый разговор ни к чему не обязывает. Решать, что делать дальше, будете вы.</p></div>
      <ul class="v10-when-list">${map(p.does, x => `<li>${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${people(R, S, id)}`;
}

// общая оболочка: шапка (112 и «Быстрый выход» до меню), подвал, скрипты
export function shell10({ v, w, R, S, title, desc, body, zapisHref = '#zapis' }) {
  const home = R || './';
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
<meta name="theme-color" content="#164547">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${R}fonts/geologica-cyrillic-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v10.css?v=${w}">
</head>
<body>
<header class="v10-top">
  <div class="v10-strip"><div class="v10-wrap v10-strip__in"><p class="v10-top__sos">Экстренная ситуация — <a href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div></div>
  <div class="v10-wrap v10-bar">
    <a class="v10-skip" href="#top">К содержанию</a>
    <a class="v10-logo" href="${home}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v10-nav" aria-label="Разделы">
      <a href="${R}#uslugi">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${R}#lyudi">Команда</a><a href="${R}#konsultant">Спросить</a><a href="${R}#adres">Контакты</a>
    </nav>
    <a class="v10-top__tel" href="tel:${F.tel}" aria-label="Позвонить ${F.phone}">${PHONE}<span>${F.phone}</span></a>
    <a class="v10-btn" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
  ${appAd(S, false)}
  ${place(S, 'map-cuza', false)}
</main>
<footer class="v10-foot">
  <div class="v10-wrap v10-foot__in">
    <div><p class="v10-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p>Медицинская тайна. Без постановки на учёт.</p></div>
    <div><p>Экстренная ситуация — <a class="v10-red" href="tel:112">112</a></p><p class="v10-foot__small">Тестовая версия сайта MyLife+.</p></div>
  </div>
</footer>
${plaque(S, R, '10')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>
<script src="${R}win.js?v=${w}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

export const page10 = ({ v, w }) => shell10({ v, w, R: '', S: '../', title: 'MyLife+: лечение зависимости в Кишинёве', desc: 'Лечение зависимости в Кишинёве. Конфиденциально, под наблюдением врачей: психиатр-нарколог, психолог, терапевт и инфекционист в одном центре. Медицинская тайна. Без постановки на учёт.', body: home10('', '../') });
