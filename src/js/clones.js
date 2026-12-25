'use strict';
/* Клоны. Живут сами: прыгают, глазеют на курсор, а когда слайм занят вещью, повторяют за ним с опозданием.
   Их можно таскать, кидать, тыкать, а если уронить на слайма, они сольются обратно. */
const clones = [], MAXC = 1, trail = []; let cloneN = 0;
const CLONE_PALS = ['pink', 'green', 'blue', 'gold', 'violet', 'orange'];
const cloneAt = (X, Y) => [...clones].reverse().find(c => Math.hypot(c.x - X, c.y - c.r - Y) < c.r + 2);
function addClone(X = body.cx, Y = body.bottom, v, tmp = false) {   // tmp: двойник на одну сцену
  if (!tmp && clones.some(c => !c.tmp)) return null;
  const used = clones.map(c => c.pal), c = { x: clamp(X, 12, W - 12), y: Math.min(Y, FLOOR), r: 10, vx: v ?? rand(-90, 90), vy: -rand(110, 160), sq: 0, pal: CLONE_PALS.find(p => p !== opts.color && !used.includes(p)) || 'green', wait: rand(.5, 1.5), blink: rand(1, 4), lag: 12 + clones.length * 9, eyes: 'open', mouth: 'smile', talk: 0, dir: 1, n: ++cloneN, tmp, own: null, love: .6, sayT: rand(4, 9), act: 0 };
  if (!tmp) { c.char = pick(Object.keys(CHARS)); c.name = pick(CLONE_NAMES.filter(n => n !== opts.name)); }
  clones.push(c); sfx(300, .15, 'triangle', .14, 800); poof(c.x, c.y - 8, 8, [PALS[c.pal][3], '#ffffff']); if (!tmp) feat('clone1'); if (clones.length > 3) feat('clone4'); return c;
}
function mergeClone(c, quiet) {
  const i = clones.indexOf(c); if (i < 0) return; clones.splice(i, 1); if (c.tag) untag(c.tag); if (c.own && !(swallowed && swallowed.c === c)) { const o = makeItem(c.own, c.x, c.y - 14); o.cool = 3; c.own = null; } if (ptr.clone === c) ptr.clone = null; poof(c.x, c.y - c.r, 10, [PALS[c.pal][2], '#ffffff']);
  if (!c.tmp && !(swallowed && swallowed.c === c)) remember();
  if (quiet) return; feat('merge'); sfx(260, .25, 'sine', .16, 700); push(0, -60); face.shake = Math.max(face.shake, .3); emote('heart', 2); if (Math.random() < .7) speak(pick(['с возвращением, я', 'меня снова больше', 'вспомнил всё, что он видел', 'я это съел? нет, это я']));
}
/* Сколько нужно для сцены, столько и сделает */
function* needClones(n) { if (clones.length < n) { speak('ко мне, я!', 1); while (clones.length < n) { ctl.squash = .25; yield* wait(.12); ctl.squash = -.1; addClone(body.cx, body.bottom, undefined, true); launch(0, 8); yield* wait(.3); } ctl.squash = 0; yield* wait(.7); } clones.forEach(c => { c.lock = c.on = act; c.goal = null; }); return clones.slice(0, Math.max(n, clones.length)); }
const lead = (c, X, Y = FLOOR) => { c.goal = { x: X, y: Y }; };

/* Настоящего клона проглотили в сцене: он обязательно вернётся, даже если её прервать */
let swallowed = null;
function spitClone() { if (!swallowed) return; const { c, own } = swallowed; swallowed = null; const k = addClone(body.cx, body.cy); if (k) Object.assign(k, { name: c.name, char: c.char, love: c.love, pal: c.pal, own }); }

function stepClones(dt) {
  if (swallowed && act !== swallowed.act) spitClone();
  const h = held && actKind === 'item' ? { s: held.alt || held.id, dx: held.x - body.cx, dy: held.y - body.cy, r: held.rot, f: held.face || dir, z: held.size, hide: held.inside } : null;
  trail.push({ h, up: Math.max(0, FLOOR - body.bottom), vx: body.vx, e: ctl.eyes, m: ctl.mouth, sq: ctl.squash, busy: actKind === 'item' && !!act }); if (trail.length > 70) trail.shift();
  for (const c of clones) {
    c.blink -= dt; if (c.blink < -.12) c.blink = rand(1.5, 5); c.talk -= dt; c.sq -= c.sq * ease(8, dt); c.hand = null;
    if (c.tmp && c.on && c.on !== act) { c.gone = true; continue; }
    if (c.lock && c.lock !== act) { c.lock = null; c.goal = null; c.eyes = 'open'; c.mouth = 'smile'; c.hat = c.over = c.look = null; c.onEyes = false; if (c.tmp) { c.gone = true; continue; } }
    if (ptr.clone === c) { const k = ease(25, dt), nx = c.x + (clamp(ptr.x, 6, W - 6) - c.x) * k, ny = c.y + (clamp(ptr.y + c.r, 20, FLOOR) - c.y) * k; c.vx += ((nx - c.x) / dt - c.vx) * ease(18, dt); c.vy += ((ny - c.y) / dt - c.vy) * ease(18, dt); c.sq = clamp(-Math.abs(c.vy) / 900, -.3, 0); c.x = nx; c.y = ny; c.eyes = 'wide'; c.mouth = 'o'; continue; }
    if (c.goal) { const k = ease(9, dt); c.x += (c.goal.x - c.x) * k; c.y += (c.goal.y - c.y) * k; c.vx = c.vy = 0; continue; }
    const q = trail[Math.max(0, trail.length - 1 - c.lag)];
    if (!c.lock && !c.own && c.char !== 'sleepy' && q && q.busy && c.y > FLOOR - 70) {   // повторяет за старшим
      c.hand = q.h; c.eyes = q.e || 'open'; c.mouth = q.m || 'smile'; c.x += q.vx * .55 * dt; c.y += (FLOOR - q.up * .8 - c.y) * ease(25, dt); if (q.sq) c.sq = q.sq; c.vx = c.vy = 0; c.wait = .8;
    } else {
      c.vy += 300 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.y >= FLOOR) { if (c.vy > 70) { c.sq = Math.min(.35, c.vy / 700); if (c.flung) { c.flung = false; c.dizzy = 1.2; } } c.vy = c.vy > 120 ? -c.vy * .3 : 0; c.y = FLOOR; c.vx *= 1 - ease(9, dt); }
      c.dizzy = Math.max(0, (c.dizzy || 0) - dt); if (!c.lock) { c.eyes = c.dizzy ? 'closed' : mood.anger > .6 ? 'angry' : 'open'; c.mouth = c.y < FLOOR - 3 ? 'o' : c.dizzy ? 'flat' : 'smile'; }
      if (!c.lock && c.y >= FLOOR && !c.dizzy && (c.wait -= dt) < 0) cloneMind(c);
    }
    if (c.x < c.r || c.x > W - c.r) { c.x = clamp(c.x, c.r, W - c.r); if (Math.abs(c.vx) > 60) { c.sq = -.2; sfx(180, .06, 'sine', .08, 90); } c.vx *= -.55; }
    if (c.y < c.r * 2) { c.y = c.r * 2; c.vy = Math.abs(c.vy) * .4; }
  }
  stepOwn();
  for (let i = clones.length - 1; i >= 0; i--) if (clones[i].gone) mergeClone(clones[i], true);
  for (let i = 0; i < clones.length; i++) for (let j = i + 1; j < clones.length; j++) { const a = clones[i], b = clones[j], d = b.x - a.x; if (!a.goal && !b.goal && Math.abs(d) < 15 && Math.abs(a.y - b.y) < 15) { const f = (15 - Math.abs(d)) * dt * 4 * (Math.sign(d) || 1); a.x -= f; b.x += f; } }
}
const emoteAt = (c, icon) => fx.push({ x: c.x, y: c.y - c.r * 2 - 4, vx: 0, vy: -14, g: 0, life: 1.2, icon, sway: 5, r: 1, c: '#fff' });
function drawClones() {
  for (const c of clones) { shadow(c.x, c.r, c.y); const k = cloneLook(c), cp = PALS[k.pal] || k.pal; blob(k); const q = c.hand || ownHand(c); if (q && !q.hide) { const X = c.x + q.dx * .72, Y = c.y - c.r + q.dy * .72; spr(q.s, X, Y, q.r, q.f, q.z * .8); disc(cp[0], X - q.f * 3, Y + 1, 2); rect(cp[2], X - q.f * 3 - 1, Y, 3, 3); } }
}
function dropClone() {   // отпустили мышь
  const c = ptr.clone; ptr.clone = null; c.vx = clamp(c.vx, -380, 380); c.vy = clamp(c.vy, -380, 300);
  if (ptr.moved < 3) { leap(c, 0, 10); c.sq = .3; babble(); emoteAt(c, 'heart'); feat('cloneTap'); if (c.own) { dropOwn(c); cloneSay(c, 'на, держи'); } else if (c.name) cloneSay(c, `я ${c.name}. ${CHARS[c.char].n}`, 2); return; }
  if (!ctl.hidden && (inside(ptr.x, ptr.y) || Math.hypot(c.x - body.cx, c.y - c.r - body.cy) < BODYR() + 5)) { mergeClone(c); return; }
  if (Math.hypot(c.vx, c.vy) > 200) { c.flung = true; feat('cloneFly'); }
}

/* ── Сцены с клонами ── */
ref('clone', 'cPyramid', 'строит пирамиду из себя', 'клоны', ['Живая пирамида', 'Собрать башню из клонов'], function* () {
  const C = yield* needClones(3); yield* at(W / 2); speak('по росту становись!'); C.forEach((c, i) => lead(c, body.cx + (i - (C.length - 1) / 2) * 20)); launch(0, 48); yield* wait(.55); const n = C.length, X = W / 2; C.forEach((c, i) => lead(c, X + (i < 2 ? (i ? 11 : -11) : i === 2 ? 0 : 0), FLOOR - (i < 2 ? 0 : (i - 1) * 17))); ctl.grav = 0; const Y = FLOOR - (n - 1) * 17 - 14;
  yield* during(3.4, (u, t) => { const s = Math.sin(t * 2.6) * u * 3; C.forEach((c, i) => { if (i > 1 && c.goal) c.goal.x = X + s * i; c.eyes = u > .6 ? 'wide' : 'happy'; }); push((X + s * n - body.cx) * .5 - body.vx * .12, (Y - body.cy) * .5 - body.vy * .12); if (t - dT < 1 && t >= 1) speak('Я КОРОЛЬ СЕБЯ'); }); ctl.grav = 1; C.forEach(c => { c.goal = null; c.lock = null; c.vx = rand(-150, 150); c.vy = -rand(40, 120); c.flung = true; }); room.shake = .5; noise(.2, .25, 500); yield* land(); yield* tell('техника безопасности... потом', 1.6);
});
ref('clone', 'cRing', 'водит хоровод с клонами', 'клоны', ['Каравай из желе', 'Хоровод вокруг себя'], function* () {
  const C = yield* needClones(4); yield* at(W / 2); ctl.eyes = 'happy'; yield* during(6, (u, t) => { C.forEach((c, i) => { const a = t * 2.2 + i / C.length * TAU; lead(c, body.cx + Math.cos(a) * 40, FLOOR + Math.sin(a) * 2 - Math.abs(Math.sin(t * 7 + i)) * 6); c.eyes = 'happy'; }); if (tick(t, 4)) sfx(NOTES[[0, 2, 4, 2, 5, 4, 2, 1][Math.floor(t * 4) % 8]], .2, 'triangle', .1); ctl.lean = Math.sin(t * 4.4) * .14; if (tick(t, 1)) emoteAt(pick(C), 'note'); }); yield* tell('кого хочешь выбирай. все я', 1.6);
});
ref('clone', 'cReal', 'спорит с клонами, кто настоящий', 'клоны', ['Кто тут оригинал', 'Дослушать спор клонов'], function* () {
  const C = yield* needClones(2); C.forEach((c, i) => { lead(c, clamp(body.cx + (i % 2 ? 1 : -1) * (32 + (i >> 1) * 22), 12, W - 12)); c.eyes = 'angry'; }); yield* tell('настоящий я', 1.2); yield* reply(C[0], 'нет, я!', 1.1); yield* reply(C[1], 'я старше на 2 секунды', 1.6); ctl.eyes = 'angry'; yield* tell('у меня имя есть. {n}!', 1.6); for (const c of C) yield* reply(c, 'и у меня {n}!'.replace('{n}', opts.name || 'слайм'), 1); ctl.eyes = 'wide'; yield* tell('а вдруг...', 1.3); C.forEach(c => { c.eyes = 'wide'; }); yield* wait(.8); yield* tell('давайте просто поедим', 1.5); C.forEach(c => { c.eyes = 'happy'; emoteAt(c, 'heart'); });
});
ref('clone', 'cBall', 'играет с клонами в волейбол', 'клоны', ['Сборная одного слайма', 'Волейбол с клонами'], function* () {
  const C = yield* needClones(2), all = [null, ...C]; yield* at(W / 2); C.forEach((c, i) => lead(c, W / 2 + (i % 2 ? 1 : -1) * Math.min(W * .36, 40 + (i >> 1) * 22))); yield* wait(.5); const B = { x: body.cx, y: body.top - 8, r: 0 }; front(() => spr('ball', B.x, B.y, B.r)); lookAt(B); let from = 0; for (let k = 0; k < 9; k++) { let to = pick(all.map((_, i) => i).filter(i => i !== from)); const s = { x: B.x, y: B.y }; if (!from) launch(0, 7); else { all[from].sq = -.25; } sfx(300 + k * 25, .08, 'triangle', .12); yield* during(.75, u => { const c = all[to], ex = c ? c.x : body.cx, ey = c ? c.y - c.r * 2 - 5 : body.top - 6; B.x = s.x + (ex - s.x) * u; B.y = s.y + (ey - s.y) * u - Math.sin(u * 3.14) * 42; B.r += dT * 9; }); from = to; } wipe(); yield* tell('счёт: я выиграл у меня', 1.6);
});
ref('clone', 'cTrain', 'пускает паровозик из клонов', 'клоны', ['Следующая станция: пуфик', 'Прокатить паровозик'], function* () {
  const C = yield* needClones(3), H = []; let d = away(); speak('чух-чух!'); yield* during(7, (u, t) => { if (body.cx > W - 22) d = -1; if (body.cx < 22) d = 1; dir = d; glideTo(d * 75, .08); H.unshift(body.cx); C.forEach((c, i) => { lead(c, H[Math.min(H.length - 1, (i + 1) * 17)], FLOOR - Math.abs(Math.sin(t * 9 + i)) * 3); }); if (tick(t, 5)) { noise(.06, .1, 1200); puff(body.cx, body.top, 2, { a: -1.57, v: 25, c: ['#ffffff', '#c9d3de'], r: [2, 3] }); } if (tick(t, .5)) { sfx(620, .3, 'square', .07); sfx(780, .3, 'square', .06); } }); yield* tell('конечная. вагоны, выходим', 1.6);
});
ref('clone', 'cSumo', 'устраивает сумо с клоном', 'клоны', ['Ёкодзуна', 'Побороть самого себя'], function* () {
  const C = yield* needClones(1), c = C[0]; yield* at(W / 2 - 20); dir = 1; lead(c, W / 2 + 26); C.slice(1).forEach((q, i) => lead(q, i % 2 ? 14 : W - 14)); rear(() => { for (const [a, b] of ring(W / 2, FLOOR + 4, 46, 90)) rect('#f3dfb4', a, FLOOR + 3 + (b - FLOOR - 4) * .12, 2, 2); }); c.eyes = 'angry'; ctl.eyes = 'angry'; yield* tell('хаккёй!', 1); let X = W / 2, v = 0; ctl.form = 'cube'; yield* during(3.4, (u, t) => { v = Math.sin(t * 2.2) * 12; X = W / 2 + v; push((X - 14 - body.cx) * .5 - body.vx * .12, 0); lead(c, X + 13); c.sq = -.1 + Math.sin(t * 20) * .1; ctl.squash = -.05 + Math.cos(t * 20) * .06; if (tick(t, 5)) noise(.06, .12, 300); }); ctl.form = 'ball'; push(120, -20); c.goal = null; c.vx = 240; c.vy = -150; c.flung = true; sfx(200, .2, 'square', .14, 70); room.shake = .5; yield* wait(1.2); ctl.eyes = 'happy'; yield* tell('победил себя. философски', 1.7);
});
ref('clone', 'cWave', 'запускает волну с клонами', 'клоны', ['Стадион', 'Пустить волну'], function* () {
  const C = yield* needClones(4); yield* at(W / 2); const S = [...C.slice(0, C.length >> 1), null, ...C.slice(C.length >> 1)]; S.forEach((c, i) => c && lead(c, W * (.1 + .8 * i / (S.length - 1)))); yield* wait(.6); speak('во-о-олна!'); for (let k = 0; k < 4; k++) for (let i = 0; i < S.length; i++) { const c = S[k % 2 ? S.length - 1 - i : i]; if (c) { c.y -= 24; c.mouth = 'big'; c.eyes = 'happy'; } else launch(0, 26); sfx(300 + i * 90, .1, 'triangle', .1); yield* wait(.17); } yield* land(); yield* tell('стадион в восторге. весь я', 1.6);
});
ref('clone', 'cGiant', 'сливается с клонами в гиганта', 'клоны', ['Мегазорд', 'Слить всех клонов разом'], function* () {
  const C = [...(yield* needClones(3))]; yield* at(W / 2); yield* tell('слияние!', 1); let z = 1; for (const c of C) { lead(c, body.cx, FLOOR - 10); yield* wait(.4); if (!c.tmp) swallowed = { c, act, own: c.own }; mergeClone(c, true); z += .55; ctl.size = z; sfx(200 + z * 90, .3, 'square', .12, 500); room.shake = .4; yield* wait(.25); } ctl.eyes = 'happy'; ctl.mouth = 'big'; yield* tell('Я ОГРОМЕН И ЕДИН', 1.8); for (let i = 0; i < 3; i++) { yield* hop(0, 16); room.shake = .8; noise(.2, .25, 200); } ctl.mouth = 'o'; yield* tell('в дверь не пройду. её и нет', 1.8); ctl.size = 1; spitClone(); feat('merge'); yield* wait(.8);
});
