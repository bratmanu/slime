'use strict';
/* Праздники и снег по календарю. Рисуются поверх любой обстановки, сами появляются и сами уходят */
const HOLI = {
  ny: { on: k => k >= 1220 || k <= 110, name: 'Новый год', ach: ['С ёлкой!', 'Полюбоваться ёлкой под Новый год', 'hatSanta'], say: ['ёлка! она тоже колючая и зелёная', 'я загадал печенье', 'с наступающим. или с наступившим'] },
  love: { on: k => k >= 213 && k <= 215, name: 'День влюблённых', ach: ['Сердце из желе', 'Встретить День влюблённых вместе', 'heart'], say: ['это всё тебе', 'у меня целое тело вместо сердца'] },
  cosmo: { on: k => k === 412, name: 'День космонавтики', ach: ['Двенадцатое апреля', 'Встретить День космонавтики вместе', 'ship'], say: ['сегодня можно говорить «поехали»', 'я тоже круглый, как планета'] },
  hal: { on: k => k >= 1025 && k <= 1101, name: 'Хэллоуин', ach: ['Бу!', 'Встретить Хэллоуин вместе', 'hatWizard'], say: ['тыква смотрит. я смотрю на тыкву', 'я сегодня страшное желе'] },
};
let holiFake = null;   // только для проверки: число вида 1231
const mdNow = () => { const d = new Date(); return holiFake ?? (d.getMonth() + 1) * 100 + d.getDate(); };
const holiday = () => { const k = mdNow(); return Object.keys(HOLI).find(h => HOLI[h].on(k)) || ''; }, winter = () => { const m = Math.floor(mdNow() / 100); return m === 12 || m < 3; };
const holiAt = () => Math.round(W * (room.place === 'yard' ? .1 : room.place === 'roof' ? .38 : room.place === 'space' ? .3 : .47));
const firTree = (r, X, Y, k = 1) => { r('#3a1c33', X - 2, Y - 5, 5, 5); r('#7a4630', X - 1, Y - 5, 3, 4); for (let s = 0; s < 3; s++) for (let j = 0; j < 12 * k; j++) { const w = Math.round((4 + s * 2.5) * k * (j + 1) / (12 * k)) + s, y = Y - Math.round(32 * k) - 3 + Math.round(s * 9 * k) + j; r('#1d4030', X - w - 1, y, w * 2 + 3, 1); r(j % 4 === 3 ? '#3f9150' : '#4fae5b', X - w, y, w * 2 + 1, 1); } for (let i = 0; i < 9; i++) r(rainbow[i % 6], X - 5 * k + hash(i + 2) * 10 * k, Y - 8 - i * 2.6 * k, 2, 2); };
const pumpkin = (r, X, Y) => { r('#4fae5b', X, Y - 12, 2, 3); discR(r, '#3a1c33', X, Y - 5, 6); r('#3a1c33', X - 8, Y - 8, 17, 7); r('#ff8a3c', X - 7, Y - 8, 15, 6); discR(r, '#ff8a3c', X, Y - 5, 5); r('#e2552f', X - 3, Y - 9, 1, 8); r('#e2552f', X + 3, Y - 9, 1, 8); r('#ffd24a', X - 5, Y - 7, 3, 2); r('#ffd24a', X + 3, Y - 7, 3, 2); r('#ffd24a', X - 4, Y - 4, 9, 1); r('#ffd24a', X - 2, Y - 3, 2, 1); r('#ffd24a', X + 1, Y - 3, 2, 1); };
const heartAt = (r, c, X, Y) => { r(c, X - 2, Y - 2, 2, 2); r(c, X + 1, Y - 2, 2, 2); r(c, X - 2, Y, 5, 1); r(c, X - 1, Y + 1, 3, 1); r(c, X, Y + 2, 1, 1); };
function paintHoliday(r) {
  const h = holiday(), X = holiAt(), at = room.place, out = at === 'yard' || at === 'roof';
  if (out && winter()) { const Y = at === 'roof' ? FLOOR - 3 : FLOOR; for (let x = 0; x < W; x++) { const y = 3 + Math.sin(x * .07) * 1.6 + Math.sin(x * .19) * .9; r('#ffffff', x, Y - y, 1, y + (at === 'yard' ? 5 : 3)); if (x % 3 === 0) r('#dcecfb', x, Y + 1, 2, 1); } if (at === 'yard') for (let i = 0; i < W * .8; i++) r(i % 3 ? '#ffffff' : '#dcecfb', hash(i + 21) * W, FLOOR + 5 + hash(i + 61) * (H - FLOOR), 4, 1); for (const p of plats) { r('#ffffff', p.x0 + 1, p.y - 1, p.x1 - p.x0 - 2, 3); for (let i = 3; i < p.x1 - p.x0 - 3; i += 6) r('#ffffff', p.x0 + i, p.y + 2, 2, 1 + i % 3); } }
  if (h === 'ny') { if (at === 'space') firTree(r, X, FLOOR, .6); else if (at !== 'yard') firTree(r, X, at === 'roof' ? FLOOR - 3 : FLOOR, at === 'room' ? 1.15 : .8); else firTree(r, Math.round(W * .1), FLOOR, .8); }
  if (h === 'hal') { pumpkin(r, X, at === 'roof' ? FLOOR - 3 : FLOOR); if (at === 'room') { for (let i = 0; i < 9; i++) { r('#ffffff', i * 2, 9 - i, 2, 1); r('#ffffff', i, 18 - i * 2, 1, 2); } } }
  if (h === 'love') { for (let i = 6; i < W; i += 14) heartAt(r, i % 4 ? '#e8434f' : '#ff93b8', i, room.win.y - 9 + Math.sin(i * .09) * 3); }
}
function liveHoliday() {
  const h = holiday(), at = room.place, w = room.win, X = holiAt();
  if (winter() && at !== 'space') { ctx.save(); if (at === 'room') { ctx.beginPath(); ctx.rect(w.x + 2, w.y + 2, w.w - 4, w.h - 4); ctx.clip(); } const n = at === 'room' ? 70 : 34; for (let i = 0; i < n; i++) rect('#ffffff', (hash(i) * W + Math.sin(time * .8 + i) * 6 + W) % W, (hash(i + 40) * FLOOR + time * (12 + i % 5 * 4)) % FLOOR, i % 4 ? 1 : 2, i % 4 ? 1 : 2); ctx.restore(); }
  if (h === 'ny') { const k = at === 'room' ? 1.15 : at === 'space' ? .6 : .8, Y = at === 'roof' ? FLOOR - 3 : FLOOR; for (let i = 0; i < 7; i++) if ((i + Math.floor(time * 2)) % 3 === 0) rect('#fff6c8', X - 5 * k + hash(i + 2) * 10 * k, Y - 8 - i * 2.6 * k, 2, 2); spr('star', X, Y - Math.round(32 * k) - 5, 0, 1, k * (.9 + Math.sin(time * 3) * .08)); if (at === 'room' && giftReady()) { const y = FLOOR - Math.max(0, Math.sin(time * 5)) * 2, q = X + 13; rect('#3a1c33', q - 5, y - 9, 11, 9); rect('#e8434f', q - 4, y - 8, 9, 7); rect('#ffd24a', q - 1, y - 8, 2, 7); rect('#ffd24a', q - 3, y - 11, 3, 2); rect('#ffd24a', q + 1, y - 11, 3, 2); } }
  if (h === 'hal' && at !== 'space') for (let i = 0; i < 4; i++) { const x = (time * (14 + i * 5) + i * 60) % (W + 20) - 10, y = 34 + i * 11 + Math.sin(time * 3 + i) * 6, u = Math.sin(time * 14 + i) > 0 ? 2 : -1; rect('#2b1024', x - 1, y, 3, 3); rect('#2b1024', x - 5, y - u, 4, 2); rect('#2b1024', x + 2, y - u, 4, 2); }
  if (h === 'love') for (let i = 0; i < 6; i++) { const t = (time * .14 + i / 6) % 1; ctx.globalAlpha = 1 - t; heartAt(rect, i % 2 ? '#e8434f' : '#ff93b8', hash(i + 9) * W + Math.sin(time + i) * 5, FLOOR - 10 - t * FLOOR * .7); } ctx.globalAlpha = 1;
  if (h === 'cosmo' && at !== 'space') { const t = time % 14 / 9; if (t < 1) spr('ship', W * .2 + t * W * .5, FLOOR * .75 - t * FLOOR * .9, .5, 1, .8); }
}
/* Под ёлкой каждый день лежит подарок */
const giftReady = () => holiday() === 'ny' && mem.eco.gift !== dayKey(), giftAt = (X, Y) => room.place === 'room' && !gameOn && !cup && giftReady() && Math.hypot(holiAt() + 13 - X, FLOOR - 5 - Y) < 10;
function takeGift() { mem.eco.gift = dayKey(); remember(); const X = holiAt() + 13; puff(X, FLOOR - 6, 18, { icon: 'star', v: 80, life: .8 }); fanfare(); earn(25, X, FLOOR - 18); feat('gift'); speak(pick(['подарок! это бульки!', 'я не подглядывал. почти']), 2); }
function* holidayLife() { const h = holiday(); if (!h) return; const X = holiAt(); yield* goTo(clamp(X + (X > W / 2 ? -26 : 26), 20, W - 20), 10, 6); faceTo(X); lookAt({ x: X, y: FLOOR - 22 }); ctl.eyes = 'wide'; yield* wait(.8); yield* tell(pick(HOLI[h].say), 2.1); ctl.eyes = 'happy'; emote(h === 'love' ? 'heart' : 'star', 3); for (let i = 0; i < 2; i++) { push(0, -75); yield* wait(.5); } feat('holi:' + h); feel({ joy: .12, bore: -.3 }); }
