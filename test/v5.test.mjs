import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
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
    const chat = h.includes('id="say"'); assert.ok(h.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(h.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: сеть только там, где чат`);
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
test('версия 5: чат и опрос на главной, защищённые как в версиях 3 и 4', () => {
  const h = read('index.html');
  assert.match(h, /<textarea id="say"[^>]*autocomplete="off"[^>]*spellcheck="false"/);
  assert.match(h, /id="proverka"[\s\S]*class="tiles[^"]*"[\s\S]*class="quiz"[^>]*hidden/);
  assert.equal(pages.filter(f => read(f).includes('id="say"')).length, 1, 'чат только на главной');
  // из всех скриптов главной в сеть может ходить только общий site.js (в нём один fetch, ai.test)
  const srcs = [...h.matchAll(/<script\b[^>]*src="([^"?]+)/g)].map(m => new URL(m[1], new URL('index.html', d)));
  assert.ok(srcs.some(u => u.pathname.endsWith('/docs/site.js')), 'site.js подключён');
  for (const u of srcs) if (!u.pathname.endsWith('/docs/site.js')) assert.ok(!/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(fs.readFileSync(u, 'utf8')), u.pathname);
  assert.equal((fs.readFileSync(new URL('../site.js', d), 'utf8').match(/\bfetch\(/g) ?? []).length, 1);
});
test('версия 5: всё, что браузер грузит сам, лежит на этом сайте; карта своя, без iframe', () => {
  for (const f of pages) {
    const h = read(f);
    assert.ok(!/<iframe/i.test(h), `${f}: iframe`);
    const urls = [...h.matchAll(/<(?:img|script)\b[^>]*\ssrc="([^"]+)"/g), ...h.matchAll(/<link\b[^>]*\shref="([^"]+)"/g)].map(m => m[1]);
    for (const s of h.matchAll(/\ssrcset="([^"]+)"/g)) urls.push(...s[1].split(',').map(x => x.trim().split(' ')[0]));
    for (const u of urls) assert.ok(!/^(https?:)?\/\//i.test(u), `${f}: внешний адрес ${u}`);
    assert.match(h, /<img src="(\.\.\/)+img\/map-cuza\.svg"/, `${f}: карта`);
  }
});
test('карта: в SVG только контуры и цвета, ни скриптов, ни ссылок, ни путей с компьютера', () => {
  const s = fs.readFileSync(new URL('../docs/img/map-cuza.svg', import.meta.url), 'utf8');
  assert.ok(!/<script|foreignObject|\son[a-z]+=|href|<image|url\(|<!--|<metadata|<title|Users|\|:\//i.test(s.replace('http://www.w3.org/2000/svg', '')), 'запрещённое в SVG');
  for (const [, k, v] of s.matchAll(/\s([a-z-]+)="([^"]*)"/g)) {
    if (k === 'd') assert.match(v, /^[-0-9.\sMLZ]*$/, 'контур');
    else assert.match(`${k}=${v}`, /^(xmlns=http:\/\/www\.w3\.org\/2000\/svg|viewBox=[0-9 ]+|width=\d+|height=\d+|fill=(#[0-9a-f]{6}|none)|stroke=#[0-9a-f]{6}|stroke-width=[0-9.]+|opacity=[0-9.]+|stroke-linecap=round|stroke-linejoin=round)$/, `${k}=${v}`);
  }
});
