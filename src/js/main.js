'use strict';
/* Мышь, меню и главный цикл */

const track = e => { const X = e.clientX / P, Y = e.clientY / P; if (Math.hypot(X - ptr.x, Y - ptr.y) > .5) ptr.movedAt = time; ptr.x = X; ptr.y = Y; ptr.seen = true; };
const itemAt = (X, Y) => [...items].reverse().find(it => !it.inside && Math.hypot(it.x - X, it.y - Y) < it.r + 3);
function dragItem(it, e) { ptr.item = it; ptr.id = e.pointerId; it.state = 'drag'; it.homing = 0; it.still = false; it.face = 0; it.born = time; document.body.classList.add('dragging'); }

canvas.addEventListener('pointerdown', e => {
  wakeAudio(); if (e.button || ptr.held || ptr.item) return; track(e);
  if (ctl.tap) { ctl.tap(ptr.x, ptr.y); return; }
  const it = itemAt(ptr.x, ptr.y), cl = !it && !inside(ptr.x, ptr.y) && cloneAt(ptr.x, ptr.y);
  const nb = !it && !cl && !inside(ptr.x, ptr.y) && palAt(ptr.x, ptr.y); if (nb) { palTap(nb); return; }
  if (!it && !cl && !inside(ptr.x, ptr.y)) { const pt = petAt(ptr.x, ptr.y); if (pt) { petTap(pt); return; } if (giftAt(ptr.x, ptr.y)) { takeGift(); return; } if (bedAt(ptr.x, ptr.y)) { openGarden(); return; } }
  if (cl) { ptr.clone = cl; ptr.id = e.pointerId; ptr.moved = 0; cl.lock = null; cl.goal = null; canvas.setPointerCapture(e.pointerId); return; }
  if (it) {
    if (it.state === 'held') onRob(); else if (it.state === 'act') setAct(null);
    ptr.moved = 0; ptr.itemAt = performance.now(); dragItem(it, e); it.born = time + .9; canvas.setPointerCapture(e.pointerId); return;
  }
  if (lampHere(ptr.x, ptr.y)) { feat('lamp'); lampTap(); room.lamp = !room.lamp; sfx(1300, .04, 'square', .08); return; }
  if (!inside(ptr.x, ptr.y)) return;
  canvas.setPointerCapture(e.pointerId);
  Object.assign(ptr, { held: true, id: e.pointerId, tx: ptr.x, ty: ptr.y, tvx: 0, tvy: 0, moved: 0, downAt: performance.now(), sx: ptr.x, sy: ptr.y, told: false });
  let sum = 0;   // хватаем место под курсором, остальное тянется следом
  for (let i = 0; i < N; i++) { grabX[i] = x[i] - ptr.x; grabY[i] = y[i] - ptr.y; sum += grabW[i] = Math.exp(-(grabX[i] ** 2 + grabY[i] ** 2) / 160) + 1e-4; }
  for (let i = 0; i < N; i++) grabW[i] = Math.min(1.5, grabW[i] * N * .32 / sum);
});
addEventListener('pointermove', onMove);
function onMove(e) {
  if ((ptr.held || ptr.item || ptr.clone) && e.pointerId !== ptr.id) return;
  const ox = ptr.x, oy = ptr.y; track(e);
  if (ptr.held) { ptr.moved = Math.max(ptr.moved, Math.hypot(ptr.x - ptr.sx, ptr.y - ptr.sy)); if (ptr.moved > 2 && !ptr.told) { ptr.told = true; onGrab(); } }
  else if (ptr.item || ptr.clone) ptr.moved += Math.hypot(ptr.x - ox, ptr.y - oy);
  else if (e.target === canvas && inside(ptr.x, ptr.y)) onPet(Math.min(8, Math.hypot(ptr.x - ox, ptr.y - oy)));
}
function release(e) {
  if (e.pointerId !== ptr.id) return;
  if (ptr.clone) dropClone();
  else if (ptr.item) {
    const it = ptr.item; ptr.item = null; document.body.classList.remove('dragging');
    const over = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('#dock') && !desk;   // вернул в меню или в корзину
    if (over && !(ptr.fromBar && ptr.moved < 4)) { ptr.fromBar = false; ptr.id = null; discard(it); return; }
    it.state = 'loose'; it.cool = 0; it.thrown = 2.5;
    it.vx = clamp(it.vx, -380, 380); it.vy = clamp(it.vy, -380, 380); const near = cloneAt(ptr.x, ptr.y);
    if (ptr.fromBar && ptr.moved < 4) serve(it); else if (near && !near.tmp && e.type === 'pointerup') giveClone(near, it);
    if (!ptr.fromBar && ptr.moved < 3 && performance.now() - ptr.itemAt < 420 && e.type === 'pointerup' && !stageBusy()) { it.thrown = 0; it.vx = it.vy = 0; it.cool = 1; useItem(it); } else tipUse();
    ptr.fromBar = false;
  } else if (ptr.held) {
    ptr.held = false;
    if (e.type === 'pointerup' && ptr.moved <= 2 && performance.now() - ptr.downAt < 350) onPoke(); else if (ptr.told) onRelease();
  } else return;
  ptr.id = null;
  if (e.pointerType !== 'mouse') setTimeout(() => { if (!ptr.held && !ptr.item) ptr.seen = false; }, 1500);
}
canvas.addEventListener('dblclick', e => {   // двойной щелчок в воздухе: зовёт прокатиться на курсоре
  track(e); if (ptr.held || ptr.item || ctl.hidden || actKind === 'ref' || cloneAt(ptr.x, ptr.y) || inside(ptr.x, ptr.y) || itemAt(ptr.x, ptr.y) || lampHere(ptr.x, ptr.y)) return;
  setAct(rideCursor(12), 'катается на курсоре', held ? 'item' : 'cursor');
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, release);
document.documentElement.addEventListener('pointerleave', () => { if (!ptr.held && !ptr.item) ptr.seen = false; });

/* ── Меню. Можно тащить в комнату, а можно просто нажать ── */
const barEl = document.getElementById('bar'), slots = {};
function serve(it) { it.x = clamp(body.cx + rand(-5, 5), 8, W - 8); it.y = Math.max(8, body.top - 62); it.vx = 0; it.vy = 20; it.thrown = 2.5; it.cool = 0; it.homing = 4; }
function fetchFromBar(id) {
  if (actKind === 'ref') setAct(null);
  let it = items.find(i => i.id === id);
  if (it && it.state === 'held') return null;                                  // уже у него
  if (it) { if (it.state === 'act') setAct(null); }
  else { wake(id); it = makeItem(id, W / 2, FLOOR - 10); if (items.length > 6) { const old = items.find(i => i.state === 'loose' && i !== it); if (old) removeItem(old, true); } }
  return it;
}
function another(id) { if (held && held.id === id) { setAct(null); playItem(); } }
for (const [id, d] of Object.entries(ITEMS)) {
  const b = document.createElement('button'), s = SPR[id], c = document.createElement('canvas'), n = document.createElement('small');
  b.type = 'button'; c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0);
  const k = s.width > 20 ? 2 : Math.min(3, Math.floor(44 / s.height), Math.floor(56 / s.width) || 1); c.style.width = s.width * k + 'px'; c.style.height = s.height * k + 'px';
  b.append(c, n); barEl.append(b); slots[id] = { b, n };
  b.addEventListener('pointerdown', e => {
    wakeAudio(); if (e.button || ptr.held || ptr.item) return; track(e); if (locked(id)) { hintCraft(id); return; }
    const it = fetchFromBar(id); if (!it) { another(id); return; }
    ptr.moved = 0; ptr.fromBar = true; it.x = ptr.x; it.y = Math.min(ptr.y, FLOOR - it.r); it.vx = it.vy = 0; dragItem(it, e);
  });
  b.addEventListener('click', e => { if (e.detail) return; wakeAudio(); if (locked(id)) { hintCraft(id); return; } const it = fetchFromBar(id); if (it) { it.state = 'loose'; serve(it); } else another(id); });   // с клавиатуры
}
/* Полки по десять вещей и корзина */
const SHELVES = ['классика', 'затеи', 'игрушки', 'сюрпризы', 'техника'], plain = Object.keys(ITEMS).filter(id => !MADE[id]), ids = [...plain, ...CRAFTED], pages = Math.ceil(ids.length / 10), firstMade = plain.length / 10; let page = 0;
ids.forEach(id => barEl.append(slots[id].b));
function showPage(p) {
  page = (p + pages) % pages; const kd = document.getElementById('kind'); kd.textContent = page < firstMade ? 'Мастерская' : 'К вещам'; kd.setAttribute('aria-pressed', String(page >= firstMade)); ids.forEach((id, i) => { slots[id].b.hidden = Math.floor(i / 10) !== page; });
  document.getElementById('shelf').textContent = page < firstMade ? `${SHELVES[page]} ${page + 1}/${firstMade}` : `крафт ${page - firstMade + 1}/${pages - firstMade}`; markPairs();
}
function markPairs() {
  const h = held && held.id, far = [false, false];
  ids.forEach((id, i) => { const key = h && !locked(id) && comboOf(h, id), ok = !!key; slots[id].b.classList.toggle('pair', ok); slots[id].b.classList.toggle('build', ok && !!CRAFT[key]); if (ok && Math.floor(i / 10) !== page) far[Math.floor(i / 10) > page ? 1 : 0] = true; const sc = h && !ok && !locked(id) && sceneWith(h, id); const s2 = !!sc && !(REFS[sc].part > chapters() + 1); slots[id].b.classList.toggle('scn', s2); if (!locked(id)) slots[id].b.title = ITEMS[id].name + (ok ? CRAFT[key] ? '. Из этого можно собрать новое' : '. Сочетается с тем, что у него в руках' : s2 ? '. Вместе что-то случится' : ''); });
  document.getElementById('next').classList.toggle('pair', far[1]); document.getElementById('prev').classList.toggle('pair', far[0]);
}
document.getElementById('prev').addEventListener('click', () => { showPage(page - 1); sfx(400, .05, 'square', .06); });
document.getElementById('next').addEventListener('click', () => { showPage(page + 1); sfx(500, .05, 'square', .06); });
document.getElementById('kind').addEventListener('click', () => { showPage(page < firstMade ? firstMade : 0); sfx(page < firstMade ? 440 : 560, .06, 'square', .07); });
function discard(it) { if (it.id === 'cookie') sig('ftrash'); if (it.state === 'act' || it.state === 'held') setAct(null); removeItem(it, true); sfx(420, .16, 'triangle', .1, 120); }
document.getElementById('trash').addEventListener('click', () => { if (!items.length && !clones.length) return; feat('shoo'); [...clones].forEach(c => mergeClone(c, true)); const had = !!held; setAct(null); [...items].forEach(it => removeItem(it, true)); photos.splice(0); for (let i = props.length - 1; i >= 0; i--) props.splice(i, 1); sfx(420, .2, 'triangle', .12, 90); if (had) line('rob'); });
function refreshBar() {
  document.getElementById('combos').textContent = `сочетания ${COMBO_KEYS.filter(k => mem.tricks.has('combo:' + k)).length}/${COMBO_KEYS.length} · крафт ${craftCount()}/${CRAFTED.length}`; $('scenes').title = `Достижения: ${gotAch.size}/${ACH.length}`;
  for (const [id, { b, n }] of Object.entries(slots)) {
    const a = ITEMS[id].acts, k = a.filter(q => mem.tricks.has(q.key)).length; n.textContent = `${k}/${a.length}`;
    const no = locked(id); b.classList.toggle('locked', no); b.classList.toggle('paid', no && !!PAID[id]); b.title = no ? PAID[id] ? `${ITEMS[id].name}: ${PAID[id]} ${bulkWord(PAID[id])} в лавке` : 'Ещё не собрано. Нажми, он подскажет' : ITEMS[id].name; if (no) { n.textContent = PAID[id] || '?'; b.setAttribute('aria-label', PAID[id] ? `${ITEMS[id].name}, купить за ${PAID[id]}` : 'Закрытая вещь, её надо собрать'); continue; }
    b.setAttribute('aria-label', `${ITEMS[id].name}, открыто действий: ${k} из ${a.length}`);
  }
}
const muteEl = document.getElementById('mute');
function setMuted(v) { muted = v; muteEl.textContent = muted ? 'Звук выкл' : 'Звук вкл'; muteEl.setAttribute('aria-pressed', String(muted)); }
muteEl.addEventListener('click', () => { wakeAudio(); setMuted(!muted); });

/* ── Цикл: физика всегда 240 Гц ── */
const DT = 1 / 240;
let last = 0, acc = 0, shownHeld = null;
function advance(dt) {
  acc += dt;
  while (acc >= DT) { step(DT); acc -= DT; for (let i = items.length - 1; i >= 0; i--) if (items[i]) stepItem(items[i], DT); }
  think(dt); stepFx(dt);
  const h = held && held.id; if (h !== shownHeld) { if (shownHeld) slots[shownHeld].b.classList.remove('held'); if (h) slots[h].b.classList.add('held'); markPairs(); shownHeld = h; }
}
let loop = 0;
function frame(now, my) {
  const dt = clamp((now - last) / 1000 || 1 / 60, .001, .05); last = now;
  advance(dt * ctl.slow); draw(); drawPortrait(); drawFoe(dt);
  canvas.style.cursor = ctl.curHide ? 'none' : ctl.tap ? 'pointer' : ptr.held || ptr.item || ptr.clone ? 'grabbing' : ptr.seen && (cloneAt(ptr.x, ptr.y) || palAt(ptr.x, ptr.y) || petAt(ptr.x, ptr.y) || giftAt(ptr.x, ptr.y) || bedAt(ptr.x, ptr.y) || inside(ptr.x, ptr.y) || itemAt(ptr.x, ptr.y)) ? 'grab' : 'default';
  (pip || window).requestAnimationFrame(t => { if (my === loop) frame(t, my); });
}
function startLoop() { const my = ++loop; (pip || window).requestAnimationFrame(t => { if (my === loop) frame(t, my); }); }
showPage(0); if (PLACES[mem.place] && (mem.place !== 'space' || has('craft:ship'))) room.place = mem.place; refreshWhere(); restoreClone(mem.clone); refreshGrowth(); checkHats(true); refreshBar(); { const h = new Date().getHours(); if (h < 5) setTimeout(() => feat('night'), 4000); }
addEventListener('keydown', e => { if (e.code === 'Space' && ctl.tap && (e.target === document.body || e.target === canvas)) { e.preventDefault(); if (!e.repeat) ctl.tap(target().x, target().y); } });
 resize(); addEventListener('resize', resize);
spawnBody(W / 2, FLOOR * .4);
setTimeout(() => line(mem.met ? 'again' : 'hello'), 1400); if (!opts.name) setTimeout(() => line('noname'), 5500); remember();
startLoop();
