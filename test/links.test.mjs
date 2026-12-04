// Куда ведут чат, проверки, команда и страницы: каждая услуга должна существовать
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { SERVICES } from '../src/js/facts.js'; import { CHECKS } from '../src/js/checks-data.js'; import { PAGES, PEOPLE, WISHES } from '../src/content.mjs'; import { read, routeFor } from '../src/js/brain.js';
const real = (s, from) => assert.ok(SERVICES[s] && PAGES[s], `${from}: нет услуги «${s}»`);
test('услуги и страницы совпадают', () => assert.deepEqual(Object.keys(SERVICES).sort(), Object.keys(PAGES).sort()));
test('проверки, команда и первый экран ведут к настоящим услугам', () => {
  for (const [id, c] of Object.entries(CHECKS)) for (const l of c.levels) real(l.service, id);
  for (const [id, p] of Object.entries(PEOPLE)) real(p.to, id); for (const w of WISHES) real(w.to, w.name);
});
test('ВИЧ и печень ведут к гепатологу-инфекционисту, непонятная боль к терапевту', () => {
  for (const s of ['У меня ВИЧ', 'Нашли гепатит', 'Болит печень']) assert.equal(routeFor(read(s)).service, 'gepatolog', s);
  for (const s of ['Острая боль в правом боку и температура', 'Болит правый бок', 'Кружится голова']) assert.equal(routeFor(read(s)).service, 'terapevt', s);
  for (const s of ['gepatolog', 'testy']) assert.ok(PAGES[s].urgent, s);
});
test('чат ведёт к настоящим услугам', () => {
  for (const s of ['Был секс без презерватива вчера, боюсь ВИЧ', 'У меня ВИЧ', 'Нашли гепатит', 'Болит печень', 'Нет сил', 'Пью каждый день', 'Муж пьёт', 'У мужа ВИЧ', 'У сына гепатит', 'Накрывает паника']) { const f = read(s); if (f.topics.length) real(routeFor(f).service, s); }
  for (const f of ['brain', 'checks', 'consult']) for (const [, s] of fs.readFileSync(new URL(`../src/js/${f}.js`, import.meta.url), 'utf8').matchAll(/(?:service: |book\(|\? )'([a-z]{5,})'/g)) if (!['close', 'smooth'].includes(s)) real(s, f);
  const brain = fs.readFileSync(new URL('../src/js/brain.js', import.meta.url), 'utf8'); for (const s of ['psihiatr', 'infekcionist']) assert.ok(!brain.includes(`'${s}'`), s);
});
