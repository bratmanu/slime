'use strict';
/* Грядка во дворе. Растёт по настоящим часам, даже когда игра закрыта: хранится только время посадки */
const HOUR = 36e5, SEEDS = {
  radish: { name: 'Редиска', h: 1, cost: 5, pay: 15, icon: 'leaf', say: 'она розовая и круглая. родня', ach: 'Хрум', tip: 'за час' },
  sun: { name: 'Подсолнух', h: 3, cost: 10, pay: 35, icon: 'leaf', say: 'он смотрит на солнце. а я на него', ach: 'Повёрнутый на солнце', tip: 'за три часа' },
  melon: { name: 'Арбуз', h: 5, cost: 15, pay: 60, icon: 'melon', gives: 'melon', say: 'я вырастил пуфик!', ach: 'Полосатый рейс', tip: 'за пять часов' },
  cookie: { name: 'Печеньковый куст', h: 7, cost: 20, pay: 85, icon: 'cookie', gives: 'cookie', say: 'печенье растёт на кустах. я знал', ach: 'Мечта сбылась', tip: 'за семь часов' },
  bulk: { name: 'Бульковое дерево', h: 10, cost: 30, pay: 130, icon: 'bulk', say: 'деньги растут на деревьях. проверено', ach: 'Экономика желе', tip: 'за десять часов' },
};
const WATER = .08, bedFrom = s => [0, 1, 2].map(i => { const p = Array.isArray(s) && s[i]; return p && SEEDS[p.k] && Number.isFinite(p.t) ? { k: p.k, t: p.t, w: clamp(Math.floor(p.w) || 0, 0, 3), r: !!p.r } : null; });
const beds = () => mem.eco.bed, grown = p => { const now = Date.now(); if (now < p.t) p.t = now; return Math.min(1, (now - p.t) / (SEEDS[p.k].h * HOUR) + p.w * WATER); };
const thirsty = p => p.w < 3 && grown(p) < 1 && grown(p) >= p.w * .3 + p.w * WATER, ripe = p => !!p && grown(p) >= 1, ripeN = () => beds().filter(ripe).length;
const waitText = p => { const m = Math.ceil((1 - grown(p)) * SEEDS[p.k].h * 60); return m <= 0 ? 'созрело!' : m < 60 ? `ещё ${m} мин` : `ещё ${Math.floor(m / 60)} ч ${m % 60} мин`; };

/* ── Рисунок растения: u от 0 до 1 ── */
function plant(k, X, Y, u) {
  const sway = Math.sin(time * 1.6 + X) * u, g = '#3f9150', G2 = '#74c95c'; if (u < .08) { rect('#5a3222', X - 1, Y - 1, 3, 1); return; }
  if (u < .25) { rect(g, X, Y - 3, 1, 3); rect(G2, X - 1, Y - 4, 1, 1); rect(G2, X + 1, Y - 4, 1, 1); return; }
  const done = u >= 1;
  if (k === 'radish') { const h = 3 + u * 5; for (const d of [-1, 0, 1]) for (let j = 0; j < h; j++) rect(d ? g : G2, X + d * j * .45 + sway * j / h, Y - 2 - j, 2, 1); if (u > .6) { disc('#3a1c33', X, Y - 2, 3); disc('#ff5f8f', X, Y - 2, 2); rect('#ffffff', X - 1, Y - 3, 1, 1); } }
  if (k === 'sun') { const h = Math.round(5 + u * 17); for (let j = 0; j < h; j++) rect(g, X + sway * j / h, Y - 1 - j, 1, 1); rect(G2, X - 3, Y - h * .45, 3, 1); rect(G2, X + 1, Y - h * .6, 3, 1); const x = X + sway, y = Y - h - 1; if (u > .55) { const r = done ? 4 : 2; disc('#3a1c33', x, y, r + 1); disc('#ffd24a', x, y, r); disc('#9b5a35', x, y, r - 2); } else rect(G2, x - 1, y, 3, 2); }
  if (k === 'melon') { for (let j = 0; j < 4 + u * 4; j++) rect(j % 2 ? g : G2, X - 4 + j, Y - 1 - Math.abs(Math.sin(j)) * 2, 2, 1); if (u > .4) { const r = Math.round(1 + u * 3); disc('#3a1c33', X, Y - r - 1, r + 1); disc('#4fae5b', X, Y - r - 1, r); if (r > 2) for (const d of [-2, 0, 2]) rect('#1d4030', X + d, Y - r - 1 - (d ? 1 : 2), 1, d ? 3 : 5); } }
  if (k === 'cookie') { const r = Math.round(2 + u * 3), y = Y - r - 3; rect('#7a4630', X, Y - 4, 1, 4); disc('#1d4030', X, y, r + 1); disc('#4fae5b', X, y, r); rect(G2, X - 2, y - r + 1, 2, 1); if (u > .6) for (const [a, b] of [[-3, 1], [2, -2], [2, 3], [-1, -2]]) { rect('#d9a066', X + a, y + b, done ? 3 : 2, done ? 3 : 2); rect('#5a3222', X + a + 1, y + b, 1, 1); } }
  if (k === 'bulk') { const h = Math.round(5 + u * 11); rect('#3a1c33', X - 1, Y - h, 3, h); rect('#9b5a35', X, Y - h, 1, h); const r = Math.round(1 + u * 4); disc('#1d4030', X + sway, Y - h - 2, r + 1); disc('#8fe3c8', X + sway, Y - h - 2, r); if (u > .6) for (const [a, b] of [[-4, -1], [2, -4], [3, 1], [-1, 2]]) { rect('#1d2c5e', X + a - 1 + sway, Y - h - 3 + b, 3, 4); rect(done ? '#8fd0f5' : '#3f78d6', X + a + sway, Y - h - 2 + b, 1, 2); } }
  if (done && Math.sin(time * 4 + X) > .7) { rect('#ffffff', X + 3, Y - 12, 3, 1); rect('#ffffff', X + 4, Y - 13, 1, 3); }
}
const bedMid = () => Math.round(Math.min(W - 19, W * .84)), bedAt = (X, Y) => room.place === 'yard' && !gameOn && !cup && Math.abs(X - bedMid()) < 17 && Y > FLOOR - 24 && Y < FLOOR + 6;
function drawBeds() {
  if (room.place !== 'yard') return; const X = bedMid(); rect('#3a1c33', X - 16, FLOOR - 6, 33, 7); rect('#9b5a35', X - 15, FLOOR - 5, 31, 5); rect('#c08457', X - 15, FLOOR - 5, 31, 1); rect('#5a3222', X - 14, FLOOR - 6, 29, 2);
  beds().forEach((p, i) => { const x = X - 10 + i * 10; if (!p) return; if (p.w && !thirsty(p)) rect('#3a2218', x - 4, FLOOR - 6, 9, 2); plant(p.k, x, FLOOR - 6, grown(p)); if (thirsty(p) && !ripe(p) && time % 4 < 2.4) spr('drop' in SPR ? 'drop' : 'bulk', x, FLOOR - 32 + Math.sin(time * 3), 0, 1, .6); });
  if (ripeN()) spr('bang', X, FLOOR - 40 + Math.sin(time * 4) * 1.5);
}

/* ── Дела на грядке ── */
function sow(k) { const s = SEEDS[k], i = beds().findIndex(p => !p); if (i < 0 || bulks() < s.cost) return; mem.eco.spent += s.cost; beds()[i] = { k, t: Date.now(), w: 0, r: false }; remember(); feat('sow'); sfx(300, .1, 'sine', .14, 180); noise(.1, .14, 700); speak(pick(['расти! пожалуйста!', 'я буду ждать. я умею. наверное', 'спи, семечко']), 2); }
function pour(i) { const p = beds()[i]; if (!p || !thirsty(p)) return; p.w++; remember(); noise(.35, .12, 2400); sfx(700, .2, 'sine', .08, 400); feat('pour'); }
function pickCrop(i) {
  const p = beds()[i]; if (!ripe(p)) return; const s = SEEDS[p.k], yard = room.place === 'yard', x = yard ? bedMid() - 10 + i * 10 : body.cx; beds()[i] = null; mem.eco.crops++; remember(); earn(s.pay, x, yard ? FLOOR - 24 : body.top - 8); fanfare(); feat('crop:' + p.k); if (mem.eco.crops >= 10) feat('crop10'); speak(s.say, 2.4);
  if (s.gives && yard && !items.some(q => q.id === s.gives) && !(real() && real().own === s.gives)) { const it = makeItem(s.gives, x, FLOOR - 20); it.vx = -50; it.vy = -90; it.cool = 3; }
}
let bedNext = 4;
function stepGarden() {
  if (time < bedNext || gameOn || cup) return; bedNext = time + 1; for (const p of beds()) if (p && !p.r && ripe(p)) { p.r = true; remember(); toast(`Созрело: ${SEEDS[p.k].name.toLowerCase()}. Загляни на грядку`, null, SEEDS[p.k].icon); }
  if (bedDlg.open) tickGarden();
}
function* tendBeds() {   // слайм сам ходит к грядке и поливает
  const X = bedMid(); yield* goTo(clamp(X - 30, 20, W - 20), 10, 6); faceTo(X); const i = beds().findIndex(p => p && thirsty(p));
  if (i >= 0) { const c = { on: true }; ctl.arms = true; hold(18, -12); front(() => { if (!c.on) return; const x = body.cx + 20, y = body.cy - 14; rect('#3a1c33', x - 5, y - 4, 11, 9); rect('#8fd0f5', x - 4, y - 3, 9, 7); rect('#3a1c33', x + 6, y - 3, 5, 2); for (let k = 0; k < 6; k++) { const t = (time * 2 + k / 6) % 1; rect('#6cb0f0', x + 10 + t * 5 + k % 3, y + t * (FLOOR - y - 6), 1, 2); } }); speak('пей, маленькое', 1.4); yield* wait(1.8); pour(i); c.on = false; ctl.arms = false; ctl.eyes = 'happy'; yield* tell('я помог. оно подросло', 1.5); }
  else if (ripeN()) { ctl.eyes = 'hearts'; yield* tell('созрело! собирай, а то съем', 1.8); }
  else { lookAt({ x: X, y: FLOOR - 10 }); ctl.eyes = 'wide'; yield* during(2.4, () => { ctl.squash = .15; }); ctl.squash = 0; yield* tell(pick(['смотрю, как растёт. очень медленное кино', 'кажется, оно пошевелилось', 'я ему спел. шёпотом']), 1.9); }
  feel({ joy: .07, bore: -.2 });
}

/* ── Окно ── */
const bedDlg = document.getElementById('garden'); let bedSig = '', bedView = [];
const bedState = () => beds().map(p => p ? p.k + (ripe(p) ? 'R' : thirsty(p) ? 'W' : '') : '-').join() + bulks();
function plantPic(k, u) { const c = document.createElement('canvas'); c.width = 40; c.height = 36; ctxSwap(c.getContext('2d'), () => { rect('#b9e6fa', 0, 0, 40, 30); rect('#9b5a35', 0, 30, 40, 6); rect('#5a3222', 0, 30, 40, 2); if (k) plant(k, 20, 30, u); }); return c; }
function fillGarden() {
  bedSig = bedState(); bedView = []; sEl('bedOut').textContent = `${bulks()} ${bulkWord(bulks())}`; const free = beds().some(p => !p);
  sEl('bedList').replaceChildren(...beds().map((p, i) => {
    const li = document.createElement('li'), t = document.createElement('div'), n = document.createElement('b'), s = document.createElement('small'), b = document.createElement('button'), pic = plantPic(p && p.k, p ? grown(p) : 0); n.textContent = p ? SEEDS[p.k].name : 'Пустое место'; b.type = 'button'; b.className = 'go';
    if (!p) { s.textContent = 'выбери семечко ниже'; t.append(n, s); li.append(pic, t); return li; }
    const m = document.createElement('div'), f = document.createElement('b'); m.className = 'meter'; m.append(f); t.append(n, s, m); const R = ripe(p); if (R) li.className = 'done'; b.textContent = R ? `Собрать, +${SEEDS[p.k].pay}` : thirsty(p) ? 'Полить' : 'Полито'; b.disabled = !R && !thirsty(p); b.addEventListener('click', () => { if (R) pickCrop(i); else pour(i); fillGarden(); const q = bedDlg.querySelector('.go:not(:disabled)'); (q || sEl('bedClose')).focus(); }); li.append(pic, t, b); bedView.push({ p, s, f }); return li;
  }));
  sEl('seedList').replaceChildren(...Object.entries(SEEDS).map(([k, s]) => { const b = document.createElement('button'), n = document.createElement('b'), d = document.createElement('small'), poor = bulks() < s.cost; b.type = 'button'; b.disabled = !free || poor; b.className = b.disabled ? 'shut' : ''; b.dataset.seed = k; n.textContent = s.name; d.textContent = !free ? 'нет места' : poor ? `${s.cost}, не хватает ${s.cost - bulks()}` : `посадить за ${s.cost}`; const e = document.createElement('small'); e.textContent = `растёт ${s.tip.replace('за ', '')}, даст ${s.pay}`; b.append(plantPic(k, 1), n, e, d); b.addEventListener('click', () => { sow(k); fillGarden(); const q = bedDlg.querySelector(`[data-seed=${k}]`); (q.disabled ? sEl('bedClose') : q).focus(); }); return b; }));
  tickGarden(true);
}
function tickGarden(now) { if (!now && bedState() !== bedSig) { const had = bedDlg.contains(document.activeElement); fillGarden(); if (had && !bedDlg.contains(document.activeElement)) sEl('bedClose').focus(); return; } for (const { p, s, f } of bedView) { s.textContent = waitText(p); f.style.transform = `scaleX(${grown(p)})`; } }
function openGarden() { if (gameOn || cup) return; fillGarden(); bedDlg.showModal(); sEl('bedClose').focus(); }
sEl('bedClose').addEventListener('click', () => bedDlg.close()); bedDlg.addEventListener('click', e => { if (e.target === bedDlg) bedDlg.close(); }); sEl('bedGo').addEventListener('click', () => { shopDlg.close(); openGarden(); });
