// Версия 13, движение: GSAP 3.15.1 + ScrollTrigger + Lenis 1.3.32 (файлы из src/v13vendor без изменений).
// Меняет только transform, opacity, visibility, clip-path и CSS-переменные через element.style, и классы на <html>.
// Ни сети, ни хранилища, ни вставки разметки: заголовки делятся на слова через createElement и textContent (Trusted Types).
// При «уменьшить движение» или без библиотек ничего не делает: страница стоит в покое, как без скриптов.
// Широкий экран: первый экран закреплён, плюс из девиза растёт и открывает четыре фото. Телефон: без закрепления, фото блоками.
// Дальше: лента дня, фраза по словам, плюсы девяти месяцев по этапам, фото для близких раскрывается, услуги едут вбок и собираются в таблицу.
// Команда: портреты проявляются из размытия. Подстраницы: фото в шапке открывается плюсом, крупные фразы загораются по одной, шаги идут по ленте, услуги — той же таблицей.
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
  let lenis = null;
  if (window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: .1, anchors: true, allowNestedScroll: true,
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
      words: split($('.v13-layer__h', l)), rest: $$('.v13-layer__p, .v13-docs, .v13-acts, .v13-layer__n', l) }));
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
      const box = $('.v13-layer__img', l), img = box && $('img', box), w = split($('.v13-layer__h', l)), rest = $$('.v13-layer__p, .v13-docs, .v13-acts, .v13-layer__n', l);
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
  tl.fromTo($$('.v13-lead.v13-intro, .v13-role.v13-intro, .v13-urgent, .v13-hero__act, .v13-cover__in > div.v13-intro'), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .08 }, .5);
  // шапка подстраницы: фото открывается плюсом из центра — сначала растут лучи, потом плюс заполняет рамку
  const cover = $('.v13-cover__img');
  if (cover && cover.getClientRects().length) {
    const I = { k: 0 }, draw = () => {
      const r = cover.getBoundingClientRect(), big = Math.hypot(r.width, r.height), k = I.k;
      if (k >= 1) { cover.style.clipPath = 'none'; return; }
      cover.style.clipPath = plus(r.width / 2, r.height / 2, 28 + (big - 28) * eio(seg(k, 0, .7)), 9 + (big - 9) * eio(seg(k, .3, 1)));
    };
    draw();
    tl.to(I, { k: 1, duration: 1.7, ease: 'none', onUpdate: draw, onComplete: draw }, .1)
      .fromTo($('img', cover), { scale: 1.2 }, { scale: 1, duration: 2.2 }, .4);
  }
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
    ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => el.getBoundingClientRect().bottom < 0 ? g.set(w, { yPercent: 0 }) : g.to(w, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .045 }) });
  });
  const rise = $$('.v13-rise');
  g.set(rise, { y: 40, autoAlpha: 0 });
  // после прыжка по якорю в пачку попадает всё, что выше: то, что уже над экраном, встаёт сразу, а волна не длиннее полсекунды
  ST.batch(rise, { start: 'top 92%', once: true, onEnter: b => {
    const up = b.filter(e => e.getBoundingClientRect().bottom < 0), seen = b.filter(e => !up.includes(e));
    if (up.length) g.set(up, { y: 0, autoAlpha: 1, overwrite: true });
    if (seen.length) g.to(seen, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: Math.min(.07, .5 / seen.length), overwrite: true });
  } });

  // ===== после сцены: день, фраза, девять месяцев, близкие, услуги =====
  // слова фразы в отдельные span (createElement и textContent), чтобы загорались по одному
  const lights = el => {
    if (!el) return [];
    if (!el.dataset.v13) {
      const parts = el.textContent.split(/([ \t\n]+)/); el.textContent = '';
      for (const w of parts) { if (!w) continue; if (/^[ \t\n]+$/.test(w)) { el.append(' '); continue; } const o = document.createElement('span'); o.className = 'v13-lit'; o.textContent = w; el.append(o); }
      el.dataset.v13 = '1';
    }
    return $$('.v13-lit', el);
  };
  // девять месяцев: каждой клетке своя задержка внутри группы, чтобы плюсы загорались волной
  const pic9 = $('.v13-weeks__pic');
  if (pic9) { const seen = {}; $$('.v13-grid i', pic9).forEach(c => { const k = c.className.split(' ')[0]; seen[k] = (seen[k] || 0) + 1; c.style.setProperty('--d', seen[k] - 1); }); }

  mm.add({ wide: '(min-width: 900px) and (min-height: 560px)', narrow: '(max-width: 899px), (max-height: 559px)' }, ctx => {
    const wide = ctx.conditions.wide, undo = [];
    if (wide) html.classList.add('v13-wide');
    const at = () => `top ${headH()}px`;

    // Команда: портрет проявляется из размытия и поднимается, пока входит в экран (идёт вместе с прокруткой)
    $$('.v13-crew li').forEach(li => {
      g.fromTo(li, { y: wide ? 90 : 48, scale: .92, autoAlpha: .35, filter: `blur(${wide ? 12 : 8}px)` },
        { y: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: wide ? 'top 55%' : 'top 70%', scrub: .4 } });
      undo.push(li);
    });

    // Крупные фразы: каждая загорается, когда доходит до нижней трети экрана, и гаснет при прокрутке назад
    const whenLis = $$('.v13-when__list li');
    whenLis.forEach(li => ST.create({ trigger: li, start: 'top 74%', onEnter: () => li.classList.add('on'), onLeaveBack: () => li.classList.remove('on') }));
    undo.push(() => whenLis.forEach(li => li.classList.remove('on')));

    // Шапка подстраницы на широком экране: фото отстаёт от прокрутки (только внутри своей рамки)
    const coverImg = $('.v13-cover__img img');
    if (coverImg && wide) {
      ST.create({ trigger: '.v13-cover', start: 'top top', end: 'bottom top', onUpdate: self => g.set(coverImg, { yPercent: self.progress * 14 }) });
      undo.push(() => g.set(coverImg, { yPercent: 0 }));
    }

    // Один день: цветная лента открывается слева направо, подписи загораются, когда лента до них дошла
    const dayEl = $('.v13-day');
    if (dayEl) {
      const win = $('.v13-day__win', dayEl), lit = $('.v13-day__lit', dayEl), cols = $$('.v13-day__cols li', dayEl);
      const draw = p => { const e = eio(p);
        win.style.transform = `translateX(${((e - 1) * 100).toFixed(2)}%)`; lit.style.transform = `translateX(${((1 - e) * 100).toFixed(2)}%)`;
        cols.forEach((c, i) => c.classList.toggle('on', e >= (i + .3) / cols.length * .96)); };
      draw(0);
      ST.create({ trigger: dayEl, start: wide ? at : 'top 70%', end: wide ? 'bottom bottom' : 'bottom 45%', invalidateOnRefresh: true, onUpdate: self => draw(self.progress), onRefresh: self => draw(self.progress) });
      undo.push(win, lit, ...cols);
    }

    // Фраза: слова загораются по ходу прокрутки
    const sayEl = $('.v13-say');
    if (sayEl) {
      const w = lights($('.v13-say__t', sayEl)), n = w.length;
      const draw = p => w.forEach((x, i) => { x.style.opacity = (.16 + .84 * clamp(p * n * 1.15 - i)).toFixed(3); });
      draw(0);
      ST.create({ trigger: sayEl, start: wide ? at : 'top 75%', end: wide ? () => `+=${Math.round(innerHeight * .8)}` : 'bottom 55%', invalidateOnRefresh: true, onUpdate: self => draw(self.progress), onRefresh: self => draw(self.progress) });
      undo.push(...w);
    }

    // Девять месяцев: этап, который сейчас на линии чтения, закрашивает свои плюсы
    const list = $$('.v13-weeks__list li');
    if (pic9 && list.length) {
      const set = k => { list.forEach((li, i) => li.classList.toggle('on', i === k)); for (let i = 0; i < 5; i++) pic9.classList.toggle(`s${i}`, i === k); };
      set(-1);
      list.forEach((li, i) => ST.create({ trigger: li, start: 'top 62%', end: 'bottom 62%', onEnter: () => set(i), onEnterBack: () => set(i), onLeaveBack: () => { if (!i) set(-1); } }));
      undo.push(() => { list.forEach(li => li.classList.remove('on')); for (let i = 0; i < 5; i++) pic9.classList.remove(`s${i}`); });
    }

    // Близкие: фото раскрывается до краёв экрана
    const kinEl = $('.v13-kin__box');
    if (kinEl) {
      const img = $('img', kinEl);
      const draw = p => { const q = 1 - eo(p);
        kinEl.style.clipPath = `inset(${(q * 4).toFixed(2)}% ${(q * 6).toFixed(2)}% 0 round ${(q * 36).toFixed(1)}px)`;
        if (img) img.style.transform = `scale(${(1 + .16 * q).toFixed(4)})`; };
      draw(0);
      ST.create({ trigger: kinEl, start: 'top bottom', end: wide ? at : 'top 20%', invalidateOnRefresh: true, onUpdate: self => draw(self.progress), onRefresh: self => draw(self.progress) });
      undo.push(kinEl, img);
    }

    // Услуги: на широком экране карточки едут влево, пока секция прилипла под шапкой, потом слетаются в таблицу выбора 4 × 3
    const svcEl = $('.v13-svc');
    if (svcEl && wide) {
      const view = $('.v13-svc__view', svcEl), track = $('.v13-svc__track', svcEl), lis = $$('li', track);
      let dist = 0, hold = 0, st = null, grid = false;
      // FLIP: запомнить, где карточки сейчас, переложить ленту в таблицу (или обратно) и долететь с прежних мест
      const setGrid = (on, fly, tx = dist) => {
        if (on === grid) return;
        grid = on;
        const was = fly ? lis.map(li => li.getBoundingClientRect()) : null;
        g.killTweensOf(lis); g.set(lis, { x: 0, y: 0 });
        svcEl.classList.toggle('is-grid', on);
        track.style.transform = on ? '' : `translateX(${(-tx).toFixed(1)}px)`;
        if (!was) return;
        lis.forEach((li, i) => {
          const r = li.getBoundingClientRect();
          g.fromTo(li, { x: was[i].left - r.left, y: was[i].top - r.top },
            { x: 0, y: 0, duration: .8, ease: 'expo.inOut', delay: (on ? i : lis.length - 1 - i) * .025, overwrite: true });
        });
      };
      const size = () => {
        const g0 = grid; setGrid(false, false);
        const cs = getComputedStyle(view), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
        dist = Math.max(0, Math.round(track.scrollWidth + pl + pr - view.clientWidth));
        hold = Math.round(innerHeight * .7);
        svcEl.style.height = `${Math.round(innerHeight - headH() + dist + hold)}px`;
        setGrid(g0, false); };
      size();
      st = ST.create({ trigger: svcEl, start: at, end: () => `+=${dist + hold}`, invalidateOnRefresh: true, onRefreshInit: size,
        onUpdate: self => {
          const y = self.progress * (dist + hold), on = y > dist + 40, tx = Math.min(y, dist);
          if (on !== grid) setGrid(on, true, tx);
          else if (!on) track.style.transform = `translateX(${(-tx).toFixed(1)}px)`;
        } });
      undo.push(() => { g.killTweensOf(lis); svcEl.classList.remove('is-grid'); }, ...lis);
      // клавиатура: карточка, до которой дошёл Tab, должна быть на экране — страница прыгает к ней сразу, без плавности
      const onFocus = e => {
        const li = e.target.closest && e.target.closest('li');
        if (!li || !st || grid || !e.target.matches(':focus-visible')) return;
        const cs = getComputedStyle(view), pl = parseFloat(cs.paddingLeft) || 0;
        const want = clamp((li.offsetLeft + li.offsetWidth / 2 - (view.clientWidth / 2 - pl)) / (dist || 1)) * dist;
        const y = Math.round(st.start + want);
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: 'instant' });
      };
      track.addEventListener('focusin', onFocus);
      undo.push(() => track.removeEventListener('focusin', onFocus), svcEl, track);
    }

    return () => {
      html.classList.remove('v13-wide');
      undo.forEach(x => typeof x === 'function' ? x() : x && x.removeAttribute('style'));
    };
  });

  // шрифты и картинки меняют высоты: пересчитать точки срабатывания
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
  addEventListener('load', () => ST.refresh(), { once: true });
})();

// Версия 14, движение. При сборке дописывается в scroll.js после v13scroll.js: те же GSAP 3.15.1, ScrollTrigger и Lenis 1.3.32.
// Меняет только transform, opacity, filter и clip-path через element.style и классы. Ни сети, ни хранилища, ни вставки разметки.
// При «уменьшить движение» или без библиотек ничего не делает: страница стоит в покое, как без скриптов.
// Широкий экран: первый экран, тёмный блок и «Правило центра» прилипают под шапкой (CSS sticky, без pin), прокрутка двигает круги,
// слова и рамки. Класс .v14-wide (высоты и прилипание) ставится только после того, как сцены собраны; если сборка упала — снимается.
// Телефон и низкий экран: всё стоит в потоке, только спираль поворачивается и фото команды вырастают в круге.
(() => {
  const html = document.documentElement, g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || !html.classList.contains('v13-move') || !document.body.classList.contains('v14')) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (p, a, b) => clamp((p - a) / (b - a));
  const eo = x => 1 - (1 - x) ** 3, eio = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  const top = $('.v13-top'), headH = () => top ? top.offsetHeight : 0, at = () => `top ${headH()}px`;
  const fade = (el, v) => { el.style.opacity = v.toFixed(3); };
  // клавиатура: если фокус попал в блок, который прокрутка уже увела, страница сразу возвращается к началу сцены
  const back = (st, from) => e => { if (st.progress > from && e.target.matches && e.target.matches(':focus-visible')) scrollTo({ top: Math.round(st.start), behavior: 'instant' }); };

  // ===== 1. первый экран: круги расходятся, заголовок уходит, поднимаются вторая фраза и ромб с плюсом =====
  const heroScene = undo => {
    const sec = $('.v14-hero'); if (!sec) return;
    const pin = $('.v14-hero__pin', sec), main = $('.v14-hero__main', sec), say = $('.v14-hero__say', sec), tile = $('.v14-tile', sec), bs = $$('.v14-bubbles i', sec);
    let V = [], H = 0;
    const measure = () => {
      bs.forEach(b => { b.style.transform = ''; });
      const r = pin.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; H = r.height;
      V = bs.map(b => { const q = b.getBoundingClientRect(); return [q.left + q.width / 2 - cx, q.top + q.height / 2 - cy]; });
    };
    const render = p => {
      const k = eio(seg(p, 0, .6));
      bs.forEach((b, i) => { const v = V[i]; if (v) b.style.transform = `translate3d(${(v[0] * .5 * k).toFixed(1)}px, ${(v[1] * .5 * k).toFixed(1)}px, 0) scale(${(1 + .3 * k).toFixed(3)})`; });
      const out = eo(seg(p, .05, .3));
      fade(main, 1 - out); main.style.transform = `translateY(${(-64 * out).toFixed(1)}px) scale(${(1 - .05 * out).toFixed(4)})`;
      const a = eo(seg(p, .28, .54));
      fade(say, a); say.style.transform = `translateY(${(56 * (1 - a)).toFixed(1)}px)`;
      const b = eio(seg(p, .34, .82));
      fade(tile, seg(p, .34, .46)); tile.style.transform = `translateY(${((1 - b) * H * .7).toFixed(1)}px) rotate(${(45 + 135 * (1 - b)).toFixed(1)}deg)`;
    };
    const st = ST.create({ trigger: sec, start: at, end: 'bottom bottom', invalidateOnRefresh: true,
      onRefresh: self => { measure(); render(self.progress); }, onUpdate: self => render(self.progress) });
    const onFocus = back(st, .04); main.addEventListener('focusin', onFocus);
    undo.push(() => { st.kill(); main.removeEventListener('focusin', onFocus); }, main, say, tile, ...bs);
  };

  // ===== 2. тёмный блок: текст и цифры расходятся, рамка с рассветом растёт, из её круга белый лист заливает экран =====
  const whatScene = undo => {
    const sec = $('.v14-what'); if (!sec) return;
    const pin = $('.v14-what__pin', sec), text = $('.v14-what__text', sec), nums = $('.v14-what__nums', sec), fr = $('.v14-frame', sec), circ = $('.v14-frame__c', sec), wipe = $('.v14-what__wipe', sec), bs = $$('.v14-bubbles i', sec);
    let O = null;
    const measure = () => {
      fr.style.transform = '';
      const r = pin.getBoundingClientRect(), q = circ.getBoundingClientRect();
      O = { x: q.left + q.width / 2 - r.left, y: q.top + q.height / 2 - r.top, r: q.width / 2 * 1.2, big: Math.hypot(r.width, r.height) };
    };
    const render = p => {
      bs.forEach((b, i) => { b.style.transform = `translate3d(0, ${(-(i % 3 + 1) * 90 * p).toFixed(1)}px, 0)`; });
      const out = eo(seg(p, .38, .56));
      fade(text, 1 - out); text.style.transform = `translateX(${(-48 * out).toFixed(1)}px)`;
      fade(nums, 1 - out); nums.style.transform = `translateX(${(48 * out).toFixed(1)}px)`;
      fr.style.transform = `scale(${(1 + .2 * eio(seg(p, .38, .6))).toFixed(4)})`;
      if (!O) return;
      const w = eio(seg(p, .58, .95));
      fade(wipe, seg(p, .5, .6));
      wipe.style.clipPath = `circle(${(O.r + (O.big - O.r) * w).toFixed(1)}px at ${O.x.toFixed(1)}px ${O.y.toFixed(1)}px)`;
    };
    const st = ST.create({ trigger: sec, start: at, end: 'bottom bottom', invalidateOnRefresh: true,
      onRefresh: self => { measure(); render(self.progress); }, onUpdate: self => render(self.progress) });
    const onFocus = back(st, .36); text.addEventListener('focusin', onFocus);
    undo.push(() => { st.kill(); text.removeEventListener('focusin', onFocus); }, text, nums, fr, wipe, ...bs);
  };

  // ===== 3. «Правило центра»: слово уменьшается к левому краю, фото проясняется, потом «Ради чего всё это» =====
  const knowScene = undo => {
    const sec = $('.v14-know'); if (!sec) return;
    const items = $$('.v14-know__item', sec), w0 = $('.v14-know__w', items[0]), p0 = $('.v14-know__p', items[0]), img = $('.v14-know__pic img', sec), shape = $('.v14-know__shape', sec);
    if (items.length < 2 || !img) return;
    const render = p => {
      const s = eio(seg(p, 0, .28));
      w0.style.transform = `scale(${(1.45 - .45 * s).toFixed(4)})`;
      const a = eo(seg(p, .16, .32));
      fade(p0, a); p0.style.transform = `translateY(${(24 * (1 - a)).toFixed(1)}px)`;
      const sw = eio(seg(p, .5, .64));
      fade(items[0], 1 - sw); items[0].style.transform = `translateY(${(-44 * sw).toFixed(1)}px)`;
      fade(items[1], sw); items[1].style.transform = `translateY(${(44 * (1 - sw)).toFixed(1)}px)`;
      const c = eo(seg(p, .04, .7));
      img.style.filter = c >= 1 ? 'none' : `blur(${(18 * (1 - c)).toFixed(2)}px)`; img.style.transform = `scale(${(1.14 - .14 * c).toFixed(4)})`;
      shape.style.transform = `translateX(${(-24 * (1 - s)).toFixed(2)}%)`;
    };
    const st = ST.create({ trigger: sec, start: at, end: 'bottom bottom', invalidateOnRefresh: true, onRefresh: self => render(self.progress), onUpdate: self => render(self.progress) });
    undo.push(() => st.kill(), w0, p0, img, shape, ...items);
  };

  // ===== 4. «Всё нужное в одном месте»: спираль из плюсов поворачивается, группа на линии чтения подсвечивает свои плюсы и точку =====
  const pillarsScene = (wide, undo) => {
    const sec = $('.v14-pillars'); if (!sec) return;
    const side = $('.v14-pillars__side', sec), helix = $('.v14-helix', sec), list = $$('.v14-pillar', sec), K = ['doc', 'lab', 'care', 'reh'];
    const set = k => { list.forEach((li, i) => li.classList.toggle('on', i === k)); K.forEach((x, i) => side.classList.toggle(`k-${x}`, i === k)); };
    const tilt = wide ? '' : ' scale(.5)';
    const st = ST.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: self => { helix.style.transform = `rotateX(-14deg) rotateY(${(-20 - self.progress * 420).toFixed(2)}deg)${tilt}`; } });
    const sts = list.map((li, i) => ST.create({ trigger: li, start: 'top 62%', end: 'bottom 62%', onEnter: () => set(i), onEnterBack: () => set(i), onLeaveBack: () => { if (!i) set(-1); } }));
    undo.push(() => { st.kill(); sts.forEach(s => s.kill()); set(-1); }, helix);
  };

  // ===== 5. путь: стеклянный квадрат раскрывается, шаг на линии чтения светлее остальных, круг в рамке растёт по ходу пути =====
  const pathScene = (wide, undo) => {
    const sec = $('.v14-path'); if (!sec) return;
    const glass = $('.v14-glass', sec), list = $$('.v14-path__list > li', sec), circ = $('.v14-frame__c', sec), mark = $('.v14-frame__p', sec);
    if (wide && glass) {
      const t = g.fromTo(glass, { scale: .84, borderRadius: '36%' }, { scale: 1, borderRadius: '24%', ease: 'none', scrollTrigger: { trigger: glass, start: 'top bottom', end: 'center 55%', scrub: .4 } });
      undo.push(() => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); }, glass);
    }
    if (!wide || !list.length) return;
    const set = k => list.forEach((li, i) => li.classList.toggle('on', i === k));
    const sts = list.map((li, i) => ST.create({ trigger: li, start: 'top 62%', end: 'bottom 62%', onEnter: () => set(i), onEnterBack: () => set(i), onLeaveBack: () => { if (!i) set(-1); } }));
    const run = ST.create({ trigger: list[0].parentElement, start: 'top 62%', end: 'bottom 62%', onUpdate: self => {
      if (circ) circ.style.transform = `scale(${(.86 + .14 * self.progress).toFixed(4)})`;
      if (mark) mark.style.transform = `rotate(${(self.progress * 180).toFixed(1)}deg)`; } });
    undo.push(() => { sts.forEach(s => s.kill()); run.kill(); set(-1); }, circ, mark);
  };

  // ===== команда: фото вырастает в круге, пока карточка входит в экран =====
  const teamScene = (wide, undo) => {
    $$('.v14-crew__face').forEach(f => {
      const img = $('img', f);
      const a = g.fromTo(f, { scale: .62 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: wide ? 'top 62%' : 'top 72%', scrub: .4 } });
      const b = img && g.fromTo(img, { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: wide ? 'top 50%' : 'top 62%', scrub: .4 } });
      undo.push(() => { for (const t of [a, b]) if (t) { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); } }, f, img);
    });
  };

  // ===== последнее фото: раскрывается до краёв, пока доходит до подвала =====
  const finalScene = undo => {
    const box = $('.v14-final__img'); if (!box) return;
    const img = $('img', box);
    const draw = p => { const q = 1 - eo(p), r = (36 + q * 220).toFixed(1);
      box.style.clipPath = `inset(${(q * 8).toFixed(2)}% ${(q * 22).toFixed(2)}% 0 round ${r}px ${r}px 0 0)`;
      if (img) img.style.transform = `scale(${(1 + .18 * q).toFixed(4)})`; };
    draw(0);
    const st = ST.create({ trigger: box, start: 'top bottom', end: 'bottom bottom', invalidateOnRefresh: true, onUpdate: self => draw(self.progress), onRefresh: self => draw(self.progress) });
    undo.push(() => st.kill(), box, img);
  };

  const mm = g.matchMedia();
  mm.add({ wide: '(min-width: 900px) and (min-height: 560px)', narrow: '(max-width: 899px), (max-height: 559px)' }, ctx => {
    const wide = ctx.conditions.wide, undo = [];
    const clean = () => { html.classList.remove('v14-wide'); undo.forEach(x => typeof x === 'function' ? x() : x && x.removeAttribute('style')); undo.length = 0; };
    try {
      if (wide) { heroScene(undo); whatScene(undo); knowScene(undo); }
      pillarsScene(wide, undo); pathScene(wide, undo); teamScene(wide, undo);
      if (wide) { finalScene(undo); html.classList.add('v14-wide'); requestAnimationFrame(() => ST.refresh()); }
    } catch (e) { clean(); return; }
    return clean;
  });
})();
