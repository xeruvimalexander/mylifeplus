import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
const d = new URL('../docs/v6/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const h = read('index.html');

test('версия 6: guard.js первый, head.js до site.js, нет встроенных скриптов и стилей', () => {
  const scripts = [...h.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]);
  assert.match(scripts[0], /src="\.\.\/guard\.js"/);
  const at = s => scripts.findIndex(x => x.includes(s));
  assert.ok(at('head.js') > 0 && at('head.js') < at('site.js') && at('site.js') < at('cal.js'));
  for (const s of scripts) assert.match(s, /\ssrc="/, 'встроенный скрипт');
  assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(h), 'встроенный стиль или обработчик');
  assert.ok(!/<form[^>]*\saction=/i.test(h), 'форма никуда не отправляет');
  assert.ok(h.includes(`content="${csp(true)}"`), 'CSP');
  assert.equal(h.match(/connect-src ([^;]*);/)[1], AI.url, 'сеть только для чата');
  assert.match(h, /<meta name="robots" content="noindex,nofollow">/);
  assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2)/.test(h), 'всё своё, без чужих файлов');
});
test('версия 6: 112 и «Скрыть сайт» в шапке до меню, чат и запись на месте', () => {
  const head = h.slice(h.indexOf('<header'), h.indexOf('</header>')), nav = head.indexOf('<nav');
  const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
  assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav);
  assert.ok(h.includes('id="konsultant"') && h.includes('id="say"') && /id="zapis"[\s\S]*class="req/.test(h));
  const chat = h.slice(h.indexOf('id="konsultant"'), h.indexOf('</section>', h.indexOf('id="konsultant"')));
  const rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
});
test('версия 6: календарь и head.js без сети, хранилища и вставки HTML', () => {
  for (const f of ['cal.js', 'head.js']) {
    const s = read(f);
    for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie']) assert.ok(!s.includes(bad), `${f}: ${bad}`);
    assert.equal((s.match(/sessionStorage/g) || []).length, f === 'head.js' ? 1 : 0, `${f}: sessionStorage`);
  }
});
test('версия 6: цена реабилитации и непроверенные факты не появляются', () => {
  const t = h.replace(/<[^>]+>/g, ' ');
  assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей/i.test(t), 'лишнее обещание или цена');
});
