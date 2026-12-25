'use strict';
/* Настройки, мягкое тело и плавающее внутри него лицо */

const CFG = {
  radius: 15, gravity: 300,
  stiffness: 460,      // упругость: меньше = желейнее
  heldStiffness: 110,  // упругость в руке
  damping: 5.5, grip: 900, friction: 0.8, maxSpeed: 620,
  wallStick: 0.3,      // секунд прилипания к стене
  faceSpring: 130,     // как быстро глаза и рот возвращаются на место
  shakeGain: 2.6,      // как легко их взболтать
  shakeCalm: 0.5,      // как быстро успокаиваются
};
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const ease = (r, dt) => 1 - Math.exp(-r * dt);

let P = 5, W = 0, H = 0, FLOOR = 0, time = 0;
const plats = [];      // пуфик и полка: {x0, x1, y, on}

/* То, чем управляют действия. Сбрасывается после каждого. */
const CTL0 = () => ({
  form: 'ball', size: 1, squash: 0, grav: 1, roll: 0, kMul: 1, lean: 0,
  look: null, eyes: null, mouth: null, pal: null, hat: null, glide: 0,
  hold: { x: 20, y: 2, r: 0 }, free: { x: -19, y: 4 }, arms: false, fast: 1, off: null, hidden: false, noarms: false, grab: null, dark: false, curHide: false, tap: null, wear: null, slow: 1, sky: null,
});
let ctl = CTL0();
let grow = 1;          // стадия роста, меняется медленно и не сбрасывается
let dir = 1;           // куда повёрнут

/* ── Формы: одна площадь, поэтому он перетекает, а не растёт ── */
const N = 44;
const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const polar = f => a => { const r = f(a); return [Math.cos(a) * r, Math.sin(a) * r]; };
const power = (v, e) => Math.sign(v) * Math.abs(v) ** e;
const bump = (a, c, w) => Math.exp(-((angDist(a, c) / w) ** 2));
const SHAPES = {
  ball: polar(() => 1),
  cube: a => [power(Math.cos(a), .4), power(Math.sin(a), .4)],
  cat: polar(a => 1 + .55 * bump(a, -Math.PI / 2 - .72, .25) + .55 * bump(a, -Math.PI / 2 + .72, .25)),
  drop: polar(a => 1 + .6 * bump(a, -Math.PI / 2, .3)),
  star: polar(a => 1 + .2 * Math.cos(5 * (a + Math.PI / 2))),
  tall: a => [power(Math.cos(a), .75) * .7, power(Math.sin(a), .75) * 1.3],
  flat: a => [power(Math.cos(a), .8) * 1.6, power(Math.sin(a), .8) * .6],
  heart: a => { const t = Math.PI / 2 + a, s = Math.sin(t);
    return [s ** 3 * 1.15, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 14]; },
};
function buildShape(fn) {
  const M = 720, pts = [], len = [0];
  for (let i = 0; i <= M; i++) pts.push(fn(Math.PI / 2 + i / M * TAU));
  for (let i = 1; i <= M; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out = []; let j = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N * len[M];
    while (len[j + 1] < t) j++;
    const f = (t - len[j]) / (len[j + 1] - len[j] || 1);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f]);
  }
  const mx = out.reduce((s, p) => s + p[0], 0) / N, my = out.reduce((s, p) => s + p[1], 0) / N;
  let A = 0;
  out.forEach((p, i) => { const q = out[(i + 1) % N]; A += p[0] * q[1] - q[0] * p[1]; });
  const k = CFG.radius * Math.sqrt(Math.PI / Math.abs(A / 2));
  return { x: out.map(p => (p[0] - mx) * k), y: out.map(p => (p[1] - my) * k) };
}
const FORMS = Object.fromEntries(Object.entries(SHAPES).map(([k, f]) => [k, buildShape(f)]));

/* ── Состояние тела ── */
const arr = () => new Float64Array(N);
const x = arr(), y = arr(), vx = arr(), vy = arr(), px = arr(), py = arr(), qx = arr(), qy = arr();
const grabW = arr(), grabX = arr(), grabY = arr(), stick = arr(), stickSide = new Int8Array(N);
const body = { cx: 0, cy: 0, vx: 0, vy: 0, th: 0, a: 1, b: 0, c: 0, d: 1, ground: 0, bottom: 0, left: 0, right: 0, top: 0 };
const ptr = { x: 0, y: 0, tx: 0, ty: 0, tvx: 0, tvy: 0, seen: false, held: false, item: null, clone: null, id: null, moved: 0, downAt: 0, movedAt: -99 };
const face = {
  gx: 0, gy: 0, blink: 2, squint: 0, shake: 0, dizzy: 0, spin: 1,
  parts: [{ hx: -5, hy: -2 }, { hx: 5, hy: -2 }, { hx: 0, hy: 5 }].map(p => ({ ...p, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, max: 9 })),
};
face.parts[2].max = 10.5;
let splashWait = 0, lastImpact = 0;

function spawnBody(cx, cy) {
  const f = FORMS.ball;
  for (let i = 0; i < N; i++) { x[i] = cx + (qx[i] = f.x[i]); y[i] = cy + (qy[i] = f.y[i]); vx[i] = vy[i] = stick[i] = 0; }
  measure();
  for (const p of face.parts) { p.x = cx + p.hx; p.y = cy + p.hy; p.vx = p.vy = p.a = p.va = 0; }
}
function moveBody(dx, dy) {
  for (let i = 0; i < N; i++) { x[i] = clamp(x[i] + dx, 0, W); y[i] = clamp(y[i] + dy, 0, FLOOR); stick[i] = 0; }
  for (const p of face.parts) { p.x += dx; p.y += dy; }
  measure();
}
function push(dx, dy) { for (let i = 0; i < N; i++) { vx[i] += dx; vy[i] += dy; stick[i] = 0; } }

// Центр, поворот и деформация. Матрица a..d уже без поворота: лицо не катится вместе с телом.
function measure() {
  let cx = 0, cy = 0, ux = 0, uy = 0, l = 1e9, r = -1e9, t = 1e9, bt = -1e9;
  for (let i = 0; i < N; i++) {
    cx += x[i]; cy += y[i]; ux += vx[i]; uy += vy[i];
    if (x[i] < l) l = x[i]; if (x[i] > r) r = x[i]; if (y[i] < t) t = y[i]; if (y[i] > bt) bt = y[i];
  }
  cx /= N; cy /= N;
  let a = 0, b = 0, c = 0, d = 0, xx = 0, xy = 0, yy = 0;
  for (let i = 0; i < N; i++) {
    const rx = x[i] - cx, ry = y[i] - cy;
    a += rx * qx[i]; b += rx * qy[i]; c += ry * qx[i]; d += ry * qy[i];
    xx += qx[i] * qx[i]; xy += qx[i] * qy[i]; yy += qy[i] * qy[i];
  }
  const det = xx * yy - xy * xy, th = Math.atan2(c - b, a + d), co = Math.cos(th), si = Math.sin(th);
  const A = (a * yy - b * xy) / det, B = (b * xx - a * xy) / det, C = (c * yy - d * xy) / det, D = (d * xx - c * xy) / det;
  Object.assign(body, { cx, cy, vx: ux / N, vy: uy / N, th, left: l, right: r, top: t, bottom: bt,
    a: A * co - B * si, b: A * si + B * co, c: C * co - D * si, d: C * si + D * co });
}
const toWorld = (lx, ly) => [body.cx + body.a * lx + body.b * ly, body.cy + body.c * lx + body.d * ly];

function step(dt) {
  time += dt;
  const f = FORMS[ctl.form], m = ease(13, dt), sq = 1 - ctl.squash;
  for (let i = 0; i < N; i++) {
    qx[i] += (f.x[i] * ctl.size * grow / sq - qx[i]) * m; qy[i] += (f.y[i] * ctl.size * grow * sq - qy[i]) * m;
  }
  const ovx = body.vx, ovy = body.vy;
  measure();
  const { cx, cy, th } = body, grounded = body.ground > 0;
  const upright = ptr.held || ctl.roll ? 0 : grounded ? .4 : .05;
  const ang = th - clamp(th, -.5, .5) * upright, co = Math.cos(ang), si = Math.sin(ang);
  const breath = ptr.held ? 0 : Math.sin(time * 2.6) * .02;
  const lean = ptr.held || !grounded || ctl.roll ? 0 : face.gx * .06 + ctl.lean;
  const k = (ptr.held ? CFG.heldStiffness : CFG.stiffness) * ctl.kMul * [1, 1.9, 1.4, 1, .65, .4][opts.jelly], g = airG() * ctl.grav;

  let L = 0, I = 0;
  for (let i = 0; i < N; i++) {
    const rx = x[i] - cx, ry = y[i] - cy;
    L += rx * (vy[i] - body.vy) - ry * (vx[i] - body.vx); I += rx * rx + ry * ry;
  }
  const om = L / I;
  if (ptr.held) {
    const s = ease(45, dt);
    const nx = ptr.tx + (clamp(ptr.x, 3, W - 3) - ptr.tx) * s, ny = ptr.ty + (clamp(ptr.y, 3, FLOOR - 3) - ptr.ty) * s;
    ptr.tvx = (nx - ptr.tx) / dt; ptr.tvy = (ny - ptr.ty) / dt; ptr.tx = nx; ptr.ty = ny;
  }
  const drag = .15 + (ctl.glide && body.vy > 0 ? ctl.glide : 0);
  for (let i = 0; i < N; i++) {
    const lx = qx[i] * (1 - breath) - qy[i] * lean, ly = qy[i] * (1 + breath);
    const rx = x[i] - cx, ry = y[i] - cy;
    let ax = k * (cx + co * lx - si * ly - x[i]) - CFG.damping * (vx[i] - body.vx + om * ry) - vx[i] * .15;
    let ay = k * (cy + si * lx + co * ly - y[i]) - CFG.damping * (vy[i] - body.vy - om * rx) - vy[i] * drag + g;
    if (ctl.roll) { const t = ctl.roll * 12 - om; ax -= t * ry * 10; ay += t * rx * 10; }
    if (ptr.held) {
      const w = grabW[i];
      ax += w * (CFG.grip * (ptr.tx + grabX[i] - x[i]) + 70 * (ptr.tvx - vx[i]));
      ay += w * (CFG.grip * (ptr.ty + grabY[i] - y[i]) + 70 * (ptr.tvy - vy[i]));
    }
    vx[i] += ax * dt; vy[i] += ay * dt;
    const sp = Math.hypot(vx[i], vy[i]);
    if (sp > CFG.maxSpeed) { vx[i] *= CFG.maxSpeed / sp; vy[i] *= CFG.maxSpeed / sp; }
    px[i] = x[i]; py[i] = y[i]; x[i] += vx[i] * dt; y[i] += vy[i] * dt;
  }
  solveSkin(); solveArea(); solveArea();
  for (let i = 0; i < N; i++) { vx[i] = (x[i] - px[i]) / dt; vy[i] = (y[i] - py[i]) / dt; }
  collide(dt);
  stepFace(dt, Math.hypot(body.vx - ovx, body.vy - ovy) / dt);
}

function solveSkin() {   // соседние точки держат расстояние
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, rest = Math.hypot(qx[j] - qx[i], qy[j] - qy[i]);
    const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy) || 1e-6;
    const f = (d - rest) / d * (d > rest * 1.6 ? .3 : d > rest ? .08 : .12);
    x[i] += dx * f; y[i] += dy * f; x[j] -= dx * f; y[j] -= dy * f;
  }
}
const nrmX = arr(), nrmY = arr();
function solveArea() {   // сплющился по высоте, значит раздался в ширину
  let A = 0, A0 = 0, G = 0;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, h = (i + N - 1) % N;
    A += x[i] * y[j] - x[j] * y[i]; A0 += qx[i] * qy[j] - qx[j] * qy[i];
    nrmX[i] = (y[j] - y[h]) / 2; nrmY[i] = (x[h] - x[j]) / 2; G += nrmX[i] ** 2 + nrmY[i] ** 2;
  }
  const lam = -(A - A0) / 2 / (G || 1) * .35;
  for (let i = 0; i < N; i++) { x[i] += clamp(nrmX[i] * lam, -1, 1); y[i] += clamp(nrmY[i] * lam, -1, 1); }
}

function collide(dt) {
  let hit = 0, hx = 0, hy = 0, floorPts = 0;
  body.ground = Math.max(0, body.ground - dt); splashWait -= dt;
  const up = ctl.grav < 0;
  // Платформа твёрдая, только если он целиком оказался выше неё
  for (const p of plats) p.on = !ptr.held && !up && actKind !== 'ref' && (p.on ? body.cy < p.y : body.bottom <= p.y + 1);
  const note = (s, i) => { if (s > hit) { hit = s; hx = x[i]; hy = y[i]; } };
  for (let i = 0; i < N; i++) {
    if (stick[i] > 0) {
      stick[i] -= dt;
      if (ptr.held || up) stick[i] = 0;
      else if (stickSide[i] === 3) { y[i] = 0; vy[i] = 0; vx[i] *= .96; }
      else { x[i] = stickSide[i] === 1 ? 0 : W; vx[i] = 0; vy[i] *= .985; }
    }
    let lvl = FLOOR;
    for (const p of plats) if (p.on && p.y < lvl && x[i] > p.x0 && x[i] < p.x1 && py[i] <= p.y + 1.5) lvl = p.y;
    if (y[i] > lvl) {
      const vn = vy[i]; y[i] = lvl; floorPts++;
      if (vn > 0) {
        note(vn, i); vy[i] = -vn * .12;
        vx[i] = Math.sign(vx[i]) * Math.max(0, Math.abs(vx[i]) - CFG.friction * vn * 1.12);
      }
    } else if (y[i] < 0) {
      const vn = -vy[i]; y[i] = 0; if (up) floorPts++;
      if (vn > 0) {
        note(vn, i); vy[i] = 0;
        if (up) vx[i] = Math.sign(vx[i]) * Math.max(0, Math.abs(vx[i]) - CFG.friction * vn);
        else { vx[i] *= .9; if (vn > 90) { stick[i] = CFG.wallStick * rand(.4, 1); stickSide[i] = 3; } }
      }
    }
    if (x[i] < 0 || x[i] > W) {
      const left = x[i] < 0, vn = left ? -vx[i] : vx[i]; x[i] = left ? 0 : W;
      if (vn > 0) { note(vn, i); vx[i] = 0; vy[i] *= .97; if (vn > 90) { stick[i] = CFG.wallStick * rand(.4, 1); stickSide[i] = left ? 1 : 2; } }
    }
  }
  if (floorPts > 1) body.ground = .08;
  if (hit > 150 && splashWait <= 0) {
    splashWait = .25; lastImpact = hit;
    if (hit > 250) { face.squint = Math.max(face.squint, .35); face.shake = Math.min(1, face.shake + hit / 1400); }
    onImpact(hx, hy, hit);
  }
}

/* Глаза и рот плавают в желе. Чем сильнее трясут, тем слабее их держит. */
function stepFace(dt, acc) {
  face.shake = clamp(face.shake + (clamp((acc - 2600) / 9000, 0, 1.6) * CFG.shakeGain * (ptr.held ? 1 : .3) - CFG.shakeCalm) * dt, 0, 1);
  const s = Math.min(1, face.shake * 1.35), free = (1 - s) ** 2, k = CFG.faceSpring * free + 1.5, c = 13 * free + 1.4;
  const det = body.a * body.d - body.b * body.c || 1, flip = ctl.grav < 0 ? -1 : 1, sz = Math.sqrt(ctl.size) * grow;
  const ps = face.parts;
  for (const p of ps) {
    const [hx, hy] = toWorld((p.hx + face.gx * 2.2) * sz, (p.hy * flip + face.gy * 1.6) * sz);
    const rx = p.x - body.cx, ry = p.y - body.cy;
    p.vx += (k * (hx - p.x) - c * (p.vx - body.vx) + s * s * (rand(-1, 1) * 2600 - ry * 45 * face.spin)) * dt;
    p.vy += (k * (hy - p.y) - c * (p.vy - body.vy) + s * s * (rand(-1, 1) * 2600 + rx * 45 * face.spin)) * dt;
    p.va += (-p.a * 90 * free - p.va * (1 + 9 * free) + s * s * face.spin * 60) * dt;
    p.a += p.va * dt; if (p.a > Math.PI) p.a -= TAU; if (p.a < -Math.PI) p.a += TAU;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {   // не слипаются
    const a = ps[i], b = ps[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01;
    if (d < 6) { const f = (6 - d) / d * .12; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; }
  }
  for (const p of ps) {                                          // и не вылезают наружу
    const rx = p.x - body.cx, ry = p.y - body.cy;
    const lx = (body.d * rx - body.b * ry) / det, ly = (body.a * ry - body.c * rx) / det, l = Math.hypot(lx, ly), mx = p.max * sz;
    if (l > mx) {
      const [nx, ny] = toWorld(lx / l * mx, ly / l * mx); p.x = nx; p.y = ny;
      const u = Math.hypot(rx, ry) || 1, out = ((p.vx - body.vx) * rx + (p.vy - body.vy) * ry) / u;
      if (out > 0) { p.vx -= 1.5 * out * rx / u; p.vy -= 1.5 * out * ry / u; }
    }
    if (body.cy < FLOOR) p.y = Math.min(p.y, FLOOR - 4);
    p.x = clamp(p.x, 3, W - 3);
  }
}
function inside(X, Y) {
  let c = false, near = false;
  for (let i = 0, j = N - 1; i < N; j = i++) {
    if ((y[i] > Y) !== (y[j] > Y) && X < (x[j] - x[i]) * (Y - y[i]) / (y[j] - y[i]) + x[i]) c = !c;
    if (Math.hypot(x[i] - X, y[i] - Y) < 2.5) near = true;
  }
  return c || near;
}
