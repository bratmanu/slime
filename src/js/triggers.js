'use strict';
/* Сцены случаются сами, когда совпали вещи, руки или обстоятельства */

const nameOf = id => ITEMS[id].short || ITEMS[id].name, own2 = () => (real() || {}).own;
const together = (a, b) => ({ pair: [a, b], hint: `${nameOf(a)} и ${nameOf(b)} рядом`, when: () => !!held && (held.id === a && has2(b) || held.id === b && has2(a)) });
const has2 = id => items.some(i => i.id === id && i !== held && (i.state === 'loose' || i.state === 'act'));
const bothHave = a => ({ hint: `${nameOf(a)} и у слайма, и у клона`, duo: [a, a], when: () => !!held && held.id === a && own2() === a });
const split2 = (a, b) => ({ hint: `у одного ${nameOf(a)}, у другого ${nameOf(b)}`, duo: [a, b], when: () => !!held && (held.id === a && own2() === b || held.id === b && own2() === a) });
const when = (hint, f, o = {}) => ({ hint, when: f, ...o });
const sigs = {}, sig = n => { sigs[n] = time; }, heard = (n, T = 1.5) => ago(sigs[n] ?? -99) < T;
let lampHits = [], rush = 0, rushX = 0, rushY = 0;
const lampTap = () => { lampHits = [...lampHits.filter(t => ago(t) < 5), time]; if (lampHits.length > 3) { lampHits = []; sig('lamp4'); } };

const TRIG = {
  jjk: together('mask', 'magnet'), naruto: when('клон рядом, а у слайма бумеранг', () => !!real() && held && held.id === 'boomerang'), dbz: together('ball', 'battery'), onepiece: together('gum', 'rod'), deathnote: together('book', 'mask'), aot: together('lasso', 'telescope'), jojo: together('alarm', 'hourglass'),
  onepunch: when('четыре тычка подряд, пока у него барабан', () => heard('punch4'), { now: true }), sailor: together('wand', 'key'), eva: together('popper', 'specs'), chainsaw: together('motor', 'leash'), demon: together('water', 'boomerang'), spy: together('specs', 'cookie'), totoro: together('umbrella', 'water'), initiald: together('car', 'water'), pokemon: together('ball', 'duck'),
  fightclub: when('у клона мыльные пузыри. а мыло это...', () => own2() === 'bubbles'), matrix: together('specs', 'phone'), titanic: together('ice', 'water'), starwars: bothHave('torch'), lotr: together('wand', 'torch'), potter: together('brush', 'key'), breaking: together('ice', 'mask'), thrones: together('ice', 'gold'),
  stranger: when('щёлкни лампой четыре раза подряд', () => heard('lamp4'), { now: true }), squid: together('cookie', 'mask'), jaws: together('rod', 'water'), jurassic: together('drum', 'water'), terminator: together('motor', 'specs'), spiderman: bothHave('mask'), batman: together('torch', 'mask'), johnwick: together('pistol', 'leash'), interstellar: together('hourglass', 'telescope'), wednesday: together('umbrella', 'radio'), office: together('camera', 'coffee'),
  shrek: when('слайм цвета лайма, и у него вода', () => opts.color === 'green' && held && held.id === 'water'), homealone: together('alarm', 'key'), brat: together('radio', 'pistol'), pooh: together('balloon', 'umbrella'), nupogodi: when('погоняй курсором по комнате изо всех сил', () => rush > 1, { now: true }),
  cs2: together('bomb', 'alarm'), cscase: together('key', 'gold'), gta: together('car', 'pistol'), minecraft: together('cactus', 'hammer'), souls: together('torch', 'hammer'), amongus: together('rocket', 'mask'), mario: together('spring', 'gold'), pacman: together('cookie', 'ball'), tetris: together('dice', 'ice'), flappy: together('duck', 'spring'), dino: together('cactus', 'phone'), portal: together('mirror', 'key'),
  undertale: when('погладь его, когда он очень зол', () => heard('mercy'), { now: true }), dota: together('rod', 'hammer'), fortnite: together('umbrella', 'hammer'), skyrim: when('разбуди его, пока он спит', () => heard('woke'), { now: true }), zelda: together('key', 'boomerang'), fighter: bothHave('hammer'),
  sims: when('не трогай мышку целую минуту', () => ptr.seen && ago(ptr.movedAt) > 60), witcher: together('water', 'gold'), sigma: together('specs', 'gold'), skibidi: together('camera', 'water'), doge: together('leash', 'gold'), thug: together('specs', 'skate'), rickroll: together('radio', 'phone'), fine: together('coffee', 'torch'),
  boyfriend: when('у клона печенье, а у слайма всего лишь кактус', () => own2() === 'cookie' && held && held.id === 'cactus', { duo: ['cactus', 'cookie'] }), stonks: together('gold', 'phone'), drake: together('radio', 'cookie'), bongo: together('drum', 'baby'), capybara: together('duck', 'melon'), sixseven: when('пусть на кубике выпадет шесть', () => lastRoll === 6 && ago(rollAt) < 4),
  brainrot: together('melon', 'glider'), npc: together('ice', 'phone'), boom: together('specs', 'mirror'), aura: together('mirror', 'gold'), coffin: together('drum', 'mask'), pressf: when('выброси печенье в мусор', () => heard('ftrash', 4), { now: true }), winerror: together('phone', 'hammer'), chill: together('coffee', 'pillow'), hamster: when('отними у него печенье прямо из рук', () => heard('robcookie', 6), { now: true }), mewing: together('mirror', 'gum'),
  cPyramid: bothHave('spring'), cRing: bothHave('radio'), cReal: bothHave('mirror'), cBall: bothHave('ball'), cTrain: bothHave('leash'), cSumo: bothHave('melon'), cWave: bothHave('water'), cGiant: bothHave('battery'),
  dDuel: bothHave('pistol'), dPillow: bothHave('pillow'), dBand: split2('guitar', 'drum'), dSchool: split2('book', 'specs'), dHeist: split2('key', 'mask'), dTea: split2('coffee', 'cookie'), dCall: bothHave('phone'), dMarket: split2('gold', 'melon'), dPhoto: split2('camera', 'mask'), dHide: split2('hourglass', 'telescope'), dSwords: bothHave('goldsword'),
  dParent: when('отдай малыша клону', () => own2() === 'baby'), dChess: when('отдай шахматы клону', () => own2() === 'chessbox'),
};
/* Пара даёт сцену? Для значка на полке */
const sceneWith = (a, b) => Object.keys(TRIG).find(id => { const p = TRIG[id].pair; return p && (p[0] === a && p[1] === b || p[0] === b && p[1] === a); });
const wake = id => { for (const k in TRIG) { const t = TRIG[k]; if ((t.pair || t.duo || [id]).includes(id)) delete rest[k]; } };   // вещь дали заново: сцену можно повторить
const hintOf = id => { const h = TRIG[id].hint; return h[0].toUpperCase() + h.slice(1); };

const hot = {}, rest = {}; let trigT = 0, mixAct = null, queued = null, calm = 0, nagT = 0;
const canFire = now => !ptr.held && !ptr.item && !ptr.clone && !ctl.hidden && !document.querySelector('dialog[open]') && !(act && act === mixAct) && !['ref', 'beg', ...(now ? [] : ['react'])].includes(actKind) && !(now ? 0 : face.dizzy > 0);
function stepTriggers(dt) {
  { const v = ptr.seen && !ptr.held && !ptr.item ? Math.hypot(ptr.x - rushX, ptr.y - rushY) / dt : 0; rushX = ptr.x; rushY = ptr.y; rush = clamp(rush + (v > W * 1.6 ? dt / 2.2 : -dt / 3), 0, 1.2); }
  if (queued && !act && !ptr.held) { const id = queued; queued = null; playRef(id); rest[id] = time + 500; return; }
  calm -= dt; nagT -= dt; if ((trigT -= dt) > 0) return; trigT = .25; const ready = [];
  for (const id in TRIG) { const t = TRIG[id]; if (!t.when()) { hot[id] = 0; continue; } hot[id] = (hot[id] || 0) + .25; if ((t.now || hot[id] >= 1) && time > (rest[id] || 0) && (t.now || calm < 0) && canFire(t.now)) ready.push(id); }
  if (!ready.length) return; const fresh = ready.filter(id => !mem.tricks.has('ref:' + id)), id = pick(fresh.length ? fresh : ready);
  if (REFS[id].cat === 'boss' && REFS[id].part > chapters() + 1) { rest[id] = time + 25; if (nagT < 0) { nagT = 12; speak(`это из главы ${REFS[id].part}. а мы ещё на ${chapters() + 1}-й`, 3); } return; }
  rest[id] = time + (TRIG[id].now ? 20 : 500); calm = 4; rush = 0; emote('bang', 2); sfx(660, .09, 'triangle', .13, 990); setTimeout(() => sfx(990, .14, 'triangle', .12), 90); playRef(id);
}
/* Ему скучно: сам достаёт две вещи и ставит сцену */
let propAt = 0;
function* stageProps() {
  propAt = time;
  const all = Object.keys(TRIG).filter(id => { const t = TRIG[id], r = REFS[id]; return t.pair && t.pair.every(q => !locked(q)) && !(rest[id] > time) && (!r.tap || cursorNear()) && r.cat !== 'boss'; }), fresh = all.filter(id => !mem.tricks.has('ref:' + id)), id = pick(fresh.length ? fresh : all); if (!id) return;
  feat('self2'); const p = plats[0], got = []; while (items.length > 5) { const o = items.find(q => q.state === 'loose'); if (!o) break; removeItem(o, true); }
  yield* goTo(p.x1 + 14, 10, 9); dir = -1; speak(pick(['у меня идея', 'не хватает реквизита', 'сейчас я тебе покажу...']), 1.6); ctl.arms = true;
  for (const q of TRIG[id].pair) { yield* during(.7, (u, t) => { hold(16 + Math.sin(t * 20) * 4, 8); ctl.free = { x: 14 + Math.cos(t * 20) * 4, y: 9 }; if (tick(t, 9)) noise(.04, .06, 900); }); let it = items.find(i => i.id === q && i.state === 'loose'); if (!it) it = makeItem(q, p.x1 - 8, p.y - 4); it.x = p.x1 - 8; it.y = p.y - 6; it.state = 'act'; it.still = false; it.cool = 20; it.vx = 40; it.vy = -140; got.push(it); sfx(600 + got.length * 200, .1, 'triangle', .1); yield* wait(.5); }
  ctl.arms = false; speak(`${nameOf(TRIG[id].pair[0])}, ${nameOf(TRIG[id].pair[1])}... готово`, 1.6); emote('star', 3); yield* wait(1.3); queued = id;
}
