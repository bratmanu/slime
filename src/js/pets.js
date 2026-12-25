'use strict';
/* Питомец из лавки: ходит за слаймом, спит, ест то, что ему поднесли */
SLOTS.pet = 'Питомец'; RACKS[1][1].push('pet'); SLOTS.chats = 'Шапка клона'; SLOTS.cskin = 'Раскраска клона'; RACKS.splice(2, 0, ['Клон', ['chats', 'cskin']]);
const PET_FOOD = ['cookie', 'melon', 'ice', 'cake', 'cookieman', 'chili', 'shroom', 'candles'];
/* draw(X, Y, d, s): Y это пол, d куда смотрит, s: {t, run, nap, blink} */
Object.assign(DECOR, {
  t_sock: { slot: 'pet', name: 'Живой носок', cost: 120, spd: 46, say: 'он потерялся из стирки. теперь он мой', yes: ['шурх!', 'шур-шур'], draw(X, Y, d, s) {
    const u = s.run ? Math.abs(Math.sin(s.t * 9)) * 3 : 0, h = s.nap ? 4 : 9 + u; rect('#3a1c33', X - 4, Y - h - 1, 8, h + 1); rect('#3a1c33', X - 5 + (d > 0 ? 0 : -3), Y - 5, 13, 5); rect('#ffffff', X - 3, Y - h, 6, h - 1); rect('#ffffff', X - 4 + (d > 0 ? 0 : -3), Y - 4, 11, 3); for (let i = 1; i < h - 3; i += 4) rect('#e8434f', X - 3, Y - h + i, 6, 2); const x = d > 0 ? X + 5 : X - 6; if (s.nap || s.blink) rect('#2b1024', x - 1, Y - 3, 2, 1); else rect('#2b1024', x, Y - 4, 1, 2); } },
  t_snail: { slot: 'pet', name: 'Улитка Тур', cost: 180, spd: 26, say: 'она быстрая. внутри', yes: ['...', 'пфф'], draw(X, Y, d, s) {
    const w = s.run ? Math.round(Math.sin(s.t * 6)) : 0; rect('#3a1c33', X - 8 - w, Y - 4, 17 + w, 4); rect('#c3ec86', X - 7 - w, Y - 3, 15 + w, 2); disc('#3a1c33', X - d * 2, Y - 7, 6); disc('#d9975a', X - d * 2, Y - 7, 5); disc('#9b5a35', X - d * 2, Y - 7, 3); disc('#f3dfb4', X - d * 2, Y - 7, 1); if (s.nap) return; const x = X + d * 6; rect('#3a1c33', x - 1, Y - 9, 4, 7); rect('#c3ec86', x, Y - 8, 2, 6); for (const a of [0, 2]) { rect('#3a1c33', x + a - 1, Y - 12, 1, 4); if (!s.blink) rect('#ffffff', x + a - 1, Y - 13, 1, 2); } } },
  t_drop: { slot: 'pet', name: 'Капелька', cost: 260, spd: 52, say: 'моя уменьшенная версия. без долгов', yes: ['бу!', 'буль!'], draw(X, Y, d, s) {
    const u = s.run ? Math.abs(Math.sin(s.t * 8)) : 0; blob({ x: X, y: Y - u * 5, r: 6, sq: s.nap ? .3 : s.run ? .12 - u * .25 : Math.sin(s.t * 3) * .05, pal: 'blue', eyes: s.nap || s.blink ? 'closed' : 'open', mouth: 'smile', look: { x: X + d * 40, y: Y - 6 } }); } },
  t_ember: { slot: 'pet', name: 'Уголёк', cost: 420, spd: 40, say: 'тёплый. спим у него', yes: ['фырк!', 'пых!'], draw(X, Y, d, s) {
    const n = s.nap ? 2 : 6; for (let i = -3; i <= 3; i++) { const h = Math.max(1, n - Math.abs(i) + Math.sin(s.t * 11 + i * 2) * 2); rect('#ff8a3c', X + i, Y - 10 - h, 1, h + 2); if (Math.abs(i) < 2) rect('#ffd24a', X + i, Y - 9 - h * .5, 1, h * .5 + 1); } disc('#3a1c33', X, Y - 6, 6); disc('#4a4258', X, Y - 6, 5); rect('#ff8a3c', X - 4, Y - 3, 2, 1); rect('#ff8a3c', X + 2, Y - 9, 2, 1); for (const a of [-2, 2]) if (s.nap || s.blink) rect('#ffd24a', X + a + d - 1, Y - 6, 2, 1); else rect('#ffd24a', X + a + d - 1, Y - 8, 2, 3); const k = s.run && s.t * 8 % 2 < 1; rect('#3a1c33', X - 3, Y - 1, 2, k ? 1 : 2); rect('#3a1c33', X + 2, Y - 1, 2, k ? 2 : 1); } },
});
const petOf = () => DECOR[mem.eco.set.pet]; let pet1 = null, petFull = 0;
const petShown = () => petOf() && !gameOn && !cup && actKind !== 'ref' && !ctl.hidden;
function petHere() { if (!petShown()) { pet1 = null; return null; } if (!pet1) pet1 = { x: clamp(body.cx - dir * 26, 10, W - 10), hop: 0, vy: 0, d: dir, t: 0, still: 0, blink: 2, run: false, nap: false, go: null }; return pet1; }
const petAt = (X, Y) => { const p = petHere(); return p && Math.hypot(p.x - X, FLOOR - 7 - p.hop - Y) < 11 ? p : null; };
function petJoy(p, n = 1) { p.still = 0; p.nap = false; p.vy = 95; for (let i = 0; i < n; i++) emoteAt({ x: p.x, y: FLOOR - p.hop, r: 6 }, 'heart'); sfx(720, .09, 'triangle', .1, 1100); }
function petTap(p) { petJoy(p); tag(pick(petOf().yes), p.x, FLOOR - 24, { cls: 'foe', life: 1.1, keep: true }); feat('petHi'); }
function petFeed(p) { petFull = time + 25; mem.eco.fed++; remember(); petJoy(p, 3); noise(.12, .18, 1400); if (mem.eco.fed >= 10) feat('petFed'); feel({ joy: .06 }); }
function stepPet(dt) {
  const p = petHere(); if (!p) return; p.t += dt; if ((p.blink -= dt) < -.12) p.blink = rand(2, 5);
  p.vy -= 420 * dt; p.hop += p.vy * dt; if (p.hop < 0) { p.hop = 0; p.vy = 0; }
  const near = clamp(body.cx + (p.x < body.cx ? -26 : 26), 10, W - 10), aim = p.go ?? near, gap = aim - p.x, was = p.run; p.run = Math.abs(gap) > (was ? 3 : 16); if (p.run) { p.nap = false; p.still = 0; p.d = Math.sign(gap); p.x += clamp(gap, -petOf().spd * dt, petOf().spd * dt); } else { p.still += dt; p.d = Math.sign(body.cx - p.x) || 1; if (p.still > 9) p.nap = true; }
  if (time > petFull) for (const it of [...items]) if (it.state === 'loose' && PET_FOOD.includes(it.id) && Math.hypot(it.x - p.x, it.y - FLOOR + 7) < it.r + 9) { removeItem(it, true); petFeed(p); break; }
}
function drawPet() { const p = petHere(); if (!p) return; const X = Math.round(p.x), Y = Math.round(FLOOR - p.hop); shadow(p.x, 6, Y); petOf().draw(X, Y, p.d, { t: p.t, run: p.run, nap: p.nap, blink: p.blink < 0 }); if (p.nap && time % 3 < 1.2) rect('#ffffff', X + 7, Y - 16 - time % 3 * 4, 2, 2); }
/* Чем они заняты вдвоём */
function* petPlay() {
  const p = petHere(); if (!p) return; yield* goTo(clamp(p.x + (p.x > W / 2 ? -28 : 28), 20, W - 20), 10, 6); if (pet1 !== p) return; faceTo(p.x); ctl.eyes = 'happy';
  if (time > petFull && Math.random() < .6) { const c = { x: body.cx, y: body.cy, k: 0 }; front(() => { if (c.k < 1) spr('cookie', c.x, c.y, c.k * 6, 1, .6); }); ctl.arms = true; hold(16, -8); yield* tell('кушать подано', 1.1); const x0 = body.cx + dir * 14; yield* during(.6, u => { c.k = u; c.x = x0 + (p.x - x0) * u; c.y = body.cy + (FLOOR - 7 - body.cy) * u - Math.sin(u * Math.PI) * 18; }); c.k = 1; if (pet1 === p) petFeed(p); yield* wait(.8); yield* tell(pick(['весь в меня', 'он ест! он умеет!', 'а мне оставил?']), 1.5); }
  else { for (let i = 0; i < 3; i++) { push(0, -85); if (pet1 === p) petJoy(p); yield* wait(.55); } yield* tell(pick(['кто хороший? ты хороший', 'он меня понимает', 'мы команда']), 1.6); }
  feel({ joy: .1, bore: -.3 }); emote('heart', 2);
}
/* Прогулка с питомцем: туда и обратно */
function* petWalk() { const p = petHere(); if (!p) return; const d = body.cx < W / 2 ? 1 : -1; yield* tell('гулять!', 1); for (const s of [d, -d]) { yield* goTo(s > 0 ? W - 24 : 24, 8, 6); yield* till(6, () => pet1 !== p || Math.abs(p.x - body.cx) < 34); } yield* tell('нагулялись. три шага туда, три обратно', 1.7); feat('petWalk'); feel({ joy: .1, bore: -.3, energy: -.03 }); }
