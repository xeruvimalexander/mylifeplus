import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../docs/v5/index.html', import.meta.url), 'utf8'), all = (re, s = html) => [...s.matchAll(re)];
test('версия 5: у каждого блока два или три варианта', () => {
  const n = all(/class="f"[^>]*data-n="(\d)" data-name="([^"]+)"/g); assert.equal(n.length, 10); for (const x of n) assert.ok(+x[1] === 2 || +x[1] === 3, x[2]);
});
test('версия 5: id не повторяются, чат, опрос и окно о человеке в одном экземпляре', () => {
  const ids = all(/ id="([^"]+)"/g).map(x => x[1]); assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
  for (const c of ['id="say"', 'class="quiz"', 'class="who-box"', 'id="zapis"']) assert.equal(html.split(c).length, 2, c);
});
test('версия 5: каждая заявка честно говорит, что никуда не уходит, поля не подсказывают введённое', () => {
  const f = all(/<form class="req"[\s\S]*?<\/form>/g); assert.equal(f.length, 2);
  for (const [s] of f) { assert.match(s, /role="status"[^>]*>[^<]*никуда не уходит/); for (const x of ['name="n"', 'name="p"', 'name="w"']) assert.ok(s.includes(x), x); for (const [i] of all(/<input[^>]*>/g, s)) assert.match(i, /autocomplete="off"/); }
});
test('версия 5: нет встроенных стилей и обработчиков, 112 на месте, ссылки врачей ведут к врачам', () => {
  assert.ok(!/ style="| on[a-z]+="|<style/.test(html)); assert.ok(html.includes('tel:112')); for (const s of ['narkolog', 'psiholog', 'terapevt', 'gepatolog', 'testy', 'konsultaciya']) assert.ok(html.includes(`uslugi/${s}/`), s);
});
test('окно о человеке не лежит внутри стены лиц', () => {
  const h = fs.readFileSync(new URL('../docs/v3/index.html', import.meta.url), 'utf8'), i = h.indexOf('team wrap wall'); assert.ok(i > 0);
  assert.ok(!h.slice(i, h.indexOf('</section>', i)).includes('who-box')); assert.equal(h.split('class="who-box"').length, 2);
});
test('пульт ничего не запоминает и никуда не отправляет', () => { assert.ok(!/localStorage|sessionStorage|fetch|location|history|cookie/.test(fs.readFileSync(new URL('../src/js/five.js', import.meta.url), 'utf8'))); });
