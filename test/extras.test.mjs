// Главная с выбором версий, удалённые версии 4, 5, 6, 8 и 9, общие блоки «Приложение» и «Как нас найти» в версиях 7 и 10
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { csp } from '../src/pages.mjs';
const d = new URL('../docs/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const all = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => f.endsWith('.html'));
const MAPS = { v7: 'map-cuza-night.svg', v10: 'map-cuza.svg', v13: 'map-cuza.svg', v14: 'map-cuza.svg' };

test('главная — выбор версий: 112 и «Скрыть сайт» первыми, без меню разделов, CSP на месте', () => {
  const s = read('index.html'), body = s.slice(s.indexOf('<body'));
  assert.ok(s.includes(`content="${csp(false)}"`), 'CSP');
  assert.match(s, /<script src="guard\.js\?v=[0-9a-f]+"><\/script>/);
  const sos = body.indexOf('href="tel:112"'), exit = body.indexOf('class="exit"'), main = body.indexOf('<main');
  assert.ok(sos > 0 && exit > sos && exit < main, '112 и «Скрыть сайт» до содержимого');
  assert.ok(!/<nav class="nav"|<details class="menu"/.test(s), 'без меню разделов');
  for (const v of ['v3', 'v7', 'v10', 'v13', 'v14']) assert.ok(s.includes(`<a href="${v}/"><b>`), v);
  assert.ok(!s.includes('href="v6/"'), 'версии 6 нет в списке');
});
test('версий 4, 5, 6, 8, 9, 11 и 12 нет, и на них никто не ссылается', () => {
  for (const v of ['v4', 'v5', 'v6', 'v8', 'v9', 'v11', 'v12']) assert.ok(!fs.existsSync(new URL(`${v}/`, d)), `docs/${v}`);
  for (const f of all) assert.ok(!/href="(\.\.\/)*v([45689]|1[12])\//.test(read(f)), `${f}: ссылка на удалённую версию`);
});
test('общие страницы версии 3 ведут меню и логотип в /v3/', () => {
  for (const f of ['uslugi/narkolog/index.html', 'reabilitaciya/index.html', 'komanda/mironov/index.html']) {
    const s = read(f);
    assert.match(s, /<a class="logo" href="(\.\.\/)+v3\/"/, f);
    assert.ok(!/href="(\.\.\/)+#/.test(s), `${f}: якорь на корне`);
  }
});
test('версии 7 и 10: на каждой странице реклама приложения и «Как нас найти» со своей картой', () => {
  for (const v of ['v7', 'v10', 'v13', 'v14']) for (const f of all.filter(x => x.startsWith(`${v}/`))) {
    const s = read(f);
    // в версиях 13 и 14 вместо общей рекламы — телефоны версии 3 (проверяют test/v13.test.mjs и test/v14.test.mjs)
    const v3app = v === 'v13' || v === 'v14';
    if (!v3app) assert.equal((s.match(/class="x-sec x-app"/g) || []).length, 1, `${f}: приложение`);
    assert.equal((s.match(/class="x-sec x-place"/g) || []).length, 1, `${f}: адрес`);
    assert.match(s, new RegExp(`img/${MAPS[v].replace('.', '\\.')}"`), `${f}: карта`);
    if (!v3app) assert.match(s, /class="x-app__phone" aria-hidden="true"/, `${f}: телефон только картинка`);
    for (const m of s.matchAll(/<a href="https:[^"]*"[^>]*>/g)) if (!/meteo\.md/.test(m[0])) assert.match(m[0], /rel="noopener noreferrer"/, `${f}: ${m[0]}`);
    assert.ok(!/9:00|17:30|24\s*\/\s*7|круглосуточно/.test(s.replace(/<[^>]+>/g, ' ')), `${f}: непроверенные часы`);
  }
});
test('версия 7: в списке услуг значки вместо фотографий, ночь в фирменных цветах', () => {
  const s = read('v7/index.html'), list = s.slice(s.indexOf('id="uslugi"'), s.indexOf('</section>', s.indexOf('id="uslugi"')));
  assert.ok(!/<img\b/.test(list), 'фотографий нет');
  assert.equal((list.match(/class="v7-ava v7-ava--ic/g) || []).length, 12, 'значок у каждой услуги');
  const css = read('v7/v7.css');
  assert.match(css, /--night: #062b2c;/); assert.match(css, /--amber: #b6e8e3;/);
  assert.ok(!/#141c2c|#f0b34a/.test(css), 'старые синий и янтарный');
});
test('карты в цветах версий — те же числа, только другие цвета, без скриптов', () => {
  const base = read('img/map-cuza.svg'), strip = x => x.replace(/#[0-9a-fA-F]{6}/g, '#');
  for (const k of ['night']) {
    const s = read(`img/map-cuza-${k}.svg`);
    assert.equal(strip(s), strip(base), k);
    assert.ok(!/<script|\son[a-z]+=|href=/i.test(s), k);
  }
});
test('appad.js в site.js: без сети, хранилища и вставки HTML', () => {
  const s = fs.readFileSync(new URL('../src/js/appad.js', import.meta.url), 'utf8');
  for (const bad of ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'document.write', 'localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'eval(', 'new Function']) assert.ok(!s.includes(bad), bad);
  assert.ok(read('site.js').includes("all('.x-app__phone')"), 'модуль в site.js');
});
