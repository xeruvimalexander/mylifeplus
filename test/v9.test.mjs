import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import crypto from 'node:crypto'; import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs'; import { FACTS } from '../src/js/facts.js';
const d = new URL('../docs/v9/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const pages = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => f.endsWith('.html'));
const h = read('index.html');
// чат определяем по разметке, а не той же проверкой, что в сборке
const hasChat = s => s.includes('id="say"') || s.includes('class="log');

const EXTRA_IMG = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play', 'map-cuza.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника', 'map-cuza-night.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника', 'map-cuza-paper.svg': 'Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника' };
test('версия 9: главная, все услуги, реабилитация и вся команда', () => {
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
test('версия 9: guard.js первый, head.js до site.js, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js'), f);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2|webp|png|jpe?g)/.test(s), `${f}: всё своё, без чужих файлов`);
  }
});
test('версия 9: сеть только у чата, а чат только на главной', () => {
  for (const f of pages) {
    const s = read(f), chat = hasChat(s);
    assert.equal(chat, f === 'index.html', `${f}: чат`);
    assert.ok(s.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(s.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: connect-src`);
  }
  const chat = h.slice(h.indexOf('id="konsultant"'), h.indexOf('</section>', h.indexOf('id="konsultant"'))), rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
});
test('версия 9: 112 и «Скрыть сайт» в шапке до меню, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
  }
});
test('версия 9: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say[ "][\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
test('версия 9: фотографии только свои, подпись только из списка команды', () => {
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
test('версия 9: head.js и knot.js без сети, хранилища и вставки HTML', () => {
  for (const f of ['head.js', 'knot.js']) {
    const s = read(f);
    for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'localStorage', 'indexedDB', 'cookie', 'Worker', 'location.href']) assert.ok(!s.includes(bad), `${f}: ${bad}`);
    assert.equal((s.match(/sessionStorage/g) || []).length, f === 'head.js' ? 1 : 0, `${f}: sessionStorage`);
  }
  // knot.js берёт только свой three.js, больше ничего
  const imports = [...read('knot.js').matchAll(/\b(?:import|export)\b[^;]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]/g)].map(m => m[1] ?? m[2]);
  assert.deepEqual(imports, ['./vendor/three.module.min.js']);
  assert.ok(!/\bimport\b(?!\s*\*\s*as\s+THREE\s+from)/.test(read('knot.js').replace(/^\s*\/\/.*$/gm, '')), 'knot.js: другой import');
});
test('версия 9: three.js — файл пакета three 0.170.0 без изменений, в папке vendor ничего лишнего', () => {
  const sum = b => crypto.createHash('sha256').update(b).digest('hex'), want = '08fd7545d13d2c7fb65ab691530a802dafefd638596501854f267d0fb13c39e7';
  assert.equal(sum(fs.readFileSync(new URL('../src/v9vendor/three.module.min.js', import.meta.url))), want);
  assert.equal(sum(fs.readFileSync(new URL('vendor/three.module.min.js', d))), want);
  assert.deepEqual(fs.readdirSync(new URL('../src/v9vendor/', import.meta.url)), ['three.module.min.js']);
  assert.deepEqual(fs.readdirSync(new URL('vendor/', d)), ['three.module.min.js']);
});
test('версия 9: 3D-модуль только на главной, рисунка из нитей больше нет', () => {
  for (const f of pages) {
    const s = read(f), mods = [...s.matchAll(/<script\b[^>]*type="module"[^>]*>/g)].map(m => m[0]);
    assert.deepEqual(mods.map(m => m.match(/src="([^"?]+)/)[1]), f === 'index.html' ? ['knot.js'] : [], `${f}: module`);
    assert.ok(!/nomodule/.test(s), f);
    assert.ok(!/threads\.js|v9-threads/.test(s), `${f}: нити`);
    assert.equal(s.includes('class="v9-plan" data-x-grow'), f === 'index.html' || f === 'reabilitaciya/index.html', `${f}: график девяти месяцев`);
    assert.equal(s.includes('class="v9-knot"'), f === 'index.html', `${f}: сцена`);
  }
});
test('версия 9: цена реабилитации и непроверенные факты не появляются', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30/i.test(s), `${f}: лишнее обещание, часы или цена`);
  }
});
test('версия 9: в чате есть 112 и подпись к полю', () => {
  const chat = h.slice(h.indexOf('id="konsultant"'), h.indexOf('</section>', h.indexOf('id="konsultant"')));
  assert.ok(chat.includes('href="tel:112"'), '112 у чата');
  assert.match(chat, /<label for="say">/);
});
test('версия 9: телефоны только центра, регистратуры и 112', () => {
  const ok = new Set([FACTS.tel, FACTS.deskTel, '112']), urgent = new Set(Object.values(PAGES).filter(p => p.urgent).map(p => p.urgent[1]));
  for (const f of pages) for (const m of read(f).matchAll(/href="tel:([^"]*)"/g)) assert.ok(ok.has(m[1]) || urgent.has(m[1]) && f.startsWith('uslugi/'), `${f}: tel:${m[1]}`);
});
test('версия 9: общие классы site.js только в разметке чата и записи', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<section class="v9-sec v9-ask"[\s\S]*?<\/section>/g, '');
    for (const c of ['log', 'say', 'pad', 'msg', 'me', 'lock', 'calls', 'run', 'day', 'cross', 'menu', 'chips', 'route']) assert.ok(!new RegExp(`class="([^"]* )?${c}( [^"]*)?"`).test(s), `${f}: класс ${c}`);
  }
});
