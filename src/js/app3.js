// Реклама приложения версии 3: два телефона один раз выходят из карточки, когда блок показался,
// а при прокрутке слегка смещаются и поворачиваются (значение --p от -1 до 1 на каждом телефоне, только число).
// Без сети, хранилищ и записи текста. При «уменьшить движение» ничего не движется.
{
  const box = document.querySelector('.a3');
  const calm3 = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (box && !calm3 && 'IntersectionObserver' in window) {
    const phones = [...box.querySelectorAll('.a3-ph')];
    box.classList.add('a3-wait');
    let raf = 0, live = false;
    const set = () => {
      raf = 0;
      const r = box.getBoundingClientRect(), mid = r.top + r.height / 2 - innerHeight / 2;
      const p = Math.max(-1, Math.min(1, mid / (innerHeight / 2 + r.height / 2)));
      if (Number.isFinite(p)) phones.forEach(ph => ph.style.setProperty('--p', p.toFixed(3)));
    };
    const ask = () => { if (live && !raf) raf = requestAnimationFrame(set); };
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      if (live) { box.classList.add('a3-in'); ask(); }
    }, { threshold: 0.2 }).observe(box);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask, { passive: true });
    set();
  }
}
