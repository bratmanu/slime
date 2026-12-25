'use strict';
/* Бульки: валюта за достижения, игры, поручения и турниры. Тратятся на обстановку комнаты.
   Достижения не копятся в памяти отдельно, их вклад считается из числа открытых, поэтому сбоев и двойных выплат нет */

paint('bulk', 9, 11, 'Db 4 6 4|Yb 4 0 8 5 1 5|EB 4 6 2 3|Rw 2 5 1 3');
paint('cup', 13, 13, 'Ry 2 0 9 6|Ry 3 6 7 2|Ry 0 1 2 1|Ry 0 2 1 3|Ry 1 5 1 1|Ry 11 1 2 1|Ry 12 2 1 3|Ry 11 5 1 1|Ry 6 8 1 2|Rn 3 10 7 2|Rw 3 1 1 4|Ro 9 1 1 6');
const ACH_PAY = 10, MEDAL_PAY = [0, 10, 15, 25];
function ecoFrom(s) {
  const n = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0, e = { earn: 0, spent: 0, own: [], set: {}, pals: {}, cups: 0, day: null, fed: 0, puz: '', puzN: 0, gift: '', kit: [], tricks: [] };
  if (!s || typeof s !== 'object') return e;
  e.earn = n(s.earn); e.spent = n(s.spent); e.cups = n(s.cups); e.own = (Array.isArray(s.own) ? s.own : []).filter(id => DECOR[id]);
  for (const k in SLOTS) if (e.own.includes((s.set || {})[k])) e.set[k] = s.set[k];
  for (const k in PALS2) { const p = (s.pals || {})[k]; if (p) e.pals[k] = { love: n(p.love), want: Number.isInteger(p.want) && PALS2[k].ask[p.want] ? p.want : null, bad: n(p.bad), i: n(p.i) }; }
  e.kit = (Array.isArray(s.kit) ? s.kit : []).filter(id => PAID[id]); e.tricks = (Array.isArray(s.tricks) ? s.tricks : []).filter(id => TRICKS[id]); e.fed = n(s.fed); e.puzN = n(s.puzN); for (const k of ['puz', 'gift']) if (typeof s[k] === 'string') e[k] = s[k].slice(0, 10); e.day = dayFrom(s.day); return e;
}
const bulks = () => Math.max(0, gotAch.size * ACH_PAY + mem.eco.earn - mem.eco.spent);
const bulkWord = n => { const a = n % 100, b = n % 10; return a > 10 && a < 20 || b === 0 || b > 4 ? 'бульков' : b === 1 ? 'бульк' : 'булька'; };
function earn(n, X = body.cx, Y = body.top - 8) {
  if (!(n > 0)) return; mem.eco.earn += n; remember(); tag(`+${n} ${bulkWord(n)}`, X, Y, { cls: 'num', life: 1.6, vy: -13, keep: true });
  puff(X, Y + 6, Math.min(12, 3 + n / 3 | 0), { icon: 'bulk', v: 70, g: 160, life: .9 }); [988, 1319].forEach((f, i) => setTimeout(() => sfx(f, .11, 'square', .06), i * 70)); if (bulks() >= 1000) feat('rich');
}
/* За партию: до 10 по доле от золота, и один раз за каждую новую медаль */
const gamePay = (id, s, was, m) => { dayDid('game'); let n = Math.round(10 * Math.min(1, s / GAMES[id].need[2])); for (let k = was + 1; k <= m; k++) n += MEDAL_PAY[k]; return n; };

/* ── Обстановка ── */
const SLOTS = { wall: 'Обои', floor: 'Пол', pouf: 'Пуфик', lamp: 'Абажур', rug: 'Коврик', pic: 'Картина', sill: 'Подоконник', hang: 'Под потолком', corner: 'Угол' };
/* Грядки больше нет: за посаженное и за её достижения бульки возвращаются один раз */
function dropGarden(s) {
  const cost = { radish: 5, sun: 10, melon: 15, cookie: 20, bulk: 30 }, gone = k => /^feat:(sow|pour|crop10|crop:.+|fun:grow)$/.test(k);
  for (const p of [].concat(s.eco.bed)) if (p && cost[p.k]) mem.eco.earn += cost[p.k]; mem.eco.earn += (s.tricks || []).filter(gone).length * ACH_PAY; s.tricks = (s.tricks || []).filter(k => !gone(k));
}
const spotOf = k => PLACE_OF[k] ? outAt(k) : ({ wall: [W * .5, FLOOR - 40], floor: [W * .5, FLOOR + 6], pouf: [plats[0].x0 + 21, FLOOR - 6], lamp: [room.lampX - 6, FLOOR - 50], rug: [W * .5, FLOOR], pic: [(plats[1].x0 + plats[1].x1) / 2, plats[1].y - room.win.y > 50 ? room.win.y + 20 : Math.min(FLOOR - 92, room.win.y - 24)], sill: [room.win.x + 22, room.win.y + room.win.h - 3], hang: [W * .5, room.win.y + 5], corner: [room.lampX - 27, FLOOR - 18] })[k];
const wallGrid = (r, dx, dy, f) => { for (let j = 0; j * dy < FLOOR; j++) for (let i = 0; i * dx < W + dx; i++) f(i * dx + j % 2 * dx / 2, FLOOR - 16 - j * dy, i, j); };
const skirt = (r, a, b) => { r(a, 0, FLOOR - 6, W, 5); r(b, 0, FLOOR - 7, W, 1); r(b, 0, FLOOR - 1, W, 1); };
const speckle = (r, c, k = .9) => { for (let Y = FLOOR + 3; Y < H; Y++) for (let X = 0; X < W; X++) if (BAYER[(Y & 3) * 4 + (X & 3)] < (Y - FLOOR) / (H - FLOOR) * k) r(c, X, Y, 1, 1); };
const poufBox = (r, a, b, c) => { const p = plats[0], w = p.x1 - p.x0; r('#3a1c33', p.x0 + 1, p.y, w - 2, 11); r('#3a1c33', p.x0, p.y + 1, w, 10); r(a, p.x0 + 1, p.y + 1, w - 2, 9); r(b, p.x0 + 1, p.y + 1, w - 2, 2); r(c, p.x0 + 1, p.y + 7, w - 2, 3); return [p.x0, p.y, w]; };
const frameAt = (r, X, Y, w, h, c, bgc) => { r('#3a1c33', X - w / 2 - 3, Y - h / 2 - 3, w + 6, h + 6); r(c, X - w / 2 - 2, Y - h / 2 - 2, w + 4, h + 4); r(bgc, X - w / 2, Y - h / 2, w, h); };
const rugAt = (r, f) => { const w = Math.min(38, W * .24); for (let j = 0; j < 7; j++) { const h = Math.round(w * Math.sqrt(1 - ((j - 3) / 4) ** 2)); r('#3a1c33', W / 2 - h - 1, FLOOR + 1 + j, h * 2 + 2, 1); f(j, h, W / 2, FLOOR + 1 + j); } };
const box = (r, X, Y, w, h, c) => { r('#3a1c33', X - 1, Y - 1, w + 2, h + 2); r(c, X, Y, w, h); };
const DECOR = {
  /* обои */
  w_stripe: { slot: 'wall', name: 'Мятная полоска', cost: 60, say: 'полосы. я теперь выше кажусь', paint(r) { r('#bfe3cf', 0, 0, W, FLOOR); for (let X = 0; X < W; X += 14) { r('#d8f1e2', X, 0, 7, FLOOR); r('#9fcfb5', X, 0, 1, FLOOR); } skirt(r, '#f7fbf8', '#8fbfa6'); } },
  w_cookie: { slot: 'wall', name: 'Печенье на обоях', cost: 90, say: 'я лизнул. это не печенье', paint(r) { r('#f6dcb8', 0, 0, W, FLOOR); wallGrid(r, 22, 15, (X, Y) => { discR(r, '#d9a066', X, Y, 3); r('#9b5a35', X - 1, Y - 1, 1, 1); r('#9b5a35', X + 1, Y + 1, 1, 1); r('#9b5a35', X + 1, Y - 2, 1, 1); }); skirt(r, '#fff3dd', '#c9945a'); } },
  w_leaf: { slot: 'wall', name: 'Джунгли', cost: 120, say: 'если замереть, слышно попугая', paint(r) { r('#3f7d62', 0, 0, W, FLOOR); wallGrid(r, 20, 12, (X, Y, i, j) => { const c = (i + j) % 3 ? '#5aa37d' : '#79c08f'; for (let k = -5; k <= 5; k++) { const w = 3 - Math.abs(k) * .5; r(c, X + k, Y + k * .6 - w, 1, w * 2); } r('#2f6650', X - 4, Y - 2, 1, 1); r('#2f6650', X, Y, 1, 1); r('#2f6650', X + 3, Y + 2, 1, 1); }); skirt(r, '#e9d9b0', '#2f6650'); } },
  w_brick: { slot: 'wall', name: 'Лофт', cost: 150, say: 'кирпич. аренда выросла', paint(r) { r('#9c5148', 0, 0, W, FLOOR); for (let j = 0; j * 6 < FLOOR; j++) for (let X = -(j % 2) * 7; X < W; X += 14) { const Y = FLOOR - 13 - j * 6; r(hash(j * 31 + X) < .2 ? '#cf8272' : hash(j * 17 + X) < .5 ? '#b8685b' : '#c17265', X, Y, 13, 5); } skirt(r, '#4a4258', '#3a1c33'); } },
  w_star: { slot: 'wall', name: 'Звёздное небо', cost: 220, say: 'потолок ушёл. остался космос', paint(r) { r('#2b2f66', 0, 0, W, FLOOR); for (let i = 0; i < W * .8; i++) r(i % 4 ? '#8f96d6' : '#fff6c8', hash(i + 3) * W, hash(i + 333) * (FLOOR - 9), 1, 1); wallGrid(r, 48, 26, (X, Y) => { r('#ffd24a', X, Y - 2, 1, 5); r('#ffd24a', X - 2, Y, 5, 1); }); skirt(r, '#4a5196', '#1f2550'); }, live() { for (let i = 0; i < 6; i++) if (Math.sin(time * 2.2 + i * 1.9) > .55) { const X = hash(i * 4 + 3) * W | 0, Y = hash(i * 4 + 333) * (FLOOR - 9) | 0, w = room.win; if (X > w.x - 5 && X < w.x + w.w + 5 && Y > w.y - 5 && Y < w.y + w.h + 7) continue; rect('#ffffff', X - 1, Y, 3, 1); rect('#ffffff', X, Y - 1, 1, 3); } } },
  w_gold: { slot: 'wall', name: 'Дворец', cost: 400, say: 'желе его величества', paint(r) { r('#8e2f4a', 0, 0, W, FLOOR); wallGrid(r, 18, 14, (X, Y) => { r('#d99a1c', X, Y - 3, 1, 7); r('#d99a1c', X - 3, Y, 7, 1); r('#ffd24a', X - 1, Y - 1, 3, 3); r('#a83f5c', X + 8, Y, 2, 2); }); skirt(r, '#ffd24a', '#d99a1c'); } },
  /* пол */
  f_wood: { slot: 'floor', name: 'Доски', cost: 60, say: 'скрипит. или это я', paint(r) { r('#b8794a', 0, FLOOR, W, H - FLOOR); for (let j = 0, Y = FLOOR; Y < H; j++, Y += 5) { r('#d39a63', 0, Y, W, 1); r('#8a5532', 0, Y + 4, W, 1); for (let X = (j * 37) % 46; X < W; X += 46) r('#8a5532', X, Y, 1, 5); } } },
  f_check: { slot: 'floor', name: 'Шахматная плитка', cost: 100, say: 'я хожу буквой «буль»', paint(r) { for (let j = 0, Y = FLOOR; Y < H; j++, Y += 5) for (let i = 0; i * 9 < W; i++) r((i + j) % 2 ? '#4a4258' : '#eaf4f8', i * 9, Y, 9, 5); r('#ffffff', 0, FLOOR, W, 1); } },
  f_grass: { slot: 'floor', name: 'Газон', cost: 120, say: 'дома, а щекотно', paint(r) { r('#4fae5b', 0, FLOOR, W, H - FLOOR); r('#74c95c', 0, FLOOR, W, 2); for (let i = 0; i < W; i += 4) r('#74c95c', i + hash(i) * 3, FLOOR - 1 - hash(i + 8) * 2, 1, 3); speckle(r, '#3f9150', .6); } },
  f_cloud: { slot: 'floor', name: 'Облака', cost: 180, say: 'мягко. куда я проваливаюсь?', paint(r) { r('#eaf4ff', 0, FLOOR, W, H - FLOOR); for (let X = 0; X < W; X += 11) discR(r, '#ffffff', X, FLOOR + 2, 3 + (hash(X) * 2 | 0)); speckle(r, '#bcd4f2', .8); } },
  f_lava: { slot: 'floor', name: 'Пол это лава', cost: 300, say: 'я не стою! я парю!', paint(r) { r('#e8434f', 0, FLOOR, W, H - FLOOR); r('#ffd24a', 0, FLOOR, W, 1); r('#ff8a3c', 0, FLOOR + 1, W, 2); for (let i = 0; i < W / 9; i++) { const X = hash(i + 4) * W, Y = FLOOR + 4 + hash(i + 44) * (H - FLOOR - 5); r('#5b1a35', X, Y, 5 + hash(i) * 9, 2); r('#ff8a3c', X, Y + 2, 5, 1); } }, live() { for (let i = 0; i < 5; i++) { const t = (time * .5 + i / 5) % 1; ctx.globalAlpha = 1 - t; rect('#ffd24a', hash(i + Math.floor(time * .5 + i / 5) * 7) * W, FLOOR + 2 - t * 16, 1, 2); ctx.globalAlpha = 1; } } },
  /* пуфик */
  p_melon: { slot: 'pouf', name: 'Арбузный', cost: 50, say: 'сижу на еде. прогресс', paint(r) { const [X, Y, w] = poufBox(r, '#f0434a', '#ff8a8f', '#4fae5b'); r('#eaf4f8', X + 1, Y + 6, w - 2, 1); for (let i = 5; i < w - 3; i += 6) r('#3a1c33', X + i, Y + 3 + i % 2, 1, 2); } },
  p_cheese: { slot: 'pouf', name: 'Сырный', cost: 80, say: 'мышь бы оценила', paint(r) { const [X, Y, w] = poufBox(r, '#ffd24a', '#fff2a8', '#e0a52c'); for (let i = 4; i < w - 5; i += 8) r('#d99a1c', X + i, Y + 3 + i % 3, 3, 2); } },
  p_toast: { slot: 'pouf', name: 'Тост с джемом', cost: 110, say: 'главное не упасть джемом вниз', paint(r) { const [X, Y, w] = poufBox(r, '#d9975a', '#f3dfb4', '#9b5a35'); r('#e8434f', X + 3, Y + 1, w - 6, 2); for (let i = 6; i < w - 5; i += 9) r('#e8434f', X + i, Y + 3, 3, 2 + i % 3); } },
  p_cloud: { slot: 'pouf', name: 'Облачный', cost: 140, say: 'я на нём ничего не вешу', paint(r) { const [X, Y, w] = poufBox(r, '#ffffff', '#ffffff', '#bcd4f2'); for (let i = 5; i < w; i += 9) { r('#dcecfb', X + i, Y + 4, 4, 1); r('#3a1c33', X + i + 3, Y, 1, 2); } } },
  p_throne: { slot: 'pouf', name: 'Королевский', cost: 250, say: 'подайте мне печенье', paint(r) { const [X, Y, w] = poufBox(r, '#b8203a', '#f0434a', '#d99a1c'); for (let i = 3; i < w - 2; i += 5) r('#ffd24a', X + i, Y + 6, 2, 2); r('#fff2a8', X + 1, Y + 7, w - 2, 1); } },
  /* абажур */
  l_pink: { slot: 'lamp', name: 'Розовый', cost: 40, say: 'лампа смутилась', shade: ['#ff93b8', '#ffd0de'] },
  l_mint: { slot: 'lamp', name: 'Мятный', cost: 40, say: 'свет со вкусом', shade: ['#6fd0a8', '#c8f5df'] },
  l_shroom: { slot: 'lamp', name: 'Мухомор', cost: 110, say: 'не ешь лампу. даже такую', shade: ['#e8434f', '#ff8a8f'], over(r, L) { for (const [a, b] of [[-6, 7], [1, 3], [5, 8], [-2, 9]]) r('#ffffff', L + a, FLOOR - 60 + b, 2, 2); } },
  l_moon: { slot: 'lamp', name: 'Лунный', cost: 160, say: 'маленькая луна. ручная', shade: ['#a7b4e8', '#eef1ff'], over(r, L) { r('#7d8bc9', L - 4, FLOOR - 54, 3, 2); r('#7d8bc9', L + 3, FLOOR - 52, 2, 2); r('#7d8bc9', L + 1, FLOOR - 57, 2, 1); } },
  /* коврик */
  r_rainbow: { slot: 'rug', name: 'Радуга', cost: 70, say: 'хожу по радуге', paint(r) { rugAt(r, (j, h, X, Y) => ['#e8434f', '#ff8a3c', '#ffd24a', '#4fae5b', '#3f78d6', '#8a5bd0', '#ffa0c0'].forEach((c, i) => { const a = h * (1 - i / 7); r(c, X - a, Y, a * 2, 1); })); } },
  r_egg: { slot: 'rug', name: 'Яичница', cost: 90, say: 'глазунья. тоже круглая', paint(r) { rugAt(r, (j, h, X, Y) => { r('#ffffff', X - h, Y, h * 2, 1); if (j > 0 && j < 6) { const a = h * .4; r('#ffd24a', X - a, Y, a * 2, 1); if (j === 2) r('#fff2a8', X - a * .6, Y, a * .5, 1); } }); } },
  r_slime: { slot: 'rug', name: 'Портрет хозяина', cost: 130, say: 'я стою на себе', paint(r) { rugAt(r, (j, h, X, Y) => { r('#ff8a3c', X - h, Y, h * 2, 1); if (j < 2) r('#ffbd59', X - h, Y, h, 1); if (j > 1 && j < 5) { r('#ffffff', X - 10, Y, 5, 1); r('#ffffff', X + 5, Y, 5, 1); if (j > 2) { r('#2b1024', X - 8, Y, 2, 1); r('#2b1024', X + 7, Y, 2, 1); } } if (j === 5) r('#5b1a35', X - 3, Y, 6, 1); }); } },
  /* картина: точка спереди, на стене над полкой */
  i_me: { slot: 'pic', name: 'Автопортрет', cost: 60, say: 'сходство поразительное', paint(r, X, Y) { frameAt(r, X, Y, 24, 18, '#d99a1c', '#8fd0f5'); discR(r, '#5b1a35', X, Y + 2, 7); discR(r, '#ff8a3c', X, Y + 2, 6); r('#ffffff', X - 4, Y - 1, 3, 4); r('#ffffff', X + 2, Y - 1, 3, 4); r('#2b1024', X - 3, Y, 1, 2); r('#2b1024', X + 3, Y, 1, 2); r('#5b1a35', X - 1, Y + 5, 3, 1); } },
  i_clock: { slot: 'pic', name: 'Настоящие часы', cost: 100, say: 'они идут. а я стою', paint(r, X, Y) { discR(r, '#3a1c33', X, Y, 11); discR(r, '#d9975a', X, Y, 10); discR(r, '#ffffff', X, Y, 8); for (let i = 0; i < 12; i++) r('#7e8798', X + Math.sin(i / 12 * TAU) * 7, Y - Math.cos(i / 12 * TAU) * 7, 1, 1); }, live(X, Y) { const d = new Date(), m = d.getMinutes() / 60, h = (d.getHours() % 12 + m) / 12, s = d.getSeconds() / 60, hand = (a, l, c) => cord(X, Y, X + Math.sin(a * TAU) * l, Y - Math.cos(a * TAU) * l, 0, c); hand(h, 4, '#3a1c33'); hand(m, 6, '#3a1c33'); hand(s, 6, '#e8434f'); } },
  i_sea: { slot: 'pic', name: 'Море с лодкой', cost: 90, say: 'лодка плывёт. честно', paint(r, X, Y) { frameAt(r, X, Y, 26, 18, '#ffffff', '#ffd9a0'); discR(r, '#ff8a3c', X + 5, Y - 1, 4); r('#3f78d6', X - 13, Y + 1, 26, 8); }, live(X, Y) { const q = X - 9 + (Math.sin(time * .25) + 1) * 8; rect('#3a1c33', q, Y - 5, 1, 6); rect('#ffffff', q + 1, Y - 5, 3, 4); rect('#9b5a35', q - 3, Y + 1, 7, 2); for (let i = 0; i < 4; i++) rect('#8fd0f5', X - 12 + (i * 7 + time * 3) % 22, Y + 4 + i % 2 * 2, 3, 1); } },
  i_cookie: { slot: 'pic', name: 'Розыск: печенье', cost: 80, say: 'оно всё ещё на свободе', paint(r, X, Y) { box(r, X - 9, Y - 12, 18, 24, '#f3dfb4'); r('#9b5a35', X - 6, Y - 10, 12, 2); discR(r, '#d9a066', X, Y - 1, 5); r('#7a4630', X - 2, Y - 3, 1, 1); r('#7a4630', X + 2, Y, 1, 1); r('#7a4630', X - 1, Y + 2, 1, 1); r('#9b5a35', X - 6, Y + 7, 12, 1); r('#9b5a35', X - 4, Y + 9, 8, 1); } },
  g_cat: { slot: 'pic', name: 'Ночной город', gift: 'roof', say: 'это Труба рисовала. лапой', paint(r, X, Y) { frameAt(r, X, Y, 28, 20, '#4a4258', '#2b2f66'); for (let i = 0; i < 6; i++) { const h = 6 + hash(i + 2) * 8 | 0; r('#1c1420', X - 14 + i * 5, Y + 10 - h, 4, h); r('#ffd24a', X - 13 + i * 5, Y + 12 - h, 1, 1); r('#ffd24a', X - 11 + i * 5, Y + 14 - h, 1, 1); } discR(r, '#fff6c8', X + 8, Y - 5, 2); r('#1c1420', X - 7, Y - 1, 4, 4); r('#1c1420', X - 7, Y - 3, 1, 2); r('#1c1420', X - 4, Y - 3, 1, 2); } },
  /* подоконник */
  s_cactus: { slot: 'sill', name: 'Кактус Гена', cost: 40, say: 'Гена колючий, но слушает', paint(r, X, Y) { box(r, X + 8, Y - 1, 7, 5, '#c0563f'); box(r, X + 9, Y - 10, 5, 8, '#4fae5b'); r('#4fae5b', X + 15, Y - 8, 2, 3); r('#ffa0c0', X + 10, Y - 12, 3, 2); r('#c3ec86', X + 10, Y - 8, 1, 5); } },
  s_candle: { slot: 'sill', name: 'Свечки', cost: 60, say: 'не дуй. пожалуйста', paint(r, X, Y) { for (const [a, h] of [[-14, 7], [-9, 4], [9, 6]]) box(r, X + a, Y + 4 - h, 3, h, '#fff2dd'); }, live(X, Y) { for (const [a, h] of [[-14, 7], [-9, 4], [9, 6]]) { rect('#ff8a3c', X + a, Y - h, 3, 3); rect('#ffd24a', X + a + 1, Y - h - (Math.sin(time * 9 + a) > 0 ? 2 : 1), 1, 4); } } },
  s_cat: { slot: 'sill', name: 'Кот, который машет', cost: 120, say: 'он всем машет. и мне машет', paint(r, X, Y) { box(r, X + 6, Y - 5, 9, 9, '#ffffff'); box(r, X + 6, Y - 11, 9, 7, '#ffffff'); r('#3a1c33', X + 6, Y - 13, 2, 2); r('#3a1c33', X + 13, Y - 13, 2, 2); r('#2b1024', X + 8, Y - 9, 1, 2); r('#2b1024', X + 12, Y - 9, 1, 2); r('#e8434f', X + 6, Y - 5, 9, 1); r('#ffd24a', X + 10, Y - 4, 2, 2); }, live(X, Y) { const u = Math.sin(time * 4) > 0 ? 0 : 3; rect('#3a1c33', X + 15, Y - 12 + u, 4, 6); rect('#ffffff', X + 16, Y - 11 + u, 2, 5); } },
  g_hog: { slot: 'sill', name: 'Грибы в ящике', gift: 'yard', say: 'Фыр сказал: поливать и хвалить', paint(r, X, Y) { box(r, X - 17, Y, 34, 4, '#7a4630'); for (const [a, h, c] of [[-13, 6, '#e8434f'], [-5, 4, '#d9975a'], [3, 7, '#e8434f'], [11, 5, '#8a5bd0']]) { r('#f3dfb4', X + a + 1, Y - h, 2, h); r('#3a1c33', X + a - 2, Y - h - 3, 8, 4); r(c, X + a - 1, Y - h - 2, 6, 2); r('#ffffff', X + a, Y - h - 2, 1, 1); } } },
  s_cup: { slot: 'sill', name: 'Кубок чемпиона', gift: 'cup', say: 'протёр кубок. собой', paint(r, X, Y) { box(r, X - 4, Y - 11, 9, 7, '#ffd24a'); r('#fff2a8', X - 3, Y - 10, 1, 5); r('#3a1c33', X - 7, Y - 10, 3, 4); r('#3a1c33', X + 5, Y - 10, 3, 4); r('#d99a1c', X, Y - 4, 1, 4); box(r, X - 3, Y + 1, 7, 3, '#9b5a35'); }, live(X, Y) { if (time % 3 < .3) { rect('#ffffff', X + 2, Y - 10, 3, 1); rect('#ffffff', X + 3, Y - 11, 1, 3); } } },
  /* под потолком */
  h_flags: { slot: 'hang', name: 'Флажки', cost: 50, say: 'праздник без повода', paint(r, X, Y) { const n = Math.ceil(W / 12); for (let i = 0; i <= W; i++) r('#3a1c33', i, Y - 5 + Math.sin(i / W * Math.PI * 3) ** 2 * 4, 1, 1); for (let i = 0; i < n; i++) { const q = 5 + i * 12, y = Y - 4 + Math.sin(q / W * Math.PI * 3) ** 2 * 4; for (let k = 0; k < 6; k++) r(rainbow[i % 6], q - 3 + k / 2, y + k, 6 - k, 1); } } },
  h_lights: { slot: 'hang', name: 'Гирлянда', cost: 110, say: 'моргает. я тоже', paint(r, X, Y) { for (let i = 0; i <= W; i++) r('#1d4030', i, Y - 5 + Math.sin(i / W * Math.PI * 4) ** 2 * 5, 1, 1); for (let i = 5, n = 0; i < W; i += 9, n++) r(rainbow[n % 6], i - 1, Y - 4 + Math.sin(i / W * Math.PI * 4) ** 2 * 5, 3, 3); }, live(X, Y) { for (let i = 5, n = 0; i < W; i += 9, n++) if ((n + Math.floor(time * 2)) % 3 === 0) { const y = Y - 4 + Math.sin(i / W * Math.PI * 4) ** 2 * 5; ctx.globalAlpha = .3; disc(rainbow[n % 6], i, y + 1, 4); ctx.globalAlpha = 1; rect('#ffffff', i - 1, y, 3, 3); } } },
  h_disco: { slot: 'hang', name: 'Диско-шар', cost: 240, say: 'если что, я танцевал один', paint(r, X, Y) { const q = Math.round(W * .54); r('#3a1c33', q, 0, 1, Y); discR(r, '#3a1c33', q, Y + 4, 7); discR(r, '#c9d3de', q, Y + 4, 6); for (let j = -5; j < 6; j += 2) for (let i = -5; i < 6; i += 2) if (i * i + j * j < 30) r((i + j) % 4 ? '#7e8798' : '#ffffff', q + i, Y + 4 + j, 1, 1); }, live(X, Y) { const q = Math.round(W * .54); for (let i = 0; i < 9; i++) { const a = time * .5 + i * .7, x0 = q + Math.sin(a) * W * .5, y0 = Y + 30 + Math.cos(a * 1.3 + i) * 26 + i * 4; ctx.globalAlpha = .35; rect(rainbow[i % 6], x0, y0, 5, 3); ctx.globalAlpha = 1; } if (time * 3 % 2 < 1) rect('#ffffff', q - 3, Y + 1, 2, 2); } },
  g_ufo: { slot: 'hang', name: 'Тарелка на верёвочке', gift: 'space', say: 'Пых сказал, это игрушечная', paint(r, X, Y) { const q = Math.round(W * .54); r('#3a1c33', q, 0, 1, Y); }, live(X, Y) { const q = Math.round(W * .54); spr('ufo', q + Math.sin(time * 1.2) * 2, Y + 4, Math.sin(time * 1.2) * .12); } },
  /* угол у лампы */
  c_palm: { slot: 'corner', name: 'Пальма', cost: 70, say: 'тень! личная', paint(r, X, Y) { box(r, X - 5, Y - 9, 11, 9, '#c0563f'); r('#e08a6b', X - 5, Y - 9, 11, 2); for (let i = 0; i < 16; i++) r('#9b5a35', X + Math.sin(i * .15) * 2, Y - 10 - i, 2, 1); for (const [a, l] of [[-2.7, 12], [-2.1, 10], [-1.2, 10], [-.5, 12], [.1, 9], [3, 9]]) for (let k = 0; k < l; k++) { r('#1d4030', X + Math.cos(a) * k, Y - 26 + Math.sin(a) * k + k * k * .06, 3, 3); } for (const [a, l] of [[-2.7, 12], [-2.1, 10], [-1.2, 10], [-.5, 12], [.1, 9], [3, 9]]) for (let k = 0; k < l; k++) r(k % 3 ? '#4fae5b' : '#74c95c', X + Math.cos(a) * k, Y - 26 + Math.sin(a) * k + k * k * .06, 2, 2); } },
  c_books: { slot: 'corner', name: 'Книжный шкаф', cost: 130, say: 'прочитал все корешки', paint(r, X, Y) { box(r, X - 11, Y - 36, 22, 35, '#9b5a35'); for (let j = 0; j < 3; j++) { r('#5a3222', X - 9, Y - 34 + j * 11, 18, 9); for (let i = 0, q = 0; q < 16; i++) { const w = 2 + (hash(i + j * 9) * 2 | 0), h = 6 + hash(i * 3 + j) * 3 | 0; r(rainbow[(i + j * 2) % 6], X - 9 + q, Y - 25 + j * 11 - h, w, h); q += w + (hash(i + j) < .2 ? 2 : 0); } } } },
  c_fish: { slot: 'corner', name: 'Аквариум', cost: 200, say: 'они тоже круглые и мокрые', paint(r, X, Y) { box(r, X - 11, Y - 9, 22, 9, '#7a4630'); r('#9b5a35', X - 11, Y - 9, 22, 2); box(r, X - 13, Y - 29, 26, 19, '#6cb0f0'); r('#c0e6ff', X - 13, Y - 29, 26, 2); r('#f3dfb4', X - 13, Y - 13, 26, 3); r('#4fae5b', X - 9, Y - 20, 1, 7); r('#4fae5b', X - 7, Y - 17, 1, 4); r('#4fae5b', X + 9, Y - 19, 1, 6); }, live(X, Y) { for (let i = 0; i < 3; i++) { const a = time * (.5 + i * .17) + i * 2, x0 = X + Math.sin(a) * 9, d = Math.cos(a) > 0 ? 1 : -1, y0 = Y - 25 + i * 4, c = ['#ff8a3c', '#ffd24a', '#ffa0c0'][i]; rect(c, x0 - 2, y0, 4, 2); rect(c, x0 - d * 3, y0 - 1, 1, 4); rect('#2b1024', x0 + d, y0, 1, 1); } const t = time * .6 % 1; rect('#ffffff', X + 5, Y - 14 - t * 13, 1, 1); } },
  c_tv: { slot: 'corner', name: 'Телевизор', cost: 260, say: 'там показывают лампу. девятый сезон', paint(r, X, Y) { box(r, X - 9, Y - 8, 18, 8, '#7a4630'); box(r, X - 12, Y - 26, 24, 17, '#4a4258'); r('#1c1420', X - 10, Y - 24, 17, 13); r('#ffd24a', X + 9, Y - 22, 2, 2); r('#e8434f', X + 9, Y - 18, 2, 2); for (let i = 0; i < 6; i++) { r('#3a1c33', X - 1 - i, Y - 27 - i, 1, 1); r('#3a1c33', X + 1 + i, Y - 27 - i, 1, 1); } }, live(X, Y) { const k = Math.floor(time / 3) % 4, x0 = X - 10, y0 = Y - 24; if (time % 3 < .2) { for (let i = 0; i < 40; i++) rect(Math.random() < .5 ? '#ffffff' : '#4a4258', x0 + Math.random() * 16, y0 + Math.random() * 12, 1, 1); return; } if (k === 0) { rect('#6cb0f0', x0, y0, 17, 13); rect('#4fae5b', x0, y0 + 9, 17, 4); rect('#ff8a3c', x0 + 3 + time * 4 % 10, y0 + 5 - Math.abs(Math.sin(time * 6)) * 3, 4, 4); } else if (k === 1) { rainbow.forEach((c, i) => rect(c, x0 + i * 3, y0, 3, 13)); } else if (k === 2) { rect('#2b2f66', x0, y0, 17, 13); rect('#ffd24a', x0 + 5, y0 + 3, 7, 4); rect('#c9d3de', x0 + 8, y0 + 7, 1, 5); } else { rect('#fff2a8', x0, y0, 17, 13); rect('#d9975a', x0 + 5, y0 + 3, 7, 7); rect('#7a4630', x0 + 7 + Math.sin(time * 5) * 1.5, y0 + 5, 2, 2); } } },
  c_fire: { slot: 'corner', name: 'Камин', cost: 320, say: 'трещит. рассказывает что-то', paint(r, X, Y) { box(r, X - 13, Y - 27, 26, 27, '#b8685b'); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) r('#9c5148', X - 13 + i * 8 - (j % 2) * 3, Y - 23 + j * 4, 1, 3); box(r, X - 15, Y - 31, 30, 4, '#eaf4f8'); r('#1c1420', X - 8, Y - 16, 16, 16); r('#7a4630', X - 6, Y - 3, 12, 2); }, live(X, Y) { for (let i = 0; i < 6; i++) { const h = 5 + Math.sin(time * 9 + i * 2) * 3 + (i % 2) * 2; rect('#ff8a3c', X - 6 + i * 2, Y - 3 - h, 2, h); rect('#ffd24a', X - 6 + i * 2, Y - 3 - h * .5, 2, h * .5); } ctx.globalAlpha = .12 + Math.sin(time * 8) * .03; disc('#ff8a3c', X, Y - 6, 22); ctx.globalAlpha = 1; } },
};
const decoOf = k => DECOR[mem.eco.set[k]], FRONTS = ['pic', 'sill', 'hang', 'corner'];
const decoAt = k => PLACE_OF[k] ? outAt(k) : ({ pic: spotOf('pic').map(Math.round), sill: [Math.round(room.win.x + 22), room.win.y + room.win.h], hang: [Math.round(W / 2), room.win.y - 5], corner: [Math.round(room.lampX - 27), FLOOR] })[k];
PLACES.room.live = () => { for (const k of ['wall', 'floor', ...FRONTS]) { const d = decoOf(k); if (d && d.live) d.live(...(decoAt(k) || [])); } };

/* ── Окно: лавка и турнир ── */
const shopDlg = document.getElementById('shop'), bulkBtn = document.getElementById('bulkBtn'), sEl = id => document.getElementById(id); let shopTab = 'Buy', shopSlot = 'wall', bulkShown = -1;
function shopPic(slot, id) {
  const c = document.createElement('canvas'), e = mem.eco.set, was = room.place, lamp = room.lamp; c.width = 62; c.height = 42; if (BODY_SLOTS.includes(slot)) return wearPic(c, slot, id); let [X, Y] = spotOf(slot); if (slot.endsWith('Land')) Y -= 14;
  mem.eco.set = { ...e, [slot]: id }; room.place = PLACE_OF[slot] || 'room'; room.lamp = true; paintRoom('day'); const main = ctx, d = DECOR[id];
  if (d && d.live) { ctx = bg.getContext('2d'); try { d.live(...(decoAt(slot) || [])); } finally { ctx.globalAlpha = 1; ctx = main; } }
  c.getContext('2d').drawImage(bg, -clamp(Math.round(X - 31), 0, W - 62), -clamp(Math.round(Y - 21), 0, H - 42)); mem.eco.set = e; room.place = was; room.lamp = lamp; bgKey = ''; return c;
}
const giver = g => g === 'cup' ? 'за победу в турнире' : `подарит ${PALS2[g].name}`;
function card(slot, id) {
  const d = DECOR[id], own = !id || mem.eco.own.includes(id), on = slot === 'hats' ? opts.hat === (id ? d.wear : '') : slot === 'skin' ? id ? opts.color === d.wear : !SKINS[opts.color] : (mem.eco.set[slot] || '') === (id || ''), body2 = BODY_SLOTS.includes(slot), far = !!id && !own && PLACE_OF[slot] && !placeOpen(PLACE_OF[slot]), b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('small'), miss = own || d.gift ? 0 : far ? 1 : d.cost - bulks();
  b.type = 'button'; b.className = on ? 'here' : own ? 'own' : d.gift || miss > 0 ? 'shut' : ''; b.disabled = on || !own && (!!d.gift || miss > 0); b.dataset.id = id || ''; n.textContent = id ? d.name : slot === 'hats' || slot === 'chats' ? 'Без шапки' : slot === 'skin' || slot === 'cskin' ? 'Обычный цвет' : slot === 'pet' ? 'Никого' : PLACE_OF[slot] ? 'Пусто' : 'Как было';
  s.textContent = on ? slot === 'pet' ? id ? 'живёт тут' : 'сейчас так' : body2 ? 'на нём' : 'стоит сейчас' : own ? slot === 'pet' ? id ? 'позвать' : 'отпустить погулять' : body2 ? 'надеть' : 'поставить' : far ? 'сначала собери корабль' : d.gift ? giver(d.gift) : miss > 0 ? `${d.cost}, не хватает ${miss}` : `купить за ${d.cost}`; b.append(shopPic(slot, id), n, s); b.addEventListener('click', () => { buy(slot, id); }); return b;
}
function buy(slot, id) {
  const d = DECOR[id], e = mem.eco;
  if (id && !e.own.includes(id)) { if (d.gift || bulks() < d.cost || PLACE_OF[slot] && !placeOpen(PLACE_OF[slot])) return; e.spent += d.cost; e.own.push(id); sfx(700, .1, 'square', .08, 1200); setTimeout(() => sfx(1320, .2, 'triangle', .12), 90); feat('buy'); } else sfx(480, .08, 'triangle', .1);
  if (slot === 'hats' || slot === 'skin') putOn(slot, id); else if (id) { e.set[slot] = id; if (slot === 'pet') { pet1 = null; speak(DECOR[id].say, 2.6); } else if (WARE_OF[slot]) dressClone(slot, id); else lookNew = slot; } else delete e.set[slot]; if (ROOM_SLOTS.every(k => e.set[k])) feat('furnished'); bgKey = ''; remember(); checkAch(); fillShop(); const f = shopDlg.querySelector(`[data-id="${id || ''}"]`); if (f) (f.disabled ? sEl('shopSlot') : f).focus();
}
function giftDecor(id, who) { if (mem.eco.own.includes(id)) return; mem.eco.own.push(id); remember(); toast(`${who}: ${DECOR[id].name}. Ищи в лавке`, null, 'heart'); }
function fillShop() {
  for (const t of ['Buy', 'Day', 'Cup']) { const on = t === shopTab; sEl('shop' + t).setAttribute('aria-selected', String(on)); sEl('shopPane' + t).hidden = !on; }
  sEl('bulkOut').textContent = `${bulks()} ${bulkWord(bulks())}`;
  if (shopTab === 'Buy') {
    const s = sEl('shopSlot'), list = k => WARES[k] ? Object.keys(WARES[k].list) : Object.keys(DECOR).filter(id => DECOR[id].slot === (WARE_OF[k] || k)); if (!s.options.length) for (const [name, ks] of RACKS) { const g = document.createElement('optgroup'); g.label = name; for (const k of ks) g.append(new Option('', k)); s.append(g); }
    [...s.options].forEach(o => { o.textContent = WARES[o.value] ? WARES[o.value].label() : `${SLOTS[o.value]}  ${list(o.value).filter(id => mem.eco.own.includes(id)).length}/${list(o.value).length}`; }); s.value = shopSlot; sEl('shopList').replaceChildren(...WARES[shopSlot] ? list(shopSlot).map(id => wareCard(shopSlot, id)) : ['', ...list(shopSlot)].map(id => card(shopSlot, id)));
  } else if (shopTab === 'Day') fillDay(); else {
    sEl('cupWins').textContent = mem.eco.cups ? `Выиграно турниров: ${mem.eco.cups}` : 'Кубок пока ничей'; sEl('cupWho').textContent = `Соперники: ${cupRivals().map(r => r.name).join(', ')}. Три случайные мини-игры, за место дают очки.`; sEl('matchGo').disabled = sEl('cloneChess').disabled = !real(); sEl('matchHint').textContent = real() ? 'Слайм играет сам и может проиграть. В мяче можно помочь: нажми, когда мяч подлетает к нему.' : 'Нужен клон. Его делает клонирователь.';
    sEl('palList').replaceChildren(...Object.entries(PALS2).map(([k, p]) => { const li = document.createElement('li'), m = palMem(k); li.textContent = `${p.name}, ${PLACES[k].name.toLowerCase()}: ${m.love ? '♥'.repeat(Math.min(8, m.love)) : 'ещё не дружите'}`; return li; }));
  }
}
function openShop(tab = shopTab) { if (gameOn || cup) return; shopTab = tab; fillShop(); shopDlg.showModal(); sEl('shopClose').focus(); }
bulkBtn.addEventListener('click', () => { wakeAudio(); openShop(); }); sEl('shopBuy').addEventListener('click', () => { shopTab = 'Buy'; fillShop(); }); sEl('shopCup').addEventListener('click', () => { shopTab = 'Cup'; fillShop(); }); sEl('shopDay').addEventListener('click', () => { shopTab = 'Day'; fillShop(); });
sEl('shopSlot').addEventListener('change', e => { shopSlot = e.target.value; fillShop(); }); sEl('shopClose').addEventListener('click', () => shopDlg.close()); shopDlg.addEventListener('click', e => { if (e.target === shopDlg) shopDlg.close(); });
sEl('cupGo').addEventListener('click', () => { shopDlg.close(); startCup(); }); sEl('matchGo').addEventListener('click', () => { shopDlg.close(); startMatch(); }); sEl('cloneChess').addEventListener('click', () => { shopDlg.close(); if (real() && !gameOn && !cup) { setAct(null); playRef('dChess'); } });
{ const c = document.createElement('canvas'), s = SPR.bulk; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); c.setAttribute('aria-hidden', 'true'); bulkBtn.prepend(c); }
function stepShop() {
  if (cup && act !== cup.act) cup = null; stepDay(); const n = bulks(); if (n === bulkShown) return;
  bulkShown = bulkShown < 0 || shopDlg.open || n < bulkShown ? n : bulkShown + Math.ceil((n - bulkShown) / 12); sEl('bulkN').textContent = bulkShown; bulkBtn.setAttribute('aria-label', `Лавка, задания и турнир. У тебя ${n} ${bulkWord(n)}`);
}

/* Он замечает обновки и ходит на них смотреть */
let lookNew = '';
function* admire() {
  const k = lookNew && decoOf(lookNew) && isHere(lookNew) ? lookNew : pick(hereSet()), d = decoOf(k); if (k === lookNew) lookNew = ''; if (!d) return; const [X, Y] = spotOf(k), p = { x: X, y: Y };
  yield* goTo(clamp(X + (X > W / 2 ? -20 : 20), 20, W - 20), 12, 6); facing({ x: X, y: Y, r: 0 }); lookAt(p); ctl.eyes = 'wide'; yield* wait(1); yield* tell(d.say, 2.2); ctl.eyes = 'happy'; emote(k === 'hang' || k.endsWith('Sky') ? 'star' : 'heart', 2); feel({ joy: .08, bore: -.2 }); if (d.id === 'h_disco' || k === 'hang') for (let i = 0; i < 4; i++) { push(i % 2 ? 40 : -40, -45); yield* wait(.35); } yield* wait(.7);
}

/* ── Турнир: три игры, очки за место ── */
let cup = null, lastRun = null;
const cupRivals = () => { const c = real(), all = Object.values(PALS2).map(p => ({ name: p.name, k: p.k })); return c ? [{ name: c.name, k: .95 }, ...all.slice(0, 2)] : all; };
const rivalNow = G => { const g = GAMES[G.id], u = Math.min(1, G.age / (g.T || 25)), r = cup.rivals.reduce((a, b) => b.aim > a.aim ? b : a); return `${r.name} ${Math.floor(r.aim * u)}${g.unit || ''}`; };
function* cupRun() {
  const ids = Object.keys(GAMES).sort(() => Math.random() - .5).slice(0, 3), me = { name: 'Вы со слаймом', pts: 0 }; cup = { act, rivals: cupRivals().map(r => ({ ...r, pts: 0, aim: 0 })) }; const C = cup;
  cap('ТУРНИР\nтри игры, очки за место', 'plate'); fanfare(); yield* wait(2); cap();
  for (let i = 0; i < 3; i++) {
    const id = ids[i], g = GAMES[id]; cup = C; C.rivals.forEach(r => { r.aim = Math.max(1, Math.round(Math.min(g.unit === '%' ? 100 : 1e9, g.need[1] * r.k * rand(.45, 1.2)))); }); if (held) removeItem(held);
    cap(`Раунд ${i + 1} из 3`, 'huge'); sfx(520, .15, 'square', .1); yield* wait(1); cap(); lastRun = null; yield* gameRun(id); if (held) removeItem(held);
    if (C.quit || !lastRun) { cap('турнир прерван', 'sub'); yield* wait(1.4); cap(); cup = null; return; }
    me.aim = lastRun.s; const all = [me, ...C.rivals], n = all.length; all.forEach(p => { p.pts += n - 1 - all.filter(q => q !== p && q.aim > p.aim).length; });
    cap([...all].sort((a, b) => b.pts - a.pts || b.aim - a.aim).map(p => `${p.name}: ${p.aim}${g.unit || ''}, очков ${p.pts}`).join('\n'), 'plate'); yield* wait(3.4); cap();
  }
  const place = 1 + C.rivals.filter(r => r.pts > me.pts).length; cup = null; cap(place === 1 ? 'КУБОК НАШ!' : `${place}-е место`, place === 1 ? 'good' : ''); ctl.eyes = place < 3 ? 'happy' : 'open';
  if (place === 1) { mem.eco.cups++; feat('cup1'); if (mem.eco.cups >= 5) feat('cup5'); giftDecor('s_cup', 'Приз'); fanfare(); front(() => spr('cup', body.cx, body.top - 10, Math.sin(time * 5) * .1, 1, 1.4)); for (let i = 0; i < 4; i++) firework(rand(20, W - 20), rand(24, FLOOR * .5)); } else fanfare(false);
  dayDid('cup'); earn([60, 30, 15, 5][place - 1]); speak(place === 1 ? 'мы! лучшие! в комнате!' : place === 2 ? 'серебро тоже блестит' : 'зато я самый круглый', 2.4); yield* wait(3); cap();
}
function startCup() { if (gameOn || cup || ptr.held || ptr.item) return; setAct(null); setAct(cupRun(), 'участвует в турнире', 'ref'); refNow = ''; }

/* ── Слайм против клона: мяч через сетку ── */
let matchT = 90;
function* matchRun() {
  const c = real(); if (!c) return; matchT = 200; c.lock = act; const X1 = W * .24, X2 = W * .78, b = { x: W * .24, y: FLOOR - 26, r: 0 }, sc = [0, 0]; let tapped = -99, lastTap = -99, hot = false; lead(c, X2); c.dir = -1; yield* at(X1); dir = 1; ctl.arms = true; hold(12, -12); lookAt(b);
  rear(() => { rect('#3a1c33', W / 2 - 1, FLOOR - 26, 2, 26); for (let j = 0; j < 14; j += 3) rect('#ffffff', W / 2 - 4, FLOOR - 25 + j, 8, 1); }); front(() => { if (hot) { ctx.globalAlpha = .5; ring(b.x, b.y, 9, 26).forEach(([p, q]) => rect('#ffffff', p, q, 1, 1)); ctx.globalAlpha = 1; } spr('ball', b.x, b.y, b.r); }); ctl.tap = () => { if (ago(lastTap) > .7) tapped = time; lastTap = Math.max(time, .01); };
  speak('до трёх! я сам. но помощь приму', 2); yield* wait(1.6); yield* reply(c, 'готовь платок', 1.1); let side = Math.random() < .5 ? 0 : 1, smash = false;
  while (Math.max(...sc) < 3) {
    cap(`${sc[0]} : ${sc[1]}`, 'sub'); b.x = side ? X2 : X1; b.y = FLOOR - 30; yield* wait(.7);
    for (;;) {
      const x0 = b.x, x1 = side ? X1 : X2, T = smash ? .75 : rand(1, 1.3), h = smash ? 26 : rand(34, 52), y0 = b.y; if (side) { c.sq = -.25; } else { hold(20, -18); push(20, -70); } sfx(side ? 420 : 320, .08, 'triangle', .14, 640);
      yield* during(T, u => { b.x = x0 + (x1 - x0) * u; b.y = y0 + (FLOOR - 28 - y0) * u - Math.sin(u * Math.PI) * h; b.r += dT * 8; hot = !!side && u > .62; if (u > .5) hold(12, -12); }); hot = false; const near = ago(tapped) < T * .34, toMe = !!side; side = 1 - side;
      const lost = toMe ? !near && Math.random() < (lastTap < 0 ? .16 : .3) : Math.random() < (smash ? .5 : .16); smash = toMe && near; if (smash) { tag('чётко!', b.x, b.y - 12, { cls: 'num', life: .6, vy: -16 }); puff(b.x, b.y, 6, { icon: 'star', v: 60, life: .4 }); }
      if (lost) { sc[toMe ? 1 : 0]++; const bx = b.x, d = toMe ? -1 : 1; if (toMe) face.squint = .4; else { c.eyes = 'closed'; c.sq = .3; } sfx(150, .15, 'sine', .15, 70); yield* during(.5, u => { b.x = bx + d * 16 * u; b.y = FLOOR - 28 + 23 * u * u; }); cap(`${sc[0]} : ${sc[1]}`, 'sub'); if (toMe) { c.eyes = 'happy'; speak(pick(['солнце в глаза', 'мяч неправильный', 'это была разведка']), 1.3); } else { ctl.eyes = 'happy'; yield* reply(c, pick(['я поскользнулся', 'не считается', 'сетка мешает']), 1.2); } yield* wait(.6); ctl.eyes = null; c.eyes = 'open'; break; }
    }
  }
  cap(); ctl.tap = null; feat('match'); feat(sc[0] > sc[1] ? 'cwin:ball' : 'close:ball'); if (sc[0] > sc[1]) { ctl.eyes = 'happy'; ctl.mouth = 'big'; fanfare(); earn(8); yield* tell('я победил себя!', 1.6); yield* reply(c, 'реванш. завтра', 1.3); } else { c.eyes = 'happy'; yield* reply(c, 'кто тут копия, а?', 1.5); earn(2); yield* tell('проиграл себе. сам себе и рад', 1.7); } feel({ bore: -.5, joy: .1 });
}
function startMatch() { if (gameOn || cup || !real() || ptr.held || ptr.item) return; setAct(null); setAct(matchRun(), 'играет с клоном', 'ref'); refNow = ''; }
