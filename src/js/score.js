import { CHECKS } from './checks-data.js';

const points = (id, answers, i) => { const q = CHECKS[id].questions[i]; return answers[i] == null ? 0 : q.a[answers[i]][1]; };

// Номер следующего вопроса или null, если проверка закончена. Пропуски по правилам AUDIT для компьютерной версии.
export function nextQuestion(id, answers) {
  const n = answers.length, total = CHECKS[id].questions.length;
  if (id === 'alcohol') {
    if (n === 1 && points(id, answers, 0) === 0) return 8;
    if (n === 3 && points(id, answers, 1) + points(id, answers, 2) === 0) return 8;
  }
  if (id === 'drugs' && n === 1 && answers[0] === 1) return null;
  return n < total ? n : null;
}

export function scoreCheck(id, answers) {
  const c = CHECKS[id]; let sum = 0;
  for (let i = 0; i < c.questions.length; i++) sum += points(id, answers, i);
  const level = c.levels.findIndex(l => sum <= l.max);
  const last = answers[c.questions.length - 1];
  const crisis = id === 'mood' && last > 0 ? 'suicide' : id === 'close' && last === 0 ? 'violence' : null;
  return { sum, level, crisis, urgent: id === 'liver' && last === 0, ...c.levels[level] };
}
