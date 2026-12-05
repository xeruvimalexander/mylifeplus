import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const page = p => fs.readFileSync(new URL('../docs/' + p, import.meta.url), 'utf8');
test('окно о человеке не лежит внутри стены лиц', () => {
  const h = page('v3/index.html'), i = h.indexOf('team wrap wall'); assert.ok(i > 0);
  assert.ok(!h.slice(i, h.indexOf('</section>', i)).includes('who-box')); assert.equal(h.split('class="who-box"').length, 2);
});
test('каждая заявка честно говорит, что никуда не уходит', () => {
  for (const p of ['index.html', 'v3/index.html']) for (const [s] of page(p).matchAll(/<form class="req"[\s\S]*?<\/form>/g)) assert.match(s, /role="status"[^>]*>[^<]*никуда не уходит/);
});
test('защита «Скрыть сайт» загружается раньше всего на каждой странице', () => {
  const d = new URL('../docs/', import.meta.url), all = fs.readdirSync(d, { recursive: true }).map(String).filter(f => f.endsWith('.html') && !f.includes('.taste-skill')); assert.ok(all.length > 20);
  for (const f of all) { const h = fs.readFileSync(new URL(f.replaceAll(String.fromCharCode(92), '/'), d), 'utf8'), first = h.match(/<script\b[^>]*>/); assert.match(first?.[0] ?? '', /src="[^"]*guard\.js(\?[^"]*)?"/, f); }
});
