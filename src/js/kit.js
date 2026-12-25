'use strict';
/* Набор для сцен: фон, надписи, второй персонаж, касания игрока */

const rear = draw => prop({ back: true, draw }), front = draw => prop({ draw });
const flood = (c, a = 1) => rear(() => { ctx.globalAlpha = typeof a === 'function' ? a() : a; rect(c, 0, 0, W, H); ctx.globalAlpha = 1; });
const wipe = () => { for (let i = props.length - 1; i >= 0; i--) if (props[i].act) props.splice(i, 1); };
function* till(T, fn) { let t = 0; while (t < T) { t += dT; if (fn(t / T, t) === true) return true; yield; } return false; }
function* at(X, tol = 9) { ctl.fast = 2; yield* goTo(X, tol, 9); ctl.fast = 1; X = clamp(X, 17, W - 17); yield* during(.3, () => push((X - body.cx) * .5 - body.vx * .2, 0)); }
const wear = (s, o = {}) => { ctl.wear = { spr: s, sink: 4, ...o }; hatPos.y = body.top - 9; };
const tune = (list, d = .14, type = 'square', v = .07) => list.forEach((f, i) => f && setTimeout(() => sfx(f, d * 1.1, type, v), i * d * 1000));
const pt = (o, X, Y) => Math.hypot(o.x - X, o.y - Y);

/* Крупная надпись посреди комнаты */
const capEl = document.getElementById('cap'); let capKey = '';
function cap(t = '', cls = '') { const k = t + '|' + cls; if (k === capKey) return; capKey = k; capEl.textContent = t; capEl.className = cls; capEl.hidden = !t; }
/* Подписи, привязанные к точке комнаты */
const tags = [], tagBox = document.getElementById('tags');
function tag(text, X, Y, o = {}) {
  const el = document.createElement('span'); el.textContent = text; if (o.cls) el.className = o.cls; if (o.c) el.style.color = o.c; tagBox.append(el);
  const g = { x: X, y: Y, el, life: o.life || 1e9, vy: o.vy || 0, follow: o.follow, keep: o.keep, set(s) { if (el.textContent !== String(s)) el.textContent = s; } }; tags.push(g); return g;
}
const untag = g => { const i = tags.indexOf(g); if (i >= 0) tags.splice(i, 1); g.el.remove(); };
/* Реплика второго персонажа */
let foeTag = null;
function* reply(p, text, t = 1.6) { if (foeTag) untag(foeTag); foeTag = tag(text, p.x, p.y, { cls: 'foe', follow: () => [clamp(p.x, 24, W - 24), p.y - (p.r || 10) * 2 - (p.up ?? 9)] }); const g = foeTag; p.talk = Math.min(t, say3(p, text) || t); yield* wait(t); untag(g); if (foeTag === g) foeTag = null; }
function clearStage() { cap(); [...tags].forEach(g => g.keep || untag(g)); foeTag = null; }
function stepStage(dt) {
  for (const g of [...tags]) { if ((g.life -= dt) < 0) { untag(g); continue; } if (g.follow) [g.x, g.y] = g.follow(); g.y += g.vy * dt; const w = g.w || (g.w = g.el.offsetWidth); g.el.style.transform = `translate(${Math.round(clamp(g.x * P - g.el.offsetWidth / 2, 4, innerWidth - g.el.offsetWidth - 4))}px,${Math.round(g.y * P - 10)}px)`; void w; }
}

/* Кошачьи уши, усы и хвост: растут из тела и двигаются вместе с ним */
function catTail(o, X, Y, rx, ry) { const c = PALS[o.pal], d = -(o.dir || 1), wag = Math.sin(time * (o.eyes === 'wide' ? 9 : 2.2) + X * .01) * (o.eyes === 'wide' ? 3 : 2), p = i => { const u = i / 13; return [X + d * (rx - 3 + Math.sin(u * 2.2) * 7) + d * wag * u * u, Y + ry - 3 - u * u * 13]; }; for (let i = 0; i < 14; i++) { const [a, b] = p(i); rect(c[0], a - 1, b - 1, 4, 4); } for (let i = 0; i < 14; i++) { const [a, b] = p(i); rect(i > 10 ? c[3] : c[2], a, b, 2, 2); } }
function catEars(o, X, Y, rx, ry) {
  const c = PALS[o.pal], perk = o.eyes === 'wide' ? 1 : o.eyes === 'closed' || o.eyes === 'sleepy' ? -2 : 0, h = 7 + perk;
  for (const s of [-1, 1]) {
    const tw = Math.sin(time * 1.3 + s * 2) > .94 ? Math.round(Math.sin(time * 40)) : 0, bx = X + s * Math.round(rx * .6), by = Y - Math.round(ry * .72), row = i => { const w = Math.max(1, Math.round((h - i) * .85)), m = bx + s * Math.round(i * .25) + (i > h / 2 ? tw : 0); return [m - (w >> 1), w]; };
    for (let i = 0; i <= h; i++) { const [a, w] = row(i); rect(c[0], a - 1, by - i, w + 2, 1); } rect(c[0], row(h)[0], by - h - 1, 1, 1);
    for (let i = -2; i < h; i++) { const [a, w] = row(Math.max(0, i)); rect(s < 0 ? c[3] : c[2], a, by - i, w, 1); if (i > 0 && w > 2) rect('#ff93b8', a + 1, by - i, w - 2, 1); }
    for (const y of [1, 3]) rect(c[3], s < 0 ? X - rx - 3 : X + rx - 1, Y + y + Math.round(Math.sin(time * 5 + y) * .4), 5, 1);
  }
}

/* ── Второй персонаж: такой же круглый, но проще. x, y — точка опоры ── */
function blob(o) {
  const r = o.r || 12, sq = o.sq || 0, rx = Math.max(2, Math.round(r * (1 + sq * .6))), ry = Math.max(2, Math.round(r * (1 - sq))), X = Math.round(o.x), Y = Math.round(o.y) - ry, c = PALS[o.pal] || o.pal || PALS.green;
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  if (o.under) o.under(o, X, Y, rx, ry);
  const half = (j, a, b) => Math.floor((a + .4) * Math.sqrt(Math.max(0, 1 - (j / (b + .4)) ** 2)));
  for (let j = -ry; j <= ry; j++) { const w = half(j, rx, ry); rect(c[0], X - w, Y + j, w * 2 + 1, 1); }
  for (let j = -ry + 1; j < ry; j++) {
    const w = half(j, rx - 1, ry - 1), k = j / ry; rect(k > .5 ? c[1] : c[2], X - w, Y + j, w * 2 + 1, 1);
    if (k < -.25) rect(c[3], X - w, Y + j, Math.max(1, Math.round(w * (1.1 - (k + 1) * .9))), 1); else if (k > .1 && k <= .5) rect(c[1], X + w - Math.round((k - .1) * w), Y + j, Math.round((k - .1) * w) + 1, 1);
    if (o.belly && k > 0) rect(o.belly, X - Math.round(w * .55), Y + j, Math.round(w * 1.1), 1);
  }
  if (!o.noface) blobFace(o, X, Y, r, c);
  if (o.hat) { const s = SPR[o.hat]; spr(o.hat, X, o.onEyes ? Y - r * .15 : Y - ry - s.height / 2 + (o.sink ?? 5), 0, o.dir || 1); }
  ctx.globalAlpha = 1; if (o.over) o.over(o, X, Y, rx, ry);
}
function blobFace(o, X, Y, r, c) {
  const ink = '#2b1024', big = r > 8, gap = Math.max(2, Math.round(r * .36)), eyes = o.blink > 0 ? 'closed' : o.eyes || 'open', look = o.look || (ptr.seen ? ptr : body), a = Math.atan2((look.y ?? look.cy) - Y, (look.x ?? look.cx) - X), E = Y - Math.round(r * .15);
  for (const s of [-1, 1]) {
    const x0 = X + s * gap;
    if (eyes === 'closed' || eyes === 'sleepy') rect(ink, x0 - 1, E, big ? 4 : 2, 1);
    else if (eyes === 'happy') { rect(ink, x0 - 1, E, 1, 1); rect(ink, x0, E - 1, big ? 2 : 1, 1); rect(ink, x0 + (big ? 2 : 1), E, 1, 1); }
    else if (eyes === 'hearts') spr('heart', x0, E);
    else if (big) { const h = eyes === 'wide' ? 7 : 6; rect('#ffffff', x0 - 2, E - 3, 4, h); rect(o.iris || ink, x0 - 1 + Math.round(Math.cos(a)), E - 1 + Math.round(Math.sin(a)), 2, 2); if (eyes === 'angry') { rect(c[2], x0 - 2, E - 3, 4, 1); rect(ink, x0 - 2, E - 3 + (s < 0 ? 0 : 1), 2, 1); rect(ink, x0, E - 3 + (s < 0 ? 1 : 0), 2, 1); } }
    else rect(ink, x0 - (s < 0 ? 0 : 1), E - 1, 1, 2);
  }
  const m = o.talk > 0 && time * 9 % 2 < 1 ? 'o' : o.mouth || 'smile', M = Y + Math.round(r * .35), q = '#5b1a35';
  if (!big) { if (m === 'o' || m === 'big') rect(q, X - 1, M, 2, 2); else rect(q, X - 1, M, 3, 1); return; }
  if (m === 'o') rect(q, X - 1, M - 1, 3, 3); else if (m === 'big') { rect(q, X - 2, M - 2, 5, 5); rect('#e8434f', X - 1, M + 1, 3, 1); }
  else { const e = m === 'sad' ? 1 : m === 'flat' ? 0 : -1; rect(q, X - 2, M, 4, 1); if (e) { rect(q, X - 3, M + e, 1, 1); rect(q, X + 2, M + e, 1, 1); } }
}
const foe = o => prop({ r: 12, y: FLOOR, vx: 0, vy: 0, sq: 0, g: 300, blink: 0, talk: 0, pal: 'green',
  step(p, dt) { p.talk -= dt; if (!p.fix) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > FLOOR) { if (p.vy > 60) p.sq = .25; p.y = FLOOR; p.vy = 0; p.on = true; if (!p.slide) p.vx = 0; } else p.on = false; } p.sq -= p.sq * ease(9, dt); if (p.run) p.run(p, dt); },
  draw: blob, ...o });
const leap = (p, dx, h) => { const v = Math.sqrt(600 * h); p.vy = -v; p.vx = dx / (2 * v / 300); p.on = false; p.sq = -.15; };
const facing = p => { faceTo(p.x); lookAt({ x: p.x, y: p.y - p.r }); };
const poof = (X, Y, n = 14, c = ['#ffffff', '#c9d3de']) => puff(X, Y, n, { v: 60, c, r: [2, 3, 4], life: .7 });
/* Удар: вытянутая рука и искры */
function* punch(p, k = 1) { ctl.arms = true; hold(-12, -2); yield* wait(.12 / k); hold(28, -2); push(dir * 40, 0); sfx(170, .08, 'square', .14, 70); noise(.07, .2, 900); room.shake = .25; if (p) { p.sq = .2; puff(p.x - dir * p.r * .6, p.y - p.r, 6, { icon: 'star', v: 70, life: .4 }); } yield* wait(.1 / k); hold(17, -2); }
const star5 = (n, X, Y, on) => { for (let i = 0; i < 5; i++) spr(i < n ? 'star' : 'starOff', X + i * 9, Y, 0, 1, 1, i < n && on ? .4 + .6 * (Math.sin(time * 9) > 0) : 1); };
const bar2 = (X, Y, w, u, c) => { rect('#3a1c33', X - 1, Y - 1, w + 2, 6); rect('#c9d3de', X, Y, w, 4); rect(c, X, Y, Math.round(w * clamp(u, 0, 1)), 4); };

/* ── Список сцен ── */
const REFS = {}, CATS = { anime: 'Аниме', film: 'Кино', game: 'Игры', meme: 'Мемы', clone: 'Клоны', duo: 'Дуэты', boss: 'Сюжет' };
const ref = (cat, id, name, src, ach, f, o = {}) => { REFS[id] = { cat, name, src, ach, f, ...o }; };
function* refRun(id) {
  const r = REFS[id]; actName = r.name; refNow = id; if ((yield* r.f()) === false) return; const fresh = !mem.tricks.has('ref:' + id);
  mem.tricks.add('ref:' + id); dayDid('scene'); feel({ bore: -.35, joy: .06 }); care(fresh ? 4 : 1); checkHats(); refreshBar();
}
function playRef(id) { if (ptr.held || ptr.item) return; if (held) letGo(false); face.dizzy = 0; setAct(refRun(id), REFS[id].name, 'ref'); }
let lastRefs = [], refNow = '';
function nextRef() {   // сам выбирает то, чего ты ещё не видел; игры для двоих предлагает, только если ты рядом
  const all = Object.keys(REFS).filter(id => !lastRefs.includes(id) && (!REFS[id].tap || cursorNear()) && !['boss', 'walk'].includes(REFS[id].cat) && (!['clone', 'duo'].includes(REFS[id].cat) || clones.length));
  const fresh = all.filter(id => !mem.tricks.has('ref:' + id)), id = pick(fresh.length ? fresh : all); lastRefs.push(id); if (lastRefs.length > 12) lastRefs.shift(); return id;
}
