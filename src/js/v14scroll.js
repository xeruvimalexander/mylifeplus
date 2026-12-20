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
