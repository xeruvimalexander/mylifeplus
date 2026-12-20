import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import crypto from 'node:crypto';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE, AFTER } from '../src/content.mjs'; import { FACTS, SERVICES } from '../src/js/facts.js';
import { FEARS } from '../src/v13.mjs';
const d = new URL('../docs/v14/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8'), srcf = f => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const all = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => fs.statSync(new URL(f, d)).isFile());
const pages = all.filter(f => f.endsWith('.html'));
const h = read('index.html');
const hasChat = s => s.includes('id="say"') || s.includes('class="log');
const sec = (s, k) => { const i = s.indexOf(k); return i < 0 ? '' : s.slice(i, s.indexOf('</section>', i)); };
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// в docs/v14 только эти файлы (проверка безопасности плана v14, 2026-12-20)
const FILE = /^(index\.html|v14\.css|head\.js|scroll\.js|vendor\/(gsap|ScrollTrigger|lenis)\.min\.js|fonts\/literata-(cyrillic|latin)-opsz-normal\.woff2|(uslugi\/[a-z]+|reabilitaciya|komanda\/[a-z-]+)\/index\.html)$/;
test('версия 14: только свои файлы, главная, все услуги, реабилитация и вся команда', () => {
  for (const f of all) assert.match(f, FILE, f);
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
// библиотеки те же, что у версии 13; шрифт Literata из @fontsource-variable/literata 5.3.0 (те же байты, что были в src/v9fonts)
const HASH = {
  'vendor/gsap.min.js': ['v13vendor/gsap.min.js', '3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b'],
  'vendor/ScrollTrigger.min.js': ['v13vendor/ScrollTrigger.min.js', 'b5bb360661f478f0ff6ffa11500d8ce5e2b6aaf6f7288237cdca3aac9548035a'],
  'vendor/lenis.min.js': ['v13vendor/lenis.min.js', 'be2b1f28bf56b848ae9e1a43edd0ab44def7f87ecd5268e1f7b6f4efce1a69dc'],
  'fonts/literata-cyrillic-opsz-normal.woff2': ['v14fonts/literata-cyrillic-opsz-normal.woff2', 'a9054771acc03576b03c0f18daf6f4785dfd65f1427863d14610be7a647a4373'],
  'fonts/literata-latin-opsz-normal.woff2': ['v14fonts/literata-latin-opsz-normal.woff2', '29de894c768689feef6ab4ef274a9a16d19bfc5b0c3cbfcdac80ef220816210c'],
};
const sha = u => crypto.createHash('sha256').update(fs.readFileSync(u)).digest('hex');
test('версия 14: GSAP, Lenis и шрифт Literata — те самые файлы, байт в байт; лицензия OFL рядом', () => {
  for (const [f, [s, sum]] of Object.entries(HASH)) { assert.equal(sha(new URL(f, d)), sum, f); assert.equal(sha(new URL(`../src/${s}`, import.meta.url)), sum, s); }
  assert.deepEqual(fs.readdirSync(new URL('../src/v14fonts/', import.meta.url)).sort(), ['OFL.txt', 'literata-cyrillic-opsz-normal.woff2', 'literata-latin-opsz-normal.woff2']);
  const ofl = srcf('v14fonts/OFL.txt');
  assert.match(ofl, /^Copyright 2017 The Literata Project Authors \(https:\/\/github\.com\/googlefonts\/literata\)/);
  assert.match(ofl, /SIL OPEN FONT LICENSE Version 1\.1/);
  const css = read('v14.css');
  for (const m of css.matchAll(/url\(([^)]+)\)/g)) assert.match(m[1], /^(\.\.\/fonts\/[a-z-]+\.woff2|fonts\/literata-(cyrillic|latin)-opsz-normal\.woff2|"data:image\/svg\+xml,[^"]+")$/, m[1].slice(0, 60));
  assert.match(fs.readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8'), /Версия 14[\s\S]*Literata[\s\S]*Open Font License/);
});
test('версия 14: head.js — тот же, что у версии 13; scroll.js — v13, v14 и модель ДНК подряд, без изменений', () => {
  assert.equal(read('head.js'), srcf('js/v13head.js'));
  assert.equal(read('scroll.js'), `${srcf('js/v13scroll.js')}\n${srcf('js/v14scroll.js')}\n${srcf('js/v14dna.js')}`);
});
test('версия 14: guard.js первый, head.js до site.js, библиотеки и scroll.js последними, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js') && at('site.js') < at('gsap.min.js') && at('gsap.min.js') < at('ScrollTrigger.min.js') && at('ScrollTrigger.min.js') < at('lenis.min.js') && at('lenis.min.js') < at('scroll.js'), f);
    assert.equal(scripts.length, 7, `${f}: guard, head, site, три библиотеки и scroll`);
    for (const x of scripts.slice(2)) assert.match(x, / defer$/, `${f}: defer`);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.match(s, /<meta name="referrer" content="no-referrer">/, f);
    assert.match(s, /<body class="v14">/, f);
    assert.ok(!/googleapis|gstatic|\s(src|srcset)="[^"]*https?:|<link\b[^>]*href="https?:/.test(s), `${f}: всё своё, без чужих файлов`);
  }
  assert.ok(!/@import|googleapis|gstatic|url\(\s*["']?https?:/i.test(read('v14.css')), 'v14.css: без чужих файлов');
});
test('версия 14: внешние ссылки без передачи адреса страницы', () => {
  for (const f of pages) for (const m of read(f).matchAll(/<a\b[^>]*href="https?:[^>]*>/g)) {
    if (m[0].includes('class="exit"')) { assert.match(m[0], /rel="noreferrer"/, `${f}: выход`); continue; }
    assert.match(m[0], /\srel="noopener noreferrer"/, `${f}: ${m[0].slice(0, 90)}`);
  }
});
test('версия 14: сеть только у чата, а чат только на главной', () => {
  for (const f of pages) {
    const s = read(f), chat = hasChat(s);
    assert.equal(chat, f === 'index.html', `${f}: чат`);
    assert.ok(s.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(s.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: connect-src`);
  }
  const chat = sec(h, 'id="konsultant"'), rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
  assert.match(chat, /<label for="say">/);
  assert.ok(chat.includes('href="tel:112"'), '112 у чата');
});
test('версия 14: поля ввода только в форме записи и в чате, классы site.js только там, где их ждут', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say[ "][\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
    const r = s.replace(/<section class="[^"]*v13-ask[^"]*"[\s\S]*?<\/section>/g, '').replace(/<section class="[^"]*v13-check[^"]*"[\s\S]*?<\/section>/g, '');
    for (const c of ['log', 'say', 'pad', 'msg', 'me', 'lock', 'calls', 'run', 'day', 'cross', 'menu', 'chips', 'route', 'wait', 'alarm', 'tiles', 'quiz']) assert.ok(!new RegExp(`class="([^"]* )?${c}( [^"]*)?"`).test(r), `${f}: класс ${c}`);
  }
});
test('версия 14: встроенные SVG без стилей, обработчиков и внешних ссылок', () => {
  for (const f of pages) for (const m of read(f).matchAll(/<svg\b[\s\S]*?<\/svg>/g)) assert.ok(!/<style|\sstyle=|\son[a-z]+=|foreignObject|href=|<script/i.test(m[0]), `${f}: ${m[0].slice(0, 80)}`);
});
test('версия 14: 112 и «Быстрый выход» в шапке до меню, 112 в первом экране, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    assert.match(head, /class="exit" href="https:\/\/www\.meteo\.md\/"[^>]*title="Откроет прогноз погоды/, `${f}: подсказка у выхода`);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
    const first = sec(s, f === 'index.html' ? 'class="v14-hero' : 'class="v13-sub');
    assert.match(first, /<p class="v13-sos">Экстренная\sситуация\s—\s<a href="tel:112">112<\/a><\/p>/, `${f}: 112 в первом экране`);
    assert.match(sec(s, 'class="v14-final'), /href="(#zapis|(\.\.\/)+uslugi\/[a-z]+\/#zapis|(\.\.\/)+reabilitaciya\/#zapis)"/, `${f}: последний призыв ведёт к записи`);
  }
  // 112 первого экрана — в главном блоке, не во второй фразе, которую прокрутка проявляет позже
  const main = h.slice(h.indexOf('class="v13-wrap v14-hero__main"'), h.indexOf('class="v13-wrap v14-hero__two"'));
  assert.ok(main.includes('href="tel:112"') && main.includes('href="#zapis"'), '112 и запись в первом экране');
});
// прячут и гасят только классы, которые ставят скрипты (.v14-wide — scroll.js после сборки сцен, .v13-move — head.js)
test('версия 14: v14.css прячет только под классами движения, без fixed и без z-index выше шапки', () => {
  const css = srcf('css/v14.css').replace(/@media print \{[\s\S]*$/, '');
  assert.ok(!/position:\s*fixed/.test(css), 'position: fixed');
  for (const m of css.matchAll(/z-index:\s*(\d+)/g)) assert.ok(+m[1] < 40, `z-index ${m[1]}`);
  // декор (aria-hidden в разметке) можно убирать где угодно
  const DECOR = /v14-(bubbles|dots|what__wipe|dna|stage|tile|frame|foot__mark|know__shape|pillar__ic)/;
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim(), body = m[2];
    if (/^(from|to|[\d.%, ]+)$/.test(sel) || sel.startsWith('@')) continue;
    const dim = [...body.matchAll(/(?:^|;)\s*opacity:\s*([\d.]+)/g)].some(x => +x[1] < .35);
    const gone = /visibility:\s*hidden|display:\s*none|clip-path:\s*inset\(50%\)|scale\(0\)/.test(body);
    if (!dim && !gone) continue;
    if (/\.v14-wide\b|\.v13-move\b/.test(sel)) continue;
    if (sel.split(',').every(x => DECOR.test(x))) continue;
    // таблица на телефоне: заголовки колонок скрыты визуально, но читаются с экрана
    if (sel === '.v14-table thead' && /clip-path:\s*inset\(50%\)/.test(body) && !/display:\s*none/.test(body)) continue;
    assert.fail(`прячет без класса движения: ${sel}`);
  }
  // 112, шапка и «Быстрый выход»: правила с ними могут только выравнивать, но не прятать и не гасить
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (/\.v13-(top|strip|sos|top__sos)(?![a-z_-])|\.exit(?![a-z_-])/.test(m[1])) assert.ok(!/opacity|visibility|display:\s*none|transform|clip-path|filter/.test(m[2]), `не трогает 112 и шапку: ${m[1].trim()}`);
  assert.match(read('head.js'), /if \(!matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\) html\.classList\.add\('v13-move'\)/);
});
test('версия 14: scroll.js только двигает — без сети, хранилища и вставки HTML; v14-wide ставится после сборки и снимается при сбое', () => {
  const s = read('scroll.js'), v = srcf('js/v14scroll.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'Function(', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'history.', 'location', 'markers', 'smoothKeyboard', 'setAttribute', 'createElement', 'append(']) assert.ok(!v.includes(bad), `v14scroll.js: ${bad}`);
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'location', 'setAttribute']) assert.ok(!s.includes(bad), `scroll.js: ${bad}`);
  // модель ДНК: только свой холст — без сети, хранилища, вставки HTML, чтения пикселей и сведений о видеокарте
  const dna = srcf('js/v14dna.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'Function(', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'history.', 'location', 'setAttribute', 'createElement', 'append(', 'window[', 'document[', 'globalThis', 'Reflect.', 'postMessage', 'Worker', 'Image(', '.src', 'open(', 'navigator.', 'readPixels', 'toDataURL', 'toBlob', 'WEBGL_debug_renderer_info', 'gsap', 'ScrollTrigger', 'URLSearchParams', 'referrer', 'window.name', "addEventListener('message'", 'dna-']) assert.ok(!dna.includes(bad), `v14dna.js: ${bad}`);
  // сцена пишет только числа: clip-path и прозрачность собираются из округлённых координат, не из строк страницы
  assert.ok(!/\.(textContent|innerText|getAttribute|dataset|className)\b/.test(dna), 'не читает строки со страницы');
  assert.deepEqual([...new Set([...dna.matchAll(/\.style\.([a-zA-Z]+)\s*=/g)].map(m => m[1]))].sort(), ['clipPath', 'display', 'opacity'], 'меняет только clip-path, прозрачность и скрытие холста');
  assert.match(dna, /if \(!html\.classList\.contains\('v13-move'\)/, 'без движения модель не запускается');
  assert.match(dna, /failIfMajorPerformanceCaveat: true/, 'без видеокарты — только картинка');
  assert.match(dna, /'webglcontextlost'[^\n]+preventDefault/, 'потеря контекста');
  assert.ok(!/position:\s*fixed|zIndex/.test(dna), 'холст не поверх страницы');
  assert.match(v, /if \(!g \|\| !ST \|\| !html\.classList\.contains\('v13-move'\) \|\| !document\.body\.classList\.contains\('v14'\)\) return;/);
  const add = v.indexOf("html.classList.add('v14-wide')"), scenes = v.indexOf('finalScene(undo); html.classList.add');
  assert.ok(add > 0 && scenes > 0 && add > v.indexOf('heroScene(undo); whatScene(undo); knowScene(undo);'), 'класс после сцен');
  assert.match(v, /catch \(e\) \{ clean\(\); return; \}/);
  assert.match(v, /const clean = \(\) => \{ html\.classList\.remove\('v14-wide'\);/);
  // библиотеки и scroll.js есть только у версий 13 и 14
  for (const f of fs.readdirSync(new URL('..', d))) if (!['v13', 'v14'].includes(f) && fs.statSync(new URL(`../${f}`, d)).isDirectory()) for (const g of fs.readdirSync(new URL(`../${f}`, d), { recursive: true })) assert.ok(!/(^|[\\/])(scroll|lenis\.min|gsap\.min|ScrollTrigger\.min)\.js$/.test(String(g)), `вне v13 и v14: ${f}/${g}`);
});
// фото: только снимки v13 с автором в подвале, старые снимки направлений на подстраницах и портреты команды
const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
const OLD = ['psiholog', 'terapevt', 'gepatolog', 'detoks', 'kapelnicy'];
const AUTHOR = { dawn: 'Caleb Riston', table: 'Wilfredor', steps: 'Basile Morin', beach: 'Ferdous', road: 'Vyacheslav Argenberg', fog: 'Thomas Bresson', hills: 'Caleb Riston', seed: 'Timothy A. Gonsalves', river: 'George Chernilevsky', trees: 'Dietmar Rabich', forest: 'Pudelek (Marcin Szala)', bloom: 'Holly Victoria Norval', pier: 'Dietmar Rabich', family: 'Andre Hunter' };
test('версия 14: фото — свои файлы, пустой alt, автор и лицензия каждого снимка в подвале той же страницы', () => {
  for (const f of pages) {
    const s = read(f), foot = s.slice(s.indexOf('<footer')), used = new Set();
    for (const m of s.matchAll(/<img\b[^>]*>/g)) {
      const own = m[0].match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      if (own) { assert.ok(EXTRA_IMG[own] && m[0].includes(` alt="${EXTRA_IMG[own]}"`), `${f}: ${m[0].slice(0, 80)}`); continue; }
      const crew = m[0].match(/\ssrc="(?:\.\.\/)+img\/((?:doc|team)-[a-z-]+)\.webp"/)?.[1];
      if (crew) {
        const ok = Object.entries(PEOPLE).find(([id, p]) => (p.img ?? `team-${id}`) === crew);
        assert.ok(ok && / alt=""/.test(m[0]) && m[0].includes(`img/${crew}-300.webp 300w`), `${f}: портрет ${crew}`);
        continue;
      }
      if (/\ssrc="(?:\.\.\/)+img\/v14-dna-800\.webp"/.test(m[0])) { assert.ok(f === 'index.html' && / class="v14-dna__img"/.test(m[0]) && / alt=""/.test(m[0]) && s.slice(0, m.index).lastIndexOf('<div class="v14-dna">') > s.slice(0, m.index).lastIndexOf('</div>'), `${f}: кадр модели`); continue; }
      const k = m[0].match(/\ssrc="(?:\.\.\/)+img\/(?:v13-([a-z]+)-\d+|([a-z]+)-1600)\.webp"/);
      assert.ok(k, `${f}: чужая картинка ${m[0].slice(0, 80)}`);
      assert.match(m[0], /\salt=""/, `${f}: alt`);
      for (const src of m[0].match(/(?:\.\.\/)+img\/[a-z0-9-]+\.webp/g)) assert.ok(fs.existsSync(new URL(src.replace(/^(\.\.\/)+/, '../docs/'), import.meta.url)), `${f}: нет файла ${src}`);
      if (k[1]) used.add(k[1]); else assert.ok(OLD.includes(k[2]) && f !== 'index.html', `${f}: ${k[2]}`);
    }
    assert.ok(used.has('beach'), `${f}: фото последнего экрана`);
    for (const k of used) assert.ok(foot.includes(`>${AUTHOR[k]}<`) || foot.includes(`>${AUTHOR[k].replace(/ /g, ' ')}<`), `${f}: автор ${k}`);
    assert.match(foot, /Фотографии\s+иллюстративные,\s+на\s+них\s+не\s+пациенты\s+центра/, `${f}: пометка`);
    for (const m of foot.matchAll(/href="(https:\/\/commons[^"]+)"/g)) assert.match(m[1], /^https:\/\/commons\.wikimedia\.org\/wiki\/(File:[A-Za-z0-9%._,()-]+|Commons:Public_domain)$/, `${f}: ${m[1]}`);
  }
});
test('версия 14: главная — круги, тёмный блок, правило центра, услуги, путь, сомнения, команда, проверка, чат, близкие, запись', () => {
  const order = ['class="v14-hero', 'class="v14-what', 'class="v14-know', 'id="uslugi"', 'id="put"', 'v14-fears', 'id="komanda"', 'id="proverka"', 'id="konsultant"', 'v14-kin', 'id="zapis"', 'id="prilozhenie"', 'class="x-sec x-place"', 'class="v14-final'];
  const at = order.map(x => h.indexOf(x));
  at.forEach((i, k) => assert.ok(i > 0, order[k]));
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'порядок секций');
  assert.match(sec(h, 'class="v14-hero'), /<h1 id="h" class="v13-intro v13-split">Зависимость\s—\sболезнь\.\sЕё\sлечат\sврачи<\/h1>/);
  // тёмный блок: четыре врача словами их страниц, цифры с источником
  const what = sec(h, 'class="v14-what');
  for (const s of ['narkolog', 'psiholog', 'terapevt', 'gepatolog']) assert.ok(text(what).replace(/ /g, ' ').includes(PAGES[s].say.replace(/ /g, ' ')) || text(what).includes(PAGES[s].say), s);
  assert.deepEqual([...what.matchAll(/<b class="x-count">([^<]+)<\/b>/g)].map(m => m[1].replace(/\s/g, ' ')), ['695', ...AFTER.map(([n]) => n.replace(/\s/g, ' '))]);
  assert.match(what, /class="v13-src">Данные «Позитивной\sинициативы» и\sцентра MyLife\+</);
  // услуги: четыре группы, все двенадцать направлений, без цен
  const svc = sec(h, 'id="uslugi"');
  assert.equal((svc.match(/<li class="v14-pillar">/g) || []).length, 4);
  assert.equal((svc.match(/<li><a href="(uslugi\/[a-z]+|reabilitaciya)\/">/g) || []).length, Object.keys(SERVICES).length);
  // сбоку — модель ДНК: декор (aria-hidden), холст из разметки, под ним статичный кадр, четыре метки групп
  const side = svc.slice(svc.indexOf('<div class="v14-pillars__side" aria-hidden="true">'));
  assert.ok(side.length < svc.length, 'боковая колонка скрыта от чтения с экрана');
  assert.match(side, /<div class="v14-dna">\s*<img class="v14-dna__img" src="\.\.\/img\/v14-dna-800\.webp" srcset="\.\.\/img\/v14-dna-800\.webp 800w, \.\.\/img\/v14-dna-1200\.webp 1200w" [^>]*alt="" loading="lazy"[^>]*>\s*<canvas class="v14-dna__c"><\/canvas>\s*<div class="v14-dots">(<i><\/i>){4}<\/div>/);
  assert.equal((h.match(/<canvas\b/g) || []).length, 2, 'холст панели и холст сцены');
  // сцена: декор, лежит в обёртке «услуги + путь» до секций, сама не ловит нажатия (CSS), содержимое секций выше неё
  assert.match(h, /<div class="v14-flow">\s*<div class="v14-stage" aria-hidden="true"><canvas class="v14-stage__c"><\/canvas><\/div>\s*<section class="v13-sec v13-pale v14-pillars[^"]*" id="uslugi"[\s\S]*?<section class="v13-sec v13-deep v14-path[^"]*" id="put"[\s\S]*?<\/section>\s*<\/div>/);
  const c14 = srcf('css/v14.css');
  assert.match(c14, /\.v14-wide \.v14-stage \{[^}]*z-index: 3;[^}]*pointer-events: none;/);
  assert.match(c14, /\.v14-wide \.v14-flow \.v13-wrap \{ position: relative; z-index: 4; \}/, 'ссылки и текст над сценой');
  // путь: пять шагов по порядку, шаги консультации — со страницы психиатра-нарколога
  const put = sec(h, 'id="put"');
  assert.equal((put.match(/<p class="v14-path__n" aria-hidden="true">0\d<\/p>/g) || []).length, 5);
  for (const [a] of PAGES.narkolog.steps) assert.ok(put.includes(`<b>${a}</b>`), a);
  // таблица сомнений — те же шесть строк, что в версии 13, без цены
  const fears = sec(h, 'v14-fears');
  assert.match(fears, /<thead><tr><th scope="col">Сомнение<\/th><th scope="col">Что\sможно\sсделать<\/th><th scope="col">С\sчего\sначать<\/th><\/tr><\/thead>/);
  assert.equal((fears.match(/<tr><th scope="row">/g) || []).length, FEARS.length);
  assert.ok(!/\d\s*(лей|lei|MDL|€)/i.test(text(fears)), 'без цен');
});
test('версия 14: команда — фото в круге у всех, каждый ведёт на свою страницу, личный опыт только у равных консультантов', () => {
  const crew = sec(h, 'id="komanda"');
  const ids = [...crew.matchAll(/<li><a href="komanda\/([a-z-]+)\/"><span class="v14-crew__face"><img /g)].map(m => m[1]);
  assert.deepEqual(ids.sort(), Object.keys(PEOPLE).sort());
  assert.ok(!/всех[^<]*личным опытом|Врачи[^<.]*—\s*люди с личным опытом/.test(h));
  for (const id of Object.keys(PEOPLE)) { const s = read(`komanda/${id}/index.html`); assert.ok(s.indexOf('v13-when') > 0 && s.indexOf('v13-when') < s.indexOf('id="komanda"'), id); }
});
test('версия 14: подстраницы — блоки версии 13 в оболочке версии 14', () => {
  for (const [slug, p] of Object.entries(PAGES)) {
    const f = slug === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${slug}/index.html`, s = read(f);
    const order = slug === 'reabilitaciya' ? ['class="v13-sub', 'class="v13-day', 'id="put"', 'v13-when', 'v13-faqsec', 'id="zapis"', 'id="more"', 'id="prilozhenie"', 'class="v14-final'] : ['class="v13-sub', 'v13-when', 'class="v13-day v13-day--3', 'v13-faqsec', 'id="zapis"', 'id="more"', 'id="prilozhenie"', 'class="v14-final'];
    const at = order.map(k => s.indexOf(k));
    assert.ok(at.every((x, i) => x > 0 && (!i || x > at[i - 1])), `${f}: порядок секций ${at}`);
    assert.equal((sec(s, 'id="more"').match(/<li><a href="/g) || []).length, 11, `${f}: одиннадцать других направлений`);
    assert.equal((s.match(/id="([^"]+)"/g) || []).length, new Set(s.match(/id="([^"]+)"/g)).size, `${f}: id не повторяются`);
    if (p.steps) assert.equal((sec(s, 'class="v13-day').match(/<li><span>Шаг \d<\/span><b>/g) || []).length, p.steps.length, `${f}: шаги`);
  }
  assert.equal((h.match(/id="([^"]+)"/g) || []).length, new Set(h.match(/id="([^"]+)"/g)).size, 'главная: id не повторяются');
});
test('версия 14: цена реабилитации и непроверенные факты не появляются, только «вы», телефоны только центра', () => {
  const ok = new Set([FACTS.tel, FACTS.deskTel, '112']), urgent = new Set(Object.values(PAGES).filter(p => p.urgent).map(p => p.urgent[1]));
  for (const f of pages) {
    const s = read(f), t = text(s);
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30|лицензи|перезвонит в течение|вылечим|100\s*%|постконтакт|ПКП/i.test(t.replace(/Фотографии\s+иллюстративные[\s\S]*$/, '')), `${f}: лишнее обещание, часы или цена`);
    assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твои|скажешь)(?![а-яё])/i.test(t), `${f}: обращение на «ты»`);
    for (const m of s.matchAll(/href="tel:([^"]*)"/g)) assert.ok(ok.has(m[1]) || urgent.has(m[1]) && f.startsWith('uslugi/'), `${f}: tel:${m[1]}`);
  }
});
