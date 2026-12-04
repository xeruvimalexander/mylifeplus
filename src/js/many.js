// Вопросы опроса сменяют друг друга, в статистике рисуется путь.
{
  const box = $('.q4-in'), ends = box ? $$('.q4-roll b', box) : [];
  if (box && !calm) {
    let i = 0, left = ends.length, on = false, id = 0;
    const next = () => { if (!on || document.hidden) return; if (left-- < 1) return clearInterval(id); ends[i].className = 'off'; i = (i + 1) % ends.length; ends[i].className = 'on'; box.classList.remove('run4'); void box.offsetWidth; box.classList.add('run4'); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) { box.classList.add('run4'); id = setInterval(next, 3200); } }, { threshold: 0.4 }).observe(box);
  }
  // вариант 1: лента ведёт по шагам к числу. На большом экране это лестница вверх, на телефоне дорога вниз
  const road = $('.st-road'), list = road && $('ol', road);
  if (road) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), part = c => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); svg.append(p); return p; };
    svg.setAttribute('aria-hidden', 'true'); const rail = part('st-rail'), grad = document.createElementNS(NS, 'linearGradient'), band = part('st-band'), li = $$('li', list); let L = 0, W = 0, H = 0, k = 0, ran = false, live = false, id = 0, up = false;
    for (const [k, v] of [['id', 'st-g'], ['gradientUnits', 'userSpaceOnUse'], ['y2', '0']]) grad.setAttribute(k, v);
    for (const [o, c] of [['0', '#0c9c92'], ['.6', '#7fdcd3'], ['1', '#fff']]) { const s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); grad.append(s); }
    svg.prepend(grad);
    const put = () => { if (!L) return; band.setAttribute('stroke-dashoffset', String(L * (1 - k))); li.forEach((x, n) => x.classList.toggle('on', up ? k > (n + 0.12) / 7.2 : x.offsetTop + 20 < k * list.offsetHeight)); };
    const follow = () => { id = 0; if (up || !L) return; const b = list.getBoundingClientRect(); k = calm ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.66 - b.top) / b.height)); put(); };
    const climb = () => { if (ran || !up) return; ran = true; tween(2600, t => { k = t; put(); }); };
    const build = () => {
      const w = road.clientWidth, h = road.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const rows = li.map(x => [x.offsetLeft, x.offsetTop, x.offsetHeight]), r = 20; let d; up = rows[1][0] > rows[0][0] + 60;
      if (up) { const y = rows.map(x => x[1] + 6); d = `M0 ${y[0]}`; for (let n = 1; n < rows.length; n++) { const x = rows[n][0] - 22; d += `H${x - r}Q${x} ${y[n - 1]} ${x} ${y[n - 1] - r}V${y[n] + r}Q${x} ${y[n]} ${x + r} ${y[n]}`; } d += `H${w}`; }
      else { const R = list.clientWidth - 6, l = 6; d = `M${l} 6H${R - r}Q${R} 6 ${R} ${6 + r}`; rows.forEach(([, t, hh], n) => { const y = t + hh - 6; d += n % 2 === 0 ? `V${y - r}Q${R} ${y} ${R - r} ${y}H${l + r}Q${l} ${y} ${l} ${y + r}` : `V${y - r}Q${l} ${y} ${l + r} ${y}H${R - r}Q${R} ${y} ${R} ${y + r}`; }); }
      grad.setAttribute('x2', up ? w : 0); grad.setAttribute('y2', up ? 0 : h); band.setAttribute('stroke', 'url(#st-g)'); rail.setAttribute('d', d); band.setAttribute('d', d); L = band.getTotalLength(); band.setAttribute('stroke-dasharray', `${L} ${L}`); if (up) { k = ran || calm ? 1 : 0; put(); } else follow();
    };
    road.prepend(svg); new ResizeObserver(build).observe(road); new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) follow(); }, { rootMargin: '20% 0px' }).observe(road);
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { build(); climb(); } }, { threshold: 0.45 }).observe(road);
    addEventListener('scroll', () => { if (live && !id) id = requestAnimationFrame(follow); }, { passive: true });
  }
}
