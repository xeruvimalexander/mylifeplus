import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import crypto from 'node:crypto';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs'; import { FACTS, SERVICES } from '../src/js/facts.js';
const d = new URL('../docs/v13/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const all = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => fs.statSync(new URL(f, d)).isFile());
const pages = all.filter(f => f.endsWith('.html'));
const h = read('index.html');
const hasChat = s => s.includes('id="say"') || s.includes('class="log');
const part = (s, id) => s.slice(s.indexOf(`id="${id}"`), s.indexOf('</section>', s.indexOf(`id="${id}"`)));

// в docs/v13 только эти файлы: ничего лишнего не уйдёт в публикацию (проверка безопасности плана v13, 2026-12-20)
const FILE = /^(index\.html|v13\.css|head\.js|scroll\.js|vendor\/(gsap|ScrollTrigger|lenis)\.min\.js|(uslugi\/[a-z]+|reabilitaciya|komanda\/[a-z-]+)\/index\.html)$/;
test('версия 13: только свои файлы, главная, все услуги, реабилитация и вся команда', () => {
  for (const f of all) assert.match(f, FILE, f);
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
// библиотеки взяты из npm без изменений: gsap@3.15.1 (integrity sha512-63yjWRFW…BumBg==), lenis@1.3.32 (sha512-tDXuM5pj…lTjDig==)
const VENDOR = {
  'gsap.min.js': '3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b',
  'ScrollTrigger.min.js': 'b5bb360661f478f0ff6ffa11500d8ce5e2b6aaf6f7288237cdca3aac9548035a',
  'lenis.min.js': 'be2b1f28bf56b848ae9e1a43edd0ab44def7f87ecd5268e1f7b6f4efce1a69dc',
};
test('версия 13: GSAP и Lenis — те самые файлы, байт в байт', () => {
  for (const [f, sum] of Object.entries(VENDOR)) {
    for (const u of [new URL(`../src/v13vendor/${f}`, import.meta.url), new URL(`vendor/${f}`, d)]) assert.equal(crypto.createHash('sha256').update(fs.readFileSync(u)).digest('hex'), sum, `${u.pathname}`);
  }
  assert.deepEqual(fs.readdirSync(new URL('../src/v13vendor/', import.meta.url)).sort(), Object.keys(VENDOR).sort());
});
test('версия 13: guard.js первый, head.js до site.js, библиотеки и scroll.js последними, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js') && at('site.js') < at('gsap.min.js') && at('gsap.min.js') < at('ScrollTrigger.min.js') && at('ScrollTrigger.min.js') < at('lenis.min.js') && at('lenis.min.js') < at('scroll.js'), f);
    assert.equal(scripts.length, 7, `${f}: guard, head, site, три библиотеки и scroll`);
    for (const x of scripts.slice(2)) assert.match(x, / defer$/, `${f}: defer`);
    assert.ok(!/<svg[^>]*>(?:(?!<\/svg>)[\s\S])*<(style|script)\b/i.test(s), `${f}: стиль или скрипт внутри svg`);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.match(s, /<meta name="referrer" content="no-referrer">/, f);
    assert.ok(!/googleapis|gstatic|\s(src|srcset)="[^"]*https?:|<link\b[^>]*href="https?:/.test(s), `${f}: всё своё, без чужих файлов`);
  }
  const css = read('v13.css');
  assert.ok(!/@import|googleapis|gstatic|url\(\s*["']?https?:/i.test(css), 'v13.css: без чужих файлов');
});
test('версия 13: внешние ссылки без передачи адреса страницы', () => {
  for (const f of pages) for (const m of read(f).matchAll(/<a\b[^>]*href="https?:[^>]*>/g)) {
    if (m[0].includes('class="exit"')) { assert.match(m[0], /rel="noreferrer"/, `${f}: выход`); continue; }
    assert.match(m[0], /\srel="noopener noreferrer"/, `${f}: ${m[0].slice(0, 90)}`);
  }
});
test('версия 13: сеть только у чата, а чат только на главной', () => {
  for (const f of pages) {
    const s = read(f), chat = hasChat(s);
    assert.equal(chat, f === 'index.html', `${f}: чат`);
    assert.ok(s.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(s.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: connect-src`);
  }
  const chat = part(h, 'konsultant'), rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
  assert.ok(chat.includes('href="tel:112"'), '112 у чата');
  assert.match(chat, /<label for="say">/);
});
test('версия 13: проверка из версии 3 только на главной, ответы не уходят', () => {
  const q = part(h, 'proverka');
  for (const c of ['class="tiles', 'class="q4-in"', 'q4-go', 'class="quiz"', 'q4-roll']) assert.ok(q.includes(c), c);
  assert.match(q, /Ответы\s+остаются\s+на\s+вашем\s+экране/);
  assert.equal((h.match(/class="tiles/g) || []).length, 1, 'одна проверка');
  for (const f of pages.filter(f => f !== 'index.html')) assert.ok(!read(f).includes('class="tiles'), `${f}: проверка`);
});
test('версия 13: 112 и «Быстрый выход» в шапке до меню, 112 в первом экране, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    assert.match(head, /class="exit" href="https:\/\/www\.meteo\.md\/"[^>]*title="Откроет прогноз погоды/, `${f}: подсказка у выхода`);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
    const main = s.slice(s.indexOf('<main')), first = main.slice(0, main.indexOf('class="v13-story') > 0 ? main.indexOf('class="v13-story') : main.indexOf('</section>'));
    assert.ok(first.includes('href="tel:112"'), `${f}: 112 в первом экране`);
  }
});
test('версия 13: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say[ "][\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
// фото: только иллюстрации без людей-пациентов, alt пустой (они не несут смысла), у каждого снимка v13 — автор в подвале
const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
const OLD = ['psiholog', 'terapevt', 'gepatolog', 'detoks', 'kapelnicy'];
const AUTHOR = { dawn: 'Caleb Riston', table: 'Wilfredor', steps: 'Basile Morin', beach: 'Ferdous', road: 'Vyacheslav Argenberg', fog: 'Thomas Bresson', hills: 'Caleb Riston', seed: 'Timothy A. Gonsalves', river: 'George Chernilevsky', trees: 'Dietmar Rabich', forest: 'Pudelek (Marcin Szala)' };
test('версия 13: фото — свои файлы, пустой alt, автор и лицензия каждого снимка в подвале той же страницы', () => {
  for (const f of pages) {
    const s = read(f), foot = s.slice(s.indexOf('<footer')), used = new Set();
    for (const m of s.matchAll(/<img\b[^>]*>/g)) {
      const own = m[0].match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      if (own) { assert.ok(EXTRA_IMG[own] && m[0].includes(` alt="${EXTRA_IMG[own]}"`), `${f}: ${m[0].slice(0, 80)}`); continue; }
      // портреты команды: фото центра (те же, что в версиях 3, 7 и 10), подпись с именем рядом, alt пустой
      const crew = m[0].match(/\ssrc="(?:\.\.\/)+img\/((?:doc|team)-[a-z-]+)\.webp"/)?.[1];
      if (crew) {
        const ok = Object.entries(PEOPLE).find(([id, p]) => (p.img ?? `team-${id}`) === crew);
        assert.ok(ok && / alt=""/.test(m[0]) && m[0].includes(`img/${crew}-300.webp 300w`), `${f}: портрет ${crew}`);
        for (const x of [crew, `${crew}-300`]) assert.ok(fs.existsSync(new URL(`../img/${x}.webp`, d)), `${f}: нет файла ${x}`);
        continue;
      }
      const k = m[0].match(/\ssrc="(?:\.\.\/)+img\/(?:v13-([a-z]+)-\d+|([a-z]+)-1600)\.webp"/);
      assert.ok(k, `${f}: чужая картинка ${m[0].slice(0, 80)}`);
      assert.match(m[0], /\salt=""/, `${f}: alt`);
      for (const src of m[0].match(/(?:\.\.\/)+img\/[a-z0-9-]+\.webp/g)) assert.ok(fs.existsSync(new URL(src.replace(/^(\.\.\/)+/, '../docs/'), import.meta.url)), `${f}: нет файла ${src}`);
      if (k[1]) used.add(k[1]); else assert.ok(OLD.includes(k[2]) && f !== 'index.html', `${f}: ${k[2]}`);
    }
    for (const k of used) {
      assert.ok(AUTHOR[k] && foot.includes(`>${AUTHOR[k].replace(/ /g, ' ')}<`) || foot.includes(`>${AUTHOR[k]}<`), `${f}: автор ${k}`);
      assert.match(foot, /Фотографии\s+иллюстративные,\s+на\s+них\s+не\s+пациенты\s+центра/, `${f}: пометка`);
    }
    for (const m of foot.matchAll(/href="(https:\/\/commons[^"]+)"/g)) assert.match(m[1], /^https:\/\/commons\.wikimedia\.org\/wiki\/(File:[A-Za-z0-9%._,()-]+|Commons:Public_domain)$/, `${f}: ${m[1]}`);
  }
  assert.ok(!h.includes('hands'), 'снимка «рука бабушки» нет');
  const menu = part(h, 'uslugi');
  assert.equal((menu.match(/class="v13-ic"/g) || []).length, Object.keys(SERVICES).length, 'значок у каждой услуги');
});
test('версия 13: снимки v13 без метаданных (EXIF, XMP, цветовой профиль), оригиналы в репозиторий не попали', () => {
  const dir = new URL('../src/img/', import.meta.url), files = fs.readdirSync(dir).filter(f => f.startsWith('v13-') || f.startsWith('v14-dna-'));
  assert.ok(files.length >= 20);
  for (const f of files) {
    assert.match(f, /^(v13-[a-z]+|v14-dna)-\d{3,4}\.webp$/, f);
    const b = fs.readFileSync(new URL(f, dir));
    assert.equal(b.subarray(0, 4).toString('latin1') + b.subarray(8, 12).toString('latin1'), 'RIFFWEBP', f);
    for (let i = 12; i + 8 <= b.length;) {
      const id = b.subarray(i, i + 4).toString('latin1'), n = b.readUInt32LE(i + 4);
      assert.ok(['VP8 ', 'VP8L', 'VP8X', 'ALPH'].includes(id), `${f}: блок ${id}`);
      if (id === 'VP8X') assert.equal(b[i + 8] & 0b101100, 0, `${f}: флаги EXIF/XMP/ICC`);
      i += 8 + n + (n & 1);
    }
  }
  for (const f of fs.readdirSync(dir)) assert.ok(!/\.(jpe?g|png|tiff?)$/i.test(f) || f === 'og.jpg', `оригинал в src/img: ${f}`);
});
test('версия 13: первый экран целиком в разметке — девиз с плюсом, заголовок, запись и четыре фото без скриптов', () => {
  const sc = h.slice(h.indexOf('<section class="v13-scene'), h.indexOf('</section>'));
  assert.match(sc, /<p class="v13-motto v13-intro"><span class="v13-motto__a">my\slife<\/span> <span class="v13-motto__p"><svg class="v13-plus"/);
  assert.match(sc, /<h1 id="h" class="v13-intro v13-split">Лечение зависимости в\sКишинёве<\/h1>/);
  assert.equal((sc.match(/class="v13-layer v13-layer--\d"/g) || []).length, 4, 'четыре фото');
  assert.equal((sc.match(/fetchpriority="high"/g) || []).length, 2, 'первое фото и окно телефона грузятся сразу');
  assert.match(sc, /href="#zapis"/);
});
test('версия 13: после сцены — день, фраза, девять месяцев плюсами, цифры с источником, близкие, услуги карточками', () => {
  const order = ['class="v13-scene', 'class="v13-day', 'class="v13-say', 'id="put"', 'class="v13-sec v13-pale v13-gain', 'class="v13-kin', 'id="uslugi"', 'id="proverka"', 'id="konsultant"', 'id="zapis"', 'id="prilozhenie"', 'class="x-sec x-place"'];
  const at = order.map(x => h.indexOf(x));
  at.forEach((i, k) => assert.ok(i > 0, order[k]));
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'порядок секций');
  const sec = id => h.slice(h.indexOf(id), h.indexOf('</section>', h.indexOf(id)));
  const gain = sec('class="v13-sec v13-pale v13-gain');
  assert.deepEqual([...gain.matchAll(/<b class="x-count">([^<]+)<\/b>/g)].map(m => m[1].replace(/\s/g, ' ')), ['695', '108', '57', '105', '19 000']);
  assert.match(gain, /class="v13-src v13-rise">Данные «Позитивной\sинициативы» и\sцентра MyLife\+</, 'источник цифр в той же секции');
  const wk = sec('id="put"');
  assert.equal((wk.match(/<i class="g/g) || []).length, 36, '36 клеток');
  assert.equal((wk.match(/<li><p class="v13-weeks__when">/g) || []).length, 5, 'пять этапов текстом');
  assert.match(wk, /<figure class="v13-weeks__pic" aria-hidden="true">/);
  const day = sec('class="v13-day');
  assert.ok(!/\d{1,2}:\d{2}/.test(day.replace(/<[^>]+>/g, ' ')), 'в дне нет часов');
  const kin = sec('class="v13-kin');
  assert.match(kin, /<h2 id="kin-h" class="v13-split">Близким тоже нужна поддержка<\/h2>/);
  assert.ok(!/бесплатн|перезвон|в\sтечение|гарант/i.test(kin.replace(/<[^>]+>/g, ' ')), 'без обещаний у близких');
  const svc = sec('id="uslugi"');
  assert.equal((svc.match(/<li><a href="(uslugi\/[a-z]+|reabilitaciya)\/">/g) || []).length, 12, 'двенадцать направлений');
  assert.equal((svc.match(/<span class="v13-card__go"><span>Подробнее<\/span>/g) || []).length, 12, 'в таблице выбора слово «Подробнее» прячется, но остаётся для чтения с экрана');
  assert.ok(!/лей|MDL|€|\$|цен/i.test(svc.replace(/<[^>]+>/g, ' ')), 'в карточках нет цен');
});
test('версия 13: приложение — два телефона из версии 3, экраны только картинка, QR и магазины как в версии 3', () => {
  for (const f of pages) {
    const s = read(f), app = s.slice(s.indexOf('id="prilozhenie"'), s.indexOf('</section>', s.indexOf('id="prilozhenie"')));
    assert.equal((s.match(/id="prilozhenie"/g) || []).length, 1, `${f}: приложение`);
    assert.ok(!/class="x-sec x-app"/.test(s), `${f}: старая реклама`);
    assert.equal((app.match(/class="a3-ph a3-ph--[ab]"/g) || []).length, 2, `${f}: два телефона`);
    assert.match(app, /<div class="a3-stage" aria-hidden="true">/, `${f}: экраны скрыты от чтения вслух`);
    assert.match(app, /<img class="v13-app__qr" src="(\.\.\/)+img\/app-qr\.svg"/, `${f}: QR из версии 3`);
    const stores = [...app.matchAll(/<a href="([^"]+)" rel="noopener noreferrer">/g)].map(m => m[1]);
    assert.deepEqual(stores, ['https://apps.apple.com/md/app/mylife/id6479359654', 'https://play.google.com/store/apps/details?id=md.com.patientcabinetsi'], `${f}: магазины`);
    const scr = app.slice(app.indexOf('a3-stage')).replace(/<[^>]+>/g, ' ');
    assert.ok(!/лей|MDL|результат|диагноз|[А-Я][а-я]+ов[аи]?\s[А-Я]/.test(scr), `${f}: на экранах нет имён, цен и результатов`);
  }
});
test('версия 13: встроенные SVG без стилей, обработчиков и внешних ссылок', () => {
  for (const f of pages) for (const m of read(f).matchAll(/<svg\b[\s\S]*?<\/svg>/g)) assert.ok(!/<style|\sstyle=|\son[a-z]+=|foreignObject|href=|<script/i.test(m[0]), `${f}: ${m[0].slice(0, 80)}`);
});
test('версия 13: прячут только классы движения — без скриптов и при «уменьшить движение» видно всё', () => {
  const css = read('v13.css');
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/opacity:\s*0[;\s]|visibility:\s*hidden/.test(m[2])) continue;
    const sel = m[1].trim();
    if (/v13-win__red|v13-layer__red|html\.gone|\.tiles|q4-|a3-|@keyframes|\.x-|\.v13-skip/.test(sel) || /^(from|to|[\d.%, ]+)$/.test(sel)) continue;
    assert.match(sel, /\.v13-(move|pin)\b/, sel);
  }
  assert.match(css, /\.v13-move \.v13-intro \{ opacity: 0; animation: v13-failsafe 0s 2\.6s forwards; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*\.v13-move \.v13-intro/);
  const head = read('head.js');
  assert.match(head, /if \(!matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\) html\.classList\.add\('v13-move'\)/);
});
test('версия 13: scroll.js только двигает — без сети, хранилища и вставки HTML', () => {
  const s = read('scroll.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'Function(', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'history.', 'location', 'markers', 'smoothKeyboard', 'setAttribute']) assert.ok(!s.includes(bad), `scroll.js: ${bad}`);
  assert.match(s, /if \(!g \|\| !ST \|\| !html\.classList\.contains\('v13-move'\)\) \{ html\.classList\.remove\('v13-move'\); return; \}/);
  // те же файлы есть только у версии 14: она дописывает свои сцены в scroll.js (проверяет test/v14.test.mjs)
  for (const f of fs.readdirSync(new URL('..', d))) if (f !== 'v13' && f !== 'v14' && fs.statSync(new URL(`../${f}`, d)).isDirectory()) for (const g of fs.readdirSync(new URL(`../${f}`, d), { recursive: true })) assert.ok(!/(^|[\\/])(scroll|lenis\.min|gsap\.min|ScrollTrigger\.min)\.js$/.test(String(g)), `вне v13: ${f}/${g}`);
});
test('версия 13: head.js держит ранний «Быстрый выход» без сети и вставки HTML', () => {
  const s = read('head.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie', 'history.']) assert.ok(!s.includes(bad), `head.js: ${bad}`);
  assert.equal((s.match(/sessionStorage/g) || []).length, 1, 'head.js: одна запись в sessionStorage');
  for (const need of ["closest('a.exit')", 'addEventListener(\'click\'', ', true)', 'location.replace(a.href)', 'document.body.replaceChildren()', "sessionStorage.setItem('x', '1')", "classList.add('v13-js')"]) assert.ok(s.includes(need), `head.js: ${need}`);
});
test('версия 13: 112, шапка и «Быстрый выход» никогда не прячутся стилями', () => {
  const css = read('v13.css');
  assert.ok(!/\.v13-js\b/.test(css), 'v13.css не прячет ничего по классу v13-js');
  for (const sel of ['.v13-top', '.v13-strip', '.exit', '.v13-sos', '.v13-top__sos']) {
    for (const m of css.matchAll(new RegExp(`(^|[},])\\s*[^{}]*${sel.replace('.', '\\.')}(?![a-z_-])[^{}]*\\{([^}]*)\\}`, 'g'))) {
      assert.ok(!/opacity:\s*0[;\s]|visibility:\s*hidden|display:\s*none/.test(m[2]) || /\.x-scrolled|print/.test(m[0]), `${sel}: ${m[0].slice(0, 80)}`);
    }
  }
  // 112 первого экрана не в анимируемом блоке и не в слоях сцены
  const sc = h.slice(h.indexOf('<section class="v13-scene'), h.indexOf('class="v13-story'));
  assert.match(sc, /<p class="v13-sos">Экстренная\sситуация\s—\s<a href="tel:112">112<\/a><\/p>/);
});
test('версия 13: цена реабилитации и непроверенные факты не появляются, только «вы»', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30|лицензи|перезвонит в течение|вылечим|100\s*%/i.test(s.replace(/Фотографии\s+иллюстративные[\s\S]*$/, '')), `${f}: лишнее обещание, часы или цена`);
    assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твои|скажешь)(?![а-яё])/i.test(s), `${f}: обращение на «ты»`);
    assert.ok(!/Без морали|без морали|Скрыть сайт|Оставить заявку|Фото скоро|Можно любое|Подскажите</.test(s), `${f}: фраза из словаря замен`);
  }
});
test('версия 13: телефоны только центра, регистратуры и 112', () => {
  const ok = new Set([FACTS.tel, FACTS.deskTel, '112']), urgent = new Set(Object.values(PAGES).filter(p => p.urgent).map(p => p.urgent[1]));
  for (const f of pages) for (const m of read(f).matchAll(/href="tel:([^"]*)"/g)) assert.ok(ok.has(m[1]) || urgent.has(m[1]) && f.startsWith('uslugi/'), `${f}: tel:${m[1]}`);
});
test('версия 13: общие классы site.js только в разметке чата, проверки и записи', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<section class="[^"]*v13-ask[^"]*"[\s\S]*?<\/section>/g, '').replace(/<section class="[^"]*v13-check[^"]*"[\s\S]*?<\/section>/g, '');
    for (const c of ['log', 'say', 'pad', 'msg', 'me', 'lock', 'calls', 'run', 'day', 'cross', 'menu', 'chips', 'route', 'wait', 'alarm', 'tiles', 'quiz']) assert.ok(!new RegExp(`class="([^"]* )?${c}( [^"]*)?"`).test(s), `${f}: класс ${c}`);
  }
});
test('версия 13: шрифт Commissioner из общих файлов, woff2 и лицензия OFL', () => {
  const css = read('v13.css');
  for (const f of [...css.matchAll(/url\(\.\.\/fonts\/([a-z-]+\.woff2)\)/g)].map(m => m[1])) assert.equal(fs.readFileSync(new URL(`../docs/fonts/${f}`, import.meta.url)).subarray(0, 4).toString('latin1'), 'wOF2', f);
  assert.match(fs.readFileSync(new URL('../src/fonts/OFL.txt', import.meta.url), 'utf8'), /Commissioner/);
});
test('версия 13: подстраницы в новом виде — фото-шапка с 112, крупные фразы, шаги на ленте, таблица остальных услуг', () => {
  const sec = (s, k) => { const i = s.indexOf(k); return s.slice(i, s.indexOf('</section>', i)); };
  for (const f of pages.filter(f => f !== 'index.html')) {
    const s = read(f), cover = sec(s, 'class="v13-sub');
    assert.match(cover, /class="v13-cover__img" aria-hidden="true"/, `${f}: фото в шапке`);
    assert.match(cover, /<p class="v13-sos">Экстренная\sситуация\s—\s<a href="tel:112">112<\/a><\/p>/, `${f}: 112 в шапке`);
    assert.ok(!/class="[^"]*\b(v13-said|v13-steps|v13-rows|v13-win--sub)/.test(s), `${f}: остались старые блоки`);
    const when = sec(s, 'class="v13-sec v13-white v13-when');
    assert.ok(when.length > 0 && (when.match(/<li>/g) || []).length >= 3, `${f}: крупные фразы`);
  }
  for (const [slug, p] of Object.entries(PAGES)) {
    const f = slug === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${slug}/index.html`, s = read(f);
    const order = slug === 'reabilitaciya' ? ['class="v13-sub', 'class="v13-day', 'id="put"', 'v13-when', 'v13-faqsec', 'id="zapis"', 'id="more"', 'id="prilozhenie"'] : ['class="v13-sub', 'v13-when', 'class="v13-day v13-day--3', 'v13-faqsec', 'id="zapis"', 'id="more"', 'id="prilozhenie"'];
    const at = order.map(k => s.indexOf(k));
    assert.ok(at.every((x, i) => x > 0 && (!i || x > at[i - 1])), `${f}: порядок секций ${at}`);
    if (p.steps) { const day = sec(s, 'class="v13-day'); assert.equal((day.match(/<li><span>Шаг \d<\/span><b>/g) || []).length, p.steps.length, `${f}: шаги`); }
    const more = sec(s, 'id="more"');
    assert.equal((more.match(/<li><a href="/g) || []).length, 11, `${f}: одиннадцать других направлений`);
    assert.ok(!more.includes(slug === 'reabilitaciya' ? 'href="./"' : `uslugi/${slug}/"`) && !/\d+\s*(лей|lei|MDL|€)/i.test(more), `${f}: без себя и без цен`);
    assert.equal((s.match(/id="([^"]+)"/g) || []).length, new Set(s.match(/id="([^"]+)"/g)).size, `${f}: id не повторяются`);
  }
  for (const id of Object.keys(PEOPLE)) { const s = read(`komanda/${id}/index.html`); assert.ok(s.indexOf('v13-when') < s.indexOf('id="komanda"'), id); }
});
test('версия 13: команда — портреты всех, кроме открытой страницы, каждый ведёт на свою страницу', () => {
  const crew = s => { const i = s.indexOf('class="v13-crew"'); return s.slice(i, s.indexOf('</ul>', i)); };
  const ids = s => [...crew(s).matchAll(/<li><a href="(?:\.\.\/)*komanda\/([a-z-]+)\/"><img /g)].map(m => m[1]);
  assert.deepEqual(ids(h).sort(), Object.keys(PEOPLE).sort());
  for (const id of Object.keys(PEOPLE)) { const x = ids(read(`komanda/${id}/index.html`)); assert.equal(x.length, 9, id); assert.ok(!x.includes(id), id); }
  assert.ok(!/всех[^<]*личным опытом|Врачи[^<.]*—\s*люди с личным опытом/.test(h), 'личный опыт выздоровления — только про равных консультантов');
});
