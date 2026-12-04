// Путь реабилитации: лента идёт за прокруткой от ночи к рассвету. Шаг загорается, когда лента до него дошла.
const way = $('.way');
if (way) {
  const svg = $('.way-line', way), steps = $$('li', way), NS = 'http://www.w3.org/2000/svg', make = (n, c) => { const x = document.createElementNS(NS, n); x.setAttribute('class', c); svg.append(x); return x; };
  const rail = make('path', 'rail'), band = make('path', 'band'), edge = make('path', 'edge'), tip = make('path', 'tip');
  let L = 0, stops = [], Ys = [], at = -1, want = 0, id = 0, live = false;
  const build = () => {
    const b = way.getBoundingClientRect(), dots = steps.map(s => { const r = $('i', s).getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; }), end = $('.way-end', way).getBoundingClientRect(), wide = b.width > 899, w = wide ? 26 : 14;
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    const first = [wide ? b.width * 0.5 : dots[0][0], -10], last = [wide ? b.width * 0.5 : dots[0][0], end.top - b.top - (wide ? 10 : 6)], P = [first, ...dots, last];
    // вертикальные касательные: лента плавно переходит с одной стороны на другую
    const d = P.reduce((s, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, c] = P[i - 1], h = (y - c) * (wide ? 0.62 : 0.4), k = wide || i === P.length - 1 ? 0 : i % 2 ? 7 : -7; return `${s}C${a + k} ${c + h} ${x + k} ${y - h} ${x} ${y}`; }, '');
    for (const p of [rail, band, edge]) p.setAttribute('d', d); L = band.getTotalLength(); Ys = Array.from({ length: 241 }, (_, i) => band.getPointAtLength(L * i / 240).y);
    stops = dots.map(([, y]) => along(y)); for (const p of [band, edge]) p.setAttribute('stroke-dasharray', `${L} ${L + 50}`);
    const m = w / 2, arm = w * 2; tip.setAttribute('d', `M${m} ${-m}V${arm}H${m - w}V${m}H${-arm}V${-m}Z`); at = -1; aim();
  };
  const along = y => { let i = Ys.findIndex(v => v > y); if (i < 0) return L; if (!i) return 0; return L * (i - 1 + (y - Ys[i - 1]) / (Ys[i] - Ys[i - 1])) / 240; };
  const draw = s => {
    for (const p of [band, edge]) p.setAttribute('stroke-dashoffset', L - s); const a = band.getPointAtLength(s), b = band.getPointAtLength(Math.max(0, s - 6));
    tip.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI + 45})`);
    let n = 0; steps.forEach((li, i) => { const on = s >= stops[i] - 6; li.classList.toggle('on', on); if (on) n = i + 1; }); way.dataset.at = n;
  };
  const frame = () => { id = 0; at += (want - at) * 0.14; if (Math.abs(want - at) < 0.5) at = want; draw(at); if (at !== want && live) id = requestAnimationFrame(frame); };
  const aim = () => { if (!L) return; want = calm ? L : along(innerHeight * 0.62 - way.getBoundingClientRect().top); if (at < 0 || calm) at = want; if (!id) id = requestAnimationFrame(frame); };
  way.classList.add('live'); document.fonts?.ready.then(build); new ResizeObserver(() => build()).observe(way);
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) aim(); }, { rootMargin: '20% 0px' }).observe(way); addEventListener('scroll', () => { if (live) aim(); }, { passive: true });
}
