'use strict';
const canvas = document.getElementById('c');
let ctx = canvas.getContext('2d');
function ctxSwap(other, fn) { const was = ctx; ctx = other; try { fn(); } finally { ctx = was; } }   // нарисовать теми же кистями на другом холсте
let bg, bgKey = '', layer, layerCtx, img, buf, mask;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const rect = (c, X, Y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X), Math.round(Y), w, h); };

/* ── Цвет тела перетекает между палитрами: [контур, тень, основа, свет] ── */
const PALS = {
  orange: ['#5b1a35', '#e2552f', '#ff8a3c', '#ffbd59'], red: ['#4a0f24', '#b8203a', '#f0434a', '#ff8a6b'],
  coffee: ['#3a1c22', '#7a4630', '#a9683f', '#d9a066'], pink: ['#6b1f4c', '#e0608f', '#ff93b8', '#ffd0de'],
  green: ['#1d4030', '#3f9150', '#74c95c', '#c3ec86'], blue: ['#1d2c5e', '#3f78d6', '#6cb0f0', '#c0e6ff'],
  soot: ['#1c1420', '#352c3d', '#4a4258', '#6d6480'], violet: ['#38205e', '#7a49c4', '#a678ea', '#d9bfff'], gold: ['#6b3a10', '#d99a1c', '#ffd24a', '#fff2a8'],
};
const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cur4 = PALS.orange.map(hex2), pal = { outline: '#5b1a35', dark: '#e2552f', base: '#ff8a3c', light: '#ffbd59' };
let pal32 = [0, 0, 0, 0];
function stepPalette(dt) {
  const t = (PALS[ctl.pal] || PALS[mood.anger > .7 ? 'red' : mood.fear > .75 ? 'blue' : opts.color]).map(hex2), k = ease(5, dt);
  if (opts.color === 'rainbow' && !ctl.pal && mood.anger <= .7 && mood.fear <= .75) { const q = time * .35 % 6, a = RAINBOW4[q | 0], b = RAINBOW4[((q | 0) + 1) % 6]; t.forEach((c, i) => c.forEach((v, j) => { c[j] = a[i][j] + (b[i][j] - a[i][j]) * (q % 1); })); }
  cur4.forEach((c, i) => c.forEach((v, j) => { c[j] += (t[i][j] - v) * k; }));
  const r = cur4.map(c => c.map(Math.round));
  ['outline', 'dark', 'base', 'light'].forEach((n, i) => { pal[n] = `rgb(${r[i]})`; });
  pal32 = r.map(c => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0);
}

let desk = '', pip = null;   // где он сейчас: '' в игре, free поверх экрана, mini в окошке
const viewW = () => pip ? pip.innerWidth : innerWidth, viewH = () => pip ? pip.innerHeight : innerHeight;
function resize() {
  const oF = FLOOR, oW = W;
  P = desk ? 3 : Math.max(3, Math.round(Math.min(viewW() * 1.2, viewH()) / 170));
  W = Math.max(desk ? 40 : 60, Math.ceil(viewW() / P)); H = Math.max(desk ? 40 : 90, Math.ceil(viewH() / P));
  FLOOR = desk ? H - (desk === 'free' ? 4 : 9) : H - Math.ceil((document.getElementById('dock').offsetHeight + 34) / P);
  canvas.width = W; canvas.height = H; canvas.style.width = W * P + 'px'; canvas.style.height = H * P + 'px';
  layer = document.createElement('canvas'); layer.width = W; layer.height = H; layerCtx = layer.getContext('2d');
  img = layerCtx.createImageData(W, H); buf = new Uint32Array(img.data.buffer); mask = new Uint8Array(W * H);
  layout(); bgKey = '';
  if (oW) { moveBody((W - oW) / 2, FLOOR - oF); for (const it of items) { it.x = clamp(it.x + (W - oW) / 2, 5, W - 5); it.y = clamp(it.y + FLOOR - oF, 5, FLOOR - it.r); } }
}

/* ── Комната. За окном настоящее время суток ── */
const partOfDay = () => { const h = new Date().getHours(); return h >= 7 && h < 18 ? 'day' : h >= 5 && h < 22 && (h < 7 || h < 21) ? 'dusk' : 'night'; };
function paintRoom(day) {
  bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const g = bg.getContext('2d'), r = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), w, h); };
  if (room.place === 'space') day = 'night';
  if (room.place !== 'room') { PLACES[room.place].paint(r, day); for (const k of hereSet()) decoOf(k).paint?.(r, ...outAt(k)); } else {
  const dw = decoOf('wall'), df = decoOf('floor'), dp = decoOf('pouf');
  if (dw) dw.paint(r); else {
  r('#a9cbdc', 0, 0, W, FLOOR);
  for (let j = 0; j * 11 < FLOOR - 8; j++) for (let i = 0; i * 16 < W + 16; i++) {   // обои
    const X = i * 16 + (j % 2) * 8, Y = FLOOR - 16 - j * 11; r('#bcd9e7', X, Y, 1, 3); r('#bcd9e7', X - 1, Y + 1, 3, 1);
  }
  r('#e6f2f7', 0, FLOOR - 6, W, 5); r('#8db3c8', 0, FLOOR - 7, W, 1); r('#8db3c8', 0, FLOOR - 1, W, 1);
  }
  if (df) df.paint(r); else {
  r('#4d7ea8', 0, FLOOR, W, H - FLOOR); r('#6c9cc4', 0, FLOOR, W, 1);
  for (let Y = FLOOR + 3; Y < H; Y++) for (let X = 0; X < W; X++) if (BAYER[(Y & 3) * 4 + (X & 3)] < (Y - FLOOR) / (H - FLOOR) * .9) r('#41709a', X, Y, 1, 1);
  }
  if (decoOf('rug')) decoOf('rug').paint(r);
  // окно
  const { x: wx, y: wy, w, h } = room.win, sky = { day: ['#7cc8f2', '#b9e6fa'], dusk: ['#f2866f', '#ffc98a'], night: ['#1f2550', '#38407a'] }[day];
  r('#3a1c33', wx - 3, wy - 3, w + 6, h + 6); r('#f6fbfd', wx - 2, wy - 2, w + 4, h + 4);
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) r(BAYER[(Y & 3) * 4 + (X & 3)] < Y / h ? sky[1] : sky[0], wx + X, wy + Y, 1, 1);
  if (day === 'night') { for (let i = 0; i < 14; i++) r('#fff6c8', wx + (i * 37 + 5) % w, wy + (i * 23 + 3) % (h - 8), 1, 1); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j < 19 && (i + 3) ** 2 + (j + 1) ** 2 > 13) r('#fff6c8', wx + 34 + i, wy + 9 + j, 1, 1); }
  else { r(day === 'day' ? '#fff2a0' : '#fff0c0', wx + 30, wy + (day === 'day' ? 5 : 20), 8, 8); r('#ffffff', wx + 6, wy + 10, 12, 3); r('#ffffff', wx + 9, wy + 8, 6, 2); }
  r('#f6fbfd', wx + w / 2 - 1, wy, 2, h); r('#f6fbfd', wx, wy + h / 2 - 1, w, 2); r('#3a1c33', wx - 5, wy + h + 2, w + 10, 1); r('#f6fbfd', wx - 5, wy + h + 3, w + 10, 2); r('#3a1c33', wx - 5, wy + h + 5, w + 10, 1);
  // полка с цветком
  const s = plats[1], sw = s.x1 - s.x0;
  r('#3a1c33', s.x0, s.y, sw, 5); r('#d9975a', s.x0 + 1, s.y + 1, sw - 2, 2); r('#9b5a35', s.x0 + 1, s.y + 3, sw - 2, 1);
  r('#3a1c33', s.x0 + 5, s.y + 5, 2, 4); r('#3a1c33', s.x1 - 7, s.y + 5, 2, 4);
  // пуфик
  if (dp) dp.paint(r); else {
  const p = plats[0], pw = p.x1 - p.x0;
  r('#3a1c33', p.x0, p.y, pw, 11); r('#8a5bd0', p.x0 + 1, p.y + 1, pw - 2, 9); r('#b28be8', p.x0 + 1, p.y + 1, pw - 2, 2); r('#6a3fb0', p.x0 + 1, p.y + 7, pw - 2, 3);
  r('#a9cbdc', p.x0, p.y, 1, 1); r('#a9cbdc', p.x1 - 1, p.y, 1, 1); r('#ffd24a', p.x0 + pw / 2 - 1, p.y + 4, 2, 2);
  }
  for (const k of FRONTS) if (decoOf(k)) decoOf(k).paint(r, ...decoAt(k));
  }
  paintHoliday(r);
  // лампа: стойка
  const L = room.lampX, home = room.place === 'room'; if (home) { r('#3a1c33', L - 1, FLOOR - 50, 2, 48); r('#3a1c33', L - 6, FLOOR - 3, 12, 3); }
  if (!room.lamp) { g.globalCompositeOperation = 'multiply'; r(day === 'day' ? '#b9bfe0' : '#5a5f9c', 0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  else if (day !== 'day') {
    g.globalCompositeOperation = 'multiply'; r(day === 'night' ? '#c3bede' : '#ecd2cc', 0, 0, W, H); g.globalCompositeOperation = 'screen';
    if (home) for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const d = Math.hypot(X - L, (Y - FLOOR + 48) * 1.1) / 95; if (d < BAYER[(Y & 3) * 4 + (X & 3)] * .9 + .1) r('#3d2c14', X, Y, 1, 1); }
    g.globalCompositeOperation = 'source-over';
  }
  if (!home) return;
  const dl = decoOf('lamp'), lamp = room.lamp ? dl ? dl.shade : ['#ffd24a', '#fff2a8'] : ['#8a7a9c', '#a396b4'];
  for (let i = 0; i < 12; i++) { const hw = 5 + (i >> 1); r('#3a1c33', L - hw - 1, FLOOR - 60 + i, hw * 2 + 2, 1); if (i && i < 11) { r(lamp[0], L - hw, FLOOR - 60 + i, hw * 2, 1); r(lamp[1], L - hw + 2, FLOOR - 60 + i, 3, 1); } }
  if (dl && dl.over && room.lamp) dl.over(r, L);
}

/* ── Спрайты ── */
function spr(name, X, Y, rot = 0, flip = 1, size = 1, alpha = 1) {
  const s = SPR[name]; ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(X), Math.round(Y)); ctx.scale(flip * size, size); if (Math.abs(rot) > .04) ctx.rotate(rot);
  ctx.drawImage(s, -Math.floor(s.width / 2), -Math.floor(s.height / 2)); ctx.restore();
}
function drawItem(it, alpha = 1) {
  const n = it.id === 'cookie' && it.bite ? 'cookie' + Math.min(3, it.bite) : it.skin || it.alt || it.id; if (it.ghost > time) alpha *= .12;
  spr(n, it.x, it.y, it.rot, it.face || (it.state === 'held' ? dir : 1), it.size * (it.big || 1), alpha);
  if (it.id === 'balloon' && it.smile) { rect('#3a1c33', it.x - 3, it.y - 6, 1, 2); rect('#3a1c33', it.x + 1, it.y - 6, 1, 2); rect('#3a1c33', it.x - 2, it.y - 2, 3, 1); }
  if (it.lit) { const [a, b] = local(it, 3, -7); rect(pick(['#ffd24a', '#ff8a3c', '#ffffff']), a - 1, b - 1, 3, 3); }
}
function disc(c, X, Y, r) { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * .6 - j * j)); rect(c, X - w, Y + j, w * 2 + 1, 1); } }

/* ── Слайм ── */
function drawBody() {
  const poly = [];
  for (let i = 0; i < N; i++) {
    const a = (i + N - 1) % N, b = (i + 1) % N, c = (i + 2) % N; poly.push([x[i], y[i]]);
    poly.push([(-x[a] + 9 * x[i] + 9 * x[b] - x[c]) / 16, (-y[a] + 9 * y[i] + 9 * y[b] - y[c]) / 16]);
  }
  mask.fill(0); buf.fill(0);
  const top = clamp(Math.floor(body.top) - 1, 0, H - 1), bot = clamp(Math.ceil(body.bottom), 0, H - 1);
  for (let r = top; r <= bot; r++) {
    const yc = r + .5, hits = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      if ((p[1] <= yc) !== (q[1] <= yc)) hits.push([p[0] + (yc - p[1]) / (q[1] - p[1]) * (q[0] - p[0]), q[1] > p[1] ? 1 : -1]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    for (let i = 0, w = 0; i < hits.length - 1; i++) {
      w += hits[i][1]; if (!w) continue;
      for (let c = clamp(Math.round(hits[i][0]), 0, W), e = clamp(Math.round(hits[i + 1][0]), 0, W); c < e; c++) mask[r * W + c] = 1;
    }
  }
  const hw = (body.right - body.left) / 2 || 1, hh = (body.bottom - body.top) / 2 || 1, mx = (body.left + body.right) / 2, my = (body.top + body.bottom) / 2;
  const L = clamp(Math.floor(body.left) - 1, 0, W - 1), R = clamp(Math.ceil(body.right) + 1, 0, W - 1);
  for (let r = top; r <= bot; r++) for (let c = L; c <= R; c++) {
    const i = r * W + c; if (!mask[i]) continue;
    if (!c || c === W - 1 || !r || !mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) { buf[i] = pal32[0]; continue; }
    const l = -(r - my) / hh * .65 - (c - mx) / hw * .35 + (BAYER[(r & 3) * 4 + (c & 3)] - .5) * .22;
    buf[i] = l > .42 ? pal32[3] : l > -.36 ? pal32[2] : pal32[1];
  }
  const z = Math.sqrt(ctl.size) * grow, dot = (lx, ly, col, w = 1, h = 1) => {
    const [X, Y] = toWorld(lx * z, ly * z).map(Math.round);
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const i = (Y + b) * W + X + a; if (X + a >= 0 && X + a < W && mask[i] && buf[i] !== pal32[0]) buf[i] = col; }
  };
  const spec = 0xffd6f3ff; dot(-8, -9, spec, 3, 2); dot(-10, -6, spec, 1, 2);
  for (let i = 0; i < 4; i++) { const t = (time * (.12 + face.shake * .6) + i / 4) % 1; dot([-7, 8, 4, -3][i] + Math.sin(time + i * 2), 10 - t * 18, pal32[3], i % 2 ? 1 : 2, i % 2 ? 1 : 2); }
  layerCtx.putImageData(img, 0, 0); ctx.drawImage(layer, 0, 0);
}

const MOUTHS = {
  smile: [[-3, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, -1]], flat: [[-2, 0], [-1, 0], [0, 0], [1, 0]],
  sad: [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 1]], zig: [[-3, 0], [-2, -1], [-1, 0], [0, -1], [1, 0], [2, -1]],
  o: 'box3', big: 'box5', grin: 'grin', tongue: 'tongue', smirk: [[-2, 0], [-1, 0], [0, 0], [1, -1], [2, -2]],
};
function moodFace() {
  if (face.squint > 0) return ['squint', 'flat'];
  if (face.dizzy > 0) return ['dizzy', 'zig'];
  if (ptr.held) return face.shake > .35 ? ['wide', 'big'] : mood.trust > .6 && mood.fear < .4 ? ['open', 'smile'] : ['wide', 'o'];
  if (mood.fear > .55) return ['wide', 'zig'];
  if (mood.anger > .5) return ['angry', 'sad'];
  if (!body.ground && body.vy > 90) return ['wide', 'o'];
  if (mood.energy < .18) return ['sleepy', 'flat'];
  if (mood.joy < .25 || mood.hunger > .85) return ['open', 'sad'];
  return ['open', mood.joy > .8 ? 'grin' : mood.bore > .7 ? 'flat' : 'smile'];
}
function drawFace() {
  const [me, mm] = moodFace(), forced = face.squint > 0 || face.dizzy > 0;
  let eyes = forced ? me : ctl.eyes || me; const mouth = forced ? mm : bubble.t > 0 && bubble.talk > 0 && time * 9 % 2 < 1 ? 'o' : ctl.mouth || mm, ink = '#2b1024';
  if (face.blink < 0 && ['open', 'wide', 'angry', 'sleepy'].includes(eyes)) eyes = 'closed';
  face.parts.slice(0, 2).forEach((p, n) => {
    const X = Math.round(p.x), Y = Math.round(p.y), s = n ? 1 : -1;
    if (eyes === 'squint') { for (let i = -2; i <= 2; i++) rect(ink, X + s * (Math.abs(i) - 1), Y + i, 2, 1); return; }
    if (eyes === 'closed') { rect(ink, X - 2, Y, 5, 1); return; }
    if (eyes === 'happy') { rect(ink, X - 2, Y, 1, 2); rect(ink, X - 1, Y - 1, 3, 1); rect(ink, X + 2, Y, 1, 2); return; }
    if (eyes === 'hearts') { spr('heart', X, Y); return; }
    const h = eyes === 'wide' ? 8 : 7, t = Y - (h >> 1);
    rect('#ffffff', X - 2, t + 1, 5, h - 2); rect('#ffffff', X - 1, t, 3, h);
    if (eyes === 'dizzy') { const a = time * 9 + n * 2; rect(ink, X + Math.cos(a) * 1.4, Y + Math.sin(a) * 2 - .5, 2, 2); return; }
    // при тряске зрачки тоже болтаются
    const wob = face.shake, ox = face.gx * 1.6 + wob * Math.sin(time * 23 + n * 3) * 2, oy = face.gy * 2.2 + wob * Math.cos(time * 19 + n) * 2;
    const pw = eyes === 'wide' ? 2 : 2, ph = eyes === 'wide' ? 2 : 3;
    const qX = clamp(Math.round(X - .5 + ox), X - 2, X + 1), qY = clamp(Math.round(Y - 1 + oy), t + 1, t + h - ph - 1);
    rect(ink, qX, qY, pw, ph); if (ph > 2) rect('#ffffff', qX, qY, 1, 1);
    if (eyes === 'angry') { for (let i = -2; i <= 2; i++) { const d = Math.round(1 - i * s * .6); rect(pal.base, X + i, t - 1, 1, d + 2); rect(ink, X + i, t + d, 1, 1); } }
    if (eyes === 'sleepy') { rect(pal.base, X - 2, t, 5, 4); rect(ink, X - 2, t + 4, 5, 1); }
  });
  const m = face.parts[2], co = Math.cos(m.a), si = Math.sin(m.a), X = Math.round(m.x), Y = Math.round(m.y), M = MOUTHS[mouth] || MOUTHS.smile;
  const plot = (c, a, b, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) rect(c, X + Math.round(co * (a + i) - si * (b + j)), Y + Math.round(si * (a + i) + co * (b + j)), 1, 1); };
  if (M === 'box3') plot('#5b1a35', -1, -1, 3, 3);
  else if (M === 'box5') { plot('#5b1a35', -2, -2, 5, 5); plot('#e8434f', -1, 1, 3, 1); }
  else if (M === 'grin') { plot('#5b1a35', -3, -1, 7, 1); plot('#ffffff', -2, 0, 5, 1); plot('#5b1a35', -2, 1, 5, 1); }
  else if (M === 'tongue') { plot('#5b1a35', -3, -1, 7, 1); plot('#e8434f', -1, 0, 3, 3); }
  else for (const [a, b] of M) plot('#5b1a35', a, b);
}

/* ── Ручки: вырастают, только когда есть что держать ── */
const hands = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; let armT = 0;
function stepHands(dt) {
  armT += (((held || ctl.arms) && !ctl.noarms && !ctl.hidden ? 1 : 0) - armT) * ease(12, dt); if (armT < .02) armT = 0;
  const g = ctl.grab, main = held ? local(held, ...gripOf(held)) : g ? [g.x - 1, g.y + 1] : [body.cx + dir * ctl.hold.x, body.cy + ctl.hold.y];
  const g2 = held && ITEMS[held.id].grip2, off = g ? [g.x + 2, g.y + 4] : ctl.off ? local(ctl.off.it, ...gripOf(ctl.off.it)) : held && ctl.hold.both && g2 ? local(held, ...g2) : [body.cx + dir * ctl.free.x * (ctl.hold.x < -9 && ctl.free.x < 0 ? -1 : 1), body.cy + ctl.free.y];   // руки не скрещиваются
  [main, off].forEach((t, i) => { const k = ease(i ? 26 : 60, dt); hands[i].x += (t[0] - hands[i].x) * k; hands[i].y += (t[1] - hands[i].y) * k; });
}
function shoulder(h, side) {
  let best = -1e9, sx = body.cx, sy = body.cy, ux = h.x - body.cx, uy = h.y - body.cy; const l = Math.hypot(ux, uy);
  if (l < BODYR()) { uy = clamp(uy / 14, .1, .8); ux = side * Math.sqrt(1 - uy * uy); } else { ux /= l; uy /= l; }
  for (let i = 0; i < N; i++) { const s = (x[i] - body.cx) * ux + (y[i] - body.cy) * uy; if (s > best) { best = s; sx = x[i]; sy = y[i]; } }
  return [sx - ux * 2, sy - uy * 2];
}
function drawArms(front) {
  if (!armT) return;
  hands.forEach((h, i) => {
    const isFront = inside(h.x, h.y), side = (h.x - body.cx || (i ? -dir : dir)) > 0 ? 1 : -1;
    const [sx, sy] = shoulder(h, isFront && Math.abs(h.x - body.cx) < 5 ? (i ? -dir : dir) : side), hx = sx + (h.x - sx) * armT, hy = sy + (h.y - sy) * armT;
    if (isFront === front) {
      const mx = (sx + hx) / 2, my = (sy + hy) / 2 + 2, pts = [];
      for (let t = 0; t <= 1; t += .04) { const u = 1 - t; pts.push([Math.round(u * u * sx + 2 * u * t * mx + t * t * hx), Math.round(u * u * sy + 2 * u * t * my + t * t * hy)]); }
      for (const [a, b] of pts) rect(pal.outline, a - 1, b - 1, 3, 3); for (const [a, b] of pts) rect(pal.base, a, b, 1, 1);
    }
    h.dx = hx; h.dy = hy;
  });
}
function drawHands() {
  if (!armT) return;
  hands.forEach(({ dx: hx, dy: hy }) => {
    const X = Math.round(hx), Y = Math.round(hy); rect(pal.outline, X - 1, Y - 2, 3, 5); rect(pal.outline, X - 2, Y - 1, 5, 3); rect(pal.base, X - 1, Y - 1, 3, 3); rect(pal.light, X - 1, Y - 1, 2, 1);
  });
}
function shadow(cx, rx, bottom) {
  let lvl = FLOOR; for (const p of plats) if (cx > p.x0 && cx < p.x1 && bottom <= p.y + 2 && p.y < lvl) lvl = p.y;
  if (lvl < FLOOR) return;
  const h = clamp((FLOOR - bottom) / 110, 0, 1); rx *= 1 - h * .55;
  for (let j = 0; j < 4; j++) for (let c = Math.round(cx - rx); c < cx + rx; c++)
    if (((c - cx) / rx) ** 2 + ((j - 1) / 3) ** 2 < 1 && BAYER[((j + FLOOR) & 3) * 4 + (c & 3)] < 1.05 - h) rect(desk === 'free' ? 'rgba(28,20,32,.28)' : PLACES[room.place].shade, c, FLOOR + j + 1, 1, 1);
}

function draw() {
  measure();
  const sky = ctl.sky || partOfDay(), lamp = room.lamp; room.lamp = lamp && !ctl.dark;   // темнота на время сцены, лампа после неё как была
  const free = desk === 'free'; if (free) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); } else {
  const key = holiday() + mdNow() + room.place + sky + room.lamp; if (key !== bgKey) { bgKey = key; paintRoom(sky); } 
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (room.shake) ctx.translate(Math.round(rand(-3, 3) * room.shake), Math.round(rand(-3, 3) * room.shake));
  ctx.drawImage(bg, 0, 0); if (PLACES[room.place].live) PLACES[room.place].live(sky); liveHoliday(); drawBeds();
  }
  room.lamp = lamp;
  for (const p of props) if (p.back) p.draw(p);
  if (!free) drawPals(); drawPet();
  if (!ctl.hidden) shadow(body.cx, (body.right - body.left) / 2, body.bottom);
  for (const it of items) if (it.state !== 'held' && it.state !== 'gone' && !it.inside && !(ctl.off && ctl.off.it === it)) { shadow(it.x, it.r * Math.min(1.6, it.big || 1), it.y + it.r); drawItem(it); }
  drawClones();
  if (!ctl.hidden) { drawArms(false); drawBody(); }
  for (const it of items) if (it.inside) drawItem(it, .6);
  if (!ctl.hidden) { drawFace(); drawHats(); drawArms(true); } if (held && !held.inside) drawItem(held); if (ctl.off) drawItem(ctl.off.it); drawHands();
  for (const p of props) if (!p.back) p.draw(p);
  for (const p of fx) p.icon ? spr(p.icon, p.x, p.y) : rect(p.c, p.x, p.y, p.r, p.r);
  if (room.flash > 0 && !free) { ctx.globalAlpha = Math.min(1, room.flash); rect('#ffffff', 0, 0, W, H); ctx.globalAlpha = 1; }
}
