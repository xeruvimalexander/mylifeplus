// Общие блоки для версий 6, 7 и 9: реклама приложения («Врач на расстоянии сообщения») и «Как нас найти» с нашей картой.
// Разметка одна, стили одни (src/css/extras.css, сборка дописывает их в css версии), цвета задаёт каждая версия через --x-*.
// Движение — модуль appad.js в общем site.js: без скриптов и при «уменьшить движение» виден готовый кадр.
// Тексты только из facts.js и content.mjs, всё экранируется. Карта — свой файл из данных OpenStreetMap, чужие серверы не грузятся.
import { FACTS as F } from './js/facts.js';
import { nb } from './js/text.js';
import * as C from './content.mjs';

const t = s => nb(String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const map = (list, f) => list.map(f).join('');
const SAFE = /^[a-z0-9-]+$/, DIGITS = /^\+?\d+$/;
const safe = (s, re = SAFE) => { if (!re.test(s)) throw new Error(`extras: недопустимое значение «${s}»`); return s; };
safe(F.tel, DIGITS); safe(F.deskTel, DIGITS);

const STORES = [['https://apps.apple.com/md/app/mylife/id6479359654', 'app-store', 'Загрузить в App Store'], ['https://play.google.com/store/apps/details?id=md.com.patientcabinetsi', 'google-play', 'Скачать в Google Play']];
for (const [, k] of STORES) safe(k);
for (const [i, h] of C.NOTES) { safe(i); if (!/^\d\d:\d\d$/.test(h) || !C.ICONS[i]) throw new Error(`extras: уведомление ${i} ${h}`); }

// реклама приложения: заголовок, QR и магазины доступны всем; телефон с уведомлениями дня только картинка (aria-hidden)
export const appAd = (S, kick = true) => `<section class="x-sec x-app" aria-labelledby="x-app-h">
    <div class="x-wrap"><div class="x-app__card">
      <svg class="x-app__rib" viewBox="0 0 900 420" preserveAspectRatio="xMinYMax meet" aria-hidden="true" focusable="false"><path d="M-40 470 C 160 450, 340 400, 470 320 S 610 190, 690 110"/><path class="x-app__tip" d="M612 94 H 706 V 188"/></svg>
      <div class="x-app__text">
        ${kick ? '<p class="x-kick">Приложение MyLife+</p>' : ''}
        <h2 id="x-app-h">Врач на расстоянии сообщения</h2>
        <p class="x-app__lead">${t('Напомнит про приём и лекарство и передаст ответ специалиста.')}</p>
        <div class="x-app__get"><img class="x-app__qr" src="${S}img/app-qr.svg" alt="QR-код приложения MyLife+" width="112" height="112" loading="lazy"><div><p>Наведите камеру или скачайте</p><p class="x-app__stores">${map(STORES, ([u, k, n]) => `<a href="${u}" rel="noopener noreferrer"><img src="${S}img/${k}-ru.svg" alt="${n}" width="156" height="47" loading="lazy"></a>`)}</p></div></div>
      </div>
      <div class="x-app__phone" aria-hidden="true"><div class="x-app__screen">
        <p class="x-app__clock">${t(C.NOTES[0][1])}</p><p class="x-app__day">Сегодня</p>
        <ul class="x-app__notes">${map(C.NOTES, ([i, h, a, b]) => `<li><span class="x-app__ic"><svg viewBox="0 0 24 24"><path d="${C.ICONS[i]}"/></svg></span><span class="x-app__msg"><b>${t(a)}</b>${t(b)}</span><time>${t(h)}</time></li>`)}</ul>
      </div></div>
    </div></div>
  </section>`;

// «Как нас найти»: адрес и телефоны слева, справа наша карта с меткой. Ссылки на карты открываются только по нажатию
const OSMAP = 'https://www.openstreetmap.org/?mlat=46.98741&mlon=28.87115#map=17/46.98741/28.87115';
const GMAPS = 'https://www.google.com/maps/search/?api=1&query=46.98741%2C28.87115';
const PIN = '<svg viewBox="0 0 40 52"><path class="x-map__pin-body" d="M20 51C20 51 2 31 2 19a18 18 0 0 1 36 0c0 12-18 32-18 32z"/><path class="x-map__pin-plus" d="M17 9h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/></svg>';
export const place = (S, file = 'map-cuza', kick = true) => `<section class="x-sec x-place" id="adres" aria-labelledby="x-place-h">
    <div class="x-wrap x-place__in">
      <div class="x-place__text">
        ${kick ? '<p class="x-kick">Центр MyLife+</p>' : ''}
        <h2 id="x-place-h">Как нас найти</h2>
        <dl class="x-place__rows">
          <div><dt>Адрес</dt><dd>${t(F.address)}<small>район Ботаника</small></dd></div>
          <div><dt>Записаться</dt><dd><a href="tel:${F.tel}">${F.phone}</a></dd></div>
          <div><dt>Регистратура</dt><dd><a href="tel:${F.deskTel}">${F.desk}</a></dd></div>
          <div><dt>Почта</dt><dd><a href="mailto:${F.mail}">${F.mail}</a></dd></div>
        </dl>
        <p class="x-place__links"><a href="${OSMAP}" rel="noopener noreferrer">Открыть карту</a><a href="${GMAPS}" rel="noopener noreferrer">Google Карты</a></p>
        <p class="x-place__note">Google Карты могут сохранить поиск в истории вашего аккаунта.</p>
      </div>
      <figure class="x-map"><img src="${S}img/${safe(file)}.svg" alt="Карта: центр MyLife+ на бульваре Куза-Водэ 1/5, район Ботаника" width="1000" height="750" loading="lazy">
        <span class="x-map__street x-map__street--cuza" aria-hidden="true">бульвар Куза-Водэ</span><span class="x-map__street x-map__street--sarm" aria-hidden="true">улица Сармизеджетуса</span>
        <span class="x-map__pin" aria-hidden="true">${PIN}</span>
        <span class="x-map__tag" aria-hidden="true"><b>MyLife+</b>Куза-Водэ 1/5</span>
      </figure>
    </div>
  </section>`;

// Тестовые версии: плашка слева внизу, свёрнута в «Версии». R — путь до папки версии, S — до docs/, cur — номер текущей ('' на выборе версий)
const LIST = [['3', 'v3/'], ['7', 'v7/'], ['10', 'v10/'], ['13', 'v13/'], ['14', 'v14/']];
export const versions = () => 'Тестовая версия сайта MyLife+.';
export const plaque = (S, R, cur) => `<details class="x-vers"><summary>Версии</summary><nav aria-label="Тестовые версии сайта"><a href="${S || './'}"${cur ? '' : ' aria-current="page"'}>Все версии</a>${LIST.map(([n, h]) => n === cur ? `<a href="${R || './'}" aria-current="page">Версия ${n}</a>` : `<a href="${S}${h}">Версия ${n}</a>`).join('')}</nav></details>`;

// нижняя панель на телефоне: позвонить или перейти к записи
export const dock = (zapis = '#zapis') => `<nav class="x-dock" aria-label="Связаться с центром"><a class="x-dock__call" href="tel:${F.tel}">Позвонить</a><a class="x-dock__book" href="${zapis}">Записаться</a></nav>`;

// горячие входы: четыре карточки со стрелкой. href(slug) даёт адрес страницы услуги в стиле версии
const GO = '<svg class="x-hot__go" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
export const hot = (href, label = 'С чего начать') => `<ul class="x-hot" aria-label="${label}">${map(C.HOT, ([n, a, b, s]) => `<li><a class="x-hot__card" href="${href(safe(s))}"><span class="x-hot__n" aria-hidden="true">${n}</span><b>${t(a)}</b><span class="x-hot__t">${t(b)}</span>${GO}</a></li>`)}</ul>`;

// карта в цветах версии: заменяем только известные цвета нашего же файла src/img/map-cuza.svg
const COLORS = ['#e3f3f1', '#cfe5e2', '#cdebdc', '#b6e8e3', '#ffffff', '#bcd9d5', '#9fe0d8', '#8fd3cb', '#5fc4b9'];
const PALETTES = {
  night: ['#0b3a3b', '#124546', '#10473d', '#1a5d5b', '#22605e', '#0e3b3c', '#2f7a75', '#3d8d87', '#5cb8ae'],
  paper: ['#ede8dd', '#e1d9ca', '#dfe1cc', '#d3e2df', '#fbfaf6', '#d8cfbf', '#ead0ca', '#e2b8ae', '#d28a7f'],
};
export function recolor(svg, kind) {
  if (/<script|\son[a-z]+=|href=|<foreignObject/i.test(svg)) throw new Error('extras: в карте что-то лишнее');
  const to = PALETTES[kind]; if (!to) throw new Error(`extras: нет раскраски ${kind}`);
  return svg.replace(/(fill|stroke)="(#[0-9a-fA-F]{6})"/g, (m, a, c) => { const i = COLORS.indexOf(c.toLowerCase()); return i < 0 ? m : `${a}="${to[i]}"`; });
}

// полоса доверия: только подтверждённое (без номера лицензии и сроков перезвона, пока их не подтвердит клиент)
export const trust = () => `<section class="x-trust" aria-label="Почему здесь безопасно">
    <ul class="wrap x-trust__in">
      <li><b>Медицинская тайна</b><span>${t('О вашем обращении никому не сообщают без вашего согласия')}</span></li>
      <li><b>Без постановки на учёт</b><span>${t('Лечение только добровольное')}</span></li>
      <li><b>С 2005 года</b><span>${t('695 человек завершили программу реабилитации, данные «Позитивной инициативы»')}</span></li>
      <li><b>${t(F.address)}</b><span>${t('Центр MyLife+, район Ботаника')}</span></li>
    </ul>
  </section>`;
