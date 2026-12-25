'use strict';
Object.assign(COMBOS, {
  'rocket+skate': ['собирает турбоскейт', function* ({ rocket, skate }) {
    hands2(skate, rocket, -16, 4); under(); speak('что может пойти не так'); yield* wait(1.5); let d = away(); ctl.mouth = 'big'; ctl.eyes = 'wide';
    yield* during(4.6, (u, t) => { if (body.cx > W - 22 && d > 0) { d = -1; push(0, -170); room.shake = .3; } if (body.cx < 22 && d < 0) { d = 1; push(0, -170); room.shake = .3; } dir = d; glideTo(d * (110 + u * 160), .1); ctl.lean = -d * .25; flame(rocket.x - d * 5, rocket.y, d > 0 ? Math.PI : 0, 2, 160); ctl.off.r = 1.57; if (tick(t, 10)) noise(.1, .07, 420); });
    push(-body.vx * .7, -120); ctl.roll = d; yield* land(3); ctl.roll = 0; face.dizzy = 1.2; yield* wait(1.3); yield* tell('ЕЩЁ РАЗ', 1.1);
  }],
  'chili+coffee': ['смешал гремучий коктейль', function* ({ chili, coffee }) {
    hands2(coffee, chili, 14, -12); yield* tell('щепотку бодрости', 1.4); free2(chili); yield* during(.4, () => { chili.x += (coffee.x - chili.x) * dT * 12; chili.y += (coffee.y - chili.y) * dT * 12; }); removeItem(chili);
    yield* during(1.2, (u, t) => { if (tick(t, 16)) puff(coffee.x, coffee.y - 5, 2, { a: -1.57, v: 60, c: ['#e8434f', '#ff8a3c', '#74c95c'], g: -40 }); if (tick(t, 9)) sfx(rand(200, 500), .06, 'sine', .09); }); hold(10, 0, -1.2); ctl.mouth = 'big'; yield* wait(.8); removeItem(coffee); ctl.off = null; ctl.mouth = 'flat'; yield* tell('...', 1);
    yield* during(1.6, (u, t) => { ctl.pal = t % .3 < .15 ? 'red' : 'gold'; ctl.eyes = 'wide'; ctl.size = 1 + u * .6; push(rand(-22, 22), 0); face.shake = .5; if (tick(t, 14)) sfx(300 + u * 1500, .05, 'square', .06); }); ctl.size = 1; blast(body.cx, body.cy + 8, 20); yield* burst('бодрит');
  }],
  'balloon+vacuum': ['надувает гигантский шар', function* ({ balloon, vacuum }) {
    hands2(balloon, vacuum, -18, 6); hold(17, -14); lookAt(balloon); yield* tell('чуть-чуть подкачаю', 1.3);
    yield* during(3, (u, t) => { balloon.size = 1 + u * 3.2; hold(17 + u * 12, -14 - u * 18); hum(t, 12, 95 + u * 260); ctl.eyes = u > .6 ? 'wide' : 'open'; if (u > .55) { ctl.grav = -.1; push(0, -body.vy * .03); } }); speak('хватит. хватит!', 1.2);
    yield* during(1.6, (u, t) => { ctl.grav = body.cy < FLOOR * .55 ? .05 : -.12; balloon.size = 4.2 + Math.sin(t * 30) * .12; }); puff(balloon.x, balloon.y, 50, { v: 190, g: 160, c: ['#e8434f', '#ff8a8f', '#ffffff'], r: [2, 3], life: 1.2 }); balloon.size = 1; popBalloon(balloon); room.shake = .9; ctl.grav = 1; push(0, 120); ctl.mouth = 'big'; yield* land(3); face.squint = .4; yield* wait(.6); yield* tell('он был слишком большим для этого мира', 1.9);
  }],
  'magnet+rod': ['ловит клад на магнит', function* ({ magnet, rod }) {
    hands2(rod, magnet, -18, 4); yield* tell('металлоискатель!', 1.3); magnet.size = .01; const loot = ['can', 'boot', 'hatCrown'];
    for (const n of loot) { const L = yield* cast(rod, (X, Y) => { spr('magnet', X, Y - 1, Math.PI); spr(n, X, Y + 9); }, .7); if (n === 'hatCrown') { ctl.eyes = 'hearts'; yield* tell('ЗОЛОТО!', 1.2); puff(L.x, L.y, 24, { icon: 'star', v: 90 }); } else yield* tell(n === 'can' ? 'банка' : 'опять ты, ботинок', 1); for (let i = props.length - 1; i >= 0; i--) if (props[i].act) props.splice(i, 1); ctl.eyes = ctl.mouth = null; }
    prop({ draw: () => spr('hatCrown', body.cx, body.top - 3) }); ctl.mouth = 'smirk'; yield* tell('можете называть меня «ваше желейшество»', 2.4);
  }],
  'brush+wand': ['оживляет рисунки', function* ({ brush, wand }) {
    hands2(brush, wand, -19, -4); ctl.hat = 'hatWizard'; const [X, Y] = canvasSpot(), q = []; for (const o of [-16, 0, 16]) q.push(...ring(X + o, Y, 5, 18), [X + o - 2, Y - 1], [X + o + 2, Y - 1]); const p = yield* paintPath(brush, q, '#3a1c33', 2.2); hands2(wand, brush, -19, 2); yield* zap(wand); drop(p); room.flash = .6;
    const F = [-16, 0, 16].map((o, i) => ({ k: ['fish', 'cookie', 'plane'][i], x: X + o, y: Y, a: i * 2 })); prop({ step: (r, dt) => F.forEach((f, i) => { const a = r.t * 1.8 + i / 3 * TAU, R = 30 + Math.sin(r.t * 2 + i) * 8; f.v = Math.sin(a) > 0 ? -1 : 1; f.x += (body.cx + Math.cos(a) * R - f.x) * dt * 5; f.y += (body.cy - 12 + Math.sin(a) * R * .6 - f.y) * dt * 5; if (Math.random() < .2) puff(f.x, f.y, 1, { v: 10, c: ['#ffd24a', '#ffa0c0', '#8fd0f5'], life: .5 }); }), draw: () => F.forEach(f => spr(f.k, f.x, f.y, 0, f.v)) });
    ctl.eyes = 'hearts'; ctl.mouth = 'o'; yield* wait(1.4); yield* tell('летите, мои каракули', 2); for (let i = 0; i < 3; i++) yield* hop(0, 14); yield* wait(1); feel({ joy: .2 });
  }],
  'bomb+hourglass': ['взрывается и отматывает назад', function* ({ bomb, hourglass }) {
    hands2(hourglass, bomb, -18, 2); bomb.lit = 1; yield* tell('я всё рассчитал', 1.5); ctl.off = null; const X = body.cx, Y = body.cy, parts = Array.from({ length: 20 }, (_, i) => ({ a: i / 20 * TAU, v: rand(30, 85), r: pick([2, 3, 4]) })); let k = 0; bomb.size = .01; hourglass.size = .01; ctl.noarms = true; ctl.hidden = true; blast(X, Y, 10); fx.length = 0;
    prop({ draw: () => { for (const p of parts) { const d = p.v * k, a = X + Math.cos(p.a) * d, b = Math.min(FLOOR - p.r, Y + Math.sin(p.a) * d + 26 * k * k); disc(pal.outline, a, b, p.r); disc(pal.base, a, b, p.r - 1); } if (k > .15) spr('hourglass', X, Y - 30 * k, k * 6); } });
    yield* during(1.1, u => { k = 1 - (1 - u) ** 2; push(-body.vx, 0); }); yield* wait(.5); ctl.slow = .7; prop({ draw: () => { for (let i = 0; i < 6; i++) rect('#ffffff', 0, (time * 170 + i * 37) % FLOOR, W, 1); } }); sfx(150, 1.4, 'sawtooth', .07, 1200);
    yield* during(1.2, u => { k = 1 - u * u; push(-body.vx, 0); }); k = 0; ctl.slow = 1; ctl.hidden = false; ctl.noarms = false; bomb.size = hourglass.size = 1; bomb.lit = 0; hands2(hourglass, bomb, -18, 2); room.flash = .5; for (let i = props.length - 1; i >= 0; i--) if (props[i].act) props.splice(i, 1); yield* tell('видел? ничего и не было', 1.9);
  }],
  'cookie+vacuum': ['устраивает печенежный вихрь', function* ({ cookie, vacuum }) {
    hands2(vacuum, cookie, -18, -4); yield* tell('измельчить и подать', 1.4); removeItem(cookie); ctl.off = null; hold(20, -4, -.6); let ate = 0; const C = Array.from({ length: 26 }, (_, i) => ({ a: i * .9, h: i / 26, on: true }));
    prop({ draw: p => { for (const c of C) if (c.on) { const r = 8 + c.h * 30, a = c.a + time * (7 - c.h * 3), X = body.cx + Math.cos(a) * r, Y = FLOOR - 4 - c.h * 62 * Math.min(1, p.t); rect(c.h * 100 & 1 ? '#d9975a' : '#9b5a35', X, Y, 3, 3); } } });
    yield* during(4, (u, t) => { hum(t, 12, 95 + Math.sin(t * 5) * 30); ctl.mouth = Math.sin(t * 20) > 0 ? 'big' : 'flat'; ctl.eyes = 'happy'; ctl.grav = u < .8 ? (body.cy > FLOOR - 40 ? -.15 : .12) : 1; push(0, -body.vy * .03); ctl.roll = 0; if (tick(t, 6)) { const c = C.find(q => q.on); if (c) { c.on = false; ate++; sfx(300 + ate * 18, .05, 'triangle', .1); } } }); ctl.grav = 1; yield* land(); feel({ hunger: -.6, joy: .15 }); yield* tell('еда с доставкой по кругу', 1.6);
  }],
  'boomerang+chili': ['запускает огненный бумеранг', function* ({ boomerang, chili }) {
    hands2(boomerang, chili, -18, 0); yield* tell('натереть до блеска', 1); yield* during(.9, (u, t) => { ctl.off.x = 14 + Math.sin(t * 22) * 5; ctl.off.y = -2; if (tick(t, 10)) puff(boomerang.x, boomerang.y, 2, { c: ['#ffd24a', '#e8434f'], v: 40 }); }); removeItem(chili); ctl.off = null; const d = away(), T = cans(4, body.cx + d * 34, d * 13); hold(-15, -8, -1); yield* wait(.4); const s = prop({ step: () => flame(boomerang.x, boomerang.y, rand(0, TAU), 2, 40) });
    yield* orbit(boomerang, 2.6, u => { for (const c of T) if (u > .3 && Math.hypot(c.x - boomerang.x, c.y - boomerang.y) < 13) { c.hit(c, { vx: d * 60 }); flame(c.x, c.y, -1.57, 6); } return [d * Math.sin(u * Math.PI) * W * .48, -Math.sin(u * TAU) * 34 + 6]; }); ctl.eyes = 'wide'; yield* tell('горячо горячо горячо', 1); drop(s); puff(boomerang.x, boomerang.y, 10, { a: -1.57, v: 40, c: ['#ffffff'] }); ctl.mouth = 'grin'; yield* tell('комета моя', 1.1); T.forEach(drop);
  }],
});
COMBO_KEYS.push(...Object.keys(COMBOS).filter(k => !COMBO_KEYS.includes(k)));
