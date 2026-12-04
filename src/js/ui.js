export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k != null && k !== '')); return n; };
export const link = (href, cls, text) => { const a = el('a', cls, text); a.href = href; return a; };
export const button = (cls, text, fn, value) => { const b = el('button', cls, text); b.type = 'button'; if (value != null) b.value = value; b.addEventListener('click', fn); return b; };
export const press = (group, value) => $$('button', group).forEach(b => b.setAttribute('aria-pressed', String(b.value === value)));
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function tween(ms, step, done) {
  if (calm || document.hidden) { step(1); done?.(); return () => {}; }
  let start = null, id = requestAnimationFrame(function f(now) { start ??= now; const t = Math.min(1, (now - start) / ms); step(1 - Math.pow(1 - t, 3)); if (t < 1) id = requestAnimationFrame(f); else done?.(); });
  return () => cancelAnimationFrame(id);
}
export const seen = (node, fn, part = 0.35) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: part }); o.observe(node); };

// Ответы живут только на экране: уходите со страницы, и их нет
const wipers = [];
export const onWipe = fn => wipers.push(fn);
const wipe = () => wipers.forEach(f => { try { f(); } catch { /* уход со страницы важнее */ } });
addEventListener('pagehide', wipe);
addEventListener('pageshow', e => { if (e.persisted) wipe(); });

export function goTo(id) {
  const n = document.getElementById(id); if (!n) return;
  n.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); if (!n.hasAttribute('tabindex')) n.tabIndex = -1; n.focus({ preventScroll: true });
}

const menu = $('.menu');
document.addEventListener('click', e => {
  if (menu?.open && !menu.contains(e.target)) menu.open = false;
  const a = e.target.closest('a'); if (!a) return;
  if (a.classList.contains('exit')) {
    e.preventDefault(); wipe(); try { sessionStorage.setItem('x', '1'); } catch { /* без хранилища */ }
    document.title = 'Погода'; document.documentElement.classList.add('gone'); document.body.replaceChildren(); location.replace(a.href); return;
  }
  // переходы внутри страницы не добавляют записей в историю
  if (a.hash && a.pathname === location.pathname && a.host === location.host && document.getElementById(a.hash.slice(1))) { e.preventDefault(); if (menu) menu.open = false; goTo(a.hash.slice(1)); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.open) { menu.open = false; $('summary', menu).focus(); } });

const call = (tel, text, cls = 'btn w') => link('tel:' + tel, cls, text);
const SOS = {
  unsure: ['Если вам сейчас опасно, звоните 112', 'Если появились мысли не жить, станет плохо или рядом кто-то угрожает, не оставайтесь с этим наедине. Позвоните 112 или нам.'],
  suicide: ['Сейчас важнее всего ваша безопасность', 'Если вы можете причинить себе вред, звоните 112. Побудьте рядом с тем, кому доверяете. Линия 116 111 круглосуточно отвечает детям и подросткам. Если легче написать, чем говорить, откройте pentruviata.md.'],
  overdose: ['Звоните 112 прямо сейчас', 'Скажите, что человек не просыпается или плохо дышит. Если он дышит, поверните его на бок. Не оставляйте одного, диспетчер подскажет, что делать.'],
  medical: ['Здесь нужна скорая', 'Звоните 112 и расскажите, что происходит. Пока врачи едут, не оставляйте человека одного.'],
  violence: ['Вы не обязаны это терпеть', 'Если опасно прямо сейчас, звоните 112. Женщинам круглосуточно отвечает линия 0 8008 8008.'],
};
const SOS_RO = ['Sunați la 112 chiar acum', 'Spuneți ce se întâmplă și unde vă aflați.'];
export function sos(type, ro) {
  $$('dialog[open]').forEach(d => d.close()); // помощь не должна оказаться под окном
  const [title, text] = ro ? SOS_RO : SOS[type], acts = el('p', 'acts', call('112', '112', 'btn')); if (type === 'violence') acts.append(call('080088008', '0 8008 8008'));
  acts.append(call(FACTS.tel, FACTS.phone)); if (type === 'suicide') acts.append(call('116111', '116 111'), link('https://www.pentruviata.md/', 'btn w', ro ? 'Scrieți' : 'Написать'));
  acts.querySelectorAll('[href^=http]').forEach(a => { a.rel = 'noopener noreferrer'; }); const box = el('div', 'alarm', el('h3', '', title), el('p', '', nb(text)), acts); box.setAttribute('role', 'alert'); if (ro) box.lang = 'ro'; return box;
}
