// Версия 8: «Лента и подбор». Анимации на GSAP 3.15.1 (src/v8vendor, файлы пакета без изменений, со своего адреса).
// Фирменная лента один раз прорисовывается в первом экране и встаёт стрелкой 45°, дальше стоит.
// Главный интерактив — «Что беспокоит?»: подходящие направления выходят вперёд (GSAP Flip).
// Тексты только из content.mjs и facts.js. Разметка без style= и без встроенных скриптов: так требует CSP сайта.
// Все свои классы начинаются с v8-: общий site.js ищет .log, .say, .pad, .msg, .req, .menu и другие по всей странице.
// R — путь до docs/v8/, S — путь до docs/ (там guard.js, site.js, шрифты и фотографии).
import { FACTS as F, SERVICES } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';
import { LOGO, csp } from './pages.mjs';
import { versions, plaque, dock, hot } from './extras.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('\n');
const tel = (cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="tel:${F.tel}">${F.phone}</a>`;
const OSM = `https://www.openstreetmap.org/search?query=${encodeURIComponent('бульвар Куза-Водэ 1/5, Кишинёв')}`;
const logo = `<svg class="v8-logo__svg" viewBox="0 0 282 100" width="104" height="37" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${LOGO.word}"/><path class="v8-logo__plus" d="${LOGO.plus}"/></svg>`;
export const VENDOR = ['gsap', 'ScrollTrigger', 'DrawSVGPlugin', 'Flip'];

// имена файлов, страниц и телефоны идут в пути и атрибуты как есть: проверяем их при сборке
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`v8: недопустимое значение «${s}»`); return s; };
for (const k of [...Object.keys(SERVICES), ...Object.keys(C.PEOPLE)]) safe(k);
for (const [id, p] of Object.entries(C.PEOPLE)) { safe(p.img ?? `team-${id}`); safe(p.to); }
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const svc = (s, R) => s === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${s}/`;
const who = (id, R) => `${R}komanda/${id}/`;
// слова заголовка: сначала неразрывные пробелы (предлоги остаются со словом), потом каждое слово экранируется отдельно, потом оборачивается (GSAP SplitText не берём: он вставляет HTML строкой)
const words = s => nb(String(s)).split(' ').map(w => `<span class="v8-w"><span>${t(w)}</span></span>`).join(' ');

// фотография человека из PEOPLE: имя в alt берём только оттуда; alt="" там, где имя уже написано рядом
const photo = (id, S, { cls = 'v8-ph', eager = false, alt = true, sizes = '(max-width: 759px) 40vw, 200px' } = {}) => {
  const p = C.PEOPLE[id], f = p.img ?? `team-${id}`, [w, h] = p.img ? [645, 860] : [395, 690];
  return `<img class="${cls}" src="${S}img/${f}-300.webp" srcset="${S}img/${f}-300.webp 300w, ${S}img/${f}.webp ${w}w" sizes="${sizes}" alt="${alt ? t(p.name) : ''}" width="${w}" height="${h}"${eager ? '' : ' loading="lazy"'}>`;
};
// чья фотография у услуги: ищем человека по имени файла из content.mjs (face или третий элемент team)
const faceOf = p => { const f = p?.face ?? p?.team?.[2]; return f ? Object.keys(C.PEOPLE).find(id => (C.PEOPLE[id].img ?? `team-${id}`) === f) : undefined; };
// фото ставим только если в строке «к кому» стоит именно этот человек
const own = (p, id) => Boolean(id) && C.PEOPLE[id].name === p.team[0];
const named = (p, id, R) => own(p, id) ? `<a href="${who(id, R)}">${t(p.team[0])}</a>` : t(p.team[0]);

// лента из брендбука на заднем фоне первого экрана: поднимается слева направо и переходит в стрелку 45°.
// Две формы (широкая и для телефона), обе лежат слоем под текстом и не выходят за первый экран
const RIBBON = {
  wide: { box: '0 -30 1440 550', body: 'M-80 600 C 240 560, 560 470, 820 340 S 1200 156, 1290 66', head: 'M1182 44 H 1312 V 174', w: 64 },
  narrow: { box: '0 0 400 640', body: 'M-40 700 C 40 600, 150 520, 200 400 S 270 170, 330 110', head: 'M264 96 H 344 V 176', w: 40 },
};
const ribbon = k => { const r = RIBBON[k]; return `<svg class="v8-rib v8-rib--${k}" viewBox="${r.box}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false"><path class="v8-rib__body" d="${r.body}" stroke-width="${r.w}"/><path class="v8-rib__head" d="${r.head}" stroke-width="${r.w}"/></svg>`; };

// «Что беспокоит?»: подписи из WISHES и PAGES.say; направления по смыслу текстов услуг, самые подходящие первыми
const NEEDS = [
  ['alk', 'Алкоголь, наркотики', ['narkolog', 'detoks', 'kapelnicy', 'stacionar', 'reabilitaciya']],
  ['trev', 'Тревога, бессонница', ['psiholog', 'narkolog']],
  ['blizk', 'Зависимость у близкого', ['psiholog', 'konsultaciya', 'reabilitaciya']],
  ['vich', 'ВИЧ, гепатиты', ['testy', 'gepatolog', 'analizy']],
  ['sily', 'Усталость, давление, сахар', ['terapevt', 'obsledovanie', 'analizy']],
  ['start', 'Нужна консультация, чтобы определиться', ['konsultaciya', 'terapevt']],
];
for (const [k, , list] of NEEDS) { safe(k); for (const s of list) if (!SERVICES[s]) throw new Error(`v8: нет услуги ${s}`); }
const GO = '<svg class="v8-go" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 12 L12 4 M6 4 H12 V10"/></svg>';

// карточка без фотографии: имя врача остаётся строкой
const card = (slug, R) => {
  const p = C.PAGES[slug], id = faceOf(p), face = p && own(p, id);
  // ранг подходящего направления: data-v8-<ключ>="место в списке"
  const ranks = NEEDS.map(([k, , list]) => list.includes(slug) ? ` data-v8-${k}="${list.indexOf(slug)}"` : '').join('');
  return `<li class="v8-card"${ranks}><a href="${svc(slug, R)}"><span class="v8-card__t">${t(SERVICES[slug][0])}</span><span class="v8-card__s">${t(p?.say ?? '')}</span>${face ? `<span class="v8-card__who">${t(C.PEOPLE[id].name)}</span>` : ''}${GO}</a></li>`;
};

const pick = (R, S) => `<section class="v8-sec v8-pick" id="uslugi" aria-labelledby="uslugi-h">
    <div class="v8-wrap">
      <div class="v8-head" data-v8-rise><h2 id="uslugi-h">С чем вы обращаетесь?</h2><p>Выберите тему — покажем профильных специалистов. Ко всем специалистам записывает один администратор: ${tel()}.</p></div>
      <div class="v8-need js-only" role="group" aria-label="С чем вы обращаетесь">${map(NEEDS, ([k, n]) => `<button type="button" data-v8-need="${k}" aria-pressed="false">${t(n)}</button>`)}</div>
      <p class="v8-pick__status js-only" id="v8-status" role="status">Показаны все ${Object.keys(SERVICES).length} направлений.</p>
      <ul class="v8-cards" id="v8-cards">${map(Object.keys(SERVICES), s => card(s, R))}</ul>
    </div>
  </section>`;

// реабилитация и статистика в одном блоке: линия этапов заполняется по мере чтения, опубликованные числа бегут один раз
const num = s => String(s).replace(/\D/g, '');
const tally = () => `<ul class="v8-tally" data-v8-rise>${map([['695', 'завершили программу реабилитации'], ...C.AFTER], ([n, s]) => `<li><b class="v8-num" data-v8-n="${num(n)}">${t(n)}</b><span>${t(s[0].toUpperCase() + s.slice(1))}</span></li>`)}</ul>`;
const path = (R, more = true) => `<section class="v8-sec v8-path" id="put" aria-labelledby="put-h">
    <div class="v8-wrap">
      <div class="v8-head" data-v8-rise><h2 id="put-h">Девять месяцев в Берёзках</h2><p>Реабилитация в терапевтическом сообществе: ${t(F.rehabPlace)}. Программа только добровольная.</p></div>
      <div class="v8-stages"><span class="v8-stages__line" aria-hidden="true"><i></i></span>
      <ol>${map(C.PATH, ([title, , when, text]) => `<li data-v8-rise><span class="v8-stages__dot" aria-hidden="true"></span><p class="v8-stages__when">${t(when)}</p><h3>${t(title)}</h3><p>${t(text)}</p></li>`)}</ol></div>
      <h3 class="v8-tally__cap">Итоги, которые опубликовала организация</h3>
      ${tally()}
      ${more ? `<p class="v8-more"><a class="v8-link" href="${R}reabilitaciya/">Как устроена программа и как на неё попасть</a></p>` : ''}
    </div>
  </section>`;

const ORDER = ['mironov', 'avdeeva', 'kiriakov', 'dodon', 'kozhokari', 'stolyarenko', 'modyrka-y', 'modyrka-a', 'pavlenko', 'korotaev'];
const people = (R, S, skip = '') => `<section class="v8-sec v8-people" id="lyudi" aria-labelledby="lyudi-h">
    <div class="v8-wrap">
      <div class="v8-head" data-v8-rise><h2 id="lyudi-h">${skip ? 'Вся команда' : 'Команда центра'}</h2><p>Врачи, психологи и равные консультанты — люди с личным опытом выздоровления.</p></div>
      <ul class="v8-team">${map(ORDER.filter(id => id !== skip), id => { const p = C.PEOPLE[id]; return `<li data-v8-rise><a href="${who(id, R)}">${photo(id, S, { alt: false })}<span class="v8-team__n">${t(p.name)}</span><span class="v8-team__r">${t(p.role)}</span></a></li>`; })}</ul>
    </div>
  </section>`;

const CHIPS = ['Был секс без презерватива. Я мог заразиться ВИЧ?', 'Муж пьёт каждый вечер, а я уже не сплю', 'Накрывает паника. К кому идти?'];
const chat = () => `<section class="v8-sec v8-chat" id="konsultant" aria-labelledby="konsultant-h">
    <div class="v8-wrap">
      <div class="v8-head" data-v8-rise><h2 id="konsultant-h">Спросите без имени и телефона</h2><p class="js-only"><label for="say">О ВИЧ, алкоголе, наркотиках, тревоге, близких. Ответ сформирует ИИ-ассистент на основе материалов центра. Это не консультация врача. Текст остаётся у вас на экране, пока вы сами не согласитесь отправить его нейросети.</label></p></div>
      <div class="v8-chat__grid js-only">
        <form class="say">
          <div class="pad"><textarea id="say" rows="5" maxlength="600" placeholder="Был срыв, и стыдно возвращаться. Что делать?" autocomplete="off" spellcheck="false" writingsuggestions="false" autocapitalize="sentences"></textarea><p class="pad-foot"><button type="button" class="link wipe">Стереть</button><button class="v8-btn">Спросить</button></p></div>
          <div class="chips">${CHIPS.map(s => `<button type="button" value="${t(s)}">${t(s)}</button>`).join('')}</div>
          <p class="v8-chat__sos">Если опасно прямо сейчас, звоните <a href="tel:112">112</a>. Поговорить с человеком: ${tel()}</p>
        </form>
        <div class="route"><div class="log" aria-live="polite" translate="no"></div></div>
      </div>
      <p class="no-js">Чат работает с включёнными скриптами. Позвоните, ответит живой человек: ${tel()}.</p>
    </div>
  </section>`;

const faq = (list, h = 'Что обычно спрашивают') => `<section class="v8-sec v8-faq" aria-labelledby="faq-h">
    <div class="v8-wrap v8-split">
      <div class="v8-head"><h2 id="faq-h">${h}</h2></div>
      <div class="v8-faq__list">${map(list, ([q, a]) => `<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`)}</div>
    </div>
  </section>`;

const GROUPS = [['doc', 'Врачи и психолог'], ['lab', 'Тесты и обследования'], ['care', 'Лечение и поддержка']];
const WHEN = ['Сегодня', 'Завтра утром', 'Завтра после обеда', 'На этой неделе'];
const zapis = (pick = '') => `<section class="v8-sec v8-zapis" id="zapis" aria-labelledby="zapis-h">
    <div class="v8-wrap">
      <div class="v8-head"><h2 id="zapis-h">Записаться на консультацию</h2><p>Оставьте телефон, администратор перезвонит и предложит время. Можно назвать только имя или псевдоним.</p></div>
      <form class="req v8-form" autocomplete="off">
        <div class="js-only v8-form__fields">
          <label>Как к вам обращаться<input name="n" maxlength="40" autocomplete="off" spellcheck="false" writingsuggestions="false" placeholder="Можно только имя или псевдоним"></label>
          <label>Телефон<input name="p" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="+373 60 000 000"></label>
          <label>К кому<select name="s"><option value="">Не знаю — подскажет администратор</option>${map(GROUPS, ([g, n]) => `<optgroup label="${n}">${map(Object.entries(SERVICES).filter(([, s]) => s[2] === g), ([s, [x]]) => `<option value="${s}"${s === pick ? ' selected' : ''}>${t(x)}</option>`)}</optgroup>`)}</select></label>
          <label>Когда удобно<select name="w">${map(WHEN, x => `<option>${x}</option>`)}</select></label>
          <button class="v8-btn v8-btn--light">Записаться на консультацию</button>
          <p class="x-privacy">Номер нужен только для обратного звонка.</p>
        </div>
        <p class="v8-form__status" role="status" translate="no">Тестовая версия: заявка пока никуда не уходит.</p>
        <p class="no-js">Запишитесь по телефону ${tel()}.</p>
      </form>
    </div>
  </section>`;

// первый экран: на главной лента, на внутренних страницах карточка с фото и строками «к кому», «где»
const urgent = u => u ? `<p class="v8-urgent">${t(u[0])} <a href="tel:${safe(u[1], DIGITS)}">${t(u[2])}</a></p>` : '';
const hero = ({ h1, lead, act, actHref = '#zapis', side = '', role = '', note = '', facts = '', sub = true }) => `<section class="v8-hero${sub ? ' v8-hero--sub' : ''}" aria-labelledby="h">
    ${sub ? '' : ribbon('wide') + ribbon('narrow')}
    <div class="v8-wrap v8-hero__in">
      <div class="v8-hero__text">
        <h1 id="h">${words(h1)}</h1>${role ? `\n        <p class="v8-role" data-v8-hero>${t(role)}</p>` : ''}
        <p class="v8-lead" data-v8-hero>${t(lead)}</p>${note}
        <p class="v8-acts" data-v8-hero><a class="v8-btn v8-btn--big" href="${actHref}">${t(act)}</a>${tel('v8-tel')}</p>${facts}
      </div>
      ${side}
    </div>
  </section>`;

const FACTS3 = [['Без постановки на учёт', 'медицинская тайна'], ['Тест на ВИЧ за 15–⁠20 минут', 'экспресс-тест из пальца'], ['Детокс в дневном стационаре', 'рядом врач']];
const home8 = (S) => `${hero({ sub: false, h1: 'Врачи, психологи и реабилитация в одном центре', lead: 'Помощь при зависимости, тревоге и усталости, проверка на ВИЧ и гепатиты. Один центр в Кишинёве. Медицинская тайна. Без постановки на учёт.', act: 'Записаться на консультацию',
    facts: `\n        <ul class="v8-facts" data-v8-hero>${map(FACTS3, ([a, b]) => `<li><b>${t(a)}</b><span>${t(b)}</span></li>`)}</ul>` })}
  <section class="v8-sec v8-hot" aria-labelledby="hot-h">
    <div class="v8-wrap"><h2 class="v8-hot__h" id="hot-h">С чего начать</h2>${hot(svc => svc === 'reabilitaciya' ? 'reabilitaciya/' : `uslugi/${svc}/`)}</div>
  </section>
  ${pick('', S)}
  ${path('')}
  ${people('', S)}
  ${chat()}
  ${faq(C.FAQ)}
  ${zapis()}`;

const side = ({ id, rows, S, R, cap = false, head }) => `<aside class="v8-slip" data-v8-hero aria-label="${t(head)}">
        ${id ? `<figure class="v8-slip__ph">${photo(id, S, { eager: true, sizes: '(max-width: 759px) 36vw, 180px' })}${cap ? `<figcaption><a href="${who(id, R)}">${t(C.PEOPLE[id].name)}</a></figcaption>` : ''}</figure>` : ''}
        <dl>${rows.map(([k, v, small]) => `<div><dt>${k}</dt><dd>${v}${small ? `<small>${small}</small>` : ''}</dd></div>`).join('')}</dl>
      </aside>`;

const said = (list, h) => `<section class="v8-sec v8-said" aria-labelledby="said-h">
    <div class="v8-wrap v8-split">
      <div class="v8-head" data-v8-rise><h2 id="said-h">${h}</h2><p>Так обычно начинают разговор. Если узнали себя или близкого, этого достаточно, чтобы позвонить.</p></div>
      <ul class="v8-said__list">${map(list, x => `<li data-v8-rise>${t(x.replace(/«/g, '„').replace(/»/g, '“'))}</li>`)}</ul>
    </div>
  </section>`;

const steps = list => `<section class="v8-sec v8-path" aria-labelledby="steps-h">
    <div class="v8-wrap">
      <div class="v8-head" data-v8-rise><h2 id="steps-h">Как это проходит</h2><p>Без вашего согласия ничего не начнётся.</p></div>
      <div class="v8-stages v8-stages--${list.length}"><span class="v8-stages__line" aria-hidden="true"><i></i></span>
      <ol>${map(list, ([a, b], i) => `<li data-v8-rise><span class="v8-stages__dot" aria-hidden="true"></span><p class="v8-stages__when">Шаг ${i + 1}</p><h3>${t(a)}</h3><p>${t(b)}</p></li>`)}</ol></div>
    </div>
  </section>`;

// остальные направления на внутренних страницах: те же карточки, без подбора
const more = (R, S, skip) => `<section class="v8-sec v8-pick v8-pick--more" aria-labelledby="more-h">
    <div class="v8-wrap">
      <div class="v8-head" data-v8-rise><h2 id="more-h">Что ещё есть в центре</h2><p>Если понадобится другой специалист, записывает тот же администратор: ${tel()}.</p></div>
      <ul class="v8-cards">${map(Object.keys(SERVICES).filter(s => s !== skip), s => card(s, R))}</ul>
    </div>
  </section>`;

// страница услуги: R = '../../', S = '../../../'
export function service8(slug, R, S) {
  const p = C.PAGES[slug], [name, to] = SERVICES[slug], id = faceOf(p);
  const rows = [['К кому', named(p, id, R), t(p.team[1])], p.steps && ['Сначала', t(p.steps[0][0])], ['Записаться', tel()]].filter(Boolean);
  return `${hero({ h1: name, lead: p.lead, act: `Записаться ${to}`, note: urgent(p.urgent), side: side({ head: 'Приём', id, rows, S, R, cap: !own(p, id) }) })}
  ${said(p.when, 'С чем приходят')}
  ${steps(p.steps)}
  ${faq(p.faq, 'Частые вопросы')}
  ${zapis(slug)}
  ${more(R, S, slug)}`;
}

// реабилитация: R = '../', S = '../../'
export function rehab8(R, S) {
  const p = C.PAGES.reabilitaciya, id = faceOf(p);
  const rows = [['С кем', named(p, id, R), t(p.team[1])], ['Где', t(F.rehabPlace), 'участие только добровольное'], ['Записаться', tel()]];
  return `${hero({ h1: 'Реабилитация', lead: p.lead, act: 'Записаться на встречу', side: side({ head: 'Встреча', id, rows, S, R, cap: !own(p, id) }) })}
  ${path(R, false)}
  ${said(p.when, 'С чем приходят')}
  ${faq(p.faq, 'Частые вопросы')}
  ${zapis('reabilitaciya')}
  ${more(R, S, 'reabilitaciya')}`;
}

// страница человека из команды: R = '../../', S = '../../../'
export function member8(id, R, S) {
  const p = C.PEOPLE[id], [where, to] = SERVICES[p.to];
  const rows = [['Где', t(F.address), 'центр MyLife+'], ['Направление', `<a href="${svc(p.to, R)}">${t(where)}</a>`], ['Записаться', tel()]];
  return `${hero({ h1: p.name, role: p.role, lead: p.say, act: `Записаться ${to}`, actHref: `${svc(p.to, R)}#zapis`, side: side({ head: 'Будет рядом', id, rows, S, R: '' }) })}
  <section class="v8-sec v8-said" aria-labelledby="does-h">
    <div class="v8-wrap v8-split">
      <div class="v8-head" data-v8-rise><h2 id="does-h">Чем поможет</h2><p>${t('Первый разговор ни к чему не обязывает. Решать, что делать дальше, будете вы.')}</p></div>
      <ul class="v8-said__list v8-said__list--plain">${map(p.does, x => `<li data-v8-rise>${t(x)}</li>`)}</ul>
    </div>
  </section>
  ${people(R, S, id)}`;
}

// реклама приложения в подвале: заголовок, QR и магазины доступны всем; телефон с уведомлениями дня только картинка (aria-hidden).
// Без скриптов и при «уменьшить движение» виден готовый кадр; motion.js по кругу выводит уведомления, пока блок на экране
const STORES = [['https://apps.apple.com/md/app/mylife/id6479359654', 'app-store', 'Загрузить в App Store'], ['https://play.google.com/store/apps/details?id=md.com.patientcabinetsi', 'google-play', 'Скачать в Google Play']];
for (const [, k] of STORES) safe(k);
const app = S => `<section class="v8-app" aria-labelledby="app-h">
    <div class="v8-wrap"><div class="v8-app__card">
      <svg class="v8-app__rib" viewBox="0 0 900 420" preserveAspectRatio="xMinYMax meet" aria-hidden="true" focusable="false"><path d="M-40 470 C 160 450, 340 400, 470 320 S 610 190, 690 110" stroke-width="44"/><path d="M612 94 H 706 V 188" stroke-width="44"/></svg>
      <div class="v8-app__text">
        <p class="v8-app__kick">Приложение MyLife+</p>
        <h2 id="app-h">Врач на расстоянии сообщения</h2>
        <p class="v8-app__lead">${t('Напомнит про приём и лекарство и передаст ответ специалиста.')}</p>
        <div class="v8-app__get"><img class="v8-app__qr" src="${S}img/app-qr.svg" alt="QR-код приложения MyLife+" width="112" height="112" loading="lazy"><div><p>Наведите камеру или скачайте</p><p class="v8-app__stores">${map(STORES, ([u, k, n]) => `<a href="${u}" rel="noopener noreferrer"><img src="${S}img/${k}-ru.svg" alt="${n}" width="156" height="47" loading="lazy"></a>`)}</p></div></div>
      </div>
      <div class="v8-app__phone" aria-hidden="true"><div class="v8-app__screen">
        <p class="v8-app__clock">${t(C.NOTES[0][1])}</p><p class="v8-app__day">Сегодня</p>
        <ul class="v8-app__notes">${map(C.NOTES, ([i, h, a, b]) => `<li><span class="v8-app__ic"><svg viewBox="0 0 24 24"><path d="${C.ICONS[i]}"/></svg></span><span class="v8-app__msg"><b>${t(a)}</b>${t(b)}</span><time>${t(h)}</time></li>`)}</ul>
      </div></div>
    </div></div>
  </section>`;

// общая оболочка: шапка с 112 и «Скрыть сайт» до меню, подвал, скрипты (guard.js первым, GSAP и motion.js после site.js)
export function shell8({ v, w, R, S, title, desc, body, zapisHref = '#zapis' }) {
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
<meta name="theme-color" content="#b6e8e3">
<link rel="icon" href="${S}img/favicon.svg" type="image/svg+xml">
<script src="${S}guard.js"></script>
<script src="${R}head.js?v=${w}"></script>
<link rel="preload" href="${S}fonts/head-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}v8.css?v=${w}">
</head>
<body>
<header class="v8-top">
  <div class="v8-wrap v8-safe"><p>Экстренная ситуация — <a class="v8-sos" href="tel:112">112</a></p><a class="exit" href="https://www.meteo.md/" rel="noreferrer" title="Откроет прогноз погоды. Клавиша Esc делает то же. История браузера не стирается.">Быстрый выход</a></div>
  <div class="v8-wrap v8-bar">
    <a class="v8-skip" href="#top">К содержанию</a>
    <a class="v8-logo" href="${R || './'}" aria-label="MyLife+, главная">${logo}</a>
    <nav class="v8-nav" aria-label="Разделы">
      <a href="${R}#uslugi">Услуги</a><a href="${R}reabilitaciya/">Реабилитация</a><a href="${R}#lyudi">Команда</a><a href="${R}#konsultant">Спросить</a>
    </nav>
    <a class="v8-btn" href="${zapisHref}">Записаться</a>
  </div>
</header>
<main id="top">
  ${body}
</main>
<footer class="v8-foot">
  ${app(S)}
  <div class="v8-wrap v8-foot__in">
    <div><p class="v8-foot__big">${tel()}</p><p>Регистратура: <a href="tel:${F.deskTel}">${F.desk}</a></p><p><a href="mailto:${F.mail}">${F.mail}</a></p></div>
    <div><p>${t(F.address)}</p><p><a href="${OSM}" rel="noopener noreferrer">Открыть на карте</a></p></div>
    <div><p>Экстренная ситуация — <a class="v8-sos" href="tel:112">112</a></p><p class="v8-foot__small">${versions(S, R, '8')}</p></div>
  </div>
</footer>
${plaque(S, R, '8')}
${dock(zapisHref)}
<script src="${S}site.js?v=${v}" defer></script>
${VENDOR.map(f => `<script src="${R}vendor/${f}.min.js" defer></script>`).join('\n')}
<script src="${R}motion.js?v=${w}" defer></script>
</body>
</html>
`;
  return html.replace(/>([^<]+)</g, (m, s) => `>${nb(s)}<`);
}

// сборка: пишет docs/v8/ целиком. put(путь, содержимое), read(путь в src)
export function build8({ v, put, read, hash }) {
  for (const f of VENDOR) put(`vendor/${f}.min.js`, read(`v8vendor/${f}.min.js`));
  const css = `${read('css/v8.css', 'utf8')}\n${read('css/polish.css', 'utf8')}`, head = read('js/v8head.js', 'utf8'), motion = read('js/v8motion.js', 'utf8');
  put('v8.css', css); put('head.js', head); put('motion.js', motion);
  const w = hash(css + head + motion);
  put('index.html', shell8({ v, w, R: '', S: '../', title: 'MyLife+: помощь при зависимости в Кишинёве', desc: 'Психиатр-нарколог, психолог, терапевт, тесты на ВИЧ и гепатиты, детокс и реабилитация в одном центре в Кишинёве. Медицинская тайна. Без постановки на учёт.', body: home8('../') }));
  for (const s of Object.keys(C.PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell8({ v, w, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${C.PAGES[s].lead} Телефон ${F.phone}.`, body: r ? rehab8(R, S) : service8(s, R, S) })); }
  for (const [id, p] of Object.entries(C.PEOPLE)) { const R = '../../', S = '../../../';
    put(`komanda/${id}/index.html`, shell8({ v, w, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member8(id, R, S), zapisHref: `${svc(p.to, R)}#zapis` })); }
}
