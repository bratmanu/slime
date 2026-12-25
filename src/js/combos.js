'use strict';
/* Сочетания: слайм держит один предмет, получает второй, и выходит новое.
   Сцена получает оба предмета по имени: function*({bomb, balloon}). */

function hands2(main, off, X = -20, Y = 2, r = 0) {   // main в правой, off в левой
  if (held !== main) { if (held) held.state = 'act'; held = main; }
  main.state = 'held'; main.still = false; main.face = 0; main.rot = 0;
  off.state = 'act'; off.still = true; ctl.off = { it: off, x: X, y: Y, r };
}
function free2(it) { if (ctl.off && ctl.off.it === it) ctl.off = null; if (held === it) held = null; it.state = 'act'; it.still = true; it.vx = it.vy = it.vr = 0; }
const alive = it => items.includes(it);
function mini(m, c) { disc(c[0], m.x, m.y, 5); disc(c[2], m.x, m.y, 4); rect('#2b1024', m.x - 2, m.y - 1, 1, 2); rect('#2b1024', m.x + 2, m.y - 1, 1, 2); }
function firework(X, Y) {
  const c = pick([['#ffd24a', '#ffffff'], ['#ffa0c0', '#e8434f'], ['#8fd0f5', '#3f78d6'], ['#c3ec86', '#4fae5b']]);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; fx.push({ x: X, y: Y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, g: 45, life: rand(.7, 1.1), c: c[i % 2], r: i % 2 + 1 }); }
  noise(.35, .2, 900); sfx(rand(300, 600), .25, 'triangle', .08, 90);
}

const COMBOS = {
  'balloon+bomb': ['воздушный налёт', function* ({ balloon, bomb }) {
    hands2(balloon, bomb, -19, 0); speak('а если их связать?'); yield* wait(1.7);
    free2(balloon); free2(bomb); ctl.arms = false; bomb.lit = 1;
    let X = body.cx, Y = body.top - 26; const top = Math.max(24, Math.min(body.top - 40, FLOOR * .22)); lookAt(balloon);
    const fly = dt => { balloon.x += (X + Math.sin(time * 3) * 3 - balloon.x) * dt * 6; balloon.y += (Y - balloon.y) * dt * 5; bomb.x = balloon.x; bomb.y = balloon.y + 14; };
    yield* during(1.6, () => { Y += (top - Y) * dT * 2.5; fly(dT); });
    speak('цель: курсор', 1.4); ctl.eyes = 'happy';
    for (let i = 0; i < 5; i++) {
      yield* during(.75, () => { X += clamp(target().x - X, -70, 70) * dT * 2.4 + Math.cos(time * 2) * .4; fly(dT); });
      const m = { x: bomb.x, y: bomb.y + 6, v: 0 }; sfx(1100, .5, 'sine', .07, 300);
      prop({ step: (p, dt) => { m.v += 260 * dt; m.y += m.v * dt; if (m.y > FLOOR - 3) { drop(p); blast(m.x, m.y, 85); } }, draw: () => { disc('#3a1c33', m.x, m.y, 2); rect('#ffd24a', m.x, m.y - 4, 1, 2); } });
    }
    yield* during(.5, () => fly(dT)); if (alive(balloon)) popBalloon(balloon);
    ctl.eyes = 'wide'; ctl.mouth = 'o'; lookAt(bomb); bomb.still = false; bomb.vy = 0; bomb.vx = 0; yield* wait(.15); ctl.squash = .4;
    yield* during(2, () => { if (alive(bomb) && bomb.y > FLOOR - 9) { removeItem(bomb); ctl.squash = 0; blast(bomb.x, FLOOR - 6, 260); } });
    if (alive(bomb)) { removeItem(bomb); blast(bomb.x, bomb.y, 200); }
    yield* land(); ctl.pal = 'soot'; ctl.mouth = 'grin'; speak('авиация это сила'); yield* wait(1.8);
  }],
  'cookie+wand': ['колдует гигантское печенье', function* ({ cookie, wand }) {
    hands2(wand, cookie, -18, 0); lookAt(cookie); speak('маловато будет'); yield* wait(1.5);
    const d = body.cx < W / 2 ? 1 : -1; dir = d; free2(cookie); cookie.bite = 0;
    const X = body.cx + d * 42; yield* during(.4, () => { cookie.x += (X - cookie.x) * dT * 12; cookie.y += (FLOOR - 6 - cookie.y) * dT * 12; });
    for (let s = 2; s <= 4; s++) { yield* zap(wand); cookie.size = s; cookie.y = FLOOR - 5.5 * s; puff(cookie.x, cookie.y, 14, { v: 90, icon: 'star', life: .7 }); sfx(260 - s * 40, .3, 'square', .1, 420 - s * 40); room.shake = .15 * s; yield* wait(.25); }
    ctl.eyes = 'hearts'; ctl.mouth = 'big'; speak('ОНО ИДЕАЛЬНО'); yield* wait(1.4);
    ctl.eyes = 'happy'; speak('и катится!');
    yield* during(1.6, (u, t) => { const v = Math.sin(t / 1.6 * TAU) * d * 45; cookie.x = clamp(cookie.x + v * dT, 24, W - 24); cookie.rot += v * dT / 22; if (body.ground && tick(t, 3)) launch(rand(-6, 6), 7); });
    cookie.rot = 0; yield* goTo(cookie.x - d * 32, 7, 5); dir = Math.sign(cookie.x - body.cx) || d;
    for (let i = 1; i <= 3; i++) {
      ctl.mouth = 'big'; ctl.eyes = 'angry'; ctl.squash = .2; yield* wait(.25); ctl.squash = -.1; launch(dir * 12, 14); yield* wait(.2);
      cookie.bite = i; ctl.size = 1 + i * .35; noise(.2, .3, 1800); room.shake = .3;
      puff(cookie.x - dir * 8, cookie.y - 6, 22, { v: 100, g: 280, c: ['#d9975a', '#9b5a35', '#4a4258'], r: [2, 2, 3], life: 1.2 }); yield* land(); ctl.mouth = 'flat'; yield* wait(.35);
    }
    puff(cookie.x, cookie.y, 24, { v: 80, g: 260, c: ['#d9975a', '#9b5a35'], r: [2, 3], life: 1 }); removeItem(cookie); feel({ hunger: -1, joy: .3 });
    ctl.eyes = 'closed'; ctl.mouth = 'smile'; speak('я теперь сам как печенье'); yield* wait(2.2);
    ctl.mouth = 'big'; sfx(110, .5, 'sawtooth', .12, 60); room.shake = .4; puff(body.cx + dir * 10, body.cy, 10, { a: dir > 0 ? 0 : Math.PI, v: 60 }); ctl.size = 1; speak('ой. пардон', 1.5); yield* wait(1.3);
  }],
  'pistol+umbrella': ['собирает зонтомёт', function* ({ pistol, umbrella }) {
    hands2(umbrella, pistol, -20, 0); umbrella.alt = 'umbrellaC'; speak('скрутить, вставить...'); yield* during(1.6, (u, t) => { hold(20 - u * 12, 3, u * 1.5); ctl.off.x = -20 + u * 16; ctl.off.y = u * 5; if (tick(t, 6)) sfx(rand(900, 1600), .03, 'square', .06); });
    pistol.size = .01; ctl.hat = 'hatCowboy'; puff(body.cx, body.cy + 4, 10, { icon: 'star', v: 60, life: .5 }); speak('ЗОНТОМЁТ', 1.3); hold(24, -4, Math.PI / 2); yield* wait(1);
    const fire = (a, kick) => { const X = umbrella.x + Math.cos(a) * 9, Y = umbrella.y + Math.sin(a) * 9; bullet(X, Y, a, { bounces: 1 }); push(-Math.cos(a) * kick, -Math.sin(a) * kick); };
    for (let i = 0; i < 4; i++) {   // очередь по курсору: на отдаче зонт сам раскрывается
      let a = 0; ctl.eyes = 'angry'; umbrella.alt = 'umbrellaC';
      yield* during(.35, () => { const c = target(); a = aim(c.x, c.y); ctl.hold.r += Math.PI / 2; });
      for (let k = 0; k < 3; k++) { fire(a + rand(-.12, .12), 18); yield* wait(.07); }
      umbrella.alt = null; noise(.06, .12, 1500); yield* wait(.2);
    }
    ctl.eyes = 'wide'; ctl.mouth = 'big'; umbrella.alt = 'umbrellaC'; hold(4, 20, Math.PI); speak('взлёт!', 1); yield* wait(.35);
    for (let i = 0; i < 6; i++) { push((W / 2 - body.cx) * .25, 0); fire(Math.PI / 2, body.cy < 50 ? 30 : 110); yield* wait(.16); }
    umbrella.alt = null; hold(3, -29); ctl.free = { x: -8, y: -20 }; ctl.glide = 7; ctl.eyes = 'happy'; ctl.mouth = 'grin'; let n = 0;
    yield* during(4, (u, t) => { umbrella.face = Math.sin(t * 24) > 0 ? 1 : -1; if (!body.ground && tick(t, 11)) { const a = n++ * .7; puff(umbrella.x + Math.cos(a) * 9, umbrella.y - 4, 4, { a, s: .3, v: 130, g: 90, c: ['#ffd24a', '#ffa0c0', '#8fd0f5', '#8a5bd0'], life: 1 }); sfx(500 + n % 8 * 90, .05, 'square', .06); } });
    yield* land(4); ctl.glide = 0; hold(18, -10); umbrella.face = 0; speak('патент мой'); feel({ joy: .15 }); yield* wait(1.4);
  }],
  'coffee+cookie': ['макает печенье в кофе', function* ({ coffee, cookie }) {
    hands2(cookie, coffee, 14, 10); ctl.eyes = 'happy'; speak('главное, не передержать');
    for (let i = 0; i < 3; i++) {
      yield* during(.5, () => hold(13, -9)); yield* during(.7, (u, t) => { hold(13, -1 + Math.sin(t * 20)); if (tick(t, 5)) puff(coffee.x, coffee.y - 5, 1, { a: -1.57, v: 40, g: 200, c: ['#7a4630'] }); }); hold(13, -9); yield* wait(.25);
      if (i < 2) { hold(9, 3); ctl.mouth = 'big'; yield* wait(.25); cookie.bite = i + 1; noise(.08, .15, 1400); ctl.mouth = 'flat'; yield* wait(.45); }
    }
    ctl.eyes = 'wide'; ctl.mouth = 'o'; free2(cookie); cookie.still = false; ctl.off.x = 13; yield* during(.6, () => { if (alive(cookie) && cookie.y > coffee.y - 6) { removeItem(cookie); puff(coffee.x, coffee.y - 5, 14, { a: -1.57, s: .8, v: 80, g: 260, c: ['#7a4630', '#a9683f'] }); sfx(300, .2, 'sine', .15, 90); } });
    if (alive(cookie)) removeItem(cookie);
    yield* wait(.6); ctl.mouth = 'sad'; ctl.eyes = null; lookAt(coffee); speak('утонуло...'); emote('sweat'); yield* wait(1.9);
    hands2(coffee, coffee); ctl.off = null; coffee.state = 'held'; coffee.still = false; hold(10, 0, -1); ctl.eyes = 'happy'; ctl.mouth = 'o'; ctl.pal = 'coffee'; yield* during(1.2, (u, t) => { if (tick(t, 4)) sfx(240, .08, 'sine', .08, 160); });
    removeItem(coffee); feel({ hunger: -.4, energy: .35, joy: .15 }); speak('зато на дне самое вкусное'); yield* wait(1.8);
  }],
  'ball+pistol': ['стреляет по летящему мячу', function* ({ ball, pistol }) {
    hands2(pistol, ball, -19, -2); ctl.hat = 'hatCowboy'; ctl.mouth = 'smirk'; speak('смотри и учись'); yield* wait(1.4);
    free2(ball); ball.still = false; ball.vy = -190; ball.vx = (W / 2 - ball.x) * .5; let hits = 0;
    const mark = prop({ target: true, x: ball.x, y: ball.y, w: 8, h: 8, step: p => { p.x = ball.x; p.y = ball.y; }, hit: (p, b) => { hits++; ball.vy = -rand(130, 175); ball.vx = clamp((W / 2 - ball.x) * .7 + b.vx * .12, -80, 80); ball.vr = rand(-20, 20); puff(ball.x, ball.y, 9, { icon: 'star', v: 80, life: .5 }); sfx(400 + hits * 70, .12, 'triangle', .14); } });
    lookAt(ball); ctl.eyes = 'angry';
    for (let i = 0; i < 8 && alive(ball); i++) { yield* during(.5, () => aim(ball.x, ball.y)); const T = Math.hypot(ball.x - body.cx, ball.y - body.cy) / 330, tx = ball.x + ball.vx * T, ty = ball.y + ball.vy * T; shoot(pistol, Math.atan2(ty - pistol.y + 3, tx - pistol.x), { kick: 18 }); }
    yield* wait(.5); drop(mark); ctl.eyes = null; speak(hits > 2 ? `${hits} из 8. зовите меня Желе` : 'мяч увернулся'); if (hits > 2) { feel({ joy: .15 }); yield* hop(0, 24); } yield* wait(1.2);
  }],
  'guitar+wand': ['устраивает дискотеку', function* ({ guitar, wand }) {
    hands2(guitar, wand, -20, -6); hold(3, 11, -.3, true); yield* wait(.6); free2(wand); const lampWas = room.lamp; room.lamp = false; speak('СВЕТ! ЗВУК!'); let beat = 0;
    const cols = ['#ffa0c0', '#8fd0f5', '#ffd24a', '#b28be8'], team = ['green', 'pink', 'blue', 'gold'].map((c, i) => ({ x: W * (.14 + i * .24), y: FLOOR - 5, v: 0, c: PALS[c] }));
    prop({ draw: () => { for (let k = 0; k < 3; k++) { const cx = W * (.2 + k * .3), a = Math.sin(time * 1.7 + k * 2) * .6; ctx.fillStyle = cols[(k + beat) % 4]; for (let Y = 0; Y < FLOOR; Y++) { const hw = 2 + Y * .11, mx = cx + a * Y; for (let X = Math.round(mx - hw); X < mx + hw; X++) if (!((X + Y * 2) & 3)) ctx.fillRect(X, Y, 1, 1); } } }, back: true });
    prop({ step: (p, dt) => { for (const m of team) { m.v += 300 * dt; m.y += m.v * dt; if (m.y > FLOOR - 5) { m.y = FLOOR - 5; m.v = 0; } } }, draw: () => team.forEach(m => mini(m, m.c)) });
    const bass = [98, 98, 147, 131, 98, 98, 165, 147];
    yield* during(8, (u, t) => {
      wand.x = body.cx + Math.sin(t * 4) * 16; wand.y = body.top - 14 + Math.cos(t * 8) * 3; wand.rot = Math.sin(t * 8) * .5;
      ctl.hold.r = -.3 + Math.sin(t * 16) * .12; ctl.lean = Math.sin(t * TAU) * .2; ctl.eyes = beat % 4 < 2 ? 'happy' : 'wide'; ctl.mouth = 'grin';
      if (tick(t, 4)) { beat++; sfx(bass[beat % 8], .16, 'sawtooth', .1); sfx(NOTES[[0, 2, 4, 7, 4, 2, 5, 4][beat % 8]], .14, 'square', .05); if (beat % 2) { noise(.05, .12, 3000); team.forEach((m, i) => { if ((i + beat) % 4 < 3) m.v = -70 - i * 8; }); } if (beat % 2 === 0 && body.ground) launch(rand(-10, 10), 7); if (beat % 4 === 0) ctl.pal = pick(Object.keys(PALS)); emote('note'); }
    });
    room.lamp = lampWas; ctl.pal = null; feel({ joy: .3, bore: -.6 }); speak('всем спасибо, все свободны'); yield* wait(1.7);
  }],
  'book+wand': ['читает заклинание и вызывает печеньепад', function* ({ book, wand }) {
    hands2(wand, book, 0, 13); ctl.hat = 'hatWizard'; hold(20, -10); lookAt(book); for (const s of ['абра... неразборчиво', 'печеникус максимус!']) { speak(s, 1.4); yield* wait(1.4); }
    yield* zap(wand); room.shake = .5; let ate = 0, n = 0; ctl.mouth = 'big'; ctl.eyes = 'happy'; const rain = [];
    prop({ step: (p, dt) => { if (p.t < 5 && tick(p.t, 4)) rain.push({ x: rand(8, W - 8), y: -6, v: rand(10, 50), r: rand(-3, 3), a: 0, id: n++ });
      for (let i = rain.length - 1; i >= 0; i--) { const c = rain[i]; c.v += 110 * dt; c.y += c.v * dt; c.a += c.r * dt;
        if (Math.hypot(c.x - body.cx, c.y - body.cy) < BODYR() + 5) { rain.splice(i, 1); ate++; ctl.size = Math.min(1.7, 1 + ate * .07); puff(c.x, c.y, 7, { g: 240, c: ['#d9975a', '#9b5a35'] }); sfx(400 + ate * 40, .07, 'triangle', .12); }
        else if (c.y > FLOOR - 5) { rain.splice(i, 1); puff(c.x, FLOOR - 4, 9, { a: -1.57, s: 1, g: 260, c: ['#d9975a', '#9b5a35', '#4a4258'] }); noise(.05, .08, 2200); } } },
      draw: () => rain.forEach(c => spr('cookie', c.x, c.y, c.a)) });
    const t0 = time; ctl.fast = 2; while (time - t0 < 6.2) { const c = rain.filter(q => q.y < FLOOR - 25).sort((a, b) => b.y - a.y)[0]; if (c) { lookAt(c); yield* hop(clamp(c.x - body.cx, -45, 45), 12); } else yield* wait(.1); }
    feel({ hunger: -.1 * ate, joy: .2 }); ctl.mouth = 'smile'; ctl.hat = null; speak(ate ? `поймал ${ate}. заклинание рабочее` : 'в следующий раз с тарелкой'); yield* wait(2); ctl.size = 1; yield* wait(.4);
  }],
  'coffee+guitar': ['играет кофеиновый метал', function* ({ coffee, guitar }) {
    hands2(coffee, guitar, -20, 6); hold(10, 0, -1.2); ctl.mouth = 'big'; yield* during(1, (u, t) => { if (tick(t, 6)) sfx(240, .06, 'sine', .08, 160); }); removeItem(coffee); ctl.off = null; guitar.state = 'held'; guitar.still = false; held = guitar;
    hold(3, 11, -.5, true); ctl.eyes = 'wide'; ctl.mouth = 'grin'; ctl.pal = 'red'; speak('220 ударов в минуту'); yield* wait(.8);
    yield* during(6, (u, t) => {
      ctl.hold.r = -.5 + Math.sin(t * 45) * .15; push(rand(-16, 16), 0); face.shake = Math.max(face.shake, .25 + u * .4); ctl.mouth = Math.sin(t * 12) > 0 ? 'big' : 'grin';
      if (tick(t, 15)) { sfx(NOTES[Math.floor(t * 15 * 3) % 8] * (u > .6 ? 2 : 1), .06, 'sawtooth', .08); puff(guitar.x, guitar.y, 2, { a: -1.57, v: 80, c: u > .5 ? ['#ffd24a', '#ff8a3c', '#e8434f'] : ['#c9d3de'], r: [1, 2, 3], life: .5, g: -40 }); }
      if (tick(t, 5)) emote('note'); if (u > .55) ctl.grav = body.cy > FLOOR - 50 ? -.15 : .2; if (tick(t, 3.7)) room.shake = .2;
    });
    ctl.grav = 1; sfx(1800, .6, 'sawtooth', .12, 60); yield* land(); face.dizzy = 1.6; ctl.pal = 'soot'; feel({ energy: .2, joy: .25 }); speak('струны дымятся'); yield* wait(2.4);
  }],
  'bomb+book': ['собирает фейерверк по инструкции', function* ({ bomb, book }) {
    hands2(bomb, book, 0, 13); ctl.hat = 'glasses'; lookAt(book); speak('«Бомбы для чайников»'); yield* during(2.2, () => hold(22, 2)); speak('шаг 1: отойдите'); yield* wait(1.3);
    const d = body.cx < W / 2 ? 1 : -1; free2(bomb); bomb.still = false; bomb.vx = d * 70; bomb.vy = -80; hands2(book, bomb); ctl.off = null; hold(0, 13, 0, true); bomb.still = false; yield* wait(1);
    bomb.lit = 1; speak('шаг 2: любуйтесь'); ctl.eyes = 'wide'; lookAt(bomb); yield* wait(1); bomb.still = true; bomb.rot = 0; let v = 0;
    noise(1, .15, 1200); sfx(300, .9, 'sine', .08, 1500); yield* during(1.1, (u, t) => { v += 170 * dT; bomb.y = Math.max(20, bomb.y - v * dT); puff(bomb.x, bomb.y + 6, 2, { a: 1.57, v: 70, c: ['#ffd24a', '#ff8a3c'], r: [2, 2, 3], life: .4 }); });
    const lampWas = room.lamp; room.lamp = false; const X = bomb.x, Y = Math.max(24, bomb.y); removeItem(bomb); room.shake = .6; firework(X, Y); ctl.mouth = 'big'; ctl.hat = null; lookAt({ x: W / 2, y: 10 });
    for (let i = 0; i < 9; i++) { yield* wait(.38); firework(rand(20, W - 20), rand(18, FLOOR * .5)); if (i % 3 === 1 && body.ground) launch(0, 10); if (i === 4) speak('УХ ТЫ'); }
    ctl.eyes = 'hearts'; ctl.mouth = 'smile'; yield* wait(1.2); room.lamp = lampWas; feel({ joy: .3, fear: -.2 }); speak('книги это полезно'); yield* wait(1.6);
  }],
  'ball+balloon': ['играет в лунный волейбол', function* ({ ball, balloon }) {
    hands2(ball, balloon, -17, -8); speak('привяжу. будет луна'); yield* wait(1.7); free2(ball); free2(balloon); ball.still = false; ball.grav = .16; ball.vy = -70; ball.vx = 12; ctl.arms = false; ctl.grav = .35; lookAt(ball); let n = 0, cool = 0;
    yield* during(9, () => {
      cool -= dT; if (!alive(balloon) || !alive(ball)) return; balloon.x = ball.x + Math.sin(time * 2) * 2; balloon.y = ball.y - 13;
      const dx = ball.x - body.cx, dy = ball.y - body.cy, d2 = Math.hypot(dx, dy);
      if (cool < 0 && d2 < BODYR() + 7) { cool = .4; n++; ball.vy = -rand(58, 80); ball.vx = clamp((W / 2 - ball.x) * .5 + dx * 1.5, -60, 60); push(-dx, 15); sfx(NOTES[n % 8], .18, 'sine', .14); puff(ball.x, ball.y, 6, { icon: 'star', v: 40 }); ctl.eyes = 'happy'; }
      if (body.ground && cool < .1) launch(clamp(dx * 1.4 + ball.vx * .5, -70, 70), clamp(-dy, 9, 60));
    });
    ctl.grav = 1; speak(n > 3 ? `${n} подач на луне` : 'гравитация победила'); ball.grav = undefined; feel({ joy: .2, bore: -.4 }); yield* land(); balloon.still = false; yield* wait(1.2);
  }],
};
const comboKey = (a, b) => [a, b].sort().join('+');
const comboOf = (a, b) => a !== b && (COMBOS[comboKey(a, b)] || CRAFT[comboKey(a, b)]) ? comboKey(a, b) : null;
const COMBO_KEYS = Object.keys(COMBOS);
function* playCombo(key, a, b) {
  yield* COMBOS[key][1]({ [a.id]: a, [b.id]: b });
  for (const it of [a, b]) it.cool = 15;     // чтобы не повторял одно и то же без остановки
}
function combine(a, b) {
  const key = comboOf(a.id, b.id), made = CRAFT[key]; dayDid('mix'); b.vx = b.vy = b.vr = 0; b.homing = b.thrown = 0;
  if (made) { setAct(craftScene(a, b, made), 'что-то мастерит', 'item'); mixAct = act; a.state = b.state = 'act'; a.still = b.still = true; b.rot = 0; plays = 0; idleT = .8; return; }
  setAct(playCombo(key, a, b), COMBOS[key][0], 'item'); mixAct = act; b.state = 'act'; b.still = true; b.rot = 0;
  const fresh = !mem.tricks.has('combo:' + key); mem.tricks.add('combo:' + key); refreshBar(); plays++; idleT = 1;
  care(fresh ? 6 : 2); checkHats(); feel({ joy: .1, bore: -.4 }); emote('star', 4); sfx(523, .1, 'triangle', .13); setTimeout(() => sfx(784, .16, 'triangle', .13), 90);
}
