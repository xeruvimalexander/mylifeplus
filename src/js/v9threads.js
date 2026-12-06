// Версия 9, раздел о реабилитации: 695 нитей, по одной на каждого, кто прошёл программу (цифра, которую опубликовала организация).
// Слева нити спутаны, к девятому месяцу ложатся ровно. Рисунок у каждого посетителя свой; рисуется один раз, когда раздел виден.
// Только canvas: без сети, без хранилища, без вставки HTML.
(() => {
  const box = document.querySelector('.v9-threads'), canvas = box && box.querySelector('canvas');
  if (!canvas || !canvas.getContext) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 144665) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t);
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
  const N = 695, RED = 11; // каждая одиннадцатая нить красная, как прядь шнура
  let W = 0, H = 0, D = 1, ctx, buf, run = 0;

  function plan() {
    const r = canvas.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(r.width); H = Math.round(r.height); canvas.width = W * D; canvas.height = H * D; ctx = canvas.getContext('2d');
    // весь рисунок строится один раз в буфере, а на экран открывается слева направо: без швов между кадрами
    buf = document.createElement('canvas'); buf.width = W * D; buf.height = H * D;
    const b = buf.getContext('2d'); b.setTransform(D, 0, 0, D, 0, 0); b.lineCap = 'round'; b.lineJoin = 'round';
    // старт: клубок в левой части; финиш: ровные дорожки в порядке старта, чтобы нити не перекрещивались в конце
    const start = Array.from({ length: N }, (_, i) => { const g = (hash(i, 7) + hash(i, 8) + hash(i, 9)) / 3; return { i, y: H * Math.min(0.95, Math.max(0.05, 0.5 + (g - 0.5) * 1.3)) }; });
    const order = [...start].sort((a, b) => a.y - b.y); order.forEach((s, k) => { s.lane = H * (0.06 + 0.88 * (k + 0.5) / N); });
    const dx = Math.max(2, W / 420), f = 2.6 / Math.max(W, 1), edge = H * 0.12;
    const paths = start.map(s => {
      const pts = [0, s.y]; let y = s.y, a = 0;
      for (let x = dx; x <= W + dx; x += dx) {
        const m = Math.min(1, x / W), wild = Math.pow(1 - m, 1.5);
        a += (noise(x * f * 3, y * f * 3 + s.i * 0.013) * 1.3 - a) * 0.3; // курс плавно поворачивает по шуму
        // у краёв нить мягко разворачивается внутрь, а не ползёт вдоль границы
        if (y < edge) a += (0.7 - a) * (1 - y / edge) * 0.5; else if (y > H - edge) a += (-0.7 - a) * (1 - (H - y) / edge) * 0.5;
        y += Math.tan(a * 0.95) * dx * wild + (s.lane - y) * (0.002 + 0.09 * m * m * m);
        y = Math.min(H - 1, Math.max(1, y)); pts.push(Math.min(x, W), y);
      }
      return { pts, red: s.i % RED === 0 };
    });
    for (const pass of [false, true]) {
      b.beginPath(); b.strokeStyle = pass ? 'rgba(196, 20, 31, 0.5)' : 'rgba(23, 25, 28, 0.11)'; b.lineWidth = pass ? 1 : 0.7;
      for (const p of paths) { if (p.red !== pass) continue; const a = p.pts; b.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) b.lineTo(a[i], a[i + 1]); }
      b.stroke();
    }
  }
  // показать долю k ширины готового рисунка
  function draw(k) {
    const w = Math.max(1, Math.round(k * W * D));
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(buf, 0, 0, w, H * D, 0, 0, w, H * D);
  }
  function full() { cancelAnimationFrame(run); plan(); draw(1); }
  function play() {
    plan(); const t0 = performance.now(), T = 2800;
    const step = now => { const k = Math.min(1, (now - t0) / T); draw(1 - Math.pow(1 - k, 3)); if (k < 1) run = requestAnimationFrame(step); };
    run = requestAnimationFrame(step);
  }
  let seen = false, w0 = 0;
  new IntersectionObserver((e, io) => { if (!e[0].isIntersecting || seen) return; seen = true; io.disconnect(); w0 = canvas.clientWidth; calm ? full() : play(); }, { threshold: 0.35 }).observe(canvas);
  // при смене ширины рисунок строится заново, уже без анимации
  new ResizeObserver(() => { if (seen && canvas.clientWidth !== w0) { w0 = canvas.clientWidth; full(); } }).observe(canvas);
})();
