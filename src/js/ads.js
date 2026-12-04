// Реклама приложения. Движется, только пока её видно; без анимации показан готовый кадр.
const watch = (node, fn) => new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold: 0.3 }).observe(node);

// День с приложением: небо, часы и уведомления идут вместе
const p2 = $('.p2');
if (p2 && !calm) {
  const li = $$('.lock li', p2), clock = $('.lock b', p2), at = li.map(x => { const [h, m] = $('time', x).textContent.split(':'); return h * 60 + +m; }); let s = 0, on = false, stop = () => {};
  const show = () => { p2.dataset.s = s; li.forEach((x, i) => { const k = (s - i + li.length) % li.length; x.dataset.k = k; }); };
  const next = () => { if (!on || document.hidden) return; const a = at[s]; s = (s + 1) % li.length; const b = at[s] + (s ? 0 : 1440); show(); stop(); stop = tween(1500, v => { const m = Math.round(a + (b - a) * v) % 1440; clock.textContent = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }); };
  p2.classList.add('live'); show(); watch(p2, v => { on = v; }); setInterval(next, 4000);
}
