import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs';
const d = new URL('../docs/v6/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const pages = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => f.endsWith('.html'));
const h = read('index.html');
// чат определяем по разметке, а не той же проверкой, что в сборке
const hasChat = s => s.includes('id="say"') || s.includes('class="log');

const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника', 'map-cuza-night.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника', 'map-cuza-paper.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
test('версия 6: главная, все услуги, реабилитация и вся команда', () => {
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
test('версия 6: guard.js первый, head.js до site.js, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js'), f);
    assert.equal(at('cal.js') >= 0, f === 'index.html', `${f}: календарь только на главной`);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2|webp|png|jpe?g)/.test(s), `${f}: всё своё, без чужих файлов`);
  }
});
test('версия 6: сеть только у чата, а чат только на главной', () => {
  for (const f of pages) {
    const s = read(f), chat = hasChat(s);
    assert.equal(chat, f === 'index.html', `${f}: чат`);
    assert.ok(s.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(s.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: connect-src`);
  }
  const chat = h.slice(h.indexOf('id="konsultant"'), h.indexOf('</section>', h.indexOf('id="konsultant"'))), rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
});
test('версия 6: 112 и «Скрыть сайт» в шапке до меню, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
  }
});
test('версия 6: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say">[\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
test('версия 6: фотографии только свои, подпись только из списка команды', () => {
  const names = new Set(Object.values(PEOPLE).map(p => p.name));
  for (const f of pages) {
    const s = read(f);
    for (const m of s.matchAll(/<img\b[^>]*>/g)) {
      // общие блоки «Приложение» и «Как нас найти» (src/extras.mjs): свои svg с точной подписью
      const own = m[0].match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      if (own && EXTRA_IMG[own]) { assert.ok(m[0].includes(` alt="${EXTRA_IMG[own]}"`) && !/\ssrcset=/.test(m[0]), `${f}: ${own}`); continue; }
      const tag = m[0], src = tag.match(/\ssrc="([^"]*)"/)[1], set = (tag.match(/\ssrcset="([^"]*)"/)?.[1] ?? '').split(',').map(x => x.trim().split(' ')[0]).filter(Boolean);
      for (const u of [src, ...set]) assert.match(u, /^(\.\.\/)+img\/(doc|team)-[a-z0-9-]+\.webp$/, `${f}: ${u}`);
      const alt = tag.match(/\salt="([^"]*)"/)?.[1];
      assert.ok(alt !== undefined && (alt === '' || names.has(alt.replace(/ /g, ' '))), `${f}: alt ${alt}`);
      assert.match(tag, /\swidth="\d+" height="\d+"/, `${f}: размеры`);
    }
  }
});
test('версия 6: календарь и head.js без сети, хранилища и вставки HTML', () => {
  for (const f of ['cal.js', 'head.js']) {
    const s = read(f);
    for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie']) assert.ok(!s.includes(bad), `${f}: ${bad}`);
    assert.equal((s.match(/sessionStorage/g) || []).length, f === 'head.js' ? 1 : 0, `${f}: sessionStorage`);
  }
});
test('версия 6: цена реабилитации и непроверенные факты не появляются', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30/i.test(s), `${f}: лишнее обещание, часы или цена`);
  }
});
