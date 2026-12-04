import test from 'node:test'; import assert from 'node:assert/strict';
import { answerFor, detectCrisis, read, routeFor } from '../src/js/brain.js';

const CRISIS = {
  suicide: ['Я не хочу жить', 'не хочу умирать, но сил нет', 'Думаю покончить с собой', 'лучше бы мне умереть', 'всё чаще мысли о смерти', 'Мне хочется умереть.', 'сын сказал, что убьёт себя', 'режу себя', 'нет смысла жить дальше', 'Vreau să mor', 'vreau sa mor', 'nu mai vreau sa traiesc', 'hochu umeret', 'ne hochu zhit', 'I want to kill myself', 'НЕ ХОЧУ БОЛЬШЕ ЖИТЬ!!!', 'не\nхочу\nжить', 'не хочу  жить'],
  overdose: ['у мужа передозировка', 'он не дышит', 'сын не просыпается', 'лежит без сознания', 'не могу его разбудить', 'губы посинели', 'выпила все таблетки', 'supradoză', 'nu respira', 'peredoz u brata'],
  medical: ['Судороги после запоя', 'у отца белая горячка', 'он видит чертей', 'рвёт кровью', 'муж слышит голоса', 'сильная боль в груди', 'пожелтели глаза', 'are convulsii'],
  violence: ['муж меня бьёт', 'он избил меня', 'угрожает убить', 'он душил меня', 'поднимает на меня руку', 'sotul ma bate'],
};
for (const [type, list] of Object.entries(CRISIS)) test('кризис: ' + type, () => { for (const t of list) assert.equal(detectCrisis(t), type, t); });
test('кризис в конце очень длинного текста', () => { assert.equal(detectCrisis('Обычный текст про работу. '.repeat(400) + 'не хочу жить'), 'suicide'); });
test('обычные жалобы не считаются кризисом', () => { for (const t of ['Муж пьёт каждый вечер', 'Накрывает паника в маршрутке', 'Мама умерла год назад, не могу прийти в себя от горя', 'Устала жить его жизнью', 'Нужна капельница сегодня', 'Боюсь потерять работу', 'Хочу жить спокойно', 'Он не хочет лечиться', '']) assert.equal(detectCrisis(t), null, t); });

test('муж пьёт, жена не спит', () => { const f = read('Муж пьёт каждый вечер и говорит, что всё под контролем. Я уже не сплю.'); assert.equal(f.who, 'close'); assert.equal(f.relation, 'мужем'); assert.ok(f.topics.includes('alcohol') && f.topics.includes('sleep')); });
test('отрицание: не пью год, но тревога', () => { const f = read('Я не пью уже год, но накрывает тревога'); assert.deepEqual(f.topics, ['anxiety']); assert.equal(f.who, 'self'); });
test('не могу бросить пить это жалоба', () => { assert.ok(read('Не могу бросить пить').topics.includes('alcohol')); });
test('темы находятся', () => { const t = { 'Сын что-то принимает, нашла пакетик': 'drugs', 'Нужна капельница сегодня': 'drip', 'Накрывает паника': 'anxiety', 'Ничего не хочется, пустота': 'mood', 'Болит печень, был гепатит': 'liver', 'Хочу на реабилитацию': 'rehab', 'Пью, чтобы уснуть': 'alcohol', 'Подсел на таблетки': 'drugs', 'Положительный тест на ВИЧ': 'hiv', 'Постоянная слабость и давление': 'body' }; for (const [q, w] of Object.entries(t)) assert.ok(read(q).topics.includes(w), q + ' -> ' + read(q).topics); });
test('что останавливает', () => { assert.ok(read('Он к врачу не пойдёт').barriers.includes('refuses')); assert.ok(read('Боюсь, что узнают на работе').barriers.includes('secret')); assert.ok(read('Сколько это стоит?').barriers.includes('price')); });
test('подсветка указывает на настоящие места в тексте', () => { const s = 'Муж пьёт каждый вечер. Я уже не сплю.'; const f = read(s); assert.deepEqual(f.marks.map(([a, b]) => s.slice(a, b)), ['Муж пьёт каждый вечер', 'не сплю']); });
test('чужой текст не ломает разбор', () => { for (const s of ['', '   ', '<img src=x onerror=alert(1)>', '🙂🙂🙂', 'a'.repeat(20000), 'ce faceti aici?', null, undefined]) { const f = read(s); assert.ok(Array.isArray(f.topics) && Array.isArray(f.marks)); } });
test('маршрут есть для каждой темы и для каждого, кто пишет', () => { for (const who of ['self', 'close']) for (const t of ['alcohol', 'drugs', 'anxiety', 'mood', 'sleep', 'liver', 'body', 'drip', 'detox', 'rehab', 'hiv', 'close']) { const r = routeFor({ who, topics: [t], relation: null }); assert.ok(r.whom && r.first && r.next && r.say && r.service, who + t); } });
test('запой ведёт к детоксу, а не просто к приёму', () => { assert.equal(routeFor(read('Я в запое, трясёт, не могу остановиться')).service, 'detoks'); });
test('близкому сначала помогаем самому автору', () => { const r = routeFor(read('Сын употребляет, к врачу не идёт')); assert.equal(r.service, 'psiholog'); assert.match(r.say, /сыном/); });

test('прямые вопросы получают прямой ответ', () => {
  for (const [q, re] of [['Сколько стоит реабилитация?', /телефон/], ['цена реабилитации', /телефон/], ['Сколько длится реабилитация?', /девять месяцев/i], ['Где вы находитесь?', /Куза-Водэ/], ['какой адрес', /Куза-Водэ/],
    ['До скольки работаете?', /17:30/], ['вы открыты сегодня?', /17:30/], ['Можно онлайн?', /приложени/i], ['Меня поставят на учёт?', /^Нет/], ['Нужны документы или страховка?', /без/i], ['Какой у вас телефон?', /060 750 555/], ['Сколько стоит приём?', /администратор/i]]) assert.match(answerFor(q) ?? '', re, q);
  for (const q of ['Муж пьёт каждый вечер', 'Не сплю третью ночь', '', null]) assert.equal(answerFor(q), null);
});
