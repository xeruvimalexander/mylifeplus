// node build.mjs  ->  docs/ с нуля. Без зависимостей.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { layout, home3, home4, service, rehab, member, notFound, FAVICON } from './src/pages.mjs';
import { layout5, home5, service5, team5 } from './src/v5.mjs';
import { page6, shell6, service6, rehab6, member6 } from './src/v6.mjs';
import { page7, shell7, service7, rehab7, member7 } from './src/v7.mjs';
import { build8 } from './src/v8.mjs';
import { page9, shell9, service9, rehab9, member9 } from './src/v9.mjs';
import { PAGES, PEOPLE } from './src/content.mjs'; import { SERVICES, FACTS } from './src/js/facts.js';

const here = import.meta.dirname, src = p => path.join(here, 'src', p), out = p => path.join(here, 'docs', p);
const SITE = 'https://xeruvimalexander.github.io/mylifeplus/', BASE = '/mylifeplus/';
const MODULES = ['facts', 'text', 'checks-data', 'score', 'brain', 'ai-facts', 'ai', 'ui', 'book', 'consult', 'checks', 'dawn', 'numbers', 'team', 'ads', 'way', 'plus', 'many'];

fs.rmSync(out(''), { recursive: true, force: true }); fs.mkdirSync(out('img'), { recursive: true }); fs.mkdirSync(out('fonts'));
for (const d of ['img', 'fonts']) for (const f of fs.readdirSync(src(d))) fs.copyFileSync(src(`${d}/${f}`), out(`${d}/${f}`));
fs.writeFileSync(out('img/favicon.svg'), FAVICON); fs.writeFileSync(out('.nojekyll'), '');

// модули склеиваются в один файл: меньше запросов, работает и при открытии с диска
const js = `(() => {\n'use strict';\n${MODULES.map(m => fs.readFileSync(src(`js/${m}.js`), 'utf8').replace(/^import .*$/gm, '').replace(/^export (?=const|let|function|async)/gm, '')).join('\n')}\n})();\n`;
const css = fs.readFileSync(src('css/site.css'), 'utf8'), guard = fs.readFileSync(src('js/guard.js'), 'utf8');
const v = crypto.createHash('sha1').update(js + css + guard).digest('hex').slice(0, 8);
fs.writeFileSync(out('site.js'), js); fs.writeFileSync(out('site.css'), css); fs.writeFileSync(out('guard.js'), guard);

const page = (file, o) => { fs.mkdirSync(path.dirname(out(file)), { recursive: true }); fs.writeFileSync(out(file), layout({ v, site: SITE, ...o })); };
const TITLE = 'MyLife+ в Кишинёве: врачи, психолог, детокс и реабилитация', DESC = 'Помощь при зависимости, тревоге и усталости, проверка на ВИЧ и гепатиты. Врачи, психологи и реабилитация в одном центре. Без осуждения и постановки на учёт.';
page('index.html', { root: '', home: '', ver: 4, title: TITLE, desc: DESC, body: home4('') });
page('v3/index.html', { root: '../', home: '', ver: 3, title: TITLE, desc: DESC, body: home3('../') });
page('v4/index.html', { root: '../', home: '', ver: 4, title: TITLE, desc: DESC, body: home4('../') });
for (const slug of Object.keys(PAGES)) { const r = slug === 'reabilitaciya', up = r ? '../' : '../../';
  page(`${r ? slug : `uslugi/${slug}`}/index.html`, { root: up, home: up, title: `${SERVICES[slug][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[slug].lead} Телефон ${FACTS.phone}.`, body: r ? rehab() : service(slug) }); }
for (const [id, p] of Object.entries(PEOPLE)) page(`komanda/${id}/index.html`, { root: '../../', home: '../../', title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member(id) });
// версия 5: свои страницы, свой набор (src/v5kit, копия taste-skill с правками под CSP), свои шрифты
{ const v5 = p => out(`v5/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v5(f)), { recursive: true }); fs.writeFileSync(v5(f), s); };
  for (const f of fs.readdirSync(src('v5kit'), { recursive: true })) if (/\.(js|css)$/.test(f)) put(`kit/${f.replaceAll('\\', '/')}`, fs.readFileSync(src(`v5kit/${f}`)));
  for (const f of fs.readdirSync(src('v5fonts'))) put(`fonts/${f}`, fs.readFileSync(src(`v5fonts/${f}`)));
  put('v5.css', fs.readFileSync(src('css/v5.css'))); put('head.js', fs.readFileSync(src('js/v5head.js')));
  // метка версии у стилей и head.js: правки видны сразу, а не после 10 минут кэша GitHub
  const w = crypto.createHash('sha1').update(['css/v5.css', 'js/v5head.js', 'v5kit/system.css', 'v5kit/ui/cards.css', 'v5kit/motion/motion.css', 'v5kit/layout/layout.css'].map(f => fs.readFileSync(src(f), 'utf8')).join('')).digest('hex').slice(0, 8);
  const go = (f, r, o, moments) => put(f, layout5({ r, R: `${r}../`, v, w, moments, ...o }));
  go('index.html', '', { title: 'MyLife+: помощь при зависимости в Кишинёве', desc: DESC, body: home5('', '../') }, ['picture-develops']);
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya' ? '../' : '../../';
    go(`${s === 'reabilitaciya' ? s : `uslugi/${s}`}/index.html`, r, { title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: service5(s, r, `${r}../`), here: s === 'reabilitaciya' ? 'Реабилитация' : 'Услуги' }, ['picture-develops']); }
  go('komanda/index.html', '../', { title: 'Команда центра MyLife+ в Кишинёве', desc: 'Врачи, равные консультанты, социальные работники и руководители программ центра MyLife+.', body: team5('../', '../../'), here: 'Команда' }, []); }
// версия 6: страница-календарь, свои стили, шрифты и cal.js; общий site.js (чат, запись, «Скрыть сайт»)
{ const v6 = p => out(`v6/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v6(f)), { recursive: true }); fs.writeFileSync(v6(f), s); };
  for (const f of fs.readdirSync(src('v6fonts'))) put(`fonts/${f}`, fs.readFileSync(src(`v6fonts/${f}`)));
  const css6 = fs.readFileSync(src('css/v6.css'), 'utf8'), head6 = fs.readFileSync(src('js/v6head.js'), 'utf8'), cal6 = fs.readFileSync(src('js/v6cal.js'), 'utf8');
  put('v6.css', css6); put('head.js', head6); put('cal.js', cal6);
  const w6 = crypto.createHash('sha1').update(css6 + head6 + cal6).digest('hex').slice(0, 8);
  put('index.html', page6({ v, w: w6 }));
  // страницы услуг, реабилитации и команды в том же стиле: ссылки с главной v6 остаются в v6
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell6({ v, w: w6, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab6(R, S) : service6(s, R, S) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell6({ v, w: w6, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member6(id, R, S), zapisHref: `${to}#zapis` })); } }
// версия 7: «Сообщение в три часа ночи», свои стили, шрифт Onest и head.js; общий site.js (чат, запись, «Скрыть сайт»)
{ const v7 = p => out(`v7/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v7(f)), { recursive: true }); fs.writeFileSync(v7(f), s); };
  for (const f of fs.readdirSync(src('v7fonts'))) put(`fonts/${f}`, fs.readFileSync(src(`v7fonts/${f}`)));
  const css7 = fs.readFileSync(src('css/v7.css'), 'utf8'), head7 = fs.readFileSync(src('js/v7head.js'), 'utf8');
  put('v7.css', css7); put('head.js', head7);
  const w7 = crypto.createHash('sha1').update(css7 + head7).digest('hex').slice(0, 8);
  put('index.html', page7({ v, w: w7 }));
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell7({ v, w: w7, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab7(R, S) : service7(s, R, S) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell7({ v, w: w7, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member7(id, R, S), zapisHref: `${to}#zapis` })); } }
// версия 8: «Лента и подбор» на GSAP (src/v8vendor — файлы пакета gsap 3.15.1 без изменений); общий site.js и шрифты
{ const put = (f, s) => { fs.mkdirSync(path.dirname(out(`v8/${f}`)), { recursive: true }); fs.writeFileSync(out(`v8/${f}`), s); };
  build8({ v, put, read: (f, enc) => fs.readFileSync(src(f), enc), hash: s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8) }); }
// версия 9: «Узел», 3D-шнур на three.js (src/v9vendor — файл пакета three 0.170.0 без изменений) и генеративные нити; общий site.js
{ const v9 = p => out(`v9/${p}`), put = (f, s) => { fs.mkdirSync(path.dirname(v9(f)), { recursive: true }); fs.writeFileSync(v9(f), s); };
  for (const f of fs.readdirSync(src('v9fonts'))) put(`fonts/${f}`, fs.readFileSync(src(`v9fonts/${f}`)));
  put('vendor/three.module.min.js', fs.readFileSync(src('v9vendor/three.module.min.js')));
  const files = ['css/v9.css', 'js/v9head.js', 'js/v9knot.js', 'js/v9threads.js'].map(f => fs.readFileSync(src(f), 'utf8'));
  ['v9.css', 'head.js', 'knot.js', 'threads.js'].forEach((f, i) => put(f, files[i]));
  const w9 = crypto.createHash('sha1').update(files.join('')).digest('hex').slice(0, 8);
  put('index.html', page9({ v, w: w9 }));
  for (const s of Object.keys(PAGES)) { const r = s === 'reabilitaciya', R = r ? '../' : '../../', S = `${R}../`;
    put(`${r ? s : `uslugi/${s}`}/index.html`, shell9({ v, w: w9, R, S, title: `${SERVICES[s][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[s].lead} Телефон ${FACTS.phone}.`, body: r ? rehab9(R, S) : service9(s, R, S) })); }
  for (const [id, p] of Object.entries(PEOPLE)) { const R = '../../', S = '../../../', to = p.to === 'reabilitaciya' ? `${R}reabilitaciya/` : `${R}uslugi/${p.to}/`;
    put(`komanda/${id}/index.html`, shell9({ v, w: w9, R, S, title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member9(id, R, S), zapisHref: `${to}#zapis` })); } }
page('404.html', { root: BASE, home: BASE, title: 'Такой страницы нет', desc: 'MyLife+ в Кишинёве', body: notFound(BASE) });
console.log('docs', v, fs.readdirSync(out(''), { recursive: true }).filter(f => fs.statSync(out(f)).isFile()).length, 'files');
