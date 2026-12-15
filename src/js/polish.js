// Общая шлифовка всех версий (правки по PDF): появление при прокрутке, заголовки по строкам, шапка после 80px,
// нижняя панель «Позвонить / Записаться», маска +373 с галочкой. Только opacity, transform и clip-path.
// Ничего не хранит и никуда не отправляет. При «уменьшить движение» анимаций нет, панель и маска работают.
import { $, $$, el, calm, onWipe } from './ui.js';

const html = document.documentElement;

// шапка сжимается после 80px прокрутки
{ let on = null; const f = () => { const s = scrollY > 80; if (s !== on) { on = s; html.classList.toggle('x-scrolled', s); } }; addEventListener('scroll', f, { passive: true }); f(); }

// нижняя панель на телефоне: появляется после первого экрана, прячется у формы записи и пока человек печатает
{ const dock = $('.x-dock'), first = $('main > section, main > article'), form = $('#zapis');
  if (dock && first && 'IntersectionObserver' in window) {
    let past = false, near = false, typing = false;
    const set = () => html.classList.toggle('x-dock-on', past && !near && !typing);
    new IntersectionObserver(([e]) => { past = !e.isIntersecting && e.boundingClientRect.top < 0; set(); }).observe(first);
    if (form) new IntersectionObserver(([e]) => { near = e.isIntersecting; set(); }).observe(form);
    document.addEventListener('focusin', e => { typing = Boolean(e.target.closest?.('input, textarea, select')); set(); });
    document.addEventListener('focusout', () => { typing = false; set(); });
  } }

// заголовки: слова встают на место строка за строкой
const SKIP = '.quiz, .log, dialog, template, nav, [data-enter], .v6-grid, .v6-sheet, [data-v8-rise], .x-dock, .x-vers, .x-hot, [aria-hidden="true"]';
function split(h) {
  const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), list = [];
  while (walk.nextNode()) if (walk.currentNode.data.trim()) list.push(walk.currentNode);
  for (const n of list) { const f = document.createDocumentFragment(); for (const part of n.data.split(/( +)/)) if (part) f.append(/^ +$/.test(part) ? part : el('span', 'x-w', part)); n.replaceWith(f); }
  let top = null, line = -1;
  for (const w of $$('.x-w', h)) { const y = Math.round(w.getBoundingClientRect().top); if (top === null || Math.abs(y - top) > 4) { top = y; line++; } w.style.transitionDelay = `${line * 80}ms`; }
  h.classList.add('x-split');
}

// версия 8 показывает блоки сама, через GSAP
if (!calm && 'IntersectionObserver' in window && !html.classList.contains('v8-js')) {
  const below = n => n.getBoundingClientRect().top > innerHeight * 0.92;
  const done = n => { n.classList.remove('x-rv'); n.style.transitionDelay = ''; };
  const io = new IntersectionObserver(list => {
    let k = 0;
    for (const e of list) if (e.isIntersecting) {
      const n = e.target; io.unobserve(n);
      if (n.classList.contains('x-split')) { n.classList.add('x-in'); continue; }
      n.style.transitionDelay = `${Math.min(k++, 8) * 60}ms`; n.classList.add('x-in');
      n.addEventListener('transitionend', () => done(n), { once: true }); setTimeout(() => done(n), 1400);
    }
  }, { threshold: 0.15 });
  // h1 первого экрана и h2 ниже по странице
  const heads = $$('main h1, main h2').filter(h => !h.closest(SKIP) && !h.closest('.x-noanim'));
  requestAnimationFrame(() => {
    heads.forEach(h => { if (h.tagName === 'H1' || below(h)) { split(h); if (h.tagName === 'H1') requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('x-in'))); else io.observe(h); } });
    // блоки секций ниже первого экрана: верхний уровень подходящих элементов
    const PICK = '.lead, p, li, figure, details, form, address, dl, article';
    for (const sec of $$('main > section, main > article').slice(1)) {
      if (sec.closest('.x-noanim')) continue;
      const got = [];
      for (const n of $$(PICK, sec)) { if (n.closest(SKIP) || n.closest('h1, h2, .x-noanim') || got.some(g => g.contains(n)) || !below(n)) continue; got.push(n); }
      got.slice(0, 40).forEach(n => { n.classList.add('x-rv'); io.observe(n); });
    }
  });
}

// маска телефона +373 и галочка, когда номер полный. Только в поле, ничего не сохраняется.
const local = v => { let d = v.replace(/\D/g, ''); if (d.startsWith('373')) d = d.slice(3); else if (d.startsWith('0')) d = d.slice(1); return d.slice(0, 8); };
export const phoneOk = v => local(v).length === 8;
$$('.req input[name=p]').forEach(i => {
  const box = i.closest('label'); if (!box) return;
  const ok = el('span', 'x-ok'); ok.setAttribute('aria-hidden', 'true'); box.classList.add('x-tel'); box.append(ok);
  i.addEventListener('input', e => {
    if (!e.inputType?.startsWith('delete')) { const d = local(i.value); i.value = d ? `+373 ${[d.slice(0, 2), d.slice(2, 5), d.slice(5)].filter(Boolean).join(' ')}` : ''; }
    box.classList.toggle('is-ok', phoneOk(i.value));
  });
});
onWipe(() => $$('.x-tel').forEach(b => b.classList.remove('is-ok')));
