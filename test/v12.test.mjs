import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs'; import { FACTS, SERVICES } from '../src/js/facts.js';
const d = new URL('../docs/v12/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const all = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => fs.statSync(new URL(f, d)).isFile());
const pages = all.filter(f => f.endsWith('.html'));
const h = read('index.html');
const hasChat = s => s.includes('id="say"') || s.includes('class="log');
const part = (s, id) => s.slice(s.indexOf(`id="${id}"`), s.indexOf('</section>', s.indexOf(`id="${id}"`)));

// в docs/v12 только эти файлы: ничего лишнего не уйдёт в публикацию (проверка безопасности плана v12, 2026-12-17)
const FILE = /^(index\.html|v12\.css|head\.js|wave\.js|(uslugi\/[a-z]+|reabilitaciya|komanda\/[a-z-]+)\/index\.html|fonts\/manrope-(cyrillic|latin)-(400|600|800)-normal\.woff2)$/;
test('версия 12: только свои файлы, главная, все услуги, реабилитация и вся команда', () => {
  for (const f of all) assert.match(f, FILE, f);
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
test('версия 12: guard.js первый, head.js до site.js, wave.js последним, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js') && at('site.js') < at('wave.js'), f);
    assert.equal(scripts.length, 4, `${f}: guard, head, site и wave`);
    assert.ok(!/<svg[^>]*>(?:(?!<\/svg>)[\s\S])*<(style|script)\b/i.test(s), `${f}: стиль или скрипт внутри svg`);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2|webp|png|jpe?g)/.test(s), `${f}: всё своё, без чужих файлов`);
  }
  const css = read('v12.css');
  assert.ok(!/@import|googleapis|gstatic|url\(\s*["']?https?:/i.test(css), 'v12.css: без чужих файлов');
});
test('версия 12: сеть только у чата, а чат только на главной', () => {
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
test('версия 12: проверка из версии 3 только на главной, ответы не уходят', () => {
  const q = part(h, 'proverka');
  for (const c of ['class="tiles', 'class="q4-in"', 'q4-go', 'class="quiz"', 'q4-roll']) assert.ok(q.includes(c), c);
  assert.match(q, /Ответы\s+остаются\s+на\s+вашем\s+экране/);
  assert.equal((h.match(/class="tiles/g) || []).length, 1, 'одна проверка');
  for (const f of pages.filter(f => f !== 'index.html')) assert.ok(!read(f).includes('class="tiles'), `${f}: проверка`);
});
test('версия 12: 112 и «Быстрый выход» в шапке до меню, 112 в первом экране, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    assert.match(head, /class="exit" href="https:\/\/www\.meteo\.md\/"[^>]*title="Откроет прогноз погоды/, `${f}: подсказка у выхода`);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
    const main = s.slice(s.indexOf('<main')), hero = main.slice(0, main.indexOf('</section>'));
    assert.ok(hero.includes('href="tel:112"'), `${f}: 112 в первом экране`);
  }
});
test('версия 12: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say[ "][\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
// фотографий людей и снимков нет: только линии, значки и картинки блоков «Приложение» и «Как нас найти»
const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
test('версия 12: никаких фотографий, только свои svg-картинки общих блоков', () => {
  for (const f of pages) {
    for (const m of read(f).matchAll(/<img\b[^>]*>/g)) {
      const own = m[0].match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      assert.ok(own && EXTRA_IMG[own] && m[0].includes(` alt="${EXTRA_IMG[own]}"`), `${f}: ${m[0].slice(0, 80)}`);
    }
  }
  const menu = part(h, 'uslugi');
  assert.equal((menu.match(/class="v12-ic"/g) || []).length, Object.keys(SERVICES).length, 'значок у каждой услуги');
});
test('версия 12: первый экран целиком в разметке — волна в покое, предметы и три шага видны без скриптов', () => {
  const hero = h.slice(h.indexOf('<section class="v12-hero'), h.indexOf('</section>'));
  assert.match(hero, /<path class="v12-ash" d="M-200 -20 L[\d. L-]+ Z"\/>/);
  assert.match(hero, /<path class="v12-edge" d="M[\d. L-]+"\/>/);
  assert.match(hero, /class="v12-things"/);
  assert.equal((hero.match(/<li><h2>/g) || []).length, 3, 'три шага списком');
  assert.match(hero, /<h1 id="h">Лечение зависимости в\sКишинёве<\/h1>/);
});
test('версия 12: соты помощи — шесть ссылок на услуги с подписью, цифры центра только опубликованные', () => {
  const hero = h.slice(h.indexOf('<section class="v12-hero'), h.indexOf('</section>'));
  assert.match(hero, /<svg class="v12-hex" [^>]*role="group" aria-label="Направления помощи"/);
  assert.equal((hero.match(/class="v12-hex__c"/g) || []).length, 6, 'шесть сот');
  const links = [...hero.matchAll(/<a class="v12-hex__a" href="([^"]+)" aria-label="([^"]+)">/g)].map(m => m[1]);
  assert.deepEqual(links, ['uslugi/psiholog/', 'uslugi/terapevt/', 'uslugi/detoks/', 'uslugi/gepatolog/', 'uslugi/narkolog/', '#uslugi']);
  for (const l of links.filter(x => x[0] !== '#')) assert.ok(fs.existsSync(new URL(l + 'index.html', d)), l);
  const nums = part(h, 'nums-h');
  const got = [...nums.matchAll(/<b class="x-count">([^<]+)<\/b>/g)].map(m => m[1].replace(/\s/g, ' '));
  assert.deepEqual(got, ['19 000', '12', '108', '57', '105']);
});
test('версия 12: выезжающие блоки видны без скриптов — прячет их только класс v12-move', () => {
  for (const m of read('v12.css').matchAll(/([^{}]+)\{[^}]*opacity:\s*0[;\s]/g)) {
    if (/v12-in-/.test(m[1])) assert.match(m[1], /\.v12-move /, m[1]);
  }
});
test('версия 12: wave.js только рисует — без сети, хранилища и вставки HTML, и уважает «уменьшить движение»', () => {
  const s = read('wave.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'Function(', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'history.', 'location']) assert.ok(!s.includes(bad), `wave.js: ${bad}`);
  assert.match(s, /prefers-reduced-motion: reduce\)'\)\.matches\) return/);
  for (const f of fs.readdirSync(new URL('..', d))) if (f !== 'v12' && fs.statSync(new URL(`../${f}`, d)).isDirectory()) for (const g of fs.readdirSync(new URL(`../${f}`, d), { recursive: true })) assert.ok(!String(g).endsWith('wave.js'), `wave.js вне v12: ${f}/${g}`);
});
test('версия 12: head.js держит ранний «Быстрый выход» без сети и вставки HTML', () => {
  const s = read('head.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie', 'history.']) assert.ok(!s.includes(bad), `head.js: ${bad}`);
  assert.equal((s.match(/sessionStorage/g) || []).length, 1, 'head.js: одна запись в sessionStorage');
  for (const need of ["closest('a.exit')", 'addEventListener(\'click\'', ', true)', 'location.replace(a.href)', 'document.body.replaceChildren()', "sessionStorage.setItem('x', '1')", "classList.add('v12-js')"]) assert.ok(s.includes(need), `head.js: ${need}`);
});
test('версия 12: 112, шапка и «Быстрый выход» никогда не прячутся стилями', () => {
  const css = read('v12.css');
  assert.ok(!/\.v12-js\b/.test(css), 'v12.css не прячет ничего до загрузки скриптов');
  for (const sel of ['.v12-top', '.v12-strip', '.exit', '.v12-sos', '.v12-top__sos']) {
    for (const m of css.matchAll(new RegExp(`(^|[},])\\s*[^{}]*${sel.replace('.', '\\.')}(?![a-z_-])[^{}]*\\{([^}]*)\\}`, 'g'))) {
      assert.ok(!/opacity:\s*0[;\s]|visibility:\s*hidden|display:\s*none/.test(m[2]) || /\.x-scrolled|print/.test(m[0]), `${sel}: ${m[0].slice(0, 80)}`);
    }
  }
});
test('версия 12: цена реабилитации и непроверенные факты не появляются, только «вы»', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30|лицензи|перезвонит в течение|вылечим|100\s*%/i.test(s), `${f}: лишнее обещание, часы или цена`);
    assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твои|скажешь)(?![а-яё])/i.test(s), `${f}: обращение на «ты»`);
    assert.ok(!/Без морали|без морали|Скрыть сайт|Оставить заявку|Фото скоро|Можно любое|Подскажите</.test(s), `${f}: фраза из словаря замен`);
  }
});
test('версия 12: телефоны только центра, регистратуры и 112', () => {
  const ok = new Set([FACTS.tel, FACTS.deskTel, '112']), urgent = new Set(Object.values(PAGES).filter(p => p.urgent).map(p => p.urgent[1]));
  for (const f of pages) for (const m of read(f).matchAll(/href="tel:([^"]*)"/g)) assert.ok(ok.has(m[1]) || urgent.has(m[1]) && f.startsWith('uslugi/'), `${f}: tel:${m[1]}`);
});
test('версия 12: общие классы site.js только в разметке чата, проверки и записи', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<section class="[^"]*v12-ask[^"]*"[\s\S]*?<\/section>/g, '').replace(/<section class="[^"]*v12-check[^"]*"[\s\S]*?<\/section>/g, '');
    for (const c of ['log', 'say', 'pad', 'msg', 'me', 'lock', 'calls', 'run', 'day', 'cross', 'menu', 'chips', 'route', 'wait', 'alarm', 'tiles', 'quiz']) assert.ok(!new RegExp(`class="([^"]* )?${c}( [^"]*)?"`).test(s), `${f}: класс ${c}`);
  }
});
test('версия 12: шрифт свой, woff2 и лицензия OFL', () => {
  const dir = new URL('fonts/', d);
  for (const f of fs.readdirSync(dir)) assert.equal(fs.readFileSync(new URL(f, dir)).subarray(0, 4).toString('latin1'), 'wOF2', f);
  const ofl = fs.readFileSync(new URL('../src/v12fonts/OFL.txt', import.meta.url), 'utf8');
  assert.match(ofl, /SIL Open Font License/); assert.match(ofl, /Manrope/);
});
