import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs'; import { FACTS } from '../src/js/facts.js';
const d = new URL('../docs/v10/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const pages = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => f.endsWith('.html'));
const h = read('index.html');
const hasChat = s => s.includes('id="say"') || s.includes('class="log');
const chatOf = s => s.slice(s.indexOf('id="konsultant"'), s.indexOf('</section>', s.indexOf('id="konsultant"')));

const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
test('версия 10: главная, все услуги, реабилитация и вся команда', () => {
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
test('версия 10: guard.js первый, head.js до site.js, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js'), f);
    assert.ok(at('win.js') > at('site.js'), `${f}: win.js после site.js`);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2|webp|png|jpe?g)/.test(s), `${f}: всё своё, без чужих файлов`);
  }
  const css = read('v10.css');
  assert.ok(!/@import|googleapis|gstatic|url\(\s*["']?https?:/i.test(css), 'v10.css: без чужих файлов');
});
test('версия 10: сеть только у чата, а чат только на главной', () => {
  for (const f of pages) {
    const s = read(f), chat = hasChat(s);
    assert.equal(chat, f === 'index.html', `${f}: чат`);
    assert.ok(s.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(s.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: connect-src`);
  }
  const chat = chatOf(h), rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
});
test('версия 10: 112 и «Быстрый выход» в шапке до меню, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    assert.match(head, /class="exit" href="https:\/\/www\.meteo\.md\/"[^>]*title="Откроет прогноз погоды/, `${f}: подсказка у выхода`);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
    // 112 в первом экране раньше телефона центра
    const main = s.slice(s.indexOf('<main'));
    assert.ok(main.indexOf('href="tel:112"') > 0, `${f}: 112 в первом экране`);
  }
});
test('версия 10: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say[ "][\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
test('версия 10: фотографии только свои, подпись только из списка команды', () => {
  const names = new Set(Object.values(PEOPLE).map(p => p.name));
  for (const f of pages) {
    const s = read(f);
    for (const m of s.matchAll(/<img\b[^>]*>/g)) {
      const own = m[0].match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      if (own && EXTRA_IMG[own]) { assert.ok(m[0].includes(` alt="${EXTRA_IMG[own]}"`) && !/\ssrcset=/.test(m[0]), `${f}: ${own}`); continue; }
      const tag = m[0], src = tag.match(/\ssrc="([^"]*)"/)[1], set = (tag.match(/\ssrcset="([^"]*)"/)?.[1] ?? '').split(',').map(x => x.trim().split(' ')[0]).filter(Boolean);
      for (const u of [src, ...set]) assert.match(u, /^(\.\.\/)+img\/(doc|team)-[a-z0-9-]+\.webp$/, `${f}: ${u}`);
      const alt = tag.match(/\salt="([^"]*)"/)?.[1];
      assert.ok(alt !== undefined && (alt === '' || names.has(alt.replace(/ /g, ' '))), `${f}: alt ${alt}`);
      assert.match(tag, /\swidth="\d+" height="\d+"/, `${f}: размеры`);
      assert.ok(!/doc-psiholog/.test(tag), `${f}: заглушка вместо психолога`);
    }
  }
});
// ранний «Быстрый выход» в head.js — как в версиях 6 и 7 (проверка безопасности плана, 2026-12-15)
test('версия 10: head.js держит ранний «Быстрый выход» без сети и вставки HTML', () => {
  const s = read('head.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie', 'history.']) assert.ok(!s.includes(bad), `head.js: ${bad}`);
  assert.equal((s.match(/sessionStorage/g) || []).length, 1, 'head.js: одна запись в sessionStorage');
  for (const need of ["closest('a.exit')", 'addEventListener(\'click\'', ', true)', 'location.replace(a.href)', 'document.body.replaceChildren()', "sessionStorage.setItem('x', '1')"]) assert.ok(s.includes(need), `head.js: ${need}`);
});
test('версия 10: win.js без сети, хранилищ, вставки HTML и адресной строки', () => {
  const s = read('win.js');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'history', 'location', 'pushState', 'replaceState', 'document.title', '.hidden', 'setAttribute(\'hidden', 'remove()']) assert.ok(!s.includes(bad), `win.js: ${bad}`);
});
test('версия 10: темы — кнопки aria-pressed без полей ввода и ссылок с якорем', () => {
  const pick = h.slice(h.indexOf('id="uslugi"'), h.indexOf('</section>', h.indexOf('id="uslugi"')));
  const topics = [...pick.matchAll(/<button class="v10-topic"[^>]*>/g)];
  assert.ok(topics.length >= 4, 'темы есть');
  for (const [b] of topics) { assert.match(b, /type="button"/); assert.match(b, /aria-pressed="false"/); assert.match(b, /data-k="[a-z ]+"/); }
  assert.ok(!/<(input|textarea)\b|href="#[a-z]/.test(pick.replace(/<a class="v10-svc__a"[^>]*>/g, '')), 'темы не пишут в адрес');
});
test('версия 10: цена реабилитации и непроверенные факты не появляются, только «вы»', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30|лицензи|перезвонит в течение/i.test(s), `${f}: лишнее обещание, часы или цена`);
    assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твои|скажешь)(?![а-яё])/i.test(s), `${f}: обращение на «ты»`);
    assert.ok(!/Без морали|Скрыть сайт|Оставить заявку|Фото скоро|Можно любое|Подскажите</i.test(s), `${f}: фраза из словаря замен`);
  }
});
test('версия 10: в чате есть 112 и подпись к полю', () => {
  const chat = chatOf(h);
  assert.ok(chat.includes('href="tel:112"'), '112 у чата');
  assert.match(chat, /<label for="say">/);
});
test('версия 10: телефоны только центра, регистратуры и 112', () => {
  const ok = new Set([FACTS.tel, FACTS.deskTel, '112']), urgent = new Set(Object.values(PAGES).filter(p => p.urgent).map(p => p.urgent[1]));
  for (const f of pages) for (const m of read(f).matchAll(/href="tel:([^"]*)"/g)) assert.ok(ok.has(m[1]) || urgent.has(m[1]) && f.startsWith('uslugi/'), `${f}: tel:${m[1]}`);
});
test('версия 10: общие классы site.js только в разметке чата и записи', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<section class="v10-sec v10-ask"[\s\S]*?<\/section>/g, '');
    for (const c of ['log', 'say', 'pad', 'msg', 'me', 'lock', 'calls', 'run', 'day', 'cross', 'menu', 'chips', 'route', 'wait', 'alarm']) assert.ok(!new RegExp(`class="([^"]* )?${c}( [^"]*)?"`).test(s), `${f}: класс ${c}`);
  }
});
test('версия 10: шрифты свои, woff2 и лицензия OFL', () => {
  const dir = new URL('fonts/', d);
  for (const f of fs.readdirSync(dir)) { assert.match(f, /^geologica-(cyrillic|latin)-[0-9]{3}-normal\.woff2$/, f); assert.equal(fs.readFileSync(new URL(f, dir)).subarray(0, 4).toString('latin1'), 'wOF2', f); }
  assert.match(fs.readFileSync(new URL('../src/v10fonts/OFL.txt', import.meta.url), 'utf8'), /SIL Open Font License/);
});
