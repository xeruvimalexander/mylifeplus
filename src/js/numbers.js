// Бегущие цифры: .run в версии 3, .x-count в 6, 7 и 9
const thousands = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u202f");
$$('.run, .x-count').forEach(b => { const n = +b.textContent.replace(/\D/g, ''); seen(b, () => { b.style.minWidth = b.offsetWidth + 'px'; tween(1200, t => { b.textContent = thousands(Math.round(n * t)); }); }, 0.3); });
