'use strict';
/* Двадцать встреч скрафченных вещей: столкни две, и что-то случится. Сцену играют сами вещи, слайм смотрит */
const glide = function* (it, X, Y, T, arc = 0) { const a = it.x, b = it.y; yield* during(T, u => { const k = ease2(u); it.x = a + (X - a) * k; it.y = b + (Y - b) * k - Math.sin(u * Math.PI) * arc; }); };
const grd = it => FLOOR - it.r;
/* r.vis(рисунок) живёт, пока идёт реакция; r.say — что скажет слайм */
const RX = {
  'cake+dragon': ['Свечи задувать будем?', 'Дракончик зажигает торт', 'желание: чтобы он не чихнул', function* ({ cake, dragon }, r) {
    yield* glide(dragon, r.X - 20, FLOOR - 24, .5, 10); yield* glide(cake, r.X + 12, grd(cake), .3); dragon.face = 1;
    for (let i = 0; i < 3; i++) { yield* during(.35, u => { dragon.big = 1 + u * .25; }); dragon.big = 1; noise(.2, .14, 700); for (let k = 0; k < 4; k++) flame(dragon.x + 7, dragon.y, .35, 3, 110); yield* wait(.2); }
    cake.skin = 'candles'; cake.y = FLOOR - 7; tune([523, 523, 587, 523, 698, 659], .15, 'triangle', .1); yield* during(1.6, (u, t) => { if (tick(t, 6)) puff(cake.x, cake.y - 9, 2, { c: ['#ffd24a'], v: 20, g: -30 }); dragon.y += Math.sin(t * 14) * .4; });
  }],
  'cloud+firesword': ['С лёгким паром', 'Тучка тушит огненный меч', 'это была баня?', function* ({ cloud, firesword }, r) {
    yield* glide(firesword, r.X, grd(firesword), .3); yield* glide(cloud, r.X, FLOOR - 50, .5); noise(2, .16, 3000);
    yield* during(2.2, (u, t) => { if (tick(t, 32)) fx.push({ x: cloud.x + rand(-9, 9), y: cloud.y + 6, vx: 0, vy: 100, g: 120, life: .4, c: pick(BLUEW), r: 1 }); if (tick(t, 12)) puff(firesword.x, firesword.y - 5, 3, { a: -1.57, v: 40, c: ['#ffffff', '#c9d3de'], r: [3, 4, 5], life: 1.6, g: -20 }); cloud.big = 1 - u * .3; });
    firesword.skin = 'goldsword'; spark(firesword); sfx(1500, .3, 'triangle', .12, 2200); yield* wait(.6);
  }],
  'mech+storm': ['Заряжен на 300%', 'Молния заряжает робота', 'кто дал ему энергии?!', function* ({ mech, storm }, r) {
    yield* glide(mech, r.X, grd(mech), .3); yield* glide(storm, r.X, FLOOR - 58, .5); let on = 0; r.vis(() => on > 0 && zapArc(storm.x, storm.y + 5, mech.x, mech.y - 6, '#fff2a8'));
    for (let i = 0; i < 3; i++) { on = 1; room.flash = .5; noise(.4, .24, 400); yield* during(.25, () => { mech.x += rand(-1, 1); }); on = 0; mech.big = 1 + (i + 1) * .22; yield* wait(.3); }
    tune([131, 196, 131, 233, 131, 196, 262, 196], .16, 'square', .08); yield* during(2.6, (u, t) => { mech.y = grd(mech) - Math.abs(Math.sin(t * 9)) * 14 - 4; mech.rot = Math.sin(t * 9) * .4; mech.face = Math.sin(t * 4.5) > 0 ? 1 : -1; if (tick(t, 3)) { room.shake = .3; spark(mech); } }); mech.big = 1;
  }],
  'blackhole+sunny': ['Съела солнце и не извинилась', 'Чёрная дыра глотает солнце', 'включите! я темноты не боюсь. почти', function* ({ blackhole, sunny }, r) {
    yield* glide(blackhole, r.X, FLOOR - 48, .5); let k = 0; r.vis(() => { ctx.globalAlpha = k * .82; rect('#0a0614', 0, 0, W, H); ctx.globalAlpha = 1; drawItem(blackhole); if (sunny.big > .1) drawItem(sunny); });
    yield* during(2.4, (u, t) => { const a = t * 6, q = 46 * (1 - u); sunny.x = blackhole.x + Math.cos(a) * q; sunny.y = blackhole.y + Math.sin(a) * q * .5; sunny.big = 1 - u * .95; k = u; hum(t, 12, 400 - u * 300, 'sine'); });
    sunny.big = .01; yield* wait(.9); sfx(90, .5, 'sawtooth', .16, 50); tag('ик.', blackhole.x, blackhole.y - 16, { cls: 'foe', life: 1, keep: true }); yield* wait(.9);
    k = 0; sunny.big = 1.5; room.flash = 1.4; room.shake = .7; noise(.6, .3, 500); puff(blackhole.x, blackhole.y, 50, { c: ['#ffd24a', '#ffffff', '#ff8a3c'], v: 190, r: [2, 3], life: 1.2 }); yield* glide(sunny, clamp(r.X + 46, 14, W - 14), grd(sunny), .8, 30); sunny.big = 1;
  }],
  'cookieman+ufo': ['Он был вкусным свидетелем', 'НЛО похищает живое печенье', 'они проверят его на вкус', function* ({ cookieman, ufo }, r) {
    yield* glide(cookieman, r.X, grd(cookieman), .2); yield* glide(ufo, r.X, FLOOR - 62, .6); r.vis(() => { if (ufo.y < 0) return; ctx.globalAlpha = .25; for (let i = 0; i < FLOOR - ufo.y; i += 2) rect('#c3ec86', ufo.x - 4 - i * .15, ufo.y + 5 + i, 8 + i * .3, 2); ctx.globalAlpha = 1; }); sfx(300, 2, 'sine', .1, 900);
    tag('ПОМОГИТЕ, Я ВКУСНЫЙ', r.X, FLOOR - 24, { cls: 'foe', life: 1.6, keep: true }); yield* during(2, u => { cookieman.y = grd(cookieman) - u * 48; cookieman.rot = u * 9; cookieman.big = 1 - u * .6; cookieman.x = r.X + Math.sin(u * 14) * 3; }); cookieman.big = .01;
    yield* glide(ufo, r.X + (r.X > W / 2 ? -70 : 70), -20, .7); yield* wait(1); yield* glide(ufo, r.X, FLOOR - 50, .7); cookieman.x = ufo.x; cookieman.y = ufo.y + 8; cookieman.big = 1; cookieman.rot = 0; yield* glide(cookieman, r.X, grd(cookieman), .5); r.vis(() => spr('hatAntenna', cookieman.x, cookieman.y - 12)); tag('меня выбрали послом', r.X, FLOOR - 28, { cls: 'foe', life: 1.8, keep: true }); yield* wait(1.8);
  }],
  'car+dog': ['А если догонит?', 'Пёс гоняется за машинкой', 'догонит, и что он с ней сделает?', function* ({ car, dog }, r) {
    car.y = grd(car); dog.y = grd(dog); const c = W / 2, w = W / 2 - 16; let f = 0; const t0 = Math.asin(clamp((r.X - c) / w, -1, 1));
    yield* during(5, (u, t) => { const a = t0 + t * 2.6, b = a - (.55 - u * .35); car.x = c + Math.sin(a) * w; car.face = Math.sign(Math.cos(a)) || 1; dog.x = c + Math.sin(b) * w; dog.face = Math.sign(Math.cos(b)) || 1; dog.y = grd(dog) - Math.abs(Math.sin(t * 9)) * 12; hum(t, 12, 150 + Math.abs(Math.cos(a)) * 60); if (tick(t, 1.4)) sfx(420, .09, 'square', .12, 240); if (tick(t, 8)) smoke(car.x - car.face * 8, car.y + 3); if (Math.abs(car.x - body.cx) < 16 && body.ground && !stageBusy() && ago(f) > .8) { f = time; launch(0, 26); } });
    dog.x = car.x; yield* glide(dog, car.x, car.y - 11, .3, 14); tag('он едет', dog.x, dog.y - 14, { cls: 'foe', life: 1.4, keep: true }); yield* during(1.6, (u, t) => { car.x = clamp(car.x + car.face * 30 * dT, 12, W - 12); dog.x = car.x; hum(t, 12, 130); });
  }],
  'blaster+portal': ['Выстрел с доставкой', 'Лазер входит в дверь и выходит сзади', 'она меня... со спины?!', function* ({ blaster, portal }, r) {
    yield* glide(portal, r.X + 24 > W - 12 ? r.X - 24 : r.X + 24, grd(portal), .4); yield* glide(blaster, r.X, FLOOR - 14, .3); const s = Math.sign(portal.x - blaster.x); blaster.face = s; const ex = { x: 0, y: 0, on: 0 }; r.vis(() => { if (ex.on) { ctx.globalAlpha = .9; spr('portal', ex.x, ex.y, 0, 1, .9); ctx.globalAlpha = 1; } }); let L = null; r.vis(() => L && (cord(L.x - 5 * L.s, L.y, L.x + 5 * L.s, L.y, 0, '#ff5a7a'), rect('#ffffff', L.x, L.y, 2, 1)));
    for (let i = 0; i < 3; i++) { sfx(1700, .16, 'sawtooth', .08, 240); L = { x: blaster.x, y: blaster.y - 2, s }; while ((portal.x - L.x) * s > 0) { L.x += s * 170 * dT; yield; } L = null; spark(portal, ['#d9bfff', '#ffffff']); const d = i % 2 ? 1 : -1; ex.x = clamp(body.cx + d * 44, 8, W - 8); ex.y = body.cy; ex.on = 1; sfx(500, .2, 'sine', .1, 1100); yield* wait(.35); L = { x: ex.x, y: ex.y, s: -d }; while ((body.cx + d * 9 - L.x) * -d > 0) { L.x -= d * 170 * dT; yield; } L = null; push(-d * 80, -40); spark({ x: body.cx + d * 10, y: body.cy }, ['#ff5a7a', '#ffffff']); sfx(300, .1, 'square', .12, 120); yield* wait(.3); ex.on = 0; }
  }],
  'blaster+disco': ['Лазерное шоу', 'Бластер бьёт в диско-шар', 'вход платный. шутка. или нет', function* ({ blaster, disco }, r) {
    yield* glide(disco, r.X, FLOOR * .42, .6); yield* glide(blaster, r.X, grd(blaster), .3); blaster.rot = -1.57; let on = 0; r.vis(() => { if (!on) return; cord(blaster.x, blaster.y - 7, disco.x, disco.y + 7, 0, '#ff5a7a'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + time * .9; cord(disco.x + Math.cos(a) * 8, disco.y + Math.sin(a) * 8, disco.x + Math.cos(a) * 130, disco.y + Math.sin(a) * 130, 0, rainbow[i % 6]); } }); on = 1; disco.y = FLOOR * .42; const N1 = [262, 262, 392, 330, 262, 262, 440, 392];
    yield* during(4.4, (u, t) => { disco.rot = t * 4; if (tick(t, 6)) { sfx(N1[Math.floor(t * 6) % 8], .12, 'square', .07); if (Math.floor(t * 6) % 2 === 0) sfx(80, .1, 'sine', .2, 45); } if (tick(t, 2)) push(0, -34); });
  }],
  'hydra+soda': ['Икота на две головы', 'Двухголовый дракон пьёт газировку', 'будь здоров. и ты тоже', function* ({ hydra, soda }, r) {
    yield* glide(hydra, r.X, grd(hydra), .3); yield* glide(soda, r.X + 4, hydra.y - 15, .4, 12); soda.rot = 2.4; for (let i = 0; i < 4; i++) { sfx(300 + i * 60, .1, 'sine', .14, 160); yield* wait(.2); } soda.big = .01;
    yield* during(1.2, (u, t) => { hydra.big = 1 + u * .5; hydra.x = r.X + rand(-1, 1) * u; hum(t, 10, 120 + u * 260); });
    for (let i = 0; i < 5; i++) { hydra.y = grd(hydra) - 14; sfx(180, .2, 'sawtooth', .14, 80); room.shake = .25; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { flame(hydra.x + s * 6, hydra.y - 8, -1.57 + s * .5, 3, 150); puff(hydra.x + s * 6, hydra.y - 8, 3, { a: -1.57 + s * .6, v: 120, g: 160, c: ['#ffffff', '#ffd0de'] }); } hydra.big = 1.5 - i * .1; yield* glide(hydra, r.X, grd(hydra), .22); yield* wait(.2); }
    hydra.big = 1; r.gone = [soda];
  }],
  'army+castle': ['Осада до обеда', 'Живые шахматы штурмуют замок', 'ставлю на пешку слева', function* ({ army, castle }, r) {
    const s = r.X > W / 2 ? -1 : 1; yield* glide(castle, clamp(r.X + s * 34, 14, W - 14), grd(castle), .5); yield* glide(army, clamp(r.X - s * 30, 14, W - 14), grd(army), .3); const Pn = Array.from({ length: 6 }, (_, i) => ({ x: army.x - s * i * 4, y: FLOOR - 6, on: true, t: i * .35, k: ['P', 'P', 'N', 'P', 'B', 'R'][i] })); let hp = 6;
    r.vis(() => { Pn.forEach(p => p.on && spr('c' + p.k + 'w', p.x, p.y)); bar2(castle.x - 9, castle.y - 19, 18, hp / 6, '#e8434f'); });
    yield* during(4.6, (u, t) => { for (const p of Pn) if (p.on && t > p.t) { p.x += s * 30 * dT; p.y = FLOOR - 6 - Math.abs(Math.sin(t * 9 + p.t * 9)) * 6; if ((castle.x - p.x) * s < 11) { p.on = false; hp--; room.shake = .2; sfx(200, .1, 'square', .14, 90); puff(p.x, p.y, 8, { c: ['#c9d3de', '#7e8798'], v: 70, g: 200 }); castle.x += s; } } if (tick(t, 2.2)) { const q = Pn.find(p => p.on && t > p.t + .3); noise(.1, .16, 500); puff(castle.x - s * 9, castle.y - 5, 4, { a: s > 0 ? Math.PI : 0, s: .4, v: 60, c: ['#c9d3de'] }); if (q && u < .55 && Math.random() < .5) { q.on = false; puff(q.x, q.y, 8, { c: ['#f3dfb4', '#ffffff'], v: 80, g: 200 }); } } });
    const win = hp < 3; tag(win ? 'замок взят!' : 'замок выстоял!', castle.x, castle.y - 26, { cls: 'foe', life: 1.8, keep: true }); fanfare(win); r.vis(() => spr('flag', castle.x, castle.y - 15)); yield* wait(1.6);
  }],
  'dragonking+timemachine': ['Когда деревья были большими', 'Машина времени молодит хранителя', 'он снова маленький! и сердитый', function* ({ dragonking, timemachine }, r) {
    yield* glide(timemachine, r.X, grd(timemachine), .3); yield* glide(dragonking, r.X, FLOOR - 40, .4); const S = ['dragonking', 'hydra', 'dragon']; for (let i = 0; i < 3; i++) { yield* during(.7, (u, t) => { dragonking.rot = -u * TAU; if (tick(t, 14)) sfx(1200 - u * 700 - i * 100, .06, 'sine', .08); }); dragonking.rot = 0; dragonking.skin = S[i]; dragonking.big = 1 - i * .12; room.flash = .35; spark(dragonking, ['#8fd0f5', '#ffffff'], 16); }
    dragonking.big = .7; yield* glide(dragonking, r.X + (r.X > W / 2 ? -24 : 24), FLOOR - 7, .4, 8); for (let i = 0; i < 2; i++) { sfx(900, .1, 'triangle', .1, 1400); flame(dragonking.x, dragonking.y - 2, -1, 1, 40); tag('мяф', dragonking.x, dragonking.y - 14, { cls: 'foe', life: .6, keep: true }); yield* wait(.8); } dragonking.keep = true;
  }],
  'cloak+mech': ['Полный привод, ноль на вид', 'Робот примеряет плащ-невидимку', 'я слышу шаги. я НИЧЕГО не вижу', function* ({ cloak, mech }, r) {
    yield* glide(mech, r.X, grd(mech), .3); yield* glide(cloak, mech.x, mech.y - 4, .4, 14); poof(mech.x, mech.y, 16); cloak.big = .01; mech.big = .01; const S = []; r.vis(() => S.forEach(([X, k]) => { rect('#2f3a52', X, FLOOR + 1 + k, 4, 1); })); let s = r.X > W / 2 ? -1 : 1, X = r.X;
    for (let i = 0; i < 8; i++) { X = X + s * 13; if (X > W - 14 || X < 14) { s *= -1; X += s * 26; } S.push([X, i % 2]); room.shake = .22; sfx(80, .13, 'square', .14, 45); puff(X, FLOOR - 1, 4, { v: 25 }); if (Math.abs(X - body.cx) < 15) push(s * 60, -50); yield* wait(.36); }
    mech.x = cloak.x = X; mech.big = cloak.big = 1; poof(X, mech.y, 14); yield* glide(cloak, clamp(X - s * 22, 10, W - 10), grd(cloak), .4, 12);
  }],
  'snowglobe+sunny': ['Глобальное потепление', 'Солнце растопило снежный шар', 'я умею плавать? я умею плавать!', function* ({ snowglobe, sunny }, r) {
    yield* glide(sunny, r.X, FLOOR - 40, .5); yield* glide(snowglobe, r.X, grd(snowglobe), .3); yield* during(1.6, (u, t) => { if (tick(t, 10)) fx.push({ x: snowglobe.x + rand(-6, 6), y: snowglobe.y, vx: 0, vy: 30, g: 90, life: .6, c: '#6cb0f0', r: 2 }); snowglobe.big = 1 - u * .5; sunny.rot = t; });
    let h = 0; r.vis(() => { if (h < .5) return; ctx.globalAlpha = .55; for (let i = 0; i < W; i += 3) { const q = h + Math.sin(i * .12 + time * 4) * 1.6; rect('#3f78d6', i, FLOOR - q, 3, q); rect('#c0e6ff', i, FLOOR - q, 3, 1); } ctx.globalAlpha = 1; }); noise(2.4, .14, 900);
    yield* during(3.8, (u, t) => { h = Math.sin(u * Math.PI) * 30; snowglobe.y = Math.min(grd(snowglobe), FLOOR - h - 2); snowglobe.x = r.X + Math.sin(t * 2) * 12; if (body.bottom > FLOOR - h + 8) push(Math.sin(t * 2) * 1.2, -7); for (const q of others(snowglobe)) if (q.y > FLOOR - h) q.vy -= 500 * dT; }); r.gone = [snowglobe]; lastBroken = 'snowglobe';
  }],
  'bunker+nuke': ['Проверено изнутри', 'Атомная бомба взрывается в бункере', 'пф? и всё?', function* ({ bunker, nuke }, r) {
    yield* glide(bunker, r.X, grd(bunker), .3); yield* glide(nuke, r.X, bunker.y, .4, 26); nuke.big = .01; sfx(90, .2, 'square', .18, 50); room.shake = .3; for (const n of [3, 2, 1]) { tag(String(n), r.X, bunker.y - 20, { cls: 'num', life: .6, keep: true }); sfx(990, .12, 'square', .1); yield* wait(.65); }
    noise(1, .34, 160); for (let i = 0; i < 4; i++) { bunker.big = 1.7 - i * .15; room.shake = .9; yield* wait(.09); bunker.big = 1.15; yield* wait(.09); } bunker.big = 1; tag('пф', r.X, bunker.y - 18, { cls: 'foe', life: 1.4, keep: true }); smoke(r.X, bunker.y - 9, 12); feat('safe'); r.gone = [nuke]; lastBroken = 'nuke'; yield* wait(1.2);
  }],
  'galaxy+planet': ['Своя система', 'Планета находит себе орбиту', 'а я тогда солнце. по форме', function* ({ galaxy, planet }, r) {
    const Y = FLOOR - 56; yield* glide(galaxy, r.X, Y, .6); r.X = clamp(r.X, 46, W - 46); yield* glide(galaxy, r.X, Y, .4); const M = [[16, 3, '#ffd24a', 3], [27, 2, '#8fd0f5', 2], [48, 1.1, '#ffa0c0', 2]]; let k = 0;
    r.vis(() => M.forEach(([d, v, c, s], i) => { if (k < i * .25) return; for (let a = 0; a < 24; a++) rect('#d9bfff', r.X + Math.cos(a * .262) * d, Y + Math.sin(a * .262) * d * .4, 1, 1); disc(c, r.X + Math.cos(time * v + i) * d, Y + Math.sin(time * v + i) * d * .4, s); })); sfx(180, 3, 'sine', .1, 520);
    yield* during(5, (u, t) => { k = u * 2; const a = t * 1.7; planet.x = r.X + Math.cos(a) * 37; planet.y = Y + Math.sin(a) * 15; planet.rot = t; galaxy.rot = -t * 2; planet.big = .8; if (tick(t, .8)) sfx(pick(NOTES) * 2, .4, 'sine', .05); }); planet.big = 1;
  }],
  'eguitar+storm': ['Громкость на грозу', 'Гроза играет на электрогитаре', 'ТЯЖЁЛЫЙ МЕТЕО!', function* ({ eguitar, storm }, r) {
    yield* glide(eguitar, r.X, FLOOR - 16, .3); yield* glide(storm, r.X, FLOOR - 62, .5); let on = 0; r.vis(() => on > 0 && zapArc(storm.x, storm.y + 5, eguitar.x, eguitar.y - 5, '#fff2a8')); const L = [165, 165, 330, 165, 311, 165, 247, 262, 165, 165, 392, 370, 330, 247, 196, 165];
    for (const n of L) { on = 1; sfx(n, .17, 'sawtooth', .1); sfx(n * 1.5, .17, 'square', .05); eguitar.rot = rand(-.35, .35); eguitar.big = 1.2; if (n > 300) { room.flash = .35; room.shake = .4; } noteAt(eguitar); yield* wait(.06); on = 0; eguitar.big = 1; push(0, -14); yield* wait(.11); } eguitar.rot = 0; noise(1, .3, 300); room.flash = .7; yield* wait(.5);
  }],
  'house+shroom': ['Перепланировка грибом', 'Домик растёт от спор гриба', 'я въезжаю. там есть печенье?', function* ({ house, shroom }, r) {
    yield* glide(house, r.X, grd(house), .3); yield* glide(shroom, clamp(r.X - 26, 10, W - 10), grd(shroom), .3); for (let i = 0; i < 3; i++) { puff(shroom.x, shroom.y - 6, 14, { c: ['#e8434f', '#c3ec86', '#ffd0de'], v: 45, life: 1.2 }); shroom.big = 1.3; sfx(260 + i * 90, .3, 'sine', .14, 600 + i * 120); const a = 1 + i * .6; yield* during(.45, u => { house.big = a + u * .6; house.y = FLOOR - house.r * house.big; }); shroom.big = 1; yield* wait(.25); }
    r.vis(() => { for (let i = 0; i < 3; i++) { const Y = FLOOR - 44 - (time * 12 + i * 8) % 26; ctx.globalAlpha = .6; disc('#c9d3de', house.x + 9 + Math.sin(time + i) * 2, Y, 2 + i); ctx.globalAlpha = 1; } }); if (!stageBusy()) feel({ joy: .1 }); tag('сдаётся. недорого', house.x, FLOOR - 58, { cls: 'foe', life: 2, keep: true }); yield* wait(2.2); yield* during(.6, u => { house.big = 2.8 - u * 1.8; house.y = FLOOR - house.r * house.big; }); house.big = 1;
  }],
  'dog+potion': ['Псы иногда летают', 'Пёс выпил зелье чудес', 'у него КРЫЛЬЯ. а мне можно?', function* ({ dog, potion }, r) {
    yield* glide(potion, r.X + 10, grd(potion), .3); yield* glide(dog, r.X - 6, grd(dog), .3); for (let i = 0; i < 4; i++) { sfx(500, .05, 'sine', .12, 800); potion.rot = .5; yield* wait(.16); } potion.big = .01; spark(dog, ['#d9bfff', '#ffa0c0', '#ffffff'], 24); sfx(600, .4, 'triangle', .12, 1500); let on = 1;
    r.vis(() => { if (!on) return; const f = Math.sin(time * 18) * 4; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) rect('#ffffff', dog.x + s * (4 + i), dog.y - 2 - i * .6 - f * i / 6, 1, 4 - i * .4 | 0 || 1); }); const X = dog.x, a0 = time;
    yield* during(5, (u, t) => { const k = Math.min(1, t, (5 - t)); dog.x = clamp(X + Math.sin(t * 1.5) * W * .3 * k, 10, W - 10); dog.y = grd(dog) - k * (FLOOR * .45 + Math.sin(t * 3) * 10); dog.face = Math.cos(t * 1.5) > 0 ? 1 : -1; if (tick(t, 8)) puff(dog.x, dog.y + 4, 1, { c: rainbow, v: 10, life: 1 }); if (tick(t, .9)) sfx(420, .09, 'square', .1, 260); }); on = 0; r.gone = [potion]; lastBroken = 'potion';
  }],
  'copter+salute': ['Праздник с доставкой', 'Вертолёт сбрасывает салют', 'красиво. прикройте меня', function* ({ copter, salute }, r) {
    yield* glide(salute, r.X, grd(salute), .2); yield* glide(copter, r.X, FLOOR - 30, .4); r.vis(() => cord(copter.x, copter.y + 5, salute.x, salute.y - 6, 0, '#c08457')); const go = () => { salute.x = copter.x + Math.sin(time * 4) * 3; salute.y = copter.y + 20; copter.rot = Math.sin(time * 2) * .12; };
    let y0 = copter.y; yield* during(.9, (u, t) => { copter.y = y0 + (FLOOR * .3 - y0) * ease2(u); go(); hum(t, 16, 85); }); const s = r.X > W / 2 ? -1 : 1;
    yield* during(3.6, (u, t) => { copter.x = clamp(r.X + s * u * (W - 40), 14, W - 14); go(); hum(t, 16, 85); if (tick(t, 3.4)) { sfx(1100, .4, 'sine', .06, 300); const X = salute.x; lob({ x: X, y: salute.y + 6 }, { x: X + rand(-14, 14), y: FLOOR - 16 }, .5, 0, (a, b) => rect('#ffd24a', a - 1, b - 1, 3, 3), (a, b) => { firework(X, FLOOR - 26); if (Math.abs(X - body.cx) < 34) push(Math.sign(body.cx - X) * 70, -60); }); } }); y0 = copter.y; yield* during(.7, u => { copter.y = y0 + (FLOOR - 32 - y0) * u; go(); });
  }],
  'ship+station': ['Стыковка. Мягкая', 'Корабль стыкуется со станцией', 'открывай, я с печеньем!', function* ({ ship, station }, r) {
    const X = clamp(r.X, 40, W - 40), Y = FLOOR - 62; yield* glide(station, X + 16, Y, .8); sfx(180, 2.4, 'sine', .09, 300); const a = ship.x, b = ship.y; r.vis(() => { for (let i = 0; i < 6; i++) if ((time * 3 + i) % 2 < 1) rect('#4fae5b', X - 28 + i * 6, Y, 2, 1); });
    yield* during(2.4, (u, t) => { const k = ease2(u); ship.x = a + (X - 34 - a) * k; ship.y = b + (Y - b) * k; ship.rot = k * 1.57; ship.face = 1; if (tick(t, 14) && u < .8) flame(ship.x - 8 * k, ship.y + 9 * (1 - k), 1.57 + k * 1.57, 1, 40); }); yield* during(1.6, (u, t) => { ship.x = X - 34 + u * 32; ship.y = Y + Math.sin(t * 5) * (1 - u) * 2; if (tick(t, 3)) sfx(880, .06, 'sine', .1); }); sfx(130, .2, 'square', .16, 80); puff(X + 7, Y, 10, { c: ['#ffffff', '#c9d3de'], v: 40 }); tag('контакт есть', X, Y - 18, { cls: 'foe', life: 1.6, keep: true }); fanfare(); yield* wait(1.7);
  }],
};
const noteAt = it => fx.push({ x: it.x + rand(-9, 9), y: it.y - 8, vx: rand(-20, 20), vy: -34, g: 0, life: .9, icon: 'note', sway: 6, r: 1, c: '#fff' });
const rxOf = (a, b) => { const k = a < b ? `${a}+${b}` : `${b}+${a}`; return RX[k] ? k : null; }, rxRest = {};
const rxHint = id => Object.keys(RX).filter(k => k.split('+').includes(id));
function startRx(a, b) {
  const k = rxOf(a.id, b.id); if (!k || rxNow || rxRest[k] > time || stageBusy() || act && act === mixAct) return false;
  dropDrag(a); dropDrag(b); if (a === held || b === held) { held = null; setAct(null); }
  const r = rxNow = { k, items: [a, b], act: true, vis: [], X: clamp((a.x + b.x) / 2, 24, W - 24), at: a, gone: [], say: RX[k][2] };
  for (const it of [a, b]) { it.state = 'rx'; it.vx = it.vy = it.vr = it.rot = 0; it.big = 1; it.skin = null; it.job = null; it.thrown = it.homing = it.fuse = 0; it.keep = false; it.face = 1; it.lit = 0; }
  const vis = r.vis; r.vis = draw => { const p = prop({ act: false, draw }); vis.push(p); }; r.drop = () => vis.forEach(drop); r.gen = RX[k][3]({ [a.id]: a, [b.id]: b }, r);
  emote('bang'); sfx(660, .09, 'triangle', .13, 990); dayDid('mix'); jolt('смотрит, что выйдет', watchRx(r)); return true;
}
function* watchRx(r) {
  if (Math.abs(body.cx - r.X) < 34) yield* hop((body.cx < r.X && body.cx > 50 || body.cx > W - 50 ? -1 : 1) * 38, 14);
  while (rxNow === r) { lookAt({ x: r.at.x, y: r.at.y }); if (body.ground) faceTo(r.at.x); ctl.eyes = 'wide'; ctl.mouth = 'o'; yield; }
  ctl.eyes = 'happy'; ctl.mouth = 'smile'; yield* tell(r.say, 2); feel({ joy: .1, bore: -.5 });
}
function endRx(done) {
  const r = rxNow; rxNow = null; r.drop(); rxRest[r.k] = time + 5;
  for (const it of r.items) if (alive(it) && it.state === 'rx') { if (done && r.gone.includes(it)) { removeItem(it, true); continue; } it.state = 'loose'; if (!it.keep) it.big = 1; it.vx = it.vy = 0; it.cool = 5; it.rot = 0; }
  else if (!done) it.big = 1;
  if (!done) return; const k = 'rx:' + r.k, fresh = !mem.tricks.has(k); mem.tricks.add(k); if (fresh) { remember(); checkAch(); refreshBar(); care(4); } emote('star', 3);
}
function stepRx() {
  if (!rxNow) return; const r = rxNow; if (r.items.some(it => !alive(it) || it.state !== 'rx') || actKind === 'ref' || gameOn || cup) { endRx(false); return; }
  if (r.gen.next().done && rxNow === r) endRx(true);
}
