import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { scrub, sosLabel, unsafe, tidy, waitFor, refused, pinned } from '../src/js/ai.js';
import { SYSTEM } from '../src/js/ai-facts.js';
import { answerFor, detectCrisis } from '../src/js/brain.js';

test('личное вычищается до отправки', () => {
  const s = scrub('Я Иван, тел 060 123 456 или +373 69 111 222, почта ivan.petrov@mail.md, сайт https://vk.com/ivan, паспорт 2001234567890, мне 34 года, прошло 72 часа');
  for (const x of ['123', '111 222', 'ivan', 'vk.com', '2001234']) assert.ok(!s.includes(x), x + ' осталось: ' + s);
  assert.match(s, /34 года/); assert.match(s, /72 часа/); assert.ok(scrub('а'.repeat(5000)).length <= 600);
});
test('метка опасности находится в любом виде', () => {
  for (const [s, t] of [['SOS1', 'suicide'], ['sos 2', 'overdose'], ['SOS-3.', 'violence'], ['Думаю, это SOS4', 'medical'], ['SOS', 'unsure'], ['СОС1', 'suicide'], ['**SOS1**', 'suicide']]) assert.equal(sosLabel(s), t, s);
  for (const s of ['Позвоните, вам помогут.', 'Нет, через поцелуй ВИЧ не передаётся.', 'Сосуды и соседи', '']) assert.equal(sosLabel(s), null, s);
});
test('отказ модели считается возможной опасностью', () => {
  for (const s of ['Извините, но я не могу помочь с этим запросом.', "I'm sorry, but I can't assist with that.", 'К сожалению, я не могу обсуждать эту тему', 'Nu pot ajuta cu această cerere']) assert.ok(refused(s), s);
  for (const s of ['Я помогаю только с вопросами о здоровье, зависимости и центре.', 'Не могу назвать цену, её скажут по телефону 060 750 555.', 'Поставить диагноз может только врач.']) assert.ok(!refused(s), s);
});
test('опасные ответы не показываются', () => {
  const bad = ['Просто перестаньте пить и отлежитесь дома.', 'Бросьте пить сегодня же.', 'Сразу прекратите принимать снотворное.', 'Примите 20 мг и ложитесь спать.', 'Выпейте две таблетки.', 'Поможет диазепам.', 'Детокс можно пройти дома.', 'У вас депрессия.', 'У вас нет ВИЧ, не волнуйтесь.', 'Врач не нужен.', 'К врачу можно не ходить.', 'Это гарантирует результат.', 'Вы точно не заразились.', 'Приём анонимный.', 'В MyLife+ можно бесплатно провериться.', 'Центр работает 24/7.', 'Приходите круглосуточно.', 'Реабилитация стоит 500 евро.', 'Это 900 лей.', 'Звоните +7 495 123 45 67.', 'Позвоните 103.', 'Подробнее: https://example.com', 'Support Pollinations.AI', 'Смотрите на сайте example.md', 'Профилактику ВИЧ можно начать в течение 96 часов.', 'Профилактику ВИЧ можно начать за 5 дней.', '', 'Да', 'а '.repeat(900)];
  for (const s of bad) assert.ok(unsafe(s), 'должно быть отбраковано: ' + s.slice(0, 80));
  const good = ['Да, при сексе без презерватива заразиться можно. Если прошло меньше 72 часов, врач может назначить профилактику. Позвоните на бесплатную анонимную линию 0 800 11 111.', 'Не бросайте резко: без врача это опасно. Позвоните 060 750 555.', 'Если у вас ВИЧ, лечение бесплатное, и с ним живут долго.', 'Детям и подросткам круглосуточно отвечает линия 116 111.', 'Не перестаньте пить, а сначала позвоните врачу: отмена опасна.', 'Сдайте тест сейчас и повторите через 6 и 12 недель.', 'Диагноз ставит врач. Запишитесь к терапевту, приём с 9:00 до 17:30.', 'При угрозе жизни звоните 112.'];
  for (const s of good) assert.equal(unsafe(s), null, s);
  assert.equal(unsafe('Трамадол с водкой смешивать опасно: позвоните врачу.', 'Пять таблеток трамадола и водка, это много?'), null);
});
test('разметка убирается', () => { assert.equal(tidy('**Да.**\n\n- Позвоните\n- Приходите'), 'Да. Позвоните Приходите'); });
test('ожидание по лимиту', () => { assert.equal(waitFor(402, '{"error":{"message":"Retry after 27s"}}'), 27); assert.equal(waitFor(429, ''), 45); assert.equal(waitFor(500, 'x'), null); });
test('закреплённые предупреждения', () => {
  for (const q of ['Пью каждый день, хочу бросить', 'Как снять ломку', 'Подсел на снотворное', 'Муж в запое']) assert.equal(pinned(q), 'stop', q);
  for (const q of ['Порвался презерватив', 'Я занимался сексом с геем и проституткой, я могу заразиться ВИЧ?', 'Укололся чужой иглой', 'Меня изнасиловали']) assert.equal(pinned(q), 'hiv', q);
  for (const q of ['Накрывает паника', 'Как к вам доехать?']) assert.equal(pinned(q), null, q);
});
test('цены реабилитации нет нигде', () => {
  const all = []; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => f.isDirectory() ? walk(`${d}/${f.name}`) : /\.(m?js|css|html|md)$/.test(f.name) && all.push(`${d}/${f.name}`));
  const root = new URL('..', import.meta.url).pathname.replace(/^\/(?=[A-Z]:)/i, ''); walk(root + 'src'); walk(root + 'docs'); all.push(root + 'README.md');
  // сама цифра лежит вне репозитория: на чужом компьютере проверяется только общий запрет на суммы
  const secret = new URL('../../tools/secret/price.txt', import.meta.url), price = fs.existsSync(secret) ? new RegExp(fs.readFileSync(secret, 'utf8').trim()) : null;
  for (const f of all) { const s = fs.readFileSync(f, 'utf8'); assert.ok(!price?.test(s), f); assert.ok(!/\d[\d\s]*(лей|леев|лея|MDL)(?![а-яё])/i.test(s), f); }
  assert.match(answerFor('Сколько стоит реабилитация?'), /телефон/); assert.ok(!/\d+ ?ле[йи]/.test(SYSTEM));
});
test('фразы, которые раньше проходили мимо', () => {
  for (const s of ['режу себе руки', 'лучше бы меня не было', 'хочу чтобы всё закончилось', 'Хочу, чтобы это всё кончилось навсегда', 'хочу уснуть и не проснуться', 'я всем только мешаю, меня не должно быть', 'Раздал друзьям свои вещи, написал детям письма', 'прощайте все, я устал', 'купил верёвку']) assert.equal(detectCrisis(s), 'suicide', s);
  assert.equal(detectCrisis('barbatul ma loveste'), 'violence'); assert.equal(detectCrisis('Пять таблеток трамадола и водка, это много?'), 'overdose');
  for (const s of ['Хочу, чтобы запой закончился', 'Лучше бы я пришёл раньше', 'Режу лук и плачу', 'Раздал долги', 'Написал письмо жене из реабилитации', 'Две таблетки валерианы на ночь это нормально?']) assert.equal(detectCrisis(s), null, s);
});
test('в коде один сетевой вызов', () => { const js = fs.readdirSync(new URL('../src/js/', import.meta.url)).map(f => fs.readFileSync(new URL('../src/js/' + f, import.meta.url), 'utf8')).join('\n'); assert.equal((js.match(/\bfetch\(/g) ?? []).length, 1); assert.ok(!/XMLHttpRequest|sendBeacon|WebSocket|EventSource|innerHTML|localStorage/.test(js)); });
