import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import crypto from 'node:crypto';
import { csp } from '../src/pages.mjs'; import { AI } from '../src/js/ai.js';
import { PAGES, PEOPLE } from '../src/content.mjs';
const d = new URL('../docs/v8/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const pages = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => f.endsWith('.html'));
const h = read('index.html');
const hasChat = s => s.includes('id="say"') || s.includes('class="log');
// GSAP 3.15.1 из npm-пакета, файлы без изменений: sha256 сверены с архивом gsap-3.15.1.tgz
const VENDOR = {
  'gsap.min.js': '3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b',
  'ScrollTrigger.min.js': 'b5bb360661f478f0ff6ffa11500d8ce5e2b6aaf6f7288237cdca3aac9548035a',
  'DrawSVGPlugin.min.js': 'e950c5fb54281dcc8b17212b6e5d2b1dc225c1f7e214192a804ca83a8a8ef2e6',
  'Flip.min.js': '6e9434933eb2b67373947cdb30e70fdba59b68bb8fa480df4251917c71574199',
};
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

test('версия 8: главная, все услуги, реабилитация и вся команда', () => {
  assert.equal(pages.length, 1 + Object.keys(PAGES).length + Object.keys(PEOPLE).length);
  for (const s of Object.keys(PAGES)) assert.ok(pages.includes(s === 'reabilitaciya' ? 'reabilitaciya/index.html' : `uslugi/${s}/index.html`), s);
  for (const id of Object.keys(PEOPLE)) assert.ok(pages.includes(`komanda/${id}/index.html`), id);
});
test('версия 8: GSAP — ровно четыре файла пакета, байт в байт, и в src, и в docs', () => {
  assert.deepEqual(fs.readdirSync(new URL('vendor/', d)).sort(), Object.keys(VENDOR).sort());
  assert.deepEqual(fs.readdirSync(new URL('../src/v8vendor/', import.meta.url)).sort(), Object.keys(VENDOR).sort());
  for (const [f, hash] of Object.entries(VENDOR)) {
    assert.equal(sha(fs.readFileSync(new URL(`vendor/${f}`, d))), hash, `docs ${f}`);
    assert.equal(sha(fs.readFileSync(new URL(`../src/v8vendor/${f}`, import.meta.url))), hash, `src ${f}`);
  }
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.ok(!JSON.stringify(pkg).includes('gsap'), 'gsap не ставится через npm');
});
test('версия 8: guard.js первый, head.js до site.js, GSAP и motion.js после, нет встроенных скриптов и стилей', () => {
  for (const f of pages) {
    const s = read(f), scripts = [...s.matchAll(/<script\b([^>]*)>/g)].map(m => m[1]), at = x => scripts.findIndex(y => y.includes(x));
    assert.match(scripts[0], /src="(\.\.\/)+guard\.js"/, f);
    assert.ok(at('head.js') > 0 && at('head.js') < at('site.js') && at('site.js') < at('vendor/gsap.min.js') && at('vendor/Flip.min.js') < at('motion.js'), f);
    for (const x of scripts) assert.match(x, /\ssrc="/, `${f}: встроенный скрипт`);
    assert.ok(!/<style|\sstyle=|\son[a-z]+=/i.test(s), `${f}: встроенный стиль или обработчик`);
    assert.ok(!/<form[^>]*\saction=/i.test(s), `${f}: форма никуда не отправляет`);
    assert.match(s, /<meta name="robots" content="noindex,nofollow">/, f);
    assert.ok(!/googleapis|gstatic|https?:\/\/[^"]*\.(js|css|woff2|webp|png|jpe?g)/.test(s), `${f}: всё своё, без чужих файлов`);
  }
});
test('версия 8: CSP та же, что у сайта, сеть только у чата, а чат только на главной', () => {
  assert.equal(csp(false), "default-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'");
  for (const f of pages) {
    const s = read(f), chat = hasChat(s);
    assert.equal(chat, f === 'index.html', `${f}: чат`);
    assert.ok(s.includes(`content="${csp(chat)}"`), `${f}: CSP`);
    assert.equal(s.match(/connect-src ([^;]*);/)[1], chat ? AI.url : "'none'", `${f}: connect-src`);
    assert.ok(!/unsafe-inline|style-src-attr|sha256-/.test(s), `${f}: CSP не ослаблена`);
  }
  const chat = h.slice(h.indexOf('id="konsultant"'), h.indexOf('</section>', h.indexOf('id="konsultant"'))), rest = h.replace(chat, '');
  for (const c of ['class="log', 'class="say', 'class="pad']) assert.ok(chat.includes(c) && !rest.includes(c), c);
});
test('версия 8: 112 и «Скрыть сайт» в шапке до меню, запись на месте', () => {
  for (const f of pages) {
    const s = read(f), head = s.slice(s.indexOf('<header'), s.indexOf('</header>')), nav = head.indexOf('<nav');
    const sos = head.indexOf('href="tel:112"'), exit = head.indexOf('class="exit"');
    assert.ok(sos > 0 && exit > 0 && sos < nav && exit < nav, f);
    assert.ok(!/data-v8-(rise|hero)/.test(head), `${f}: шапка не прячется анимацией`);
    if (!f.startsWith('komanda/')) assert.match(s, /id="zapis"[\s\S]*class="req/, f);
  }
});
test('версия 8: скрытое до анимации только под .v8-anim и никогда шапка, 112 и телефон', () => {
  // общая шлифовка (polish.css) дописана в конец и проверяется отдельно, в extras.test.mjs
  const css = fs.readFileSync(new URL('v8.css', d), 'utf8').split('/* Общая шлифовка всех версий')[0].replace(/\/\*[\s\S]*?\*\//g, '');
  for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const [, sel, body] = rule;
    if (/opacity:\s*0(?![.\d])|visibility:\s*hidden|translateY\(110%\)/.test(body) && !/html\.gone/.test(sel)) {
      for (const one of sel.split(',')) assert.match(one.trim(), /^\.v8-anim /, `правило «${sel.trim()}» прячет без .v8-anim`);
      assert.ok(!/v8-top|v8-safe|v8-sos|exit|tel|v8-bar/.test(sel), `правило «${sel.trim()}» прячет шапку`);
    }
  }
  const head = read('head.js');
  assert.match(head, /prefers-reduced-motion: reduce/); assert.match(head, /setTimeout\(\(\) => \{ if \(!html\.classList\.contains\('v8-ready'\)\) html\.classList\.remove\('v8-anim'\)/);
});
test('версия 8: поля ввода только в форме записи и в чате', () => {
  for (const f of pages) {
    const s = read(f).replace(/<form class="req[\s\S]*?<\/form>/g, '').replace(/<form class="say">[\s\S]*?<\/form>/g, '');
    assert.ok(!/<(input|textarea|select)\b/.test(s), `${f}: поле ввода вне формы`);
  }
});
test('версия 8: фотографии только свои, подпись только из списка команды', () => {
  const names = new Set(Object.values(PEOPLE).map(p => p.name));
  // реклама приложения в подвале: QR и значки магазинов, свои файлы с точной подписью
  const APP = { 'app-qr.svg': 'QR-код приложения MyLife+', 'app-store-ru.svg': 'Загрузить в App Store', 'google-play-ru.svg': 'Скачать в Google Play' };
  for (const f of pages) {
    const s = read(f);
    assert.equal((s.match(/<img\b[^>]*\ssrc="(\.\.\/)+img\/(app-qr|app-store-ru|google-play-ru)\.svg"/g) || []).length, 3, `${f}: реклама приложения`);
    for (const m of s.matchAll(/<img\b[^>]*>/g)) {
      const one = m[0].match(/\ssrc="(?:\.\.\/)+img\/([a-z-]+\.svg)"/)?.[1];
      if (one && APP[one]) { assert.ok(m[0].includes(` alt="${APP[one]}"`) && !/\ssrcset=/.test(m[0]), `${f}: ${one}`); continue; }
      const tag = m[0], src = tag.match(/\ssrc="([^"]*)"/)[1], set = (tag.match(/\ssrcset="([^"]*)"/)?.[1] ?? '').split(',').map(x => x.trim().split(' ')[0]).filter(Boolean);
      for (const u of [src, ...set]) assert.match(u, /^(\.\.\/)+img\/(doc|team)-[a-z0-9-]+\.webp$/, `${f}: ${u}`);
      const alt = tag.match(/\salt="([^"]*)"/)?.[1];
      assert.ok(alt !== undefined && (alt === '' || names.has(alt.replace(/ /g, ' '))), `${f}: alt ${alt}`);
      assert.match(tag, /\swidth="\d+" height="\d+"/, `${f}: размеры`);
    }
  }
});
test('версия 8: head.js и motion.js без сети, хранилища и вставки HTML', () => {
  for (const f of ['motion.js', 'head.js']) {
    const s = read(f);
    for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'import(', 'new Function', 'eval(', 'document.write', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'setAttribute(\'style', 'localStorage', 'indexedDB', 'cookie', 'SplitText']) assert.ok(!s.includes(bad), `${f}: ${bad}`);
    assert.equal((s.match(/sessionStorage/g) || []).length, f === 'head.js' ? 1 : 0, `${f}: sessionStorage`);
  }
});
test('версия 8: подбор — кнопки нажимаются, все направления видны и без скриптов', () => {
  const pick = h.slice(h.indexOf('id="uslugi"'), h.indexOf('</section>', h.indexOf('id="uslugi"')));
  assert.equal((pick.match(/<li class="v8-card/g) || []).length, 12);
  for (const m of pick.matchAll(/<button type="button" data-v8-need="([a-z]+)" aria-pressed="false">/g)) assert.ok(pick.includes(`data-v8-${m[1]}="0"`), m[1]);
  assert.match(pick, /class="v8-need js-only"/);
});
test('версия 8: цена реабилитации и непроверенные факты не появляются', () => {
  for (const f of pages) {
    const s = read(f).replace(/<[^>]+>/g, ' ');
    assert.ok(!/24\s*\/\s*7|круглосуточно|анонимн|€|евро|\d\s*лей|9:00|17:30/i.test(s), `${f}: лишнее обещание, часы или цена`);
  }
});
