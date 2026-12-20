// node build.mjs  ->  docs/ с нуля. Без зависимостей.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { layout, home3, chooser, service, rehab, member, notFound, FAVICON } from './src/pages.mjs';
import { recolor } from './src/extras.mjs';
import { page7, shell7, service7, rehab7, member7 } from './src/v7.mjs';
import { page10, shell10, service10, rehab10, member10 } from './src/v10.mjs';
import { page13, shell13, service13, rehab13, member13, photosOf } from './src/v13.mjs';
import { page14, shell14, service14, rehab14, member14, photos14 } from './src/v14.mjs';
import { PAGES, PEOPLE } from './src/content.mjs'; import { SERVICES, FACTS } from './src/js/facts.js';

const here = import.meta.dirname, src = p => path.join(here, 'src', p), out = p => path.join(here, 'docs', p);
const SITE = 'https://xeruvimalexander.github.io/mylifeplus/', BASE = '/mylifeplus/';
const MODULES = ['facts', 'text', 'checks-data', 'score', 'brain', 'ai-facts', 'ai', 'ui', 'polish', 'book', 'consult', 'checks', 'dawn', 'numbers', 'team', 'ads', 'way', 'plus', 'many', 'appad', 'app3'];

fs.rmSync(out(''), { recursive: true, force: true }); fs.mkdirSync(out('img'), { recursive: true }); fs.mkdirSync(out('fonts'));
for (const d of ['img', 'fonts']) for (const f of fs.readdirSync(src(d))) fs.copyFileSync(src(`${d}/${f}`), out(`${d}/${f}`));
fs.writeFileSync(out('img/favicon.svg'), FAVICON); fs.writeFileSync(out('.nojekyll'), '');

// модули склеиваются в один файл: меньше запросов, работает и при открытии с диска
const js = `(() => {\n'use strict';\n${MODULES.map(m => fs.readFileSync(src(`js/${m}.js`), 'utf8').replace(/^import .*$/gm, '').replace(/^export (?=const|let|function|async)/gm, '')).join('\n')}\n})();\n`;
const polish = fs.readFileSync(src('css/polish.css'), 'utf8'), css = `${fs.readFileSync(src('css/site.css'), 'utf8')}\n${polish}`, guard = fs.readFileSync(src('js/guard.js'), 'utf8');
const v = crypto.createHash('sha1').update(js + css + guard).digest('hex').slice(0, 8);
fs.writeFileSync(out('site.js'), js); fs.writeFileSync(out('site.css'), css); fs.writeFileSync(out('guard.js'), guard);

const page = (file, o) => { fs.mkdirSync(path.dirname(out(file)), { recursive: true }); fs.writeFileSync(out(file), layout({ v, site: SITE, ...o })); };
const TITLE = 'MyLife+ в Кишинёве: врачи, психолог, детокс и реабилитация', DESC = 'Помощь при зависимости, тревоге и усталости, проверка на ВИЧ и гепатиты. Врачи, психологи и реабилитация в одном центре. Медицинская тайна. Без постановки на учёт.';
// главная: выбор версии. Версия 3 живёт в /v3/ и на общих страницах услуг, команды и реабилитации, поэтому их меню ведёт в /v3/
page('index.html', { root: '', home: 'v3/', nav: false, title: 'MyLife+: тестовые версии сайта', desc: DESC, body: chooser('') });
page('v3/index.html', { root: '../', home: '', ver: 3, title: TITLE, desc: DESC, body: home3('../') });
for (const slug of Object.keys(PAGES)) { const r = slug === 'reabilitaciya', up = r ? '../' : '../../';
  page(`${r ? slug : `uslugi/${slug}`}/index.html`, { root: up, home: `${up}v3/`, title: `${SERVICES[slug][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[slug].lead} Телефон ${FACTS.phone}.`, body: r ? rehab() : service(slug) }); }
for (const [id, p] of Object.entries(PEOPLE)) page(`komanda/${id}/index.html`, { root: '../../', home: '../../v3/', title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member(id) });
// общие блоки «Приложение» и «Как нас найти» для версий 7 и 10: стили одни, цвета задаёт каждая версия; карта в трёх раскрасках
const extras = `${fs.readFileSync(src('css/extras.css'), 'utf8')}\n${polish}`, MAP = fs.readFileSync(src('img/map-cuza.svg'), 'utf8');
for (const k of ['night']) fs.writeFileSync(out(`img/map-cuza-${k}.svg`), recolor(MAP, k));
// версия 7: «Сообщение в три часа ночи», свои стили, шрифт Onest и head.js; общий site.js (чат, запись, «Скрыть сайт»)
{ const v7 = p => out(`v7/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v7(f)), { recursive: true }); fs.writeFileSync(v7(f), s); };
  for (const f of fs.readdirSync(src('v7fonts'))) put(`fonts/${f}`, fs.readFileSync(src(`v7fonts/${f}`)));
  const css7 = `${fs.readFileSync(src('css/v7.css'), 'utf8')}\n${extras}`, head7 = fs.readFileSync(src('js/v7head.js'), 'utf8');
  put('v7.css', css7); put('head.js', head7);
  const w7 = crypto.createHash('sha1').update(css7 + head7).digest('hex').slice(0, 8);
  put('index.html', page7({ v, w: w7 }));
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell7({ v, w: w7, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab7(R, S) : service7(s, R, S) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell7({ v, w: w7, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member7(id, R, S), zapisHref: `${to}#zapis` })); } }
// версия 10: «Окна. Вечерний Кишинёв», свои стили, шрифт Geologica, head.js (ранний «Быстрый выход») и win.js (окна, темы, лестница); общий site.js
{ const v10 = p => out(`v10/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v10(f)), { recursive: true }); fs.writeFileSync(v10(f), s); };
  for (const f of fs.readdirSync(src('v10fonts')).filter(f => f.endsWith('.woff2'))) put(`fonts/${f}`, fs.readFileSync(src(`v10fonts/${f}`)));
  const css10 = `${fs.readFileSync(src('css/v10.css'), 'utf8')}\n${extras}`, head10 = fs.readFileSync(src('js/v10head.js'), 'utf8'), win10 = fs.readFileSync(src('js/v10win.js'), 'utf8');
  put('v10.css', css10); put('head.js', head10); put('win.js', win10);
  const w10 = crypto.createHash('sha1').update(css10 + head10 + win10).digest('hex').slice(0, 8);
  put('index.html', page10({ v, w: w10 }));
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell10({ v, w: w10, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab10(R, S) : service10(s, R, S) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell10({ v, w: w10, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member10(id, R, S), zapisHref: `${to}#zapis` })); } }
// версия 13: «Плюс», свои стили, шрифт Commissioner из общих docs/fonts, head.js (ранний «Быстрый выход»), GSAP + ScrollTrigger + Lenis
// (файлы из src/v13vendor без изменений) и scroll.js (сцена с плюсом и появление блоков); общий site.js
{ const v13 = p => out(`v13/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v13(f)), { recursive: true }); fs.writeFileSync(v13(f), s); };
  for (const f of ['gsap.min.js', 'ScrollTrigger.min.js', 'lenis.min.js']) put(`vendor/${f}`, fs.readFileSync(src(`v13vendor/${f}`)));
  const css13 = `${fs.readFileSync(src('css/v13.css'), 'utf8')}\n${extras}`, head13 = fs.readFileSync(src('js/v13head.js'), 'utf8'), scroll13 = fs.readFileSync(src('js/v13scroll.js'), 'utf8');
  put('v13.css', css13); put('head.js', head13); put('scroll.js', scroll13);
  const w13 = crypto.createHash('sha1').update(css13 + head13 + scroll13).digest('hex').slice(0, 8);
  put('index.html', page13({ v, w: w13 }));
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell13({ v, w: w13, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab13(R, S) : service13(s, R, S), photos: photosOf({ mark: s }) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell13({ v, w: w13, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member13(id, R, S), photos: photosOf({ mark: p.to }), zapisHref: `${to}#zapis` })); } }
// версия 14: «Стекло», стили v13 + v14 (шрифт Literata в docs/v14/fonts), тот же head.js и те же GSAP, ScrollTrigger и Lenis из src/v13vendor;
// scroll.js = v13scroll.js + v14scroll.js (сцены со стеклянными кругами и рамкой) + v14dna.js (модель ДНК на WebGL2); подстраницы — блоки версии 13 в оболочке версии 14
{ const v14 = p => out(`v14/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v14(f)), { recursive: true }); fs.writeFileSync(v14(f), s); };
  for (const f of ['gsap.min.js', 'ScrollTrigger.min.js', 'lenis.min.js']) put(`vendor/${f}`, fs.readFileSync(src(`v13vendor/${f}`)));
  for (const f of ['literata-cyrillic-opsz-normal.woff2', 'literata-latin-opsz-normal.woff2']) put(`fonts/${f}`, fs.readFileSync(src(`v14fonts/${f}`)));
  const css14 = `${fs.readFileSync(src('css/v13.css'), 'utf8')}\n${extras}\n${fs.readFileSync(src('css/v14.css'), 'utf8')}`, head14 = fs.readFileSync(src('js/v13head.js'), 'utf8');
  const scroll14 = ['v13scroll', 'v14scroll', 'v14dna'].map(n => fs.readFileSync(src(`js/${n}.js`), 'utf8')).join('\n');
  put('v14.css', css14); put('head.js', head14); put('scroll.js', scroll14);
  const w14 = crypto.createHash('sha1').update(css14 + head14 + scroll14).digest('hex').slice(0, 8);
  put('index.html', page14({ v, w: w14 }));
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell14({ v, w: w14, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab14(R, S) : service14(s, R, S), photos: photos14({ mark: s }) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell14({ v, w: w14, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member14(id, R, S), photos: photos14({ mark: p.to }), zapisHref: `${to}#zapis` })); } }
// версии 4, 5, 6, 8, 9, 11 и 12 удалены по просьбе пользователя
page('404.html', { root: BASE, home: BASE, title: 'Такой страницы нет', desc: 'MyLife+ в Кишинёве', body: notFound(BASE) });
console.log('docs', v, fs.readdirSync(out(''), { recursive: true }).filter(f => fs.statSync(out(f)).isFile()).length, 'files');
