'use strict';
/* Характер. Шесть чувств и силы меняются от того, как с ним обращаются,
   а вес каждого поступка считается из них. */

const mood = { joy: .6, trust: .45, anger: 0, fear: .1, bore: .3, hunger: .3, energy: .9 };
const REST = { joy: .5, anger: 0, fear: .05 };         // к чему чувства возвращаются сами
const mem = { shaken: -99, thrown: -99, pet: -99, poke: -99, robbed: -99, pokes: 0, last: null, met: 0, xp: 0, petXp: -99, tricks: new Set() };
function feel(d) { for (const k in d) mood[k] = clamp(mood[k] + d[k], 0, 1); }
const ago = t => time - t;

try {
  const s = JSON.parse(localStorage.getItem('slime') || '{}');
  if (typeof s.trust === 'number') mood.trust = clamp(s.trust, .15, 1);
  mem.met = s.met || 0; mem.clone = s.clone; mem.best = s.best; mem.eco = ecoFrom(s.eco); mem.place = s.place; if (!(s.eco && s.eco.kit)) mem.eco.kit = Object.keys(PAID).filter(id => (s.tricks || []).some(k => k.startsWith(id + ':')));   // чем уже играли, то остаётся
  (s.tricks || []).forEach(k => { mem.tricks.add(k === 'chessbox:играет сам с собой и жульничает' ? 'chessbox:двигает фигуры, пока ты не смотришь' : k); }); mem.xp = s.xp ?? mem.tricks.size * 2;
} catch { /* память недоступна, знакомимся заново */ }
if (!mem.eco) mem.eco = ecoFrom();
function remember() { try { localStorage.setItem('slime', JSON.stringify({ trust: mood.trust, met: mem.met + 1, xp: mem.xp, tricks: [...mem.tricks], best: mem.best, eco: mem.eco, place: room.place, clone: (c => c ? { name: c.name, char: c.char, pal: c.pal, love: c.love, own: c.own } : null)(clones.find(c => !c.tmp)) })); } catch { /* не страшно */ } }

/* ── Речь ── */
const SAY = {
  hello: ['о, привет', 'ты кто? я слайм', 'новое лицо! у меня тоже есть, плавает'],
  again: ['ты вернулся!', 'я считал минуты. сбился на семи', 'о, снова ты', 'я тебя запомнил'],
  joy: ['жизнь желе прекрасна', 'сегодня я особенно круглый', 'бульк!', 'хочу обнять весь пол', 'я сияю или это лампа?', 'если меня нарезать, будет много счастья', 'настроение: пружинистое', 'мне нравится эта комната', 'ля-ля-буль'],
  trust: ['ты мне нравишься', 'с тобой спокойно', 'можно я тут посижу? рядом', 'погладь ещё', 'если что, я на твоей стороне', 'твой курсор самый красивый', 'я бы дал тебе ключ от комнаты, но тут нет двери', 'мы команда?'],
  anger: ['не подходи', 'я киплю', 'р-р-р', 'сейчас как прыгну', 'я всё запомнил', 'нормально обращайся', 'я не игрушка. ну, почти', 'ты в чёрном списке. он короткий: ты', 'хмф'],
  fear: ['не надо меня кидать', 'я маленький и мягкий', 'стрелка опять здесь...', 'меня тут нет', 'пожалуйста, медленнее', 'я спрячусь за пуфиком', 'у меня дрожит всё. потому что я весь желе'],
  bore: ['скучно', 'дай что-нибудь, а?', 'я посчитал узоры на обоях. дважды', 'кинь мячик', 'может, гитару?', 'что там у тебя в меню снизу?', 'я так засохну', 'эй. эй. эй.', 'сделаем глупость?', 'щёлкни дважды в воздухе, я прокачусь на курсоре', 'дай две вещи сразу, я что-нибудь соберу', 'на бульки можно купить мне аквариум', 'давай устроим турнир', 'в мастерской пусто. непорядок', 'сыграем в шахматы?', 'в достижениях есть подсказки. я туда не смотрел. честно', 'собери клонирователь. мне нужен партнёр по шахматам', 'кто съел Первое Печенье? надо расследовать'],
  hunger: ['хочу печенье', 'во мне пусто. буквально видно', 'я бы съел лампу', 'печенька? одна? пять?', 'мой живот это весь я, и он урчит', 'еда приходит снизу, из меню'],
  tired: ['глаза слипаются', 'ещё пять минуточек', 'я растекаюсь', 'пуфик зовёт'],
  think: ['а если я капля чего-то большого?', 'куда уходит мышка, когда её нет?', 'интересно, я жидкость или личность', 'почему пол всегда снизу', 'кто нарисовал мне рот?', 'за окном тоже кто-то живёт?', 'я сплю или страница закрыта?', 'круг это квадрат, который всё простил', 'а у тебя глаза тоже плавают?'],
  night: ['ночь. почему не спишь?', 'звёзды как крошки от печенья', 'тише, лампа спит'],
  day: ['солнышко', 'хороший день, чтобы катиться'],
  held: ['куда летим?', 'высоко!', 'осторожно, я капаю', 'у-и-и', 'это лифт?'],
  heldBad: ['отпусти', 'опять?!', 'поставь на место', 'только не трясти'],
  shake: ['мои глааазаааа', 'я взбалтываюсь', 'где мой рот?!', 'бл-бл-бл', 'стооой', 'я сейчас стану смузи'],
  shaken: ['всё плывёт', 'лицо, соберись', 'глаза, ко мне', 'это был миксер?'],
  slam: ['ай', 'шлёп', 'я лепёшка', 'это было больно', 'мягкая посадка. для пола'],
  fun: ['ещё!', 'хи-хи, выше!', 'я летел!'],
  pet: ['мррр', 'да, вот тут', 'ещё, ещё', 'я таю', 'хорошо-то как'],
  forgive: ['ладно, мир', 'гладить это нечестный приём', 'злюсь уже меньше'],
  poke: ['щекотно', 'хи', 'буп', 'эй'],
  poke2: ['хватит тыкать', 'я тебе кнопка?', 'палец убрал'],
  made: ['сам сделал!', 'руками! ну, ручками'],
  got: ['это мне?', 'ооо', 'дай-дай-дай', 'беру!', 'моё'],
  gun: ['спокойно, я профессионал', 'только по банкам, честно'], bomb: ['тёплая какая-то', 'это же не... а, это она'],
  rob: ['эй! моё!', 'отдай', 'вор!', 'я ещё не закончил'],
  done: ['надоело', 'всё, наигрался', 'можешь забрать', 'пусть полежит'],
  chase: ['сейчас поймаю', 'стой, стрелка!', 'догоню!', 'мы играем?'], caught: ['поймал!', 'попалась', 'моя мышка', 'обнял'],
  lamp: ['щёлк', 'так уютнее', 'я хозяин света'], rememberShake: ['я помню, как ты меня тряс', 'после той тряски левый глаз правее'],
  rememberPet: ['ты хорошо гладишь', 'вспоминаю, как ты меня гладил'],
};
Object.assign(SAY, {
  at_yard: ['тут пахнет зелёным', 'трава растёт. я слышу', 'вон наш дом. он тоже нас видит', 'облако похоже на меня', 'кто все эти муравьи?', 'ветер сдувает мне рот'],
  at_roof: ['не смотри вниз. я вот смотрю', 'город мигает мне', 'я ближе к звёздам на целый этаж', 'если капнуть отсюда, это дождь', 'труба тёплая. хочу себе такую'],
  at_space: ['Земля круглая. наш человек', 'тут никто не слышит, как я булькаю', 'я первый слайм на Луне. флаг мой', 'где у космоса пол?', 'звёзды не мигают. смотрят', 'я скучаю по пуфику'],
  at_room: ['дома'],
  named: ['{n}... мне нравится!', 'был слайм, стал {n}', '{n}! звучит кругло', 'теперь я официально {n}'],
  noname: ['а как меня зовут?', 'придумаешь мне имя?', 'у меня нет имени. только форма', 'нажми «дать имя», а?'],
  grew: ['я вырос! потрогай потолок за меня', 'меня стало больше', 'всё ещё желе, но серьёзное'],
  hat: ['мне идёт?', 'я теперь важный', 'не снимай. никогда', 'голова в домике', 'стиль: желе'],
  name: ['{n} это я', 'кто самый круглый? {n}!', '{n} всё видит', '{n} хочет внимания', 'спроси любого в этой комнате: {n} тут главный слайм', '{n}, {n}, {n}... слово потеряло смысл', 'когда-нибудь {n} выйдет за пределы вкладки'],
});
const recent = [];
let bubble = { t: 0 };
const sayEl = document.getElementById('say'), doingEl = document.getElementById('doing');
function speak(text, t) {
  if (!text || !opts.talk) return;
  text = text.replaceAll('{n}', opts.name || 'слайм');
  bubble.t = t || clamp(1 + text.length * .065, 1.5, 4); sayEl.textContent = text; sayEl.style.visibility = 'visible';
  bubble.w = sayEl.offsetWidth; bubble.h = sayEl.offsetHeight; const T = say1(text); bubble.talk = T || clamp(text.length * .045, .3, 1.8);
}
function line(key) {   // не повторяет недавнее
  if (opts.talk === 1 && key !== 'named' && Math.random() < .55) return;
  const pool = SAY[key].filter(s => !recent.includes(s)), s = pick(pool.length ? pool : SAY[key]);
  recent.push(s); if (recent.length > 40) recent.shift();
  speak(s);
}
function chatter() {   // о чём сейчас уместно сказать
  const c = [['think', .5], ['at_' + room.place, room.place === 'room' ? 0 : 1.6], [opts.name ? 'name' : 'noname', opts.name ? .45 : .6], ['joy', mood.joy > .6 ? mood.joy : 0], ['trust', mood.trust > .6 ? mood.trust : 0], ['anger', mood.anger > .35 ? mood.anger * 5 : 0], ['fear', mood.fear > .4 ? mood.fear * 4 : 0],
    ['bore', mood.bore > .55 ? mood.bore * 1.5 : 0], ['hunger', mood.hunger > .6 ? mood.hunger * 2 : 0], ['tired', mood.energy < .3 ? 1.5 : 0], [partOfDay() === 'night' ? 'night' : 'day', .3],
    ['rememberShake', ago(mem.shaken) > 15 && ago(mem.shaken) < 120 ? .7 : 0], ['rememberPet', ago(mem.pet) > 15 && ago(mem.pet) < 120 ? .5 : 0]];
  line(weighted(c));
}
function weighted(list) { let s = list.reduce((a, c) => a + c[1], 0) * Math.random(); for (const [v, w] of list) if ((s -= w) <= 0 && w > 0) return v; return list[0][0]; }

/* ── Кто сейчас управляет телом ── */
let act = null, actName = '', actKind = '', idleT = 1.5, talkT = 6, bag = [], plays = 0, playMax = 4;
function resetCtl() {
  ctl = CTL0(); clearStage();
  for (const it of items) { if (it.state === 'act') it.state = 'loose'; it.still = it.free = false; if (it.state !== 'gone') { it.inside = false; it.alt = null; it.size = 1; it.lit = 0; it.face = 0; it.grav = undefined; } }
  for (let i = props.length - 1; i >= 0; i--) if (props[i].act) props.splice(i, 1);
}
function setAct(gen, name = '', kind = 'idle') { resetCtl(); act = gen; actName = name; actKind = kind; if (!gen) idleT = rand(.5, 1.2); }

function give(it) {
  if (held && held !== it && comboOf(held.id, it.id)) return combine(held, it);
  if (held && held !== it && (held.id === 'cloner' || it.id === 'cloner')) { const m = it.id === 'cloner' ? it : held, q = m === it ? held : it; q.homing = q.thrown = m.homing = m.thrown = 0; held = m; m.state = 'held'; setAct(cloneThing(m, q), 'клонирует вещь', 'item'); q.state = 'act'; q.still = true; mixAct = act; plays = 0; bag = []; return; }
  if (held && held !== it) letGo(false);
  held = it; it.state = 'held'; it.vx = it.vy = it.vr = 0; it.rot = 0; it.skin = it.job = null; it.big = 1; it.cool = it.homing = 0;
  const offer = it.id === 'chessbox' && it.thrown > 0 && !(offerT > time);
  setAct(null); idleT = .9; plays = 0; playMax = 3 + Math.random() * 3 | 0; bag = []; mem.last = it.id;
  feel({ joy: .12, bore: -.35, anger: -.08, trust: it.thrown > 0 ? .03 : 0, hunger: 0 });
  sfx(520, .08, 'triangle', .12, 900); emote('bang');
  if (Math.random() < .6) line(MADE[it.id] ? 'made' : it.id === 'pistol' ? 'gun' : it.id === 'bomb' ? 'bomb' : 'got');
  if (offer) setAct(offerChess(), 'предлагает сыграть', 'item');
}
function letGo(say = true) {
  if (!held) return; const it = held; held = null; it.state = 'loose'; it.cool = 12; it.vx = dir * 70; it.vy = -70; if (say) line('done');
}
let bagOf = '';
function playItem() {
  const it = held, all = ITEMS[it.id].acts.filter(q => room.place === 'room' && !deskFree() || !/room\.lampX/.test(q.f)); bag = bag.filter(q => all.includes(q));   // лампа есть только в комнате
  let a;
  if (bagOf !== it.id) { bagOf = it.id; bag = []; plays = 0; }
  if (plays && cursorNear() && mood.trust > .4 && mood.anger < .5 && Math.random() < .13) { plays++; setAct(rideCursor(), 'катается на курсоре', 'item'); return; }
  if (plays && gameAskT < 0 && gameOf(it.id) && cursorNear() && Math.random() < .2) { plays++; setAct(offerGame(gameOf(it.id)), 'зовёт сыграть', 'item'); return; }
  if (plays >= playMax) { const ends = all.filter(q => q.end), fresh = ends.filter(q => !mem.tricks.has(q.key)); a = pick(fresh.length ? fresh : ends); if (!a || Math.random() < .25) { letGo(); idleT = 1.2; return; } }
  else {
    if (!bag.length) { bag = all.filter(q => !q.end).sort(() => Math.random() - .5); bag.sort((p, q) => mem.tricks.has(q.key) - mem.tricks.has(p.key)); }   // новое показывает раньше
    a = bag.pop();
  }
  doTrick(it, a);
}
function doTrick(it, a) {
  plays++; dayDid('act'); const fresh = !mem.tricks.has(a.key); mem.tricks.add(a.key); refreshBar();
  setAct(a.f(it), a.n, 'item'); feel({ bore: -.15, energy: -.02 }); care(fresh ? 3 : 1); checkHats();
}

/* ── Поступки, когда руки пусты ── */
const cursorNear = () => ptr.seen && ago(ptr.movedAt) < 6;
const IDLE = [
  ['бежит к курсору', () => cursorNear() ? 3 * mood.trust * (1 - mood.fear) * (1 - mood.anger) + (mood.anger + mood.fear < .7 ? mood.bore : 0) : 0, function* () {
    if (Math.random() < .4) line('chase'); ctl.fast = 1.4;
    for (let i = 0; i < 9 && ptr.seen; i++) {
      const c = target(), dx = c.x - body.cx, up = body.cy - c.y;
      if (inside(c.x, c.y) || Math.hypot(dx, up) < 19) { ctl.eyes = 'happy'; ctl.mouth = 'grin'; emote('heart'); line('caught'); feel({ joy: .1, bore: -.2, trust: .02 }); yield* wait(1.2); return; }
      yield* hop(clamp(dx, -34, 34), Math.abs(dx) < 36 && up > 18 ? clamp(up + 4, 12, 95) : 9);
    } }],
  ['прыгает за курсором', () => cursorNear() && ptr.y < body.cy - 25 && Math.abs(ptr.x - body.cx) < 60 ? 2.5 * mood.joy * (1 - mood.fear) * mood.energy : 0, function* () {
    for (let i = 0; i < 3; i++) { const c = target(); ctl.squash = .35; ctl.eyes = 'wide'; yield* wait(.25); ctl.squash = -.15; launch(clamp(c.x - body.cx, -60, 60), clamp(body.cy - c.y, 15, 110)); ctl.mouth = 'big'; let got = false; yield* during(1.1, () => { if (!got && ptr.seen && inside(ptr.x, ptr.y)) { got = true; emote('star', 3); feel({ joy: .06 }); sfx(700, .1, 'triangle', .1, 1200); } }); ctl.squash = 0; yield* land(); if (got) { line('caught'); return; } } }],
  ['убегает от курсора', () => cursorNear() && Math.hypot(ptr.x - body.cx, ptr.y - body.cy) < 70 ? mood.fear * 9 : 0, function* () {
    ctl.fast = 2.2; ctl.eyes = 'wide'; emote('sweat', 2); if (Math.random() < .6) line('fear');
    for (let i = 0; i < 4; i++) { const c = target(); let d = Math.sign(body.cx - c.x) || 1; if (body.cx < 24) d = 1; if (body.cx > W - 24) d = -1; yield* hop(d * 34, 13); }
    yield* during(1.2, (u, t) => push(Math.sin(t * 60) * 7, 0)); }],
  ['дрожит в углу', () => mood.fear > .6 ? mood.fear * 4 : 0, function* () { ctl.fast = 1.8; yield* goTo(target().x > W / 2 ? 20 : W - 20, 12, 8); ctl.squash = .2; ctl.mouth = 'zig'; line('fear'); yield* during(2.5, (u, t) => push(Math.sin(t * 60) * 6, 0)); feel({ fear: -.12 }); }],
  ['дуется и отвернулся', () => mood.anger * 5, function* () { const c = target(), away = { x: body.cx - Math.sign(c.x - body.cx || 1) * 60, y: body.cy }; lookAt(away); ctl.eyes = 'angry'; ctl.mouth = 'sad'; emote('anger', 2); line('anger'); yield* wait(2.8); feel({ anger: -.08 }); }],
  ['идёт на таран курсора', () => cursorNear() && mood.anger > .5 ? mood.anger * 6 : 0, function* () { ctl.eyes = 'angry'; ctl.mouth = 'zig'; emote('anger'); ctl.fast = 2; for (let i = 0; i < 4; i++) { const c = target(); yield* hop(clamp(c.x - body.cx, -60, 60), clamp(body.cy - c.y, 14, 90)); room.shake = .25; } feel({ anger: -.18 }); }],
  ['кидается вещами', () => mood.anger > .45 && items.some(i => i.state === 'loose') ? mood.anger * 7 : 0, function* () {
    const it = items.filter(i => i.state === 'loose').sort((a, b) => Math.abs(a.x - body.cx) - Math.abs(b.x - body.cx))[0]; if (!it) return;
    it.state = 'act'; ctl.eyes = 'angry'; yield* fetchIt(it); const c = target(); faceTo(c.x); hold(-14, -8); yield* wait(.4);
    const a = Math.atan2(c.y - it.y - 14, c.x - it.x); toss(it, Math.cos(a) * 260, Math.sin(a) * 260); it.cool = 6; it.vr = 9; line('anger'); feel({ anger: -.2 }); yield* wait(1); }],
  ['катается на курсоре', () => cursorNear() ? 1.5 * mood.trust * mood.joy * (1 - mood.fear) * (1 - mood.anger) : 0, () => rideCursor(), 'cursor'],
  ['плюётся желе в курсор', () => cursorNear() ? .35 + mood.anger * 3 + mood.bore * .4 : 0, () => spitCursor(), 'cursor'],
  ['пытается съесть курсор', () => cursorNear() ? .3 + mood.hunger : 0, () => eatCursor(), 'cursor'],
  ['дразнит курсор', () => cursorNear() ? .7 * mood.joy * (1 - mood.fear) : 0, () => teaseCursor(), 'cursor'],
  ['крутится вокруг курсора', () => cursorNear() ? .5 * mood.joy * mood.energy : 0, () => spinCursor(), 'cursor'],
  ['достаёт реквизит', () => ago(propAt) > 45 ? 1.3 + mood.bore * 1.8 : 0, () => stageProps(), 'item'],
  ['вспоминает сцену', () => withClone(() => 1), function* () { yield* refRun(nextRef()); }, 'ref'],
  ['предлагает партию', () => cursorNear() && !(offerT > time) ? .25 + mood.bore * .7 : 0, () => offerChess(), 'item'],
  ...PAIRLIFE,
  ['что-то мастерит сам', () => craftWait < 0 && items.length < 5 ? .35 + mood.bore * .9 : 0, () => selfCraft(), 'item'],
  ['гуляет', () => .9 * mood.energy, function* () { yield* goTo(rand(20, W - 20), 10, 5); }],
  ['катится колобком', () => .7 * mood.joy * mood.energy, function* () { const d = body.cx < W / 2 ? 1 : -1; dir = d; ctl.eyes = 'happy'; ctl.roll = d; yield* during(2, () => { if (body.cx > W - 20 || body.cx < 20) ctl.roll = 0; }); ctl.roll = 0; yield* wait(.6); feel({ joy: .04, bore: -.1 }); }],
  ['залезает на пуфик', () => .5 + (1 - mood.energy), function* () { yield* ontoPouf(); ctl.squash = .1; yield* wait(1); if (mood.energy < .45) yield* sleep(); else { chatter(); yield* wait(2.5); } }],
  ['засыпает', () => mood.energy < .3 ? 5 : ptr.seen && ago(ptr.movedAt) < 25 ? 0 : .8, function* () { if (Math.random() < .7) yield* ontoPouf(); yield* sleep(); }],
  ['смотрит в окно', () => room.place === 'room' ? .5 : 0, function* () { const w = room.win; yield* goTo(w.x + 22, 12, 6); lookAt({ x: w.x + 22, y: w.y + 15 }); yield* wait(1.2); if (Math.random() < .6) line(partOfDay() === 'night' ? 'night' : Math.random() < .5 ? 'think' : 'day'); yield* wait(2); }],
  ['любуется обновкой', () => !hereSet().length ? 0 : lookNew && isHere(lookNew) ? 6 : .5, admire],
  ['болтает с соседом', () => palHere() ? .9 : 0, palChat],
  ['играет с клоном', () => matchT < 0 && real() ? 1 : 0, () => matchRun(), 'ref'],
  ['ухаживает за грядкой', () => room.place === 'yard' && beds().some(Boolean) ? beds().some(p => p && thirsty(p)) ? 1.8 : .7 : 0, tendBeds],
  ['показывает трюк', () => mem.eco.tricks.length ? .8 * mood.joy : 0, () => TRICKS[pick(mem.eco.tricks)].run()],
  ['играет с питомцем', () => petHere() ? .9 : 0, petPlay],
  ['выгуливает питомца', () => petHere() ? .45 * mood.energy : 0, petWalk],
  ['радуется празднику', () => holiday() ? has('feat:holi:' + holiday()) ? .35 : 2 : 0, holidayLife],
  ['зовёт гулять', () => walkT < 0 && cursorNear() ? .8 + mood.bore * 2 : 0, () => offerWalk(), 'item'],
  ['гоняется за бабочкой', () => room.place === 'yard' ? 1 : 0, function* () { const b = { x: clamp(body.cx + away() * 50, 20, W - 20), y: body.cy - 18 }; prop({ draw: () => { const w = Math.sin(time * 18) > 0 ? 3 : 1; rect('#ffd24a', b.x - w, b.y - 2, w, 3); rect('#ffd24a', b.x + 1, b.y - 2, w, 3); rect('#3a1c33', b.x, b.y - 2, 1, 4); } }); lookAt(b); ctl.eyes = 'wide'; for (let i = 0; i < 5; i++) { const X = clamp(b.x + rand(-60, 60), 16, W - 16), Y = body.cy - rand(14, 44), x0 = b.x, y0 = b.y; yield* hop(clamp(b.x - body.cx, -34, 34), 18); yield* during(.4, u => { b.x = x0 + (X - x0) * u; b.y = y0 + (Y - y0) * u; }); } yield* during(1, u => { b.x += (body.cx - b.x) * dT * 5; b.y += (body.top - 3 - b.y) * dT * 5; }); ctl.eyes = 'happy'; yield* tell('я цветок', 1.6); feel({ joy: .06, bore: -.1 }); }],
  ['смотрит на город', () => room.place === 'roof' ? 1 : 0, function* () { yield* goTo(W * .4, 12, 6); lookAt({ x: W * .75, y: FLOOR - 50 }); yield* wait(1); yield* tell(pick(['вон то окно моргнуло', 'кто-то там тоже не спит', 'я махнул. вдруг увидят', 'сколько ламп! и все не мои']), 1.8); yield* wait(1); feel({ bore: -.1 }); }],
  ['прыгает по Луне', () => room.place === 'space' ? 1.2 : 0, function* () { ctl.eyes = 'happy'; for (let i = 0; i < 3; i++) yield* hop(away() * rand(20, 50), rand(34, 70)); yield* tell(pick(['маленький шлёп для слайма', 'я почти не падаю', 'тут даже скука лёгкая']), 1.7); feel({ joy: .06, bore: -.12 }); }],
  ['щёлкает лампой', () => room.place !== 'room' ? 0 : room.lamp ? .22 : 1, function* () { yield* goTo(room.lampX - 22, 9, 8); lookAt({ x: room.lampX, y: FLOOR - 54 }); yield* wait(.3); yield* hop(6, 32); room.lamp = !room.lamp; sfx(1300, .04, 'square', .08); line('lamp'); yield* wait(.6); }],
  ['делает зарядку', () => .4 * mood.energy + mood.bore * .4, function* () { for (const f of ['tall', 'flat', 'cube', 'star'].sort(() => Math.random() - .5).slice(0, 3)) { ctl.form = f; sfx(rand(300, 500), .1, 'triangle', .08); yield* wait(.8); } ctl.form = 'ball'; yield* hop(0, 20); feel({ bore: -.1 }); }],
  ['корчит рожи', () => mood.bore * mood.trust, function* () { lookAt(null); for (let i = 0; i < 4; i++) { ctl.mouth = pick(['tongue', 'zig', 'big', 'smirk']); ctl.eyes = pick(['wide', 'happy', 'sleepy', 'angry']); face.shake = .25; babble(); yield* wait(.7); } }],
  ['размышляет', () => .6, function* () { lookAt({ x: body.cx + 20, y: body.cy - 50 }); ctl.mouth = 'flat'; yield* wait(.7); chatter(); yield* wait(3); }],
  ['просит печенье', () => mood.hunger > .6 ? mood.hunger * 2.5 : 0, function* () { lookAt({ x: W / 2, y: H }); ctl.eyes = 'wide'; line('hunger'); for (let i = 0; i < 3; i++) yield* hop(0, 10); yield* wait(1); }],
  ['идёт за вещью', () => { const it = freeItem(); return it ? 1.5 + mood.bore * 4 : 0; }, function* () { const it = freeItem(); if (!it) return; it.state = 'act'; yield* fetchIt(it, 12); if (held === it) { held = null; it.state = 'loose'; give(it); yield* wait(.1); } }],
];
const freeItem = () => items.find(i => i.state === 'loose' && i.cool <= 0);
const partner = () => held && items.find(i => i.state === 'loose' && i.cool <= 0 && comboOf(held.id, i.id));
function* bringPartner(it) {   // сам замечает, что вещи подходят друг другу
  lookAt(it); emote('bang'); yield* wait(.5);
  for (let i = 0; i < 9 && it.state === 'loose' && held; i++) {
    if (Math.hypot(it.x - body.cx, it.y - body.cy) < BODYR() + 14) { combine(held, it); yield; return; }
    yield* hop(clamp(it.x - body.cx, -34, 34), it.y < body.cy - 22 ? clamp(body.cy - it.y, 10, 110) : 9);
  }
}
function* ontoPouf() { const p = plats[0], X = (p.x0 + p.x1) / 2; if (p.on) return; yield* goTo(X + 34, 9, 9); dir = -1; yield* hop(X - body.cx, 26); }
function* sleep() {
  ctl.eyes = 'sleepy'; ctl.mouth = 'big'; ctl.squash = -.1; sfx(300, .5, 'sine', .06, 160); yield* wait(.9); ctl.eyes = 'closed'; ctl.mouth = 'o';
  yield* during(rand(8, 14), (u, t) => { ctl.squash = .16 + Math.sin(t * 2) * .05; if (tick(t, .8)) emote('zed'); feel({ energy: dT * .07, anger: -dT * .02, fear: -dT * .02 }); });
  ctl.squash = -.15; ctl.eyes = null; yield* wait(.4);
}
function* petted() {
  ctl.eyes = 'happy'; ctl.mouth = 'smile'; emote('heart', 2); sfx(140, .4, 'triangle', .1, 180);
  line(mood.anger > .3 ? 'forgive' : 'pet'); yield* during(1.7, (u, t) => { ctl.squash = .08 + Math.sin(t * 16) * .025; });
}
function* poked(n) {
  if (n < 4) { ctl.squash = .22; babble(); yield* wait(.12); ctl.squash = 0; ctl.eyes = 'happy'; if (n === 1 || Math.random() < .4) line('poke'); yield* hop(0, 8); }
  else { ctl.eyes = 'angry'; ctl.mouth = 'zig'; emote('anger', 2); line('poke2'); yield* hop(0, 18); room.shake = .3; yield* wait(.8); }
}
function* beg(it) { lookAt(it); ctl.mouth = 'o'; ctl.fast = 1.5; while (ptr.item === it) { const dx = it.x - body.cx, up = body.cy - it.y; yield* hop(clamp(dx, -30, 30), Math.abs(dx) < 34 && up > 20 ? clamp(up - 6, 12, 80) : 8); yield* wait(.15); } }

/* ── События от хозяина ── */
let shakeSum = 0, heldSay = 0, pet = 0;
function onGrab() {
  setAct(null); shakeSum = 0; heldSay = rand(.6, 1.6);
  if (mood.anger > .5 || mood.fear > .6) { line('heldBad'); heldSay = 3; }
}
function onRelease() {
  mem.thrown = time; idleT = 1.1;
  if (shakeSum > .7) { feat('shake'); setTimeout(() => { if (!ptr.held) feat('catch'); }, 4500); face.dizzy = clamp(shakeSum * 1.6, 1.5, 4); mem.shaken = time; idleT = face.dizzy + .4; setTimeout(() => { if (!ptr.held) line('shaken'); }, 700); }
}
function onPoke() {
  if (ctl.eyes === 'closed' && actKind === 'idle') sig('woke');
  mem.pokes = ago(mem.poke) < 1.6 ? mem.pokes + 1 : 1; mem.poke = time; if (mem.pokes === 4 && held && held.id === 'drum') sig('punch4');
  if (held && held.id === 'cloner' && !(act && act === mixAct) && actKind !== 'ref') { doTrick(held, ITEMS.cloner.acts.find(a => a.n === 'клонирует самого себя')); mixAct = act; return; }
  feel(mem.pokes < 4 ? { joy: .02, bore: -.05 } : { anger: .13, trust: -.02 });
  if (actKind === 'item' && mem.pokes < 4) push(0, -40); else setAct(poked(mem.pokes), 'реагирует на тычок', 'react');
}
function onPet(d) {
  pet += d; if (pet < 70 || ptr.held) return; pet = 0; mem.pet = time; if (mood.anger > .5) sig('mercy');
  feat('pet'); feel({ joy: .09, trust: .05, anger: -.14, fear: -.12, bore: -.06 }); if (ago(mem.petXp) > 4) { mem.petXp = time; care(1); dayDid('pet'); }
  if (!['item', 'pet', 'cursor', 'ref'].includes(actKind)) setAct(petted(), 'тает от удовольствия', 'pet'); else emote('heart');
}
function onRob() { mem.robbed = time; if (held && held.id === 'cookie') sig('robcookie'); held = null; setAct(null); feel({ anger: .1, joy: -.05, trust: -.02 }); line('rob'); emote('anger'); idleT = 1; }
function onSlam(force) {
  if (ago(mem.thrown) > 2.5 || force < 330 || actKind === 'ref') return;
  if (force > 540 && !ptr.held && !ctl.hidden) { feel({ fear: .06, joy: .04 }); mem.thrown = -99; setAct(burst(), 'разлетелся на капли', 'react'); return; }
  if (mood.trust > .65 && mood.fear < .4) { feel({ joy: .06, fear: .02 }); if (Math.random() < .5) line('fun'); }
  else { feel({ fear: .1, anger: .08, trust: -.035, joy: -.05 }); if (Math.random() < .6) line('slam'); }
}

/* ── Один кадр жизни ── */
function think(dt) {
  dT = dt;
  for (const k in REST) mood[k] += (REST[k] - mood[k]) * dt * (k === 'joy' ? .012 : .022);
  feel({ bore: dt * (held ? -.01 : .012), hunger: dt * .0045, energy: -dt * .0035 });
  if ((face.blink -= dt) < -.12) face.blink = rand(1.5, 5);
  face.squint = Math.max(0, face.squint - dt); if (!ptr.held) face.dizzy = Math.max(0, face.dizzy - dt);
  if (face.shake < .02) face.spin = Math.random() < .5 ? 1 : -1;
  pet = Math.max(0, pet - dt * 22); craftWait -= dt;

  if (ptr.held) {
    if (face.shake > .4) { shakeSum += dt; feel({ fear: dt * .05, anger: dt * .06, trust: -dt * .015 }); if (shakeSum > .4 && bubble.t < .2) line('shake'); }
    else if ((heldSay -= dt) < 0) { line(mood.trust > .4 && mood.anger < .4 ? 'held' : 'heldBad'); heldSay = rand(4, 8); }
  } else if (act) {
    if (act.next().done) setAct(null);
  } else if (face.dizzy > 0) { if (body.ground && Math.random() < dt * 2) launch(rand(-14, 14), 4); }
  else if ((idleT -= dt) < 0 && body.ground) {
    if (held && mood.anger > .7) { const it = held, c = target(); faceTo(c.x); it.state = 'loose'; held = null; it.cool = 8; it.vx = Math.sign(c.x - body.cx) * 220; it.vy = -90; line('anger'); feel({ anger: -.15 }); idleT = 1; }
    else if (held && partner() && Math.random() < .55) setAct(bringPartner(partner()), 'что-то придумал', 'item');
    else if (held) playItem();
    else { const list = IDLE.filter(b => !desk || !DESK_OFF.includes(b[0])).map(b => [b, Math.max(0, b[1]()) * (b[0] === mem.did ? .25 : 1)]), b = weighted(list); mem.did = b[0]; setAct(b[2](), b[0], b[3]); }
  }
  if (ptr.item && !held && !ptr.held && !['beg', 'ref'].includes(actKind) && actKind !== 'react' && mood.fear < .6 && mood.anger < .6) setAct(beg(ptr.item), 'тянется за вещью', 'beg');
  stepHandsOn(dt);
  // подарок коснулся слайма
  if (!ptr.held && !held) for (const it of items) if ((actKind !== 'ref' || it.thrown > 0 || it.state === 'drag') && (it.state === 'loose' && it.cool <= 0 || it.state === 'drag' && ago(it.born || 0) > .15) && Math.hypot(it.x - body.cx, it.y - body.cy) < BODYR() + it.r - 1) { if (ptr.item === it) ptr.item = null; give(it); break; }
  if (held && !ptr.held) for (const it of items) if ((it.state === 'loose' && it.thrown > 0 || it.state === 'drag' && ago(it.born || 0) > .15 && (comboOf(held.id, it.id) || held.id === 'cloner' || it.id === 'cloner')) && Math.hypot(it.x - body.cx, it.y - body.cy) < BODYR() + it.r) { it.thrown = 0; if (ptr.item === it) ptr.item = null; give(it); break; }

  if ((talkT -= dt) < 0) { talkT = rand(9, 17) * [1, 2.4, 1, .4][opts.talk]; if (!ptr.held && bubble.t <= 0 && actKind === 'idle' && ctl.eyes !== 'closed') chatter(); }
  carry(dt); stepClones(dt); if (!desk) { stepTriggers(dt); stepGames(dt); } stepPlace(dt); stepPals(dt); stepPet(dt); stepGarden(); stepAlbum(); stepShop(); matchT -= dt; stepStage(dt); stepHat(dt); stepToast(dt); stepGaze(dt); stepHands(dt); stepPalette(dt); showHud(dt);
}
function carry(dt) {
  if (ctl.off) {   // вторая рука
    const { it: o, x: X, y: Y, r } = ctl.off, q = ease(30, dt);
    o.x = clamp(o.x + (body.cx + dir * X - o.x) * q, 2, W - 2); o.y = clamp(o.y + (body.cy + Y - o.y) * q, 2, FLOOR - 2); o.rot += (r - o.rot) * ease(16, dt); o.face = dir;
  }
  if (!held) return;
  const it = held;
  if (it.inside) { it.x = body.cx; it.y = body.cy + 3; return; }
  const k = ease(38, dt), h = ctl.hold, big = Math.max(-5, BODYR() - CFG.radius) * .9, l = Math.hypot(h.x, h.y) || 1;
  it.x += (body.cx + dir * (h.x + h.x / l * big) - it.x) * k; it.y += (body.cy + h.y + h.y / l * big - it.y) * k;
  if (!it.free) it.rot += (h.r - it.rot) * ease(16, dt);
  it.x = clamp(it.x, 2, W - 2); it.y = clamp(it.y, 2, FLOOR - 2);
}
function stepGaze(dt) {
  let gx = Math.sin(time * .7) * .8, gy = Math.sin(time * .43) * .4; const t = ctl.look || (ptr.seen ? ptr : null);
  if (t) { const dx = t.x - body.cx, dy = (t.y ?? body.cy) - body.cy + 2, d = Math.hypot(dx, dy), f = Math.min(1, d / 14) / (d || 1); gx = dx * f; gy = dy * f; }
  const s = ease(18, dt); face.gx += (gx - face.gx) * s; face.gy += (gy - face.gy) * s;
}

/* ── Шкалы и облачко ── */
const HUD = [['joy', 'радость', '#ffbd59'], ['trust', 'доверие', '#4fae5b'], ['anger', 'гнев', '#e8434f'], ['fear', 'страх', '#3f78d6'], ['bore', 'скука', '#7e8798'], ['hunger', 'голод', '#9b5a35'], ['energy', 'силы', '#8a5bd0'], ['grow', 'рост', '#d96fa3']];
const bars = HUD.map(([k, n, c]) => {
  const box = document.getElementById('mood'), s = document.createElement('span'), i = document.createElement('i'), b = document.createElement('b');
  s.textContent = n; b.style.background = c; i.append(b); box.append(s, i); return [k, b, -1];
});
function showHud(dt) {
  for (const b of bars) { const v = Math.round((b[0] === 'grow' ? growth() : mood[b[0]]) * 24) / 24; if (v !== b[2]) { b[2] = v; b[1].style.transform = `scaleX(${v})`; } }
  const d = ptr.held ? face.shake > .4 ? 'взбалтывается' : 'висит в воздухе' : face.dizzy > 0 ? 'собирает лицо' : act ? actName : held ? 'придумывает, что сделать' : 'осматривается';
  const d2 = room.place === 'room' ? d : d.replace('пуфик', PLACES[room.place].seat); if (doingEl.textContent !== d2) doingEl.textContent = d2;
  if (bubble.t > 0) {
    bubble.t -= dt; if (bubble.talk > 0) { bubble.talk -= dt; }
    const cx = body.cx * P, x0 = clamp(cx - bubble.w / 2, 8, viewW() - bubble.w - 8); let Y = (body.top - 6) * P - bubble.h - 8;
    const under = Y < 8; if (under) Y = body.bottom * P + 16;
    sayEl.classList.toggle('under', under); sayEl.style.transform = `translate(${Math.round(x0)}px,${Math.round(Y)}px)`; sayEl.style.setProperty('--tail', clamp(cx - x0 - bubble.w / 2, -bubble.w / 2 + 12, bubble.w / 2 - 12) + 'px');
    if (bubble.t <= 0) sayEl.style.visibility = 'hidden';
  }
}
