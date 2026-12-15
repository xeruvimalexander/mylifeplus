// Правки по PDF: общий слой всех версий. Быстрый выход по Esc, маска телефона, нижняя панель, плашка версий, тексты.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const d = new URL('../docs/', import.meta.url), read = f => fs.readFileSync(new URL(f, d), 'utf8');
const src = f => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const all = fs.readdirSync(d, { recursive: true }).map(f => String(f).replaceAll(String.fromCharCode(92), '/')).filter(f => f.endsWith('.html'));
const homes = ['v3/index.html', 'v6/index.html', 'v7/index.html', 'v8/index.html', 'v9/index.html'];

// guard.js в песочнице: свой document с нужными состояниями
function guard({ active = null, open = [], key = 'Escape', extra = {} } = {}) {
  const clicks = [], handlers = {};
  const exit = { click: () => clicks.push('exit') };
  const document = {
    documentElement: { classList: { add() {}, remove() {} } }, activeElement: active,
    querySelector: sel => sel === 'a.exit' ? exit : (open.some(o => sel.includes(o)) ? {} : null),
  };
  const ctx = { document, sessionStorage: { getItem: () => null }, location: {}, addEventListener: (t, f) => { (handlers[t] ??= []).push(f); } };
  vm.runInNewContext(src('js/guard.js'), ctx);
  const e = { key, isComposing: false, repeat: false, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, defaultPrevented: false, preventDefault() {}, ...extra };
  handlers.keydown.forEach(f => f(e));
  return clicks.length;
}
const field = tag => ({ closest: sel => sel.split(',').map(s => s.trim()).includes(tag) ? {} : null });

test('Esc: быстрый выход срабатывает на обычной странице', () => { assert.equal(guard(), 1); });
test('Esc: не срабатывает в поле ввода, в окне, в меню, в опросе и при наборе', () => {
  assert.equal(guard({ active: field('textarea') }), 0, 'чат');
  assert.equal(guard({ active: field('input') }), 0, 'поле формы');
  assert.equal(guard({ active: field('select') }), 0, 'список');
  assert.equal(guard({ open: ['dialog[open]'] }), 0, 'окно о специалисте');
  assert.equal(guard({ open: ['details[open]'] }), 0, 'меню или плашка версий');
  assert.equal(guard({ open: ['.quiz:not([hidden])'] }), 0, 'опрос, в том числе экран помощи');
  assert.equal(guard({ extra: { isComposing: true } }), 0, 'набор IME');
  assert.equal(guard({ extra: { repeat: true } }), 0, 'зажатая клавиша');
  assert.equal(guard({ extra: { shiftKey: true } }), 0, 'с модификатором');
  assert.equal(guard({ extra: { defaultPrevented: true } }), 0, 'кто-то уже обработал');
  assert.equal(guard({ key: 'Enter' }), 0, 'другая клавиша');
});
test('Esc: обработчик в guard.js, без сети и хранилища', () => {
  const g = src('js/guard.js');
  assert.match(g, /addEventListener\('keydown'[\s\S]*, true\)/, 'фаза перехвата');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|innerHTML|localStorage/.test(g));
});

test('маска телефона: без сети, хранилища и innerHTML; 8 цифр после +373', () => {
  const p = src('js/polish.js');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|innerHTML|localStorage|sessionStorage|document\.cookie/.test(p));
  const local = new Function(`${p.match(/const local = [^\n]+/)[0]}; return local;`)();
  assert.equal(local('+373 60 750 555'), '60750555');
  assert.equal(local('060 750 555'), '60750555');
  assert.equal(local('60750555'), '60750555');
  assert.equal(local('+373 60 75').length, 4);
  assert.match(src('js/book.js'), /phoneOk\(f\.p\.value\)/, 'заявка проверяет номер той же функцией');
});

test('общий css: скрытое до анимации только под классами, которые ставит скрипт', () => {
  const css = src('css/polish.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{([\s\S]*?\})\s*\}/g, '$1');
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/opacity:\s*0(?![.\d])|visibility:\s*hidden/.test(body)) continue;
    for (const one of sel.split(',')) assert.match(one.trim(), /^(\.x-rv|\.x-split|\.x-dock|\.x-ok|from|\.wall)/, `«${one.trim()}» прячет без класса от скрипта`);
  }
  assert.match(src('css/polish.css'), /prefers-reduced-motion: reduce[\s\S]*\.x-rv/, 'без анимаций при «уменьшить движение»');
});

test('каждая главная: плашка версий, нижняя панель, горячие входы где нужно', () => {
  for (const f of homes) {
    const s = read(f);
    assert.match(s, /<details class="x-vers"><summary>Версии<\/summary>/, `${f}: плашка`);
    assert.match(s, /<nav class="x-dock"[^>]*><a class="x-dock__call" href="tel:\+37360750555">Позвонить<\/a><a class="x-dock__book" href="#zapis">Записаться<\/a>/, `${f}: панель`);
    assert.ok(s.includes('Экстренная ситуация'), `${f}: 112`);
    assert.ok(s.includes('Быстрый') && s.includes('выход'), `${f}: быстрый выход`);
    assert.ok(s.includes('История браузера не стирается'), `${f}: оговорка про историю`);
  }
  for (const f of ['v3/index.html', 'v8/index.html', 'v9/index.html']) assert.equal((read(f).match(/class="x-hot__card"/g) ?? []).length, 4, `${f}: четыре горячих входа`);
});

test('тексты по словарю: старых формулировок нет, «ты» и «анонимн» не появились', () => {
  const OLD = ['Скрыть сайт', 'Опасно прямо сейчас', 'Оставить заявку', 'Можно любое', '>Подскажите<', 'без морали', 'Без морали', 'Врач, который не осудит', 'Кто будет рядом', 'будут рядом', 'фото скоро', 'Фото скоро', 'Вариант 1', 'уже прошли этот путь', 'до новой жизни', 'Напишите, как есть', 'Что беспокоит?', 'Близкий пьёт или употребляет', 'Не знаю, с чего начать', 'О чём не скажешь днём'];
  for (const f of all) {
    const s = read(f).replace(/<script[\s\S]*?<\/script>/g, '');
    for (const o of OLD) assert.ok(!s.includes(o), `${f}: осталось «${o}»`);
    const text = s.replace(/<[^>]+>/g, ' ');
    assert.ok(!/(^|[^а-яё])(ты|тебе|тебя|твой|твоя|твоё)(?![а-яё])/i.test(text), `${f}: обращение на «ты»`);
    assert.ok(!/анонимн/i.test(text.replace(/0 800 11 111[^<]{0,40}|бесплатно и анонимно/g, '')), `${f}: «анонимн»`);
    assert.ok(!/Заявка принята/.test(text), `${f}: заявка не уходит, «принята» писать нельзя`);
  }
});
