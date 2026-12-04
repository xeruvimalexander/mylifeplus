import test from 'node:test'; import assert from 'node:assert/strict'; import { nb } from '../src/js/text.js';
const see = s => s.replace(/\u00a0/g, '_');
test('предлоги и союзы держатся за слово справа', () => { assert.equal(see(nb('Приходите в центр и к врачу')), 'Приходите в_центр и_к_врачу'); });
test('частицы «бы», «ли», «же» держатся за слово слева', () => { assert.equal(see(nb('Так сказал бы близкий. Стоит ли идти? Что же делать')), 'Так сказал_бы близкий. Стоит_ли идти? Что_же делать'); });
