import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs';
const d = new URL('../docs/v5/', import.meta.url);
const files = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/'));
const pages = files.filter(f => f.endsWith('.html')), read = f => fs.readFileSync(new URL(f, d), 'utf8');

test('в версии 5 только свои страницы, без демо набора', () => {
  assert.equal(pages.length, 14);
  for (const f of pages) assert.match(f, /(^|\/)index\.html$/, f);
  for (const f of files) assert.ok(!/demo|_hover|meta\.json|gallery/.test(f), f);
});
test('версия 5: guard.js первый, нет встроенных скриптов и стилей, та же защита', () => {
  for (const f of pages) {
    const h = read(f), scripts = [...h.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]);
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    for (const s of scripts) assert.match(s, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(h), `${f}: встроенный стиль или обработчик`);
    assert.ok(h.includes(`content="${csp(false)}"`), `${f}: CSP`);
    assert.match(h, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic/.test(h), f);
  }
});
test('версия 5: 112 и «Скрыть сайт» в шапке каждой страницы, до меню', () => {
  for (const f of pages) {
    const h = read(f), head = h.slice(h.indexOf('<header'), h.indexOf('</header>'));
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit" href="https://www.meteo.md/"');
    assert.ok(sos > 0 && exit > 0 && sos < head.indexOf('nav__bar') && exit < head.indexOf('nav__links'), f);
  }
});
test('версия 5: предупреждение о 72 часах на страницах ВИЧ и гепатита', () => {
  for (const s of ['gepatolog', 'testy']) { const h = read(`uslugi/${s}/index.html`); assert.match(h, /первые 72 часа/); assert.match(h, /href="tel:080011111"/); }
});
test('версия 5: в коде нет сети, хранилища и вставки HTML строкой', () => {
  const code = files.filter(f => /\.(js|css)$/.test(f)).map(read).join('\n');
  assert.ok(!/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|innerHTML|outerHTML|insertAdjacentHTML|DOMParser|document\.write|new Function|\beval\(/.test(code));
  assert.ok(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')));
});
