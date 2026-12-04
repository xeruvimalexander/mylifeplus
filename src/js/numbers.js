// Бегущие цифры
const thousands = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
$$('.run').forEach(b => { const n = +b.textContent.replace(/\D/g, ''); seen(b, () => { b.style.minWidth = b.offsetWidth + 'px'; tween(1800, t => { b.textContent = thousands(Math.round(n * t)); }); }, 0.3); });
