'use strict';
/* Комната, предметы, частицы, звук */

const room = { place: 'room', lamp: true, flash: 0, lampX: 0, win: { x: 0, y: 0, w: 44, h: 38 }, shake: 0 };
function layout() {
  const pw = Math.min(42, W * .27);
  plats[0] = { x0: 6, x1: 6 + pw, y: FLOOR - 11, on: false };                                   // пуфик
  const sw = Math.min(40, W * .26), sx = Math.round(W * .6);
  plats[1] = { x0: sx, x1: sx + sw, y: FLOOR - 50, on: false };                                 // полка
  if (desk === 'free') for (const p of plats) p.y = FLOOR;   // поверх экрана мебели нет
  room.lampX = W - 13;
  room.win.x = Math.round(W * .3 - 22); room.win.y = desk ? Math.max(4, FLOOR - 82) : Math.max(Math.ceil(document.getElementById('now').getBoundingClientRect().bottom / P) + 7, FLOOR - 108);
}

const lampHere = (X, Y) => room.place === 'room' && desk !== 'free' && Math.abs(X - room.lampX) < 13 && Math.abs(Y - FLOOR + 54) < 12;

/* ── Предметы ── */
const items = [];
let held = null;
const BODYR = () => CFG.radius * Math.sqrt(ctl.size) * grow;
function makeItem(id, X, Y) {
  const d = ITEMS[id];
  const it = { id, x: X, y: Y, vx: 0, vy: 0, rot: 0, vr: 0, r: d.r, state: 'loose', cool: 0, bite: 0, alt: null, size: 1, inside: false, lit: 0, thrown: 0, homing: 0 };
  items.push(it); return it;
}
function removeItem(it, puffIt = false) {
  const i = items.indexOf(it); if (i >= 0) items.splice(i, 1);
  if (held === it) held = null;
  if (ptr.item === it) ptr.item = null;
  it.state = 'gone';
  if (puffIt) puff(it.x, it.y, 6, { c: ['#ffffff', '#c9d3de'], v: 30 });
}
const gripOf = it => ITEMS[it.id].grip || [0, 0];
function local(it, lx, ly) {   // точка предмета в координатах комнаты
  const f = it.face || dir, r = it.rot, co = Math.cos(r), si = Math.sin(r);
  return [it.x + f * (co * lx - si * ly) * it.size, it.y + (si * lx + co * ly) * it.size];
}
function stepItem(it, dt) {
  it.cool -= dt; it.thrown -= dt;
  const d = ITEMS[it.id];
  if (it.state === 'drag') {
    const s = ease(30, dt), nx = it.x + (clamp(ptr.x, 4, W - 4) - it.x) * s, ny = it.y + (clamp(ptr.y, 4, FLOOR - it.r) - it.y) * s;
    it.vx += ((nx - it.x) / dt - it.vx) * ease(20, dt); it.vy += ((ny - it.y) / dt - it.vy) * ease(20, dt);
    it.x = nx; it.y = ny; it.rot *= 1 - ease(6, dt); return;
  }
  if (it.state === 'held' || it.state === 'rx') return;
  if (it.still) return;
  if ((it.homing -= dt) > 0) { it.vx = clamp((body.cx - it.x) * 7, -260, 260); if (it.vy < 40) it.vy = 40; }   // поданное из меню само находит слайма
  it.vy += airG() * (it.floaty > time ? -.05 : it.grav ?? d.grav ?? 1) * dt;
  const dr = d.drag || .1; it.vx *= 1 - dr * dt; it.vy *= 1 - dr * dt;
  const oy = it.y; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
  const b = d.bounce ?? .35;
  let lvl = FLOOR;
  if (!(it.homing > 0)) for (const p of plats) if (it.x > p.x0 && it.x < p.x1 && oy + it.r <= p.y + .6 && p.y < lvl) lvl = p.y;
  if (it.y + it.r > lvl) {
    it.y = lvl - it.r; if (it.vy > 150) { landed(it, Math.hypot(it.vx, it.vy)); if (it.state !== 'loose' && it.state !== 'act') return; }
    if (it.vy > 45) { sfx(140 + it.vy, .05, 'triangle', .05); it.vy *= -b; it.hits = (it.hits || 0) + 1; } else it.vy = 0;
    it.vx *= 1 - (d.round ? .5 : 5) * dt * (it.vy ? 8 : 1);
    if (d.round) it.vr = it.vx / it.r; else { it.vr = 0; const rest = Math.round(it.rot / Math.PI) * Math.PI; it.rot += (rest - it.rot) * ease(14, dt); }
  }
  if (it.y < it.r) { it.y = it.r; it.vy = Math.abs(it.vy) * b; }
  if ((it.x < it.r || it.x > W - it.r) && Math.abs(it.vx) > 190) { landed(it, Math.abs(it.vx) * 1.15); if (it.state !== 'loose' && it.state !== 'act') return; }
  if (it.x < it.r) { it.x = it.r; it.vx = Math.abs(it.vx) * Math.max(b, .4); }
  if (it.x > W - it.r) { it.x = W - it.r; it.vx = -Math.abs(it.vx) * Math.max(b, .4); }
}

/* ── Частицы и временные вещи ── */
const fx = [], props = [];
function puff(X, Y, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = o.a === undefined ? rand(0, TAU) : o.a + rand(-1, 1) * (o.s ?? .5), v = (o.v ?? 40) * rand(.4, 1);
    fx.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0, life: rand(.5, 1) * (o.life ?? .7), c: pick(o.c || ['#ffffff']), r: pick(o.r || [1, 1, 2]), icon: o.icon && pick([].concat(o.icon)), sway: o.sway || 0 });
  }
}
const emote = (icon, n = 1) => { for (let i = 0; i < n; i++) fx.push({ x: body.cx + rand(-8, 8), y: body.top - 4, vx: rand(-6, 6), vy: -rand(12, 22), g: 0, life: rand(1, 1.6), icon, sway: 6, r: 1, c: '#fff' }); };
function prop(o) { props.push(Object.assign({ act: true, life: 1e9, t: 0, step() {}, draw() {} }, o)); return props[props.length - 1]; }
const drop = p => { p.life = 0; };
function stepFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const p = fx[i]; p.vy += p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(time * 5 + i) * p.sway : 0)) * dt; p.y += p.vy * dt;
    if (p.g > 0 && p.y > FLOOR - 1) { p.y = FLOOR - 1; p.vy = 0; p.vx *= .8; }
    if ((p.life -= dt) < 0) fx.splice(i, 1);
  }
  if (fx.length > 260) fx.splice(0, fx.length - 260);
  for (const p of [...props].reverse()) {
    if (!props.includes(p)) continue; p.t += dt; p.step(p, dt);   // шаг одной вещи может убрать другие
    if ((p.life -= dt) <= 0 && props.includes(p)) props.splice(props.indexOf(p), 1);
  }
  room.shake = Math.max(0, room.shake - dt * 2.5); room.flash = Math.max(0, room.flash - dt * 3);
}
function onImpact(X, Y, force) {
  puff(clamp(X, 2, W - 2), clamp(Y, 2, FLOOR - 2), Math.min(12, force / 32 | 0), { v: force * .4, a: -Math.PI / 2, s: 1.4, g: 300, c: [pal.dark, pal.base], life: 1.1 });
  sfx(170 - Math.min(90, force / 7), .12, 'sine', .16, 55);
  if (typeof onSlam === 'function') onSlam(force);
}
function blast(X, Y, f) {   // ударная волна
  room.shake = 1; noise(.5, .3, 500);
  puff(X, Y, 34, { v: 150, c: ['#ffd24a', '#ff8a3c', '#e8434f', '#ffffff'], r: [2, 3, 3], life: .6 });
  puff(X, Y, 16, { v: 45, c: ['#7e8798', '#4a4258'], r: [3, 4], life: 1.5, g: -25 });
  const dx = body.cx - X, dy = body.cy - 6 - Y, d = Math.hypot(dx, dy) || 1, k = f * Math.exp(-d / 90);
  push(dx / d * k, dy / d * k - k * .35);
  for (const it of items) if (it.state !== 'held' && it.state !== 'drag') {
    const a = it.x - X, b = it.y - 8 - Y, e = Math.hypot(a, b) || 1, q = f * Math.exp(-e / 80); it.vx += a / e * q; it.vy += b / e * q - 40;
  }
}
function bullet(X, Y, a, o = {}) {
  sfx(720, .09, 'square', .12, 90); noise(.12, .22, 1800);
  puff(X, Y, 7, { a, s: .5, v: 90, c: ['#ffd24a', '#ffffff', '#ff8a3c'], life: .18, r: [2, 3] });
  return prop({ act: false, life: 4, x: X, y: Y, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, left: o.bounces || 0,
    step(p, dt) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      for (const c of props) if (c.target && Math.abs(c.x - p.x) < c.w && Math.abs(c.y - p.y) < c.h) { c.hit(c, p); if (!p.left) return drop(p); }
      for (const it of items) if (it.id === 'balloon' && it.state === 'loose' && Math.hypot(it.x - p.x, it.y - 4 - p.y) < 7) popBalloon(it);
      const wx = p.x < 1 || p.x > W - 1, wy = p.y < 1 || p.y > FLOOR - 1;
      if (!wx && !wy) return;
      p.x = clamp(p.x, 1, W - 1); p.y = clamp(p.y, 1, FLOOR - 1);
      puff(p.x, p.y, 5, { v: 50, c: ['#ffd24a', '#ffffff'], life: .3 }); sfx(1500 + rand(0, 900), .05, 'square', .05);
      if (p.left-- > 0) { if (wx) p.vx *= -1; else p.vy *= -1; return; }
      if (o.end) o.end(p); hole(p.x, p.y); drop(p);
    },
    draw(p) { rect('#3a1c33', p.x - 1, p.y - 1, 3, 3); rect('#ffd24a', p.x, p.y, 1, 1); } });
}
const hole = (X, Y) => prop({ act: false, life: 14, back: true, draw: () => { rect('#3a1c33', X - 1, Y - 1, 3, 3); rect('#6d93a8', X - 2, Y, 1, 1); rect('#6d93a8', X + 2, Y - 1, 1, 1); } });
function popBalloon(it) {
  puff(it.x, it.y - 4, 14, { v: 90, c: ['#e8434f', '#ffffff'], g: 200, life: .7 }); sfx(900, .08, 'square', .2, 120); noise(.08, .25, 2500); removeItem(it);
}

/* ── Звук: маленький синтезатор, включается после первого касания ── */
let ac = null, muted = false;
function wakeAudio() { if (!ac) { try { ac = new AudioContext(); } catch { /* без звука тоже живём */ } } if (ac && ac.state === 'suspended') ac.resume(); }
let outBus = null;
function speaker() { if (!outBus) { outBus = ac.createDynamicsCompressor(); outBus.threshold.value = -14; outBus.ratio.value = 6; outBus.attack.value = .003; outBus.release.value = .15; outBus.connect(ac.destination); } return outBus; }   // всё вместе не должно хрипеть
function env(node, d, v) {
  v *= opts.volume / 7;
  const g = ac.createGain(); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d);
  node.connect(g); g.connect(speaker()); node.start(); node.stop(ac.currentTime + d);
}
function sfx(f, d = .1, type = 'square', v = .08, f2 = 0) {
  if (!ac || muted || !opts.volume) return;
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, ac.currentTime + d);
  env(o, d, v);
}
function noise(d, v, cut) {
  if (!ac || muted || !opts.volume) return;
  v *= opts.volume / 7;
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), l = ac.createBiquadFilter(); s.buffer = b; l.frequency.value = cut; s.connect(l);
  const g = ac.createGain(); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d);
  l.connect(g); g.connect(speaker()); s.start();
}
const babble = () => { const v = VOICES[opts.voice]; if (v && !(ac && ac.currentTime < voiceTill)) voiceOut('me', pick(['ы', 'о', 'бу', 'э', 'а', 'ю']), v, { pitch: rand(.9, 1.3) }); };
