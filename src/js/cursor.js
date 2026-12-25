'use strict';
/* Игры с курсором: катание, плевки, проглатывание, дразнилки */

/* Что он вытворяет вещью, пока едет. Любая другая вещь просто болтается в руке. */
const RIDE = {
  pistol: [(it, t) => { if (tick(t, 1.3)) { const a = rand(0, TAU); hold(Math.cos(a) * 20 * dir, Math.sin(a) * 20, 0); shoot(it, a, { kick: 25 }); } }, 'палит на лету'],
  bomb: [(it, t) => { if (tick(t, .8)) { const m = { x: it.x, y: it.y, v: 0 }; prop({ step: (p, dt) => { m.v += 260 * dt; m.y += m.v * dt; if (m.y > FLOOR - 3) { drop(p); blast(m.x, m.y, 60); } }, draw: () => { disc('#3a1c33', m.x, m.y, 2); rect('#ffd24a', m.x, m.y - 4, 1, 2); } }); } }, 'бомбит комнату с воздуха'],
  guitar: [(it, t) => { if (tick(t, 5)) { sfx(NOTES[Math.floor(t * 5) * 3 % 8], .16, 'sawtooth', .07); emote('note'); } }, 'даёт воздушный концерт'],
  brush: [(it, t) => { if (tick(t, 20)) { const c = rainbow[Math.floor(t) % 6]; paintDot(it.x, it.y - 6, c, 2); } }, 'рисует след в воздухе'],
  coffee: [(it, t) => { if (tick(t, 6)) puff(it.x, it.y - 4, 1, { g: 260, v: 30, c: ['#7a4630'] }); }, 'расплёскивает кофе'],
  chili: [(it, t) => { if (tick(t, 14)) flame(body.cx, body.bottom, 1.57, 1, 90); }, 'оставляет огненный след'],
  wand: [(it, t) => { if (tick(t, 12)) puff(it.x, it.y, 1, { icon: 'star', v: 25, g: 60, life: 1 }); }, 'сыплет звёздами'],
  camera: [(it, t) => { if (tick(t, .45)) photo(body.cx, body.cy); }, 'снимает с высоты'],
  bubbles: [(it, t) => { if (tick(t, 5)) bub(it.x, it.y - 5, pick([2, 3, 4]), rand(-15, 15), -10); }, 'пускает пузыри на лету'],
  cookie: [(it, t) => { if (tick(t, 3)) puff(it.x, it.y, 2, { g: 260, v: 25, c: ['#d9975a'] }); }, 'сыплет крошки'],
  umbrella: [(it) => { hold(10, -16); ctl.glide = 5; }, 'парит с зонтиком'],
  pillow: [(it, t) => { if (tick(t, 8)) feather(it.x, it.y); }, 'теряет перья'],
};
function* catchCursor(tries = 7, reach = 27) {   // допрыгивает до курсора
  while (tries-- > 0 && ptr.seen) {
    let c = target(); const near = () => { c = target(); return Math.hypot(c.x - body.cx, c.y - body.cy) < reach; }; if (near()) return true;
    const dx = c.x - body.cx, up = body.cy - c.y; if (Math.abs(dx) > 2) dir = Math.sign(dx);
    ctl.squash = .28; yield* wait(.12); ctl.squash = -.1; launch(clamp(dx, -60, 60), Math.abs(dx) < 75 && up > 12 ? clamp(up + 6, 12, 150) : 11);
    let t = 0; do { t += dT; yield; if (near()) { ctl.squash = 0; return true; } } while ((t < .15 || !body.ground) && t < 2.8); ctl.squash = 0;
  }
  return false;
}
function* rideCursor(T = rand(7, 11)) {
  feat('ride');
  ctl.eyes = 'wide'; if (!(yield* catchCursor())) { yield* land(); yield* tell(pick(['высоко висишь', 'спустись, а?', 'не допрыгнул. но красиво']), 1.4); return; }
  const it = held, fx1 = it && RIDE[it.id]; if (fx1) actName = 'катается на курсоре и ' + fx1[1];
  let c = target(), px0 = c.x, py0 = c.y, ux = 0, uy = 0, slip = 0, fell = false, said = 1.8, t = 0; const R = () => BODYR() + 8;
  ctl.arms = true; sfx(500, .12, 'sine', .14, 900); speak(pick(['поехали!', 'держусь!', 'вези меня!', 'такси!']), 1.3); if (it) hold(17, 6);
  while (t < T) {
    if (!ptr.seen) { fell = true; break; }
    t += dT; c = target(); const wx = (c.x - px0) / dT, wy = (c.y - py0) / dT; px0 = c.x; py0 = c.y; ux += (wx - ux) * .2; uy += (wy - uy) * .2;
    const dx = c.x - body.cx, dy = c.y - body.cy, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, over = Math.max(0, d - R()), vr = (body.vx - ux) * nx + (body.vy - uy) * ny;
    if (over) push(nx * (Math.min(over, 45) * 1.7 - vr * .16), ny * (Math.min(over, 45) * 1.7 - vr * .16));
    ctl.grab = c; slip = over > 38 ? slip + dT : Math.max(0, slip - dT); if (slip > .3) { fell = true; break; }
    const v = Math.hypot(ux, uy); ctl.eyes = v > 160 ? 'wide' : 'happy'; ctl.mouth = v > 160 ? 'big' : 'grin'; if (Math.abs(body.vx) > 25) dir = Math.sign(body.vx); ctl.lean = clamp(-body.vx * .002, -.3, .3);
    if (v > 220 && tick(t, 14)) puff(body.cx, body.cy, 1, { v: 10, c: ['#ffffff'], life: .4 });
    if (fx1) fx1[0](it, t);
    if ((said -= dT) < 0) { said = rand(2, 3.5); speak(v > 220 ? pick(['ТОРМОЗИ', 'у-и-и-и', 'ветер в глаза!', 'я капаю на поворотах']) : v > 40 ? pick(['левее!', 'красиво тут', 'ещё кружок', 'лучшее такси']) : pick(['чего стоим?', 'покачай меня', 'заведись', 'но-о, курсор'])); }
    yield;
  }
  ctl.grab = null; ctl.arms = false; ctl.lean = 0; feel({ joy: .14, trust: .05, bore: -.4 });
  if (fell) { ctl.eyes = 'wide'; ctl.mouth = 'big'; speak('не удержа-а-ался', 1.2); yield* land(3); face.dizzy = .6; yield* wait(.8); yield* tell(pick(['ещё раз!', 'верни меня', 'руки скользкие']), 1.2); }
  else { speak(pick(['моя остановка', 'спасибо, сдачи не надо', 'я тут выйду']), 1.2); yield* land(3); ctl.squash = .15; yield* wait(.6); }
}
/* Плюётся кусочками себя. Попал, значит курсор на время в желе */
let gooT = 0;
function goo(sec) { const had = gooT > time; gooT = time + sec; if (!had) prop({ act: false, step: p => { if (time > gooT) drop(p); }, draw: () => { const c = target(); if (!ptr.seen) return; disc(pal.outline, c.x + 1, c.y + 2, 4); disc(pal.base, c.x + 1, c.y + 2, 3); rect(pal.light, c.x - 1, c.y, 2, 1); const h = 3 + Math.sin(time * 3) * 2; rect(pal.base, c.x + 3, c.y + 5, 1, h); rect(pal.base, c.x - 1, c.y + 5, 1, h * .6 + 1); } }); }
function* spitCursor() {
  let hit = 0; speak(pick(['тьфу-тьфу-тьфу', 'огонь желе!', 'пли!']), 1);
  for (let i = 0; i < 6; i++) {
    const c = target(); faceTo(c.x); lookAt(c); ctl.mouth = 'flat'; ctl.squash = .15; yield* wait(.2); ctl.squash = -.08; ctl.mouth = 'o'; sfx(300, .1, 'square', .1, 700); push(-dir * 18, -12);
    lob({ x: face.parts[2].x + dir * 5, y: face.parts[2].y }, target(), .45, 14, p => { disc(pal.outline, p.x, p.y, 3); disc(pal.base, p.x, p.y, 2); }, p => { puff(p.x, p.y, 8, { v: 60, g: 220, c: [pal.base, pal.light] }); sfx(180, .08, 'sine', .14, 90); if (nearCur(p.x, p.y, 10)) { hit++; goo(4); } }); yield* wait(.32);
  }
  yield* wait(.5); ctl.eyes = 'happy'; ctl.mouth = 'grin'; yield* tell(hit > 3 ? 'ты весь в желе' : hit ? 'немного испачкал' : 'сухой ушёл', 1.5); feel({ joy: .06, bore: -.25, anger: -.1 });
}
function* eatCursor() {
  ctl.mouth = 'big'; ctl.eyes = 'wide'; if (!(yield* catchCursor(6, 17))) { yield* land(); yield* tell('аппетитная, но быстрая', 1.4); return; }
  sfx(300, .2, 'sine', .16, 90); ctl.curHide = true; ctl.mouth = 'flat'; ctl.eyes = 'happy'; ctl.size = 1.25; const a = { x: body.cx, y: body.cy + 4, out: false };
  prop({ step: () => { if (!a.out) { a.x = body.cx + Math.sin(time * 6) * 4; a.y = body.cy + 5 + Math.cos(time * 5) * 2; } }, draw: () => spr('arrow', a.x, a.y, a.out ? 0 : Math.sin(time * 4) * .6, 1, 1, a.out ? 1 : .65) }); speak('ам!', .9);
  let n = 0; yield* during(2.8, (u, t) => { const c = target(); push(clamp((c.x - body.cx) * .05, -4, 4), 0); if (t > 1.1 && tick(t, .9)) speak([pick(['щекотно внутри', 'она шевелится']), pick(['на вкус как клик', 'металлическая'])][n++ % 2], 1); });
  ctl.eyes = 'wide'; ctl.mouth = 'big'; ctl.size = 1; a.out = true; sfx(200, .2, 'square', .14, 700); push(-dir * 50, -30); const s = { x: a.x, y: a.y }; yield* during(.35, u => { const c = target(); a.x = s.x + (c.x - s.x) * u; a.y = s.y + (c.y - s.y) * u; }); ctl.curHide = false; goo(3); for (let i = props.length - 1; i >= 0; i--) if (props[i].act) props.splice(i, 1); yield* land(); yield* tell(pick(['забирай, она невкусная', 'это была не печенька', 'тьфу. твоя']), 1.5); feel({ joy: .08, hunger: .03, bore: -.3 });
}
function* teaseCursor() {
  let n = 0; speak('не поймаешь!'); const t0 = time;
  while (time - t0 < 6) { const c = target(); faceTo(c.x); ctl.eyes = 'happy'; ctl.mouth = 'tongue'; if (ptr.seen && Math.hypot(c.x - body.cx, c.y - body.cy) < 44) { n++; let d = Math.sign(body.cx - c.x) || 1; if (body.cx < 30) d = 1; if (body.cx > W - 30) d = -1; ctl.fast = 3; yield* hop(d * 48, 22); if (n % 2) speak(pick(['бе-бе-бе', 'мимо!', 'медленный!', 'я желе, я скользкий']), .8); } else { ctl.lean = Math.sin(time * 12) * .2; yield; } }
  ctl.lean = 0; ctl.mouth = 'grin'; yield* tell(n ? `увернулся ${n} раз` : 'ты даже не пытался', 1.5); feel({ joy: .08, bore: -.25 });
}
function* spinCursor() {   // вертится вокруг курсора, как спутник
  if (!(yield* catchCursor(6, 32))) { yield* land(); return; } let a = Math.atan2(body.cy - target().y, body.cx - target().x), w = 1; speak('я спутник', 1.2); ctl.grav = 0; ctl.eyes = 'happy';
  yield* during(4.5, (u, t) => { const c = target(); w = Math.min(7, w + dT * 2); a += w * dT; const X = c.x + Math.cos(a) * 32, Y = c.y + Math.sin(a) * 32; push((X - body.cx) * 1.5 - body.vx * .16, (Y - body.cy) * 1.5 - body.vy * .16); if (tick(t, 10)) puff(body.cx, body.cy, 1, { icon: 'star', v: 8, life: .6 }); }); ctl.grav = 1; yield* land(3); face.dizzy = 1.2; yield* wait(1.3); yield* tell('орбита устойчивая. я нет', 1.4); feel({ joy: .1, bore: -.3 });
}
