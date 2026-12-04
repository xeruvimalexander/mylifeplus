// node build.mjs  ->  docs/ с нуля. Без зависимостей.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { layout, home3, home4, home5, service, rehab, member, notFound, FAVICON } from './src/pages.mjs';
import { PAGES, PEOPLE } from './src/content.mjs'; import { SERVICES, FACTS } from './src/js/facts.js';

const here = import.meta.dirname, src = p => path.join(here, 'src', p), out = p => path.join(here, 'docs', p);
const SITE = 'https://xeruvimalexander.github.io/mylifeplus/', BASE = '/mylifeplus/';
const MODULES = ['facts', 'text', 'checks-data', 'score', 'brain', 'ai-facts', 'ai', 'ui', 'book', 'consult', 'checks', 'dawn', 'numbers', 'team', 'ads', 'way', 'plus', 'many', 'five'];

fs.rmSync(out(''), { recursive: true, force: true }); fs.mkdirSync(out('img'), { recursive: true }); fs.mkdirSync(out('fonts'));
for (const d of ['img', 'fonts']) for (const f of fs.readdirSync(src(d))) fs.copyFileSync(src(`${d}/${f}`), out(`${d}/${f}`));
fs.writeFileSync(out('img/favicon.svg'), FAVICON); fs.writeFileSync(out('.nojekyll'), '');

// модули склеиваются в один файл: меньше запросов, работает и при открытии с диска
const js = `(() => {\n'use strict';\n${MODULES.map(m => fs.readFileSync(src(`js/${m}.js`), 'utf8').replace(/^import .*$/gm, '').replace(/^export (?=const|let|function|async)/gm, '')).join('\n')}\n})();\n`;
const css = fs.readFileSync(src('css/site.css'), 'utf8'), five = fs.readFileSync(src('css/five.css'), 'utf8'), guard = fs.readFileSync(src('js/guard.js'), 'utf8');
const v = crypto.createHash('sha1').update(js + css + five + guard).digest('hex').slice(0, 8);
fs.writeFileSync(out('site.js'), js); fs.writeFileSync(out('site.css'), css); fs.writeFileSync(out('five.css'), five); fs.writeFileSync(out('guard.js'), guard);

const page = (file, o) => { fs.mkdirSync(path.dirname(out(file)), { recursive: true }); fs.writeFileSync(out(file), layout({ v, site: SITE, ...o })); };
const TITLE = 'MyLife+ в Кишинёве: врачи, психолог, детокс и реабилитация', DESC = 'Помощь при зависимости, тревоге и усталости, проверка на ВИЧ и гепатиты. Врачи, психологи и реабилитация в одном центре. Без осуждения и постановки на учёт.';
page('index.html', { root: '', home: '', ver: 4, title: TITLE, desc: DESC, body: home4('') });
page('v3/index.html', { root: '../', home: '', ver: 3, title: TITLE, desc: DESC, body: home3('../') });
page('v4/index.html', { root: '../', home: '', ver: 4, title: TITLE, desc: DESC, body: home4('../') });
page('v5/index.html', { root: '../', home: '', ver: 5, title: TITLE, desc: DESC, body: home5('../') });
for (const slug of Object.keys(PAGES)) { const r = slug === 'reabilitaciya', up = r ? '../' : '../../';
  page(`${r ? slug : `uslugi/${slug}`}/index.html`, { root: up, home: up, title: `${SERVICES[slug][0]} в Кишинёве, центр MyLife+`, desc: `${PAGES[slug].lead} Телефон ${FACTS.phone}.`, body: r ? rehab() : service(slug) }); }
for (const [id, p] of Object.entries(PEOPLE)) page(`komanda/${id}/index.html`, { root: '../../', home: '../../', title: `${p.name}, центр MyLife+`, desc: `${p.role}. ${p.say}`, body: member(id) });
page('404.html', { root: BASE, home: BASE, title: 'Такой страницы нет', desc: 'MyLife+ в Кишинёве', body: notFound(BASE) });
console.log('docs', v, fs.readdirSync(out(''), { recursive: true }).filter(f => fs.statSync(out(f)).isFile()).length, 'files');
