// Заявка. В тестовой версии никуда не уходит: ни сети, ни хранилища.
const forms = $$('.req');
function formReset(f) { f.reset(); const s = $('[role=status]', f); if (s) s.textContent = 'Тестовая версия: заявка пока никуда не уходит.'; }
export function book(service, time) {
  const f = $('#zapis .req') ?? forms[0]; if (!f) return goTo('zapis'); if (service && f.s) f.s.value = service; if (time) f.w.value = time; goTo('zapis');
}
forms.forEach(f => f.addEventListener('submit', e => {
  e.preventDefault(); const out = $('[role=status]', f), digits = f.p.value.replace(/\D/g, '');
  if (digits.length < 8) { out.textContent = 'Напишите номер телефона, иначе не получится перезвонить.'; f.p.focus(); return; }
  const to = SERVICES[f.dataset.service || f.s?.value]?.[0] ?? 'администратор подскажет'; f.n.value = f.p.value = '';
  out.replaceChildren(el('b', '', 'Заявка выглядела бы так: '), `${to}, ${f.w.value.toLowerCase()}. Это тестовая версия, и она никуда не ушла. Чтобы записаться сейчас, позвоните `, link('tel:' + FACTS.tel, '', FACTS.phone), '.');
}));
onWipe(() => forms.forEach(formReset));
