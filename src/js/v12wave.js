// Версия 12, движение при прокрутке. Только числа и SVG-пути: setAttribute('d'), transform и opacity у готовых элементов.
// Ни сети, ни хранилища, ни вставки разметки. При «уменьшить движение» ничего не делает: страница остаётся в покое, как без скриптов.
// Формулы те же, что edge() и band() в src/v12.mjs (там считается положение в покое).
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const r1 = n => Math.round(n * 10) / 10, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const edge = (e, ph) => {
    const X = 640 - e * 820, pts = [];
    for (let y = -20; y <= 920; y += 20) pts.push(`${r1(X + Math.sin(y / 120 + ph) * 46 + Math.sin(y / 47 - ph * .6) * 14)} ${y}`);
    return [`M${pts.join(' L')}`, `M-200 -20 L${pts.join(' L')} L-200 920 Z`];
  };
  const band = ph => {
    const pts = [];
    for (let x = 0; x <= 1440; x += 40) pts.push(`${x} ${r1(40 + Math.sin(x / 170 + ph) * 14 + Math.sin(x / 63 - ph * .7) * 5)}`);
    return `M0 80 L${pts.join(' L')} L1440 80 Z`;
  };

  const hero = $('.v12-hero'), sub = hero && hero.classList.contains('v12-sub');
  const line = hero && $('.v12-edge', hero), ash = hero && $('.v12-ash', hero), things = hero && $('.v12-things', hero);
  const text = hero && $('.v12-hero__text', hero), says = hero ? $$('.v12-says li', hero) : [];
  const waves = $$('.v12-wave path');
  const thread = $('.v12-thread path'), run = thread && thread.closest('.v12-path__run');
  let len = 0, pinned = false;

  const setup = () => {
    pinned = !!hero && !sub && innerWidth >= 760;
    if (hero) { hero.classList.add('v12-live'); hero.classList.toggle('v12-pin', pinned); }
    if (thread) { len = 1; thread.style.strokeDasharray = "1"; }
  };

  const draw = () => {
    queued = false;
    if (hero && line) {
      const r = hero.getBoundingClientRect();
      if (r.bottom > 0) {
        let p;
        if (pinned) p = clamp(-r.top / (hero.offsetHeight - innerHeight));
        else p = clamp(-r.top / Math.max(1, r.height)) * (sub ? .35 : 1);
        const e = sub ? 0 : (p < .12 ? 0 : Math.min(1, (p - .12) / .8));
        const [l, f] = edge(e, p * 14 + (sub ? scrollY / 400 : 0));
        line.setAttribute('d', l); ash.setAttribute('d', f);
        things.style.transform = `translateX(${-e * 640}px)`; things.style.opacity = `${1 - e * 1.1}`;
        if (pinned) {
          const h = clamp(p / .16);
          text.style.opacity = `${1 - h}`; text.style.transform = `translateY(${-h * 40}px)`;
          text.style.visibility = h >= 1 ? 'hidden' : '';
          const at = [[.16, .42], [.46, .68], [.72, 1.3]];
          says.forEach((li, i) => { const [a, b] = at[i], v = clamp(Math.min((p - a) / .05, (b - p) / .05));
            li.style.opacity = `${v}`; li.style.transform = `translateY(${(1 - v) * 16}px)`; li.style.visibility = v ? 'visible' : 'hidden'; });
        }
      }
    }
    for (const [i, w] of waves.entries()) {
      const r = w.ownerSVGElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      w.setAttribute('d', band(scrollY / 320 + i * 1.7));
    }
    if (thread && len) {
      const r = run.getBoundingClientRect(), k = clamp((innerHeight * .85 - r.top) / r.height);
      thread.style.strokeDashoffset = `${len * (1 - k)}`;
    }
  };

  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  setup(); draw();
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { setup(); ask(); });
})();
