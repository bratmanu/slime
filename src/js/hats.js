'use strict';
/* Рост и шапки. Шапки выводятся из открытых действий, поэтому отдельно их хранить не нужно. */

const trickCount = () => [...mem.tricks].filter(k => !/^(combo|craft|ref|feat|clonecount|place):/.test(k)).length;
const comboCount = () => COMBO_KEYS.filter(k => mem.tricks.has('combo:' + k)).length;
const itemCount = id => ITEMS[id].acts.filter(a => mem.tricks.has(a.key)).length;
const byTricks = n => () => ['действия', trickCount(), n];
const byCombos = n => () => ['сочетания', comboCount(), n];
const byItem = (id, n) => () => [ITEMS[id].short || ITEMS[id].name, itemCount(id), n];   // пороги прежние, чтобы уже выданные шапки не пропали
const bought = id => () => ['лавка', mem.eco.own.includes('h2_' + id) ? 1 : 0, 1];
const byCrafts = n => () => ['крафт', craftCount(), n];

// sink: на сколько пикселей шапка надета вглубь головы
const HATS = {
  party:      { name: 'колпак',     spr: 'hatParty',     sink: 3, need: byTricks(3) },
  flower:     { name: 'цветок',     spr: 'hatFlower',    sink: 3, side: 6, need: byCombos(1) },
  bow:        { name: 'бантик',     spr: 'hatBow',       sink: 4, side: -5, need: byTricks(8) },
  santa:      { name: 'новогодняя', spr: 'hatSanta',     sink: 5, need: byCombos(3) },
  ushanka:    { name: 'ушанка',     spr: 'hatUshanka',   sink: 7, need: byTricks(20) },
  tophat:     { name: 'цилиндр',    spr: 'hatTop',       sink: 3, need: byCombos(5) },
  propeller:  { name: 'пропеллер',  spr: 'hatPropeller', sink: 4, need: byTricks(35) },
  chef:       { name: 'поварская',  spr: 'hatChef',      sink: 3, need: byItem('cookie', 8) },
  glasses:    { name: 'очки',       spr: 'glasses',      eyes: true, need: byItem('book', 7) },
  headphones: { name: 'наушники',   spr: 'hatPhones',    wrap: true, need: byItem('guitar', 8) },
  wizard:     { name: 'волшебная',  spr: 'hatWizard',    sink: 5, need: byItem('wand', 7) },
  cowboy:     { name: 'ковбойская', spr: 'hatCowboy',    sink: 5, need: byItem('pistol', 9) },
  pirate:     { name: 'пиратская',  spr: 'hatPirate',    sink: 4, need: byItem('bomb', 8) },
  helmet:     { name: 'каска',      spr: 'hatHelmet',    sink: 4, need: byCrafts(3) },
  antenna:    { name: 'антенны',    spr: 'hatAntenna',   sink: 4, need: byCrafts(10) },
  crown:      { name: 'корона',     spr: 'hatCrown',     sink: 3, need: byCombos(18) },
  hero:       { name: 'повязка героя', spr: 'band',    sink: 9, need: () => ['сюжет', chapters(), 1] },
  shades:     { name: 'тёмные очки', spr: 'shades',     eyes: true, need: () => ['сюжет', chapters(), 3] },
  straw:      { name: 'соломенная', spr: 'hatStraw',     sink: 5, need: () => ['сюжет', chapters(), 5] },
  legend:     { name: 'легенда',    spr: 'hairGold',     sink: 5, need: () => ['сюжет', chapters(), 7] },
  beard:      { name: 'борода мастера', spr: 'beard',    neck: true, need: byCrafts(40) },
  champ:      { name: 'чемпионская', spr: 'hatPork',    sink: 4, need: () => ['медали', medalCount(), 12] },
  farmer:     { name: 'арбузная',  spr: 'melonHat',     sink: 5, need: () => ['прогулки', Object.keys(REFS).filter(k => REFS[k].cat === 'walk' && has('ref:' + k)).length, 8] },
  ears:       { name: 'ушки',       spr: 'hatEars',      sink: 5, need: bought('ears') },
  egg:        { name: 'яичница',    spr: 'hatEgg',       sink: 4, need: bought('egg') },
  donut:      { name: 'пончик',     spr: 'hatDonut',     sink: 5, need: bought('donut') },
  duckhat:    { name: 'уточка',     spr: 'duck',         sink: 4, need: bought('duckhat') },
  shroom:     { name: 'мухомор',    spr: 'hatShroom',    sink: 6, need: bought('shroom') },
  viking:     { name: 'викинг',     spr: 'hatViking',    sink: 6, need: bought('viking') },
  drop:       { name: 'золотой бульк', spr: 'hatDrop',   sink: 3, need: bought('drop') },
  halo:       { name: 'нимб',       spr: 'hatHalo',      sink: -4, need: byTricks(175) },
};
const hasHat = id => { const [, n, max] = HATS[id].need(); return n >= max; };

/* ── Шапка слегка живая: подлетает, когда он падает ── */
const hatPos = { x: 0, y: -99, vy: 0 };
function stepHat(dt) {
  const up = ctl.grav < 0, a = up ? body.bottom : body.top;
  hatPos.x += (body.cx + face.gx - hatPos.x) * ease(45, dt);
  if (up) { hatPos.y = a; hatPos.vy = 0; return; }
  hatPos.vy += CFG.gravity * .8 * dt; hatPos.y += hatPos.vy * dt;
  if (hatPos.y > a) { hatPos.y = a; hatPos.vy = Math.min(hatPos.vy, body.vy); }
  if (hatPos.y < a - 9) { hatPos.y = a - 9; hatPos.vy = Math.max(hatPos.vy, body.vy); }
}
function drawHat(id) {
  const h = typeof id === 'string' ? HATS[id] : id, s = SPR[h.spr], up = ctl.grav < 0;
  if (h.eyes) return spr(h.spr, (face.parts[0].x + face.parts[1].x) / 2, (face.parts[0].y + face.parts[1].y) / 2);
  if (h.neck) return spr(h.spr, body.cx, body.cy + BODYR() * .75);
  if (h.wrap) {   // дужка идёт по голове, чашки по бокам
    const z = Math.sqrt(ctl.size) * grow, f = up ? -1 : 1;
    for (let a = Math.PI; a <= TAU; a += .03) { const [X, Y] = toWorld(Math.cos(a) * 15.5 * z, Math.sin(a) * 15.5 * z * f); rect('#3a1c33', X - 1, Y - 1, 3, 3); }
    for (let a = Math.PI + .1; a <= TAU - .1; a += .03) { const [X, Y] = toWorld(Math.cos(a) * 15.5 * z, Math.sin(a) * 15.5 * z * f); rect('#7e8798', X, Y, 1, 1); }
    for (const d of [-1, 1]) { const [X, Y] = toWorld(d * 15 * z, 0); rect('#3a1c33', X - 3, Y - 4, 6, 9); rect('#e8434f', X - 2, Y - 3, 4, 7); rect('#ff8a8f', X - 2, Y - 3, 1, 3); }
    return;
  }
  const Y = up ? hatPos.y + s.height / 2 - h.sink : hatPos.y - s.height / 2 + h.sink + (id === 'halo' ? Math.sin(time * 3) : 0);
  ctx.save(); ctx.translate(Math.round(hatPos.x + (h.side || 0) * dir * grow), Math.round(Y)); ctx.scale(dir, up ? -1 : 1);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(s, -Math.floor(s.width / 2), -Math.floor(s.height / 2)); ctx.restore();
}
const PROP_HATS = Object.fromEntries(Object.entries(HATS).map(([k, h]) => [h.spr, k]));   // те, что он надевает в сценах
function drawHats() {
  if (ctl.wear) { drawHat(ctl.wear); return; }
  const scene = PROP_HATS[ctl.hat], own = opts.hat && hasHat(opts.hat) ? opts.hat : null;
  if (own && (!scene || !!HATS[own].eyes !== !!HATS[scene].eyes)) drawHat(own);
  if (scene) drawHat(scene);
}

/* ── Рост ── */
const STAGES = [['капля', 0, .8], ['комочек', 15, .9], ['слайм', 45, 1], ['большой слайм', 100, 1.1], ['слаймище', 200, 1.2]];
const stageOf = xp => { let i = 0; while (i + 1 < STAGES.length && xp >= STAGES[i + 1][1]) i++; return i; };
const growth = () => { const i = stageOf(mem.xp), n = STAGES[i + 1]; return n ? (mem.xp - STAGES[i][1]) / (n[1] - STAGES[i][1]) : 1; };
function care(n) {
  const was = stageOf(mem.xp); mem.xp += n; const now = stageOf(mem.xp);
  if (now > was) {
    grow = STAGES[now][2]; feel({ joy: .3, trust: .08 }); puff(body.cx, body.cy, 26, { v: 90, icon: 'star', life: 1 });
    [392, 523, 659, 784].forEach((f, i) => setTimeout(() => sfx(f, .16, 'triangle', .13), i * 100)); line('grew'); toast(`Слайм вырос: ${STAGES[now][0]}`);
  }
  remember(); refreshGrowth();
}
function refreshGrowth() {
  const i = stageOf(mem.xp), n = STAGES[i + 1]; grow = STAGES[i][2];
  document.getElementById('growName').textContent = STAGES[i][0];
  document.getElementById('growBar').style.transform = `scaleX(${growth()})`;
  document.getElementById('growNext').textContent = n ? `До стадии «${n[0]}»: ${n[1] - mem.xp}. Гладь его, корми и давай вещи.` : 'Больше уже некуда. Хотя он просит ещё печенья.';
}

/* ── Выдача ── */
let owned = new Set();
const newHats = new Set();
function checkHats(quiet) {
  const now = new Set(Object.keys(HATS).filter(hasHat));
  if (!quiet) for (const id of now) if (!owned.has(id)) { newHats.add(id); toast(`Новая шапка: ${HATS[id].name}`, id); emote('star', 5); [659, 784, 1047].forEach((f, i) => setTimeout(() => sfx(f, .12, 'square', .07), i * 90)); }
  owned = now; checkAch(quiet); document.getElementById('gear').classList.toggle('fresh', newHats.size > 0);
}
function putHat(id) { opts.hat = id; saveOpts(); hatPos.y = body.top - 9; hatPos.vy = 0; if (id) { newHats.delete(id); line('hat'); feel({ joy: .08 }); sfx(500, .1, 'triangle', .12, 800); } checkHats(true); }

const toasts = []; let toastT = 0; const toastEl = document.getElementById('toast');
function toast(text, hat, icon) { toasts.push([text, hat, icon]); if (toasts.length > 8) toasts.shift(); }
function stepToast(dt) {
  if ((toastT -= dt) > 0) return;
  const n = toasts.shift(); if (!n) { if (!toastEl.hidden && !toastEl.matches(':hover, :focus-within')) toastEl.hidden = true; return; }
  toastT = n[1] ? 6 : toasts.length > 2 ? 1.6 : 3; toastEl.hidden = false; toastEl.replaceChildren();
  if (n[1]) toastEl.append(hatIcon(n[1], 2));
  if (n[2]) toastEl.append(iconEl(n[2], 26));
  const s = document.createElement('span'); s.textContent = n[0]; toastEl.append(s);
  if (n[1]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Надеть'; b.addEventListener('click', () => { putHat(n[1]); toastT = 0; toastEl.hidden = true; }); toastEl.append(b); }
}
function hatIcon(id, k) { const s = SPR[HATS[id].spr], c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); c.style.width = s.width * k + 'px'; c.style.height = s.height * k + 'px'; return c; }
