'use strict';
/* Голова клона: характер, своё мнение, свои вещи. Настоящий клон один, остальные приходят только на сцену */

const CLONE_NAMES = ['Бульк Второй', 'Гоша', 'Пудинг', 'Копия', 'Не Я', 'Тихон', 'Кисель', 'Ксерокс', 'Лёва', 'Шлёп'];
const CHARS = {
  coward: { n: 'я всего боюсь', hi: 'не бей. я это ты', got: 'оно не взорвётся?', say: ['что это был за звук?', 'я постою за пуфиком', 'курсор смотрит', 'а можно лампу поярче?', 'давай без резких движений'], fight: 'я не ссорюсь! я трясусь!' },
  bully: { n: 'я тут самый круглый', hi: 'чего уставился?', got: 'моё. было, есть и будет', say: ['подвинься', 'это мой угол', 'спорим, я прыгну выше?', 'кто тут оригинал, ещё вопрос', 'лампа, ты на кого светишь?'], fight: 'выйдем? хотя двери нет' },
  sleepy: { n: 'я... хр-р', hi: 'разбуди, когда закончится', got: 'это подушка? жаль', say: ['ещё пять минут', 'м-м... печенье...', 'тише, я думаю. глазами внутрь', 'пуфик занят?', 'я не сплю, я растекаюсь'], fight: 'давай поругаемся завтра' },
  nerd: { n: 'я на 98% вода', hi: 'технически я младше на две секунды', got: 'любопытный экземпляр', say: ['ты знал, что пол плоский?', 'круг это бесконечность углов', 'я посчитал: нас двое', 'вероятность печенья: низкая', 'пиксель нельзя поделить. я пробовал'], fight: 'твой аргумент некруглый' },
  sweet: { n: 'я обожаю вас обоих', hi: 'какой ты красивый! то есть я', got: 'лучший подарок за всю мою минуту', say: ['ты сегодня особенно упругий', 'курсор, тебе идёт быть стрелкой', 'можно я тобой повосхищаюсь?', 'какая же лампа молодец', 'я бы отдал тебе свой блик'], fight: 'ты прав. но мне обидно' },
  artist: { n: 'я выступаю', hi: 'дубль первый! я вхожу', got: 'реквизит!', say: ['быть или не желе?', 'свет на меня, пожалуйста', 'эту паузу я репетировал', 'аплодисменты? ну и ладно', 'я так вижу пол'], fight: 'я ухожу со сцены! в тот угол' },
};
const real = () => clones.find(c => !c.tmp);
function cloneSay(c, text, t = 1.7) {
  if (!opts.talk) return; if (c.tag) untag(c.tag); c.talk = say2(c, text) || Math.min(1, t * .6);
  c.tag = tag(text, c.x, c.y, { cls: 'foe', keep: true, life: t, follow: () => [clamp(c.x, 26, W - 26), c.y - c.r * 2 - 10] });
}
const ownHand = c => c.own && !c.lock ? { s: c.own, dx: c.dir * 21, dy: 3 + Math.sin(time * 3 + c.n) * 1.5, r: Math.sin(time * 2) * .08, f: c.dir, z: 1 } : null;
function giveClone(c, it) {
  if (c.tmp) return false; const id = it.id; if (c.own) dropOwn(c); removeItem(it); c.own = id; c.eyes = 'happy'; c.love = Math.min(1, c.love + .12); c.sayT = rand(6, 10); leap(c, 0, 12); emoteAt(c, 'heart'); sfx(520, .08, 'triangle', .12, 900); cloneSay(c, CHARS[c.char].got); feat('cloneGift'); markPairs(); remember(); return true;
}
function dropOwn(c, dx = c.dir * 60) { if (!c.own) return; const it = makeItem(c.own, c.x + Math.sign(dx) * 14, c.y - 14); it.vx = dx; it.vy = -80; it.cool = 5; it.noClone = time + 3; c.own = null; markPairs(); remember(); }
/* Что клону делать, пока его не заняли */
function cloneMind(c) {
  c.wait = rand(.6, 2.4); const go = (T, h) => { leap(c, clamp(T - c.x, -32, 32), h ?? rand(6, 20)); c.dir = Math.sign(T - c.x) || 1; }, near = cursorNear();
  if (c.tmp) { go(rand(14, W - 14)); return; }
  if ((c.sayT -= c.wait) < 0) { c.sayT = rand(14, 26); if (bubble.t <= 0 && actKind !== 'ref') cloneSay(c, pick(CHARS[c.char].say)); }
  if (c.char === 'sleepy' && Math.random() < .7) { c.wait = rand(3, 6); emoteAt(c, 'zed'); c.sq = .15; return; }
  if (c.char === 'coward' && near && Math.abs(ptr.x - c.x) < 60) { go(c.x + (Math.sign(c.x - ptr.x) || 1) * 40, 12); c.wait = .5; if (Math.random() < .3) emoteAt(c, 'sweat'); return; }
  if (c.char === 'bully' && Math.random() < .35) { go(body.cx, 16); if (Math.abs(c.x - body.cx) < 34 && actKind === 'idle' && !held) { push(Math.sign(body.cx - c.x) * 70, -30); emoteAt(c, 'anger'); c.love = Math.max(0, c.love - .05); } return; }
  if (c.char === 'sweet' && Math.random() < .5) { go(near && Math.random() < .5 ? ptr.x : body.cx + (c.x < body.cx ? -28 : 28)); emoteAt(c, 'heart'); return; }
  if (c.char === 'artist' && Math.random() < .4) { leap(c, 0, 26); emoteAt(c, 'note'); c.dir *= -1; return; }
  if (c.char === 'nerd' && Math.random() < .3) { emoteAt(c, 'ask'); c.wait = 2.5; return; }
  go(near && Math.random() < .4 ? ptr.x : Math.random() < .4 ? body.cx + rand(-50, 50) : rand(14, W - 14)); if (Math.random() < .1) emoteAt(c, pick(['heart', 'note', 'ask', 'bang']));
}
/* Брошенная в клона вещь остаётся у него */
function stepOwn() {
  const c = real(); if (!c || c.lock || ptr.clone === c || actKind === 'ref') return;
  for (const it of [...items]) if (it.state === 'loose' && it.thrown > 0 && !it.homing && !(it.noClone > time) && Math.hypot(it.x - c.x, it.y - c.y + c.r) < c.r + it.r) { giveClone(c, it); return; }
}
function* cloneHello(c) { c.lock = act; lead(c, clamp(body.cx + dir * 34, 12, W - 12)); yield* reply(c, CHARS[c.char].hi, 1.7); yield* tell(`назову тебя «${c.name}»`, 1.5); yield* reply(c, CHARS[c.char].n, 1.5); }
/* Вернуть клона, каким он был в прошлый раз */
function restoreClone(s) { if (!s || !CHARS[s.char]) return; const c = addClone(W * .75, FLOOR - 30, 0); if (c) { Object.assign(c, { name: s.name, char: s.char, love: s.love ?? .6, own: ITEMS[s.own] ? s.own : null }); if (PALS[s.pal]) c.pal = s.pal; setTimeout(() => clones.includes(c) && cloneSay(c, 'я тоже тут'), 3200); } }

/* ── Чем заняться вдвоём, когда скучно ── */
const withClone = f => { const c = real(); return c && !c.lock && ptr.clone !== c ? f(c) : 0; };
const PAIRLIFE = [
  ['ссорится с клоном', () => withClone(c => c.love < .45 ? 3 : .35), function* () {
    const c = real(); feat('cloneFight'); c.lock = act; const X = clamp(body.cx, 50, W - 50); yield* goTo(X, 12, 5); lead(c, X + 38); dir = 1; ctl.eyes = c.eyes = 'angry'; const T = pick([['это МОЙ пуфик', 'я на нём родился!'], ['ты копируешь меня', 'это ты копируешь меня!'], ['кто съел печенье?', 'ты. я помню. я же ты'], ['ты громко дышишь', 'я вообще не дышу!']]);
    yield* tell(T[0], 1.4); yield* reply(c, T[1], 1.5); emote('anger', 2); yield* reply(c, CHARS[c.char].fight, 1.5); yield* during(1.6, (u, t) => { push(Math.sin(t * 30) * 9, 0); lead(c, X + 34 + Math.sin(t * 30) * 4); if (tick(t, 9)) { puff(X + 18, FLOOR - 12, 4, { v: 60, r: [2, 3], c: ['#ffffff', '#c9d3de'] }); noise(.04, .12, 700); } }); c.love = Math.max(0, c.love - .15);
    lookAt({ x: body.cx - 60, y: body.cy }); lead(c, clamp(X + 80, 14, W - 14)); ctl.mouth = c.mouth = 'sad'; yield* tell('не разговариваю с собой', 1.6); }],
  ['мирится с клоном', () => withClone(c => c.love < .4 ? 5 : 0), function* () {
    const c = real(); c.lock = act; ctl.mouth = 'sad'; yield* goTo(clamp(c.x + (c.x > W / 2 ? -32 : 32), 20, W - 20), 10, 7); facing(c); yield* tell(pick(['я был неправ. то есть ты', 'мир? у меня одна обида на двоих', 'без тебя меня вдвое меньше']), 1.7); c.eyes = 'wide'; yield* reply(c, pick(['...и ты меня прости', 'ладно. но пуфик по чётным мой', 'я уже забыл. мы оба забывчивые']), 1.7);
    ctl.eyes = c.eyes = 'happy'; const X = (body.cx + c.x) / 2; for (let i = 0; i < 6; i++) { lead(c, X + (c.x > X ? 11 : -11)); push(clamp((X + (body.cx > X ? 13 : -13) - body.cx) * 4, -40, 40), 0); emote('heart'); emoteAt(c, 'heart'); yield* wait(.25); } c.love = .8; feat('clonePeace'); feel({ joy: .15 }); }],
  ['играет с клоном в догонялки', () => withClone(c => c.love > .4 && c.char !== 'sleepy' ? .9 : 0), function* () {
    const c = real(); c.lock = act; let q = false, d = 1, cd = 0; speak('ты водишь!'); ctl.fast = 1.4; let X = c.x; yield* during(7, (u, t) => { cd -= dT; if (X > W - 16) d = -1; if (X < 16) d = 1; const gap = X - body.cx; if (q) { X += Math.sign(body.cx - X) * 62 * dT; } else { X += d * 58 * dT; } lead(c, X, FLOOR - Math.abs(Math.sin(t * 10)) * 5); if (body.ground && tick(t, 2)) launch(q ? (body.cx < W / 2 ? 1 : -1) * (Math.abs(gap) < 30 ? 44 : 20) : clamp(gap, -36, 36), 12); if (cd < 0 && Math.abs(gap) < 21) { q = !q; cd = 1.5; sfx(700, .08, 'triangle', .14, 1100); emoteAt(c, 'bang'); speak(q ? 'осалил!' : 'ай, я вожу', 1); } }); yield* land(); yield* tell('ничья. мы одинаково быстрые', 1.5); c.love = Math.min(1, c.love + .1); }],
  ['меняется вещами с клоном', () => withClone(c => c.own && items.some(i => i.state === 'loose') ? 2 : 0), function* () {
    const c = real(), it = items.find(i => i.state === 'loose'); if (!it || !c.own) return; c.lock = act; it.state = 'act'; yield* fetchIt(it, 9); if (held !== it) return; yield* goTo(clamp(c.x + (c.x > W / 2 ? -34 : 34), 20, W - 20), 9, 7); facing(c); hold(20, -2); yield* tell('меняемся?', 1); yield* reply(c, 'а у меня вот', 1); c.lock = null; const id = it.id; dropOwn(c, Math.sign(body.cx - c.x) * 70); held = null; removeItem(it); c.own = id; feat('cloneSwap'); c.love = Math.min(1, c.love + .1); emoteAt(c, 'heart'); emote('heart'); yield* tell('выгодно. обоим', 1.3); }],
  ['играет с клоном в шахматы', () => withClone(c => c.love > .4 ? .3 + mood.bore * .6 : 0), () => refRun('dChess'), 'ref'],
  ['сверяется с клоном, как с зеркалом', () => withClone(() => .8), function* () {
    const c = real(); c.lock = act; const X = clamp(body.cx, 24, W - 58); yield* goTo(X, 9, 5); dir = 1; lead(c, body.cx + 36); facing(c); for (const [m, e] of [['tongue', 'wide'], ['big', 'happy'], ['o', 'closed'], ['flat', 'angry']]) { ctl.mouth = m; ctl.eyes = e; sfx(rand(400, 600), .06, 'triangle', .09); yield* wait(.28); c.mouth = m === 'tongue' ? 'big' : m; c.eyes = e; ctl.lean = .12; yield* wait(.45); ctl.lean = 0; } c.mouth = 'sad'; ctl.eyes = 'wide'; ctl.mouth = 'o'; yield* wait(.6); yield* tell(pick(['а это не я сделал', 'ты отстаёшь на полсекунды', 'всё-таки мы разные']), 1.6); }],
];
