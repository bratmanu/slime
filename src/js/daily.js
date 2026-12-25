'use strict';
/* Задания на день и награда за возвращение. Три задания выбирает сама дата, поэтому перезагрузка их не меняет */
const TASKS = {
  act: { lv: 0, name: 'Посмотреть действия с вещами', need: 8, pay: 10 }, pet: { lv: 0, name: 'Погладить слайма', need: 5, pay: 10 }, walk: { lv: 0, name: 'Сходить погулять в другое место', need: 2, pay: 10 },
  mix: { lv: 1, name: 'Соединить две вещи', need: 3, pay: 15 }, craft: { lv: 1, name: 'Смастерить новую вещь', need: 1, pay: 15 }, game: { lv: 1, name: 'Сыграть в мини-игры', need: 3, pay: 20 },
  errand: { lv: 2, name: 'Выполнить поручение соседа', need: 1, pay: 20 }, chess: { lv: 2, name: 'Доиграть партию в шахматы со слаймом', need: 1, pay: 25 }, cup: { lv: 2, name: 'Доиграть турнир', need: 1, pay: 25 }, scene: { lv: 2, name: 'Увидеть любую сцену', need: 1, pay: 20 },
};
const DAY_ALL = 25, dayKey = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const dayBefore = k => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
const dayTasks = key => { const [y, m, d] = key.split('-').map(Number), n = Math.round(Date.UTC(y, m - 1, d) / 864e5); return [n, n + Math.floor(n / 3), n + Math.floor(n / 12)].map((i, lv) => { const l = Object.keys(TASKS).filter(k => TASKS[k].lv === lv); return l[i % l.length]; }); };   // два дня подряд одно и то же не выпадает
const rowPay = n => Math.min(40, 5 + n * 5);
function dayFrom(s) {
  if (!s || !/^\d{4}-\d\d-\d\d$/.test(s.key)) return null; const got = {}; for (const k in TASKS) if (s.got && s.got[k] > 0) got[k] = Math.min(TASKS[k].need, Math.floor(s.got[k]));
  return { key: s.key, row: Math.max(1, Math.floor(s.row) || 1), got };
}
let dayNext = 3;
function stepDay() {   // раз в пару секунд: не наступил ли новый день. Часы назад не считаются
  if (time < dayNext || gameOn || cup) return; dayNext = time + 2; const k = dayKey(), d = mem.eco.day; if (d && k <= d.key) return;
  const row = d && d.key === dayBefore(k) ? d.row + 1 : 1, n = rowPay(row); mem.eco.day = { key: k, row, got: {} }; earn(n); toast(row > 1 ? `Ты вернулся! Дней подряд: ${row}, +${n}` : `Новый день, новые задания, +${n}`, null, 'bulk'); if (row >= 3) feat('row3'); if (row >= 7) feat('row7'); if (shopDlg.open) fillShop();
}
function dayDid(kind) {
  const d = mem.eco.day, t = TASKS[kind]; if (!d || !dayTasks(d.key).includes(kind) || (d.got[kind] || 0) >= t.need) return; d.got[kind] = (d.got[kind] || 0) + 1; remember(); if (d.got[kind] < t.need) return;
  const all = dayTasks(d.key).every(k => d.got[k] >= TASKS[k].need), n = t.pay + (all ? DAY_ALL : 0); toast(all ? `Все задания на сегодня, +${n}` : `Задание выполнено, +${n}`, null, 'bulk'); earn(n); if (all) feat('day3');
}
function fillDay() {
  const d = mem.eco.day || { key: dayKey(), row: 1, got: {} }, ids = dayTasks(d.key), left = ids.filter(k => !(d.got[k] >= TASKS[k].need)).length;
  sEl('dayList').replaceChildren(...ids.map(k => { const t = TASKS[k], n = d.got[k] || 0, li = document.createElement('li'), a = document.createElement('b'), p = document.createElement('span'), m = document.createElement('div'), b = document.createElement('b'); a.textContent = t.name; p.textContent = n >= t.need ? 'готово' : `${n}/${t.need}, +${t.pay}`; m.className = 'meter'; b.style.transform = `scaleX(${n / t.need})`; m.append(b); if (n >= t.need) li.className = 'done'; li.append(a, p, m); return li; }));
  sEl('bedHint').textContent = ripeN() ? `Созрело растений: ${ripeN()}. Собери урожай.` : beds().some(Boolean) ? beds().filter(Boolean).map(p => `${SEEDS[p.k].name}: ${waitText(p)}`).join('. ') : 'Пока пусто. Посади что-нибудь.'; sEl('dayAll').textContent = left ? `Сделай все три и получи ещё ${DAY_ALL}. Завтра будут новые.` : 'Всё сделано. Завтра будут новые.'; sEl('dayRow').textContent = `Дней подряд: ${d.row}. Завтра дадут ${rowPay(d.row + 1)}`;
}
