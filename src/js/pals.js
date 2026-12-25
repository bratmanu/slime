'use strict';
/* Соседи. Живут каждый в своём месте, загадывают, что им принести, и платят бульками.
   Вещь надо поднести соседу; кто промахнулся дважды, увидит подсказку */
const palQuills = (o, X, Y) => { const s = -(o.dir || -1); for (let i = 0; i < 13; i++) { const a = -Math.PI * .02 + i / 12 * Math.PI * .95 - Math.PI * .5, d = 10 + i % 2 * 2; for (let k = 6; k < d; k++) rect(k > 9 ? '#3a1c33' : '#7a4630', X + s * Math.cos(a) * k - (s < 0 ? 1 : 0), Y - 1 + Math.sin(a) * k, 2, 2); } rect('#2b1024', X - s * 9 - (s < 0 ? 1 : 0), Y + 1 + (Math.sin(time * 9) > .8 ? -1 : 0), 2, 2); };
const PALS2 = {
  yard: { name: 'Фыр', k: .8, gift: 'g_hog', look: { r: 9, pal: ['#3a1c33', '#c08457', '#d9a066', '#f3dfb4'], over: palQuills }, at: () => [W * .66, FLOOR], roam: () => [W * .52, W * .74],
    hi: ['фыр. дело есть', 'фыр-фыр. поможешь?', 'я тут подумал...'], idle: ['пока всё есть. фыр', 'сижу, шуршу', 'зайди попозже, придумаю'], thanks: ['оно! фыр от счастья', 'в норку унесу', 'ты добрый. и круглый'], no: ['не то. фыр', 'уколю. шучу. но не то'],
    chat: [['как колется?', 'с душой'], ['можно обнять?', 'на свой страх и риск'], ['что под листьями?', 'секреты. и жуки'], ['ты подушечка?', 'я личность']],
    ask: [['umbrella', 'раскрывается, когда небо плачет'], ['melon', 'зелёный шар, а внутри закат'], ['torch', 'палка с маленьким солнцем'], ['water', 'её пьют цветы. и я'], ['pillow', 'мягкая. на ней смотрят сны'], ['bubbles', 'шарики, которые боятся моих иголок'], ['cookie', 'круглое, хрустит, в точечку'], ['leash', 'верёвка, с ней гуляют вдвоём']] },
  roof: { name: 'Труба', k: 1, gift: 'g_cat', look: { r: 9, pal: 'soot', over: catEars, under: catTail, iris: '#4fae5b' }, at: () => [(plats[1].x0 + plats[1].x1) / 2, plats[1].y], roam: () => [plats[1].x0 + 10, plats[1].x1 - 10],
    hi: ['мяу. ты вовремя', 'у меня к тебе мур-мур-дело', 'слушай сюда, желе'], idle: ['я сплю. не видно?', 'мне ничего не надо. пока', 'труба тёплая. уйди'], thanks: ['мур. запишу тебя в хорошие', 'приемлемо. даже очень', 'можешь меня погладить. раз'], no: ['ты издеваешься? мяу', 'уронила бы это с крыши'],
    chat: [['что внизу?', 'всё, что я уронила'], ['ты одна живёшь?', 'с городом'], ['а мыши?', 'мы в мирном договоре'], ['научишь мурчать?', 'ты и так булькаешь']],
    ask: [['rod', 'палка, на которой приезжает рыба'], ['ball', 'круглый, убегает, если тронуть лапой'], ['gum', 'жуёшь, а съесть нельзя'], ['radio', 'коробка, в ней живут чужие голоса'], ['telescope', 'труба, но не я, а для звёзд'], ['coffee', 'чёрное, горячее, после него не спят'], ['specs', 'два окошка на нос'], ['key', 'маленький, а дверь его слушается']] },
  space: { name: 'Пых', k: 1.1, gift: 'g_ufo', look: { r: 9, pal: 'green', hat: 'hatAntenna', sink: 4 }, at: () => [W * .68, FLOOR], roam: () => [W * .6, W * .8],
    hi: ['приём, круглый', 'моя тарелка просит помощи', 'пых. изучаю землян'], idle: ['данные собраны. отдыхаю', 'сигнала нет. и хорошо', 'считаю кратеры. пых'], thanks: ['образец принят!', 'отправлю маме. она в другой галактике', 'земляне лучше, чем в отчёте'], no: ['это не соответствует описанию', 'ошибка. пых'],
    chat: [['тебе не одиноко?', 'я звоню тебе. сейчас'], ['какая у вас погода?', 'метан, местами кисель'], ['у вас есть слаймы?', 'у нас ты в учебнике'], ['ты надолго?', 'лет на триста']],
    ask: [['phone', 'говоришь в него, а отвечают далеко'], ['battery', 'еда для роботов'], ['cactus', 'растение, которое не обнимают'], ['hourglass', 'время, только сыплется'], ['ice', 'вода, которая задумалась'], ['magnet', 'подкова, её любит железо'], ['duck', 'жёлтая, плавает, крякает'], ['camera', 'один глаз, а помнит всё']] },
};
const palMem = k => mem.eco.pals[k] || (mem.eco.pals[k] = { love: 0, want: null, bad: 0, i: 0 });
const LOVE_GIFT = 3, LOVE_MAX = 8; let pal1 = null, palRest = {};
/* Кто сейчас рядом. На время сцен и игр сосед отходит, чтобы не было двух ёжиков */
function palHere() {
  const p = PALS2[room.place]; if (!p || gameOn || cup || actKind === 'ref') return null;
  if (pal1 && pal1.id !== room.place && pal1.tag) untag(pal1.tag); if (!pal1 || pal1.id !== room.place) pal1 = { ...p.look, id: room.place, sq: 0, blink: 2, talk: 0, eyes: 'open', mouth: 'smile', dir: -1, up: 12, glad: 0, tag: null, x: p.at()[0], hop: 0, vy: 0, go: null, wait: 2, prey: null }; const [a, b] = p.roam(); pal1.x = clamp(pal1.x, a, Math.max(a, b)); pal1.y = p.at()[1] - pal1.hop; return pal1;
}
function palSay(n, text, t = 3) { if (n.tag) untag(n.tag); const g = n.tag = tag(text, n.x, n.y, { cls: 'foe', life: t, keep: true, follow: () => [n.x, n.y - n.r * 2 - n.up - 6] }); n.talk = Math.min(t, say3(n, text) || 1); void g; }
function palTap(n) {
  const p = PALS2[n.id], m = palMem(n.id); n.sq = .25; feat('pal:' + n.id);
  if (m.want === null) { if (time < (palRest[n.id] || 0)) { palSay(n, pick(p.idle)); return; } do m.want = m.i++ % p.ask.length; while (locked(p.ask[m.want][0])); m.bad = 0; remember(); palSay(n, pick(p.hi), 1.4); setTimeout(() => { if (palHere() === n && m.want !== null) palSay(n, p.ask[m.want][1], 5); }, 1400); return; }
  palSay(n, m.bad > 1 ? `ну ${nameOf(p.ask[m.want][0])} же` : p.ask[m.want][1], 5);
}
function palTake(n, it) {
  const p = PALS2[n.id], m = palMem(n.id), pay = Math.max(5, 20 - m.bad * 5); document.body.classList.remove('dragging'); if (it.state === 'held' || it.state === 'act') setAct(null); removeItem(it, true); m.want = null; m.bad = 0; m.love++; palRest[n.id] = time + 30; n.glad = 3; n.sq = -.25; palSay(n, pick(p.thanks), 2.6); for (let i = 0; i < 4; i++) emoteAt(n, 'heart'); fanfare(); earn(pay, n.x, n.y - 30); feat('errand'); dayDid('errand');
  if (m.love === LOVE_GIFT) giftDecor(p.gift, `Подарок, ${p.name}`); if (m.love === LOVE_MAX) feat('bff:' + n.id); remember(); checkAch();
}
const palAt = (X, Y) => { const n = palHere(); return n && Math.hypot(n.x - X, n.y - n.r - Y) < n.r + 5 ? n : null; };
/* На что сосед сейчас смотрит: курсор рядом, вещь в полёте, иначе слайм */
function palWatch(n) { const mouse = ptr.seen && ago(ptr.movedAt) < 2 && Math.hypot(ptr.x - n.x, ptr.y - n.y) < 90; if (mouse) return { x: ptr.x, y: ptr.y, k: 'mouse' }; const it = items.find(i => i.state !== 'gone' && Math.hypot(i.vx || 0, i.vy || 0) > 40 && Math.hypot(i.x - n.x, i.y - n.y) < 110); if (it) return { x: it.x, y: it.y, k: 'item' }; const c = real(); if (c && Math.abs(c.x - n.x) < Math.abs(body.cx - n.x)) return { x: c.x, y: c.y - c.r, k: 'clone' }; return { x: body.cx, y: body.cy, k: 'slime' }; }
function palLive(n, dt) {
  n.vy -= 420 * dt; n.hop += n.vy * dt; if (n.hop <= 0) { if (n.vy < -60) n.sq = .2; n.hop = 0; n.vy = 0; } const see = palWatch(n), dx = see.x - n.x, [a, b] = PALS2[n.id].roam(); n.look = see; n.alert = false;
  if (n.talk > 0 || n.stay > time) { n.go = null; n.dir = Math.sign(body.cx - n.x) || n.dir; return; }
  if (n.id === 'roof' && n.hop === 0 && see.k !== 'slime' && Math.abs(dx) < 46 && see.y > n.y - 60) {   // охотится: припадает, потом прыгает
    n.dir = Math.sign(dx) || n.dir; n.alert = true; n.prey = (n.prey || 0) + dt; n.sq = .16 + Math.sin(time * 26) * .03; if (n.prey > .9) { n.prey = -1.4; n.vy = 115; n.go = clamp(see.x, a, b); n.sq = -.25; sfx(620, .08, 'triangle', .07, 900); feat('hunt'); } return;
  }
  if (n.id === 'yard' && see.k === 'item' && Math.abs(dx) < 40 && !(n.ball > 0)) { n.ball = 1.6; n.sq = .3; } n.ball = (n.ball || 0) - dt; if (n.ball > 0) { n.go = null; return; }   // ёжик пугается и сжимается
  if (n.go !== null) { const g = n.go - n.x, v = (n.id === 'roof' ? n.hop ? 60 : 16 : n.id === 'yard' ? 12 : 20) * dt; n.dir = Math.sign(g) || n.dir; if (Math.abs(g) <= v) { n.go = null; n.wait = rand(2, 6); } else { n.x += Math.sign(g) * v; if (n.hop === 0 && n.id !== 'space' && Math.floor(time * 5) !== Math.floor((time - dt) * 5)) n.vy = 42; } }
  else if ((n.wait -= dt) < 0) { if (Math.random() < .3) { n.wait = rand(1, 2); n.vy = 70; n.sq = -.15; } else n.go = rand(a, b); } else if (n.hop === 0) n.dir = Math.sign(dx) || n.dir;
  if (n.id === 'space' && n.hop < 3 && n.vy <= 0) n.vy = 34;   // на Луне всё подпрыгивает
}
function stepPals(dt) {
  const n = palHere(); if (!n) { if (pal1 && pal1.tag) { untag(pal1.tag); pal1.tag = null; } return; } const m = palMem(n.id), p = PALS2[n.id];
  n.blink -= dt; if (n.blink < -.12) n.blink = rand(2, 5); n.shut = n.blink < 0; n.talk -= dt; n.glad -= dt; n.sq -= n.sq * ease(8, dt); palLive(n, dt); n.eyes = n.ball > 0 ? 'closed' : n.alert ? 'wide' : n.shut ? 'closed' : n.glad > 0 ? 'happy' : n.id === 'roof' && m.want === null && n.talk <= 0 && n.wait > 3 ? 'sleepy' : 'open';
  if (m.want === null) return; const want = p.ask[m.want][0];
  for (const it of [...items]) { if (it.state !== 'loose' && it.state !== 'drag' || Math.hypot(it.x - n.x, it.y - n.y + n.r) > n.r + it.r + 4) continue; if (it.id === want) { palTake(n, it); return; } if (it.state === 'loose' && it.nope !== m.i) { it.nope = m.i; m.bad++; n.sq = .2; palSay(n, m.bad > 1 ? `не то. нужна вещь: ${nameOf(want)}` : pick(p.no), 3); it.vx = -90; it.vy = -110; it.cool = 2; sfx(200, .15, 'square', .1, 120); remember(); } }
}
function drawPals() {
  const n = palHere(); if (!n) return; if (n.y + n.hop >= FLOOR) shadow(n.x, n.r, n.y); blob({ ...n, blink: 0 }); const m = palMem(n.id); if (n.talk > 0 || n.tag && tags.includes(n.tag)) return;
  if (m.want !== null) { const id = PALS2[n.id].ask[m.want][0], Y = n.y - n.r * 2 - 17 + Math.sin(time * 3) * 1.5; if (m.bad > 1) spr(id, n.x, Y); else spr('ask', n.x, Y); } else if (time > (palRest[n.id] || 0)) spr('bang', n.x, n.y - n.r * 2 - 14 + Math.sin(time * 4) * 1.5);
}
function* palChat() {
  const n = palHere(); if (!n) return; n.stay = time + 12; yield* goTo(clamp(n.x - 30, 18, W - 18), 10, 7); facing(n); const [a, b] = pick(PALS2[n.id].chat); yield* tell(a, 1.7); if (palHere() !== n) return; palSay(n, b, 2.2); yield* wait(2.3); ctl.eyes = 'happy'; emote('heart', 1); feel({ joy: .07, bore: -.2 }); yield* wait(.6); n.stay = 0;
}
