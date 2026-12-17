import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs'; import { FACTS, SERVICES } from '../src/js/facts.js';
const d = new URL('../docs/v11/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const all = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => fs.statSync(new URL(f, d)).isFile());
const pages = all.filter(f => f.endsWith('.html'));
const h = read('index.html');
const hasChat = s => s.includes('id="say"') || s.includes('class="log');
const part = (s, id) => s.slice(s.indexOf(`id="${id}"`), s.indexOf('</section>', s.indexOf(`id="${id}"`)));

// в docs/v11 только эти файлы: ничего лишнего не уйдёт в публикацию (проверка безопасности плана, 2026-12-17)
const FILE = /^(index\.html|v11\.css|head\.js|(uslugi\/[a-z]+|reabilitaciya|komanda\/[a-z-]+)\/index\.html|fonts\/(old-standard-tt-(cyrillic|latin)-400|commissioner-(cyrillic|latin)-(300|400|600))-normal\.woff2)$/;
test('версия 11: только свои файлы, главная, все услуги, реабилитация и вся команда', () => {
  for (const f of all) assert.match(f, FILE, f);
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
test('версия 11: guard.js первый, head.js до site.js, нет встроенных скриптов и стилей, ни следа сайта-образца', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js'), f);
    assert.equal(scripts.length, 3, `${f}: guard, head и site`);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2|webp|png|jpe?g)/.test(s), `${f}: всё своё, без чужих файлов`);
    assert.ok(!/pegasus|ペガサス|hamamatsu/i.test(s), `${f}: упоминание сайта-образца`);
  }
  const css = read('v11.css');
  assert.ok(!/@import|googleapis|gstatic|url\(\s*["']?https?:/i.test(css), 'v11.css: без чужих файлов');
  assert.ok(!/pegasus/i.test(css), 'v11.css: без упоминания образца');
});
test('версия 11: сеть только у чата, а чат только на главной', () => {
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
test('версия 11: проверка из версии 3 только на главной, ответы не уходят', () => {
  const q = part(h, 'proverka');
  for (const c of ['class="tiles', 'class="q4-in"', 'q4-go', 'class="quiz"', 'q4-roll']) assert.ok(q.includes(c), c);
  assert.match(q, /Ответы\s+остаются\s+на\s+вашем\s+экране/);
  assert.equal((h.match(/class="tiles/g) || []).length, 1, 'одна проверка');
  for (const f of pages.filter(f => f !== 'index.html')) assert.ok(!read(f).includes('class="tiles'), `${f}: проверка`);
});
test('версия 11: 112 и «Быстрый выход» в шапке до меню, 112 в первом экране, запись на месте', () => {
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
test('версия 11: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say[ "][\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
// крупное фото — только психиатр-нарколог (решение пользователя 2026-12-17); остальное — снимки CC0 из src/img
const PHOTOS = /^(\.\.\/)+img\/(doc-mironov|(kapelnicy|psiholog|terapevt|gepatolog|reabilitaciya|detoks)-(800|1600)|bereg-(1000|2000)|rassvet-(1400|2400))\.webp$/;
const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
test('версия 11: фотографии только свои, из людей — только психиатр-нарколог', () => {
  for (const f of pages) {
    const s = read(f);
    for (const m of s.matchAll(/<img\b[^>]*>/g)) {
      const tag = m[0], own = tag.match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      if (own && EXTRA_IMG[own]) { assert.ok(tag.includes(` alt="${EXTRA_IMG[own]}"`) && !/\ssrcset=/.test(tag), `${f}: ${own}`); continue; }
      const src = tag.match(/\ssrc="([^"]*)"/)[1], set = (tag.match(/\ssrcset="([^"]*)"/)?.[1] ?? '').split(',').map(x => x.trim().split(' ')[0]).filter(Boolean);
      for (const u of [src, ...set]) assert.match(u, PHOTOS, `${f}: ${u}`);
      assert.match(tag, /\salt=""/, `${f}: фото декоративные, имя написано рядом`);
      assert.match(tag, /\swidth="\d+" height="\d+"/, `${f}: размеры`);
    }
    assert.ok(!/team-|doc-(avdeeva|kiriakov|psiholog)/.test(s), `${f}: фото других сотрудников`);
  }
  // в списке направлений — значки, без фотографий
  const menu = part(h, 'uslugi');
  assert.ok(!/<img\b/.test(menu), 'в меню без фото');
  assert.equal((menu.match(/class="v11-menu__c"/g) || []).length, Object.keys(SERVICES).length, 'значок у каждой услуги');
});
test('версия 11: head.js держит ранний «Быстрый выход» без сети и вставки HTML', () => {
  const s = read('head.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie', 'history.']) assert.ok(!s.includes(bad), `head.js: ${bad}`);
  assert.equal((s.match(/sessionStorage/g) || []).length, 1, 'head.js: одна запись в sessionStorage');
  for (const need of ["closest('a.exit')", 'addEventListener(\'click\'', ', true)', 'location.replace(a.href)', 'document.body.replaceChildren()', "sessionStorage.setItem('x', '1')", "classList.add('v11-js')"]) assert.ok(s.includes(need), `head.js: ${need}`);
});
test('версия 11: 112, шапка и «Быстрый выход» никогда не прячутся стилями', () => {
  const css = read('v11.css');
  assert.ok(!/\.v11-js\b/.test(css), 'v11.css не прячет ничего до загрузки скриптов');
  for (const sel of ['.v11-top', '.v11-strip', '.exit', '.v11-sos', '.v11-top__sos']) {
    for (const m of css.matchAll(new RegExp(`(^|[},])\\s*[^{}]*${sel.replace('.', '\\.')}(?![a-z_-])[^{}]*\\{([^}]*)\\}`, 'g'))) {
      assert.ok(!/opacity:\s*0[;\s]|visibility:\s*hidden|display:\s*none/.test(m[2]) || /\.x-scrolled|print/.test(m[0]), `${sel}: ${m[0].slice(0, 80)}`);
    }
  }
});
test('версия 11: цена реабилитации и непроверенные факты не появляются, только «вы»', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30|лицензи|перезвонит в течение|вылечим|100\s*%/i.test(s), `${f}: лишнее обещание, часы или цена`);
    assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твои|скажешь)(?![а-яё])/i.test(s), `${f}: обращение на «ты»`);
    assert.ok(!/Без морали|без морали|Скрыть сайт|Оставить заявку|Фото скоро|Можно любое|Подскажите</.test(s), `${f}: фраза из словаря замен`);
  }
});
test('версия 11: телефоны только центра, регистратуры и 112', () => {
  const ok = new Set([FACTS.tel, FACTS.deskTel, '112']), urgent = new Set(Object.values(PAGES).filter(p => p.urgent).map(p => p.urgent[1]));
  for (const f of pages) for (const m of read(f).matchAll(/href="tel:([^"]*)"/g)) assert.ok(ok.has(m[1]) || urgent.has(m[1]) && f.startsWith('uslugi/'), `${f}: tel:${m[1]}`);
});
test('версия 11: общие классы site.js только в разметке чата, проверки и записи', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<section class="v11-sec v11-ask"[\s\S]*?<\/section>/g, '').replace(/<section class="v11-sec v11-check"[\s\S]*?<\/section>/g, '');
    for (const c of ['log', 'say', 'pad', 'msg', 'me', 'lock', 'calls', 'run', 'day', 'cross', 'menu', 'chips', 'route', 'wait', 'alarm', 'tiles', 'quiz']) assert.ok(!new RegExp(`class="([^"]* )?${c}( [^"]*)?"`).test(s), `${f}: класс ${c}`);
  }
});
test('версия 11: шрифты свои, woff2 и лицензия OFL обоих шрифтов', () => {
  const dir = new URL('fonts/', d);
  for (const f of fs.readdirSync(dir)) assert.equal(fs.readFileSync(new URL(f, dir)).subarray(0, 4).toString('latin1'), 'wOF2', f);
  const ofl = fs.readFileSync(new URL('../src/v11fonts/OFL.txt', import.meta.url), 'utf8');
  assert.match(ofl, /SIL Open Font License/); assert.match(ofl, /Old Standard/); assert.match(ofl, /Commissioner/);
});
