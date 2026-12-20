// Версия 13, движение: GSAP 3.15.1 + ScrollTrigger + Lenis 1.3.32 (файлы из src/v13vendor без изменений).
// Меняет только transform, opacity, visibility, clip-path и CSS-переменные через element.style, и классы на <html>.
// Ни сети, ни хранилища, ни вставки разметки: заголовки делятся на слова через createElement и textContent (Trusted Types).
// При «уменьшить движение» или без библиотек ничего не делает: страница стоит в покое, как без скриптов.
// Широкий экран: первый экран закреплён, плюс из девиза растёт и открывает четыре фото. Телефон: без закрепления, фото блоками.
(() => {
  const html = document.documentElement, g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || !html.classList.contains('v13-move')) { html.classList.remove('v13-move'); return; }
  g.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (p, a, b) => clamp((p - a) / (b - a));
  const eo = x => 1 - (1 - x) ** 3, eio = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  // плюс как многоугольник: центр, половина размаха s, половина толщины t (px), поворот в градусах
  const plus = (cx, cy, s, t, deg = 0) => {
    const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180);
    return `polygon(${[[-t, -s], [t, -s], [t, -t], [s, -t], [s, t], [t, t], [t, s], [-t, s], [-t, t], [-s, t], [-s, -t], [-t, -t]]
      .map(([x, y]) => `${(cx + x * c - y * n).toFixed(1)}px ${(cy + x * n + y * c).toFixed(1)}px`).join(',')})`;
  };
  const top = $('.v13-top'), headH = () => top ? top.offsetHeight : 0;

  // слова заголовка в отдельные строки-маски: <span class="v13-w"><span>слово</span></span>; неразрывные пробелы остаются внутри слова
  const split = el => {
    if (!el) return [];
    if (!el.dataset.v13 && !el.children.length) {
      const parts = el.textContent.split(/([ \t\n]+)/); el.textContent = '';
      for (const w of parts) {
        if (!w) continue;
        if (/^[ \t\n]+$/.test(w)) { el.append(' '); continue; }
        const o = document.createElement('span'), i = document.createElement('span');
        o.className = 'v13-w'; i.textContent = w; o.append(i); el.append(o);
      }
      el.dataset.v13 = '1';
    }
    return $$('.v13-w > span', el);
  };

  // плавная прокрутка только мышью и тачпадом; отступ под шапку Lenis берёт из scroll-padding-top в CSS; колёсико внутри чата и опроса крутит их самих
  if (window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lenis = new window.Lenis({ lerp: .1, anchors: true, allowNestedScroll: true,
      prevent: n => !!(n.closest && n.closest('.route, .quiz, .chips, textarea, select')) });
    lenis.on('scroll', ST.update);
    g.ticker.add(time => lenis.raf(time * 1000));
    g.ticker.lagSmoothing(0);
  }

  // ===== первый экран главной: закреплённая сцена =====
  let pinIntro = null, introDone = false;
  const pinScene = scene => {
    html.classList.add('v13-pin');
    const stage = $('.v13-stage', scene), mark = $('.v13-motto__p', scene), hero = $('.v13-hero', scene);
    const A = $('.v13-motto__a', scene), B = $('.v13-motto__b', scene), low = $('.v13-hero__low', scene);
    const L = $$('.v13-layer', scene).map(l => ({ l, img: $('.v13-layer__img img', l), red: $('.v13-layer__red', l), inner: $('.v13-layer__in', l),
      words: split($('.v13-layer__h', l)), rest: $$('.v13-layer__p, .v13-acts, .v13-layer__n', l) }));
    const I = { k: introDone ? 1 : 0 };
    let G = null, last = 0;
    const measure = () => { const r = stage.getBoundingClientRect(), q = mark.getBoundingClientRect();
      G = { W: r.width, H: r.height, x0: q.left + q.width / 2 - r.left, y0: q.top + q.height / 2 - r.top, s0: q.width / 2 }; };
    const show = (el, v) => { el.style.opacity = v.toFixed(3); el.style.visibility = v < .01 ? 'hidden' : ''; };
    const clip = (o, x, y, s, t, deg, big) => {
      if (s < .5) { o.l.style.visibility = 'hidden'; return; }
      o.l.style.visibility = 'visible';
      o.l.style.clipPath = s >= big && t >= big ? 'none' : plus(x, y, s, t, deg);
    };
    // текст слоя: слова поднимаются по одному (a–b), потом весь блок уходит вверх (c–d)
    const TEXT = [[.2, .28, .32, .37], [.42, .5, .55, .6], [.65, .73, .78, .83], [.88, .96, 2, 2]];
    const GROW = [null, [.33, .44], [.56, .67], [.79, .9]];
    const words = (o, p, a, b) => {
      const n = o.words.length, len = (b - a) * .55, d = n > 1 ? (b - a - len) / (n - 1) : 0;
      o.words.forEach((w, j) => { w.style.transform = `translateY(${(115 * (1 - eo(seg(p, a + j * d, a + j * d + len)))).toFixed(2)}%)`; });
      o.rest.forEach((r, j) => { const v = eo(seg(p, a + (b - a) * (.3 + j * .12), b + (b - a) * j * .12));
        r.style.transform = `translateY(${((1 - v) * 28).toFixed(1)}px)`; show(r, v); });
    };
    const render = p => {
      last = p; if (!G) return;
      const { W, H, x0, y0, s0 } = G, cx = W / 2, cy = H / 2, big = Math.max(W, H) / 2 + 2, mid = Math.min(W, H) * .34;
      // 1: плюс из девиза растёт в окно с рассветом, потом раскрывается на весь экран
      const a = eio(seg(p, 0, .1)), b = eio(seg(p, .12, .22)), k = I.k;
      let s = s0 * k + (mid - s0) * a, t = s * .34;
      s += (big - s) * b; t += (big - t) * b * b;
      clip(L[0], x0 + (cx - x0) * a, y0 + (cy - y0) * a, s, t, (1 - k) * -180, big);
      show(L[0].red, 1 - seg(p, .01, .05));
      // девиз расходится в стороны, низ первого экрана уходит вниз
      A.style.transform = `translateX(${(-W * .2 * a).toFixed(1)}px)`; show(A, 1 - seg(p, 0, .07));
      B.style.transform = `translateX(${(W * .2 * a).toFixed(1)}px)`; show(B, 1 - seg(p, 0, .07));
      low.style.transform = `translateY(${(60 * a).toFixed(1)}px)`; show(low, 1 - seg(p, 0, .06));
      hero.style.visibility = b >= 1 ? 'hidden' : '';
      // 2–4: каждое следующее фото открывается плюсом из центра, прошлое отступает вглубь
      L.forEach((o, i) => {
        const gr = GROW[i] ? eio(seg(p, GROW[i][0], GROW[i][1])) : 1, nx = GROW[i + 1] ? eio(seg(p, GROW[i + 1][0], GROW[i + 1][1])) : 0;
        if (i) { const S = big * gr; clip(o, cx, cy, S, S * (.34 + .66 * gr * gr), 0, big); }
        const own = i ? gr : eo(seg(p, 0, .26));
        o.img.style.transform = `scale(${((1.22 - .22 * own) * (1 - .12 * nx)).toFixed(4)})`;
        o.img.style.opacity = (1 - .5 * nx).toFixed(3);
        if (nx >= 1) o.l.style.visibility = 'hidden';
        const [ta, tb, tc, td] = TEXT[i], out = eo(seg(p, tc, td));
        words(o, p, ta, tb);
        o.inner.style.transform = `translateY(${(-70 * out).toFixed(1)}px)`; show(o.inner, 1 - out);
      });
    };
    const st = ST.create({ trigger: scene, start: () => `top ${headH()}px`, end: () => `+=${Math.round(innerHeight * 4.4)}`, pin: true, anticipatePin: 1,
      invalidateOnRefresh: true, onRefresh: self => { measure(); render(self.progress); }, onUpdate: self => render(self.progress) });
    measure(); render(st.progress);
    pinIntro = { I, draw: () => render(last) };
    return () => {
      html.classList.remove('v13-pin'); pinIntro = null;
      [hero, A, B, low, ...L.flatMap(o => [o.l, o.img, o.red, o.inner, ...o.words, ...o.rest])].forEach(e => e && e.removeAttribute('style'));
    };
  };

  // телефон и низкий экран: четыре фото идут блоками, каждое открывается плюсом, когда доходит до экрана
  const flowScene = scene => {
    $$('.v13-layer', scene).forEach(l => {
      const box = $('.v13-layer__img', l), img = box && $('img', box), w = split($('.v13-layer__h', l)), rest = $$('.v13-layer__p, .v13-acts, .v13-layer__n', l);
      const shown = box && box.getClientRects().length && getComputedStyle(box).display !== 'none';
      g.set(w, { yPercent: 115 }); g.set(rest, { y: 26, autoAlpha: 0 });
      if (shown) { g.set(box, { '--s': 7, '--t': 2.4 }); g.set(img, { scale: 1.3 }); }
      ST.create({ trigger: l, start: 'top 78%', once: true, onEnter: () => {
        const tl = g.timeline({ defaults: { ease: 'expo.out' } });
        if (shown) tl.to(box, { '--s': 160, '--t': 160, duration: 1.5, ease: 'expo.inOut' }, 0).to(img, { scale: 1, duration: 2 }, .2);
        tl.to(w, { yPercent: 0, duration: 1.1, stagger: .05 }, shown ? .6 : 0).to(rest, { y: 0, autoAlpha: 1, duration: .9, stagger: .08 }, shown ? .85 : .25);
      } });
    });
  };

  const mm = g.matchMedia(), scene = $('.v13-scene');
  if (scene) mm.add({ pin: '(min-width: 900px) and (min-height: 560px)', flow: '(max-width: 899px), (max-height: 559px)' },
    ctx => ctx.conditions.pin ? pinScene(scene) : flowScene(scene));

  // ===== вход: первый экран (и шапка подстраницы) собирается за секунду =====
  const tl = g.timeline({ defaults: { duration: 1.1, ease: 'expo.out' }, onComplete: () => { introDone = true; } });
  tl.set($$('.v13-intro'), { autoAlpha: 1 }, 0);
  if ($('.v13-motto')) {
    tl.fromTo('.v13-motto__a', { xPercent: -22, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.3 }, .05)
      .fromTo('.v13-motto__b', { xPercent: 22, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 1.3 }, .05);
    if (pinIntro) tl.to(pinIntro.I, { k: 1, duration: 1.3, ease: 'back.out(1.5)', onUpdate: pinIntro.draw }, .2);
    else tl.fromTo('.v13-motto .v13-plus', { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 1.3, ease: 'back.out(1.5)' }, .2);
  }
  const h1 = $('h1.v13-split');
  if (h1) tl.fromTo(split(h1), { yPercent: 115 }, { yPercent: 0, stagger: .05 }, .3);
  tl.fromTo($$('.v13-lead.v13-intro, .v13-role.v13-intro, .v13-urgent, .v13-hero__act, .v13-sub__text > div.v13-intro'), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .08 }, .5);
  $$('.v13-win').forEach(w => {
    if (!w.getClientRects().length) return;
    tl.fromTo(w, { scale: .16, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.6, ease: 'expo.inOut' }, .15)
      .fromTo($('.v13-win__red', w), { autoAlpha: 1 }, { autoAlpha: 0, duration: .9, ease: 'power2.out' }, .8)
      .fromTo($('img', w), { scale: 1.35 }, { scale: 1, duration: 2.2 }, .75);
  });
  html.classList.add('v13-live');

  // ===== страница: заголовки поднимаются словами, блоки выезжают волной =====
  $$('.v13-split').forEach(el => {
    if (el.closest('.v13-scene') || el.matches('h1')) return;
    const w = split(el); if (!w.length) return;
    g.set(w, { yPercent: 115 });
    ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => g.to(w, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .045 }) });
  });
  const rise = $$('.v13-rise');
  g.set(rise, { y: 40, autoAlpha: 0 });
  ST.batch(rise, { start: 'top 92%', once: true, onEnter: b => g.to(b, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: .07, overwrite: true }) });

  // дорога: на широком экране окно-плюс раскрывается вместе с прокруткой, на телефоне — один раз при появлении
  $$('.v13-open').forEach(el => {
    const box = $('.v13-open__in', el) || el, img = $('img', el);
    mm.add({ wide: '(min-width: 900px)', narrow: '(max-width: 899px)' }, ctx => {
      if (ctx.conditions.wide) {
        g.fromTo(box, { '--s': 7, '--t': 2.4 }, { '--s': 60, '--t': 60, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'center 50%', scrub: true } });
        g.fromTo(img, { yPercent: -7, scale: 1.18 }, { yPercent: 7, scale: 1.06, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      } else {
        g.set(box, { '--s': 7, '--t': 2.4 });
        ST.create({ trigger: el, start: 'top 80%', once: true, onEnter: () => g.to(box, { '--s': 60, '--t': 60, duration: 1.5, ease: 'expo.inOut' }) });
      }
    });
  });

  // путь реабилитации: линия рядом с этапами дорисовывается прокруткой
  const thread = $('.v13-thread path');
  if (thread) {
    thread.style.strokeDasharray = '1';
    g.fromTo(thread, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.v13-path__run', start: 'top 72%', end: 'bottom 62%', scrub: true } });
  }

  // шрифты и картинки меняют высоты: пересчитать точки срабатывания
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  addEventListener('load', () => ST.refresh(), { once: true });
})();
