'use strict';
/* Музыка. Мелодии сочинены для этой игры и записаны ступенями лада: цифра — нота, «-» тянется, «.» пауза.
   Тема меняется вместе с настроением, но только на границе такта. */

const LADS = { major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 11], phryg: [0, 1, 3, 5, 7, 8, 10] };
/* key: нота ступени 0; ch: корень аккорда каждого такта; form: порядок частей; d: рисунок ударных (k бочка, s хлопок, h тарелочка) */
const THEMES = {
  joy: { name: 'Кругом хорошо', bpm: 126, lad: 'major', key: 72, wave: 'square', v: .5, bass: 'hop', pad: 0, d: 'k.h.s.hh',
    A: ['4 - 2 4 5 - 4 .', '2 - 0 2 3 - . .', '3 - 5 3 2 - 4 .', '1 - 2 1 -3 - . .'], a: [0, 5, 3, 4], B: ['5 - 5 4 3 - 2 .', '4 - 4 3 2 - 0 .', '1 . 1 2 3 - 1 .', '0 - - . 4 . 7 .'], b: [3, 0, 4, 0], form: 'AABA' },
  calm: { name: 'Тёплая лампа', bpm: 84, lad: 'major', key: 67, wave: 'triangle', v: 1, bass: 'long', pad: .7, d: 'h...h...',
    A: ['0 - - 2 4 - - -', '3 - - 2 0 - - -', '2 - 4 - 5 - 4 -', '1 - - - . . . .'], a: [0, 3, 5, 4], B: ['5 - - 4 3 - - -', '4 - - 2 0 - - -', '1 - 2 - 3 - 1 -', '0 - - - . . . .'], b: [3, 0, 4, 0], form: 'ABAB' },
  anger: { name: 'Сейчас закипит', bpm: 142, lad: 'phryg', key: 57, wave: 'sawtooth', v: .42, bass: 'run', pad: 0, d: 'k.skk.s.',
    A: ['0 0 . 0 1 . 0 .', '0 0 . 0 3 2 1 .', '0 0 . 0 4 . 3 .', '1 . 1 . 0 - . .'], a: [0, 0, 0, 1], B: ['4 - 5 4 . 4 3 .', '3 - 4 3 . 3 2 .', '2 - 3 2 . 2 1 .', '1 1 . 1 0 - . .'], b: [3, 2, 0, 1], form: 'AABA' },
  fear: { name: 'Кто там за пуфиком', bpm: 74, lad: 'minor', key: 76, wave: 'sine', v: .9, bass: 'heart', pad: .45, d: '........',
    A: ['0 - . . 2 - . .', '. . 1 - . . -1 -', '5 - . . 4 - . .', '. . 6 - - - . .'], a: [0, 4, 3, 4], B: ['0 . 1 . 2 . 3 .', '4 - - - . . . .', '3 . 2 . 1 . 0 .', '-1 - - - . . . .'], b: [0, 0, 3, 4], form: 'ABAB' },
  bore: { name: 'Вторник', bpm: 92, lad: 'mixo', key: 65, wave: 'triangle', v: .9, bass: 'tick', pad: 0, d: 'h.t.h.t.',
    A: ['0 - . 0 . 2 . .', '0 - . 0 . -1 . .', '0 - . 3 - 2 - 0', '. . . . 4 . . .'], a: [0, 6, 3, 0], B: ['4 - . 4 . 3 . .', '4 - . 4 . 5 . .', '3 - 2 - 1 - -1 -', '0 . . . . . 0 .'], b: [0, 3, 6, 0], form: 'AABA' },
  hunger: { name: 'Марш пустого живота', bpm: 104, lad: 'major', key: 60, wave: 'square', v: .5, bass: 'oom', pad: 0, d: 'k.h.k.h.',
    A: ['0 . 2 . 4 . 2 .', '3 3 3 . 1 . . .', '-3 . 1 . 3 . 1 .', '2 2 2 . 0 . . .'], a: [0, 4, 4, 0], B: ['5 . 5 4 3 . . .', '4 . 4 3 2 . . .', '3 . 3 2 1 . -1 .', '0 . 0 . 0 . . .'], b: [3, 0, 4, 0], form: 'AABA' },
  sleep: { name: 'Колыбельная для желе', bpm: 88, lad: 'major', key: 72, wave: 'sine', v: 1, bass: 'long', pad: .6, d: '......', n: 6,
    A: ['4 - 2 0 - -', '2 - 4 5 - 4', '3 - 1 3 - 5', '4 - - . . .'], a: [0, 5, 1, 4], B: ['5 - 3 4 - 2', '3 - 1 2 - 0', '1 - 2 1 - -1', '0 - - . . .'], b: [3, 1, 4, 0], form: 'ABAB' },
  boss: { name: 'Кто съел печенье', bpm: 156, lad: 'minor', key: 64, wave: 'sawtooth', v: .42, bass: 'run', pad: .25, d: 'k.shk.sh',
    A: ['0 . 0 2 . 3 . 4', '5 - 4 . 3 . 2 .', '0 . 0 2 . 3 . 4', '6 - 5 - 4 - . .'], a: [0, 3, 0, 4], B: ['7 - - 6 5 . 4 .', '5 - - 4 3 . 2 .', '4 . 5 . 6 . 4 .', '7 . 7 . 7 - . .'], b: [0, 3, 4, 0], form: 'AABA' },
  game: { name: 'На счёт', bpm: 146, lad: 'major', key: 69, wave: 'square', v: .5, bass: 'run', pad: 0, d: 'k.shk.sh',
    A: ['0 2 4 2 5 . 4 .', '1 3 5 3 6 . 5 .', '0 2 4 2 7 . 5 .', '4 . 3 . 1 - . .'], a: [0, 1, 0, 4], B: ['3 5 7 5 3 . . .', '2 4 7 4 2 . . .', '1 3 5 3 1 . 4 .', '0 . 2 . 0 - . .'], b: [3, 0, 4, 0], form: 'AABA' },
  yard: { name: 'Трава по колено', bpm: 104, lad: 'major', key: 74, wave: 'triangle', v: 1, bass: 'oom', pad: .3, d: 'k.hh.h', n: 6,
    A: ['4 - 5 4 - 2', '0 - 2 4 - .', '3 - 4 3 - 1', '-1 - 1 4 - .'], a: [0, 5, 1, 4], B: ['5 - 7 5 - 3', '4 - 5 4 - 2', '3 2 1 4 - 1', '0 - - . . .'], b: [3, 0, 4, 0], form: 'AABA' },
  roof: { name: 'Город внизу', bpm: 80, lad: 'dorian', key: 69, wave: 'triangle', v: .95, bass: 'tick', pad: .8, d: 'k..hs.kh', swing: .16, seven: true,
    A: ['4 - . 2 - 3 2 .', '0 - - . . . -1 0', '1 - . 3 - 2 1 .', '4 - - - . . . .'], a: [0, 5, 3, 4], B: ['6 - 4 - 2 - . .', '5 - 3 - 0 - . .', '4 - 3 2 . 1 - .', '0 - - - . . . .'], b: [2, 3, 4, 0], form: 'ABAB' },
  space: { name: 'Тишина с пузырьками', bpm: 62, lad: 'lydian', key: 72, wave: 'sine', v: 1, bass: 'long', pad: 1, d: '........', echo: .55, seven: true,
    A: ['0 - - 4 - - . .', '3 - - 6 - - . .', '1 - - 5 - 4 - .', '2 - - - . . . .'], a: [0, 1, 1, 0], B: ['7 - - 4 - - . .', '6 - - 3 - - . .', '5 - 4 - 1 - . .', '4 - - - - - . .'], b: [5, 1, 1, 0], form: 'ABAB' },
};
const barOf = (th, i) => { const f = th.form[(i >> 2) % th.form.length]; return { notes: (f === 'A' ? th.A : th.B)[i & 3].split(' '), root: (f === 'A' ? th.a : th.b)[i & 3] }; };
const degree = (th, d) => { const L = LADS[th.lad]; return th.key + 12 * Math.floor(d / 7) + L[(d % 7 + 7) % 7]; };
const hertz = m => 440 * 2 ** ((m - 69) / 12);

/* Одна нота. Контекст передаётся снаружи, чтобы то же самое можно было сыграть и в файл */
function toneAt(c, out, t, f, d, wave, v, o = {}) {
  const s = c.createOscillator(), g = c.createGain(); s.type = wave; s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + d);
  const a = Math.min(o.a ?? .012, d / 3), r = o.r ?? Math.min(.12, d * .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.linearRampToValueAtTime(v * (o.s ?? .55), t + Math.max(a, d - r)); g.gain.linearRampToValueAtTime(0, t + d);
  s.connect(g); g.connect(out); s.start(t); s.stop(t + d + .02);
}
let hissBuf = null;
function hissAt(c, out, t, d, v, type, freq) {
  if (!hissBuf || hissBuf.sampleRate !== c.sampleRate) { hissBuf = c.createBuffer(1, c.sampleRate * .5 | 0, c.sampleRate); const a = hissBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = hissBuf; l.type = type; l.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l); l.connect(g); g.connect(out); s.start(t, Math.random() * .2, d + .02);
}
/* Один такт темы. Возвращает его длину в секундах */
function playBar(c, out, th, i, t0, o = {}) {
  const n = th.n || 8, st = 30 / th.bpm, { notes, root } = barOf(th, i), sw = k => k % 2 ? (th.swing || 0) * st : 0, low = degree(th, root) - (th.key > 66 ? 24 : 12) - (th.key > 70 ? 12 : 0) + (th.key > 71 && root < 4 ? 12 : 0);
  const loop = i / (th.form.length * 4) | 0, lead = !o.thin || loop % 3 !== 1;                      // каждый третий круг мелодия отдыхает
  if (lead) for (let k = 0; k < n; k++) {
    const q = notes[k]; if (q === '.' || q === '-' || q === undefined) continue; let len = 1; while (notes[k + len] === '-') len++;
    const f = hertz(degree(th, +q)), T = t0 + k * st + sw(k), d = len * st * .94; toneAt(c, out, T, f, d, th.wave, .15 * th.v, { s: th.wave === 'sine' ? .4 : .5 });
    if (loop % 2 && len > 1) toneAt(c, out, T, hertz(degree(th, +q - 2)), d, 'triangle', .05, {});     // на повторе подпевает терция
  }
  const B = (k, m, d, v = .2) => toneAt(c, out, t0 + k * st + sw(k), hertz(m), d * st, 'triangle', v, { a: .008, s: .5 }), h = n / 2;
  if (th.bass === 'hop') { B(0, low, 1.4); B(3, low + 12, .8, .13); B(4, low + 7, 1.4); B(6, low + 12, .8, .13); }
  if (th.bass === 'long') B(0, low, n * .96, .19);
  if (th.bass === 'run') for (let k = 0; k < n; k++) B(k, low + (k % 4 === 3 ? 12 : 0), .7, .2);
  if (th.bass === 'heart') { B(0, low, .8, .26); B(1, low, .9, .18); }
  if (th.bass === 'tick') { B(0, low, 1.8); B(h + 1, low + 7, 1.2, .15); }
  if (th.bass === 'oom') { B(0, low, 1.1); B(h, low + 7, 1.1, .17); }
  if (th.pad) [0, 2, 4, ...(th.seven ? [6] : [])].forEach((z, j) => { let m = degree(th, root + z); while (m > 71) m -= 12; toneAt(c, out, t0 + j * .02, hertz(m), n * st * .99, 'triangle', .042 * th.pad, { a: st, r: st, s: .9 }); });
  if (th.bass === 'oom' && !th.pad) for (const k of [2, 6]) for (const z of [2, 4]) toneAt(c, out, t0 + k * st, hertz(degree(th, root + z)), st * .5, 'triangle', .05);
  for (let k = 0; k < n; k++) { const q = th.d[k], T = t0 + k * st + sw(k); if (q === 'k') toneAt(c, out, T, 130, .14, 'sine', .3, { f2: 45, a: .002, s: .2 }); if (q === 's') hissAt(c, out, T, .1, .1, 'highpass', 1500); if (q === 'h') hissAt(c, out, T, .03, .05, 'highpass', 6000); if (q === 't') toneAt(c, out, T, 1500, .03, 'sine', .07, { a: .001, f2: 1100 }); }
  return n * st;
}

/* ── Что играть прямо сейчас ── */
let songOf = 'calm', nowSong = '', songBar = 0, songT = 0, musBus = null, musEcho = null, musDuck = 1, songHeard = 0, radioSong = '';
const LOUD = new Set(['guitar', 'drum', 'radio', 'eguitar', 'dj', 'disco', 'record', 'party']);   // у этих вещей своя музыка
function moodSong() {
  if (radioSong && refNow === 'wSilence' && actKind === 'ref') return radioSong; if (gameOn) return 'game'; if (/^boss/.test(refNow) && actKind === 'ref') return 'boss';
  if (actKind === 'idle' && ctl.eyes === 'closed' && act) return 'sleep';
  if (mood.anger > .45) return 'anger'; if (mood.fear > .5) return 'fear'; if (mood.energy < .2) return 'sleep';
  if (room.place !== 'room') return room.place;
  if (mood.hunger > .75) return 'hunger'; if (mood.bore > .72) return 'bore'; if (mood.joy > .66) return 'joy'; return 'calm';
}
const musicOn = () => ac && ac.state === 'running' && !muted && opts.volume > 0 && opts.music > 0 && !document.hidden;
function stepMusic() {
  if (!musicOn()) { if (musBus && nowSong) { musBus.gain.setTargetAtTime(0, ac.currentTime, .08); nowSong = ''; } return; }
  const t = ac.currentTime;
  if (!musBus) { musBus = ac.createGain(); musBus.gain.value = 0; const lp = ac.createBiquadFilter(); lp.frequency.value = 3600; musBus.connect(lp); lp.connect(speaker()); musEcho = ac.createGain(); musEcho.gain.value = 0; const dl = ac.createDelay(1), fb = ac.createGain(); dl.delayTime.value = .42; fb.gain.value = .45; lp.connect(musEcho); musEcho.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(speaker()); }
  songOf = moodSong(); const calmDown = actKind === 'ref' && songOf !== 'boss' && songOf !== 'game' && refNow !== 'wSilence' ? .22 : held && LOUD.has(held.id) && actKind === 'item' ? .12 : t < voiceTill ? .55 : 1, quiet = gameOn && gameOn.silent ? 0 : 1;
  musDuck = calmDown; musBus.gain.setTargetAtTime(opts.music / 10 * opts.volume / 7 * .62 * musDuck * quiet, t, .15); musEcho.gain.setTargetAtTime(THEMES[nowSong || songOf].echo || 0, t, .3);
  if (!nowSong || songT < t - .5) { nowSong = songOf; songBar = 0; songT = t + .08; }
  while (songT < t + .35) {
    if (songOf !== nowSong) { nowSong = songOf; songBar = 0; } songT += playBar(ac, musBus, THEMES[nowSong], songBar, songT, { thin: nowSong !== 'game' && nowSong !== 'boss' });
    songBar++; if (songBar === 5 && !has('feat:song:' + nowSong)) { feat('song:' + nowSong); }
  }
}
setInterval(stepMusic, 90);

/* ── Голоса: каждый слог это короткий гласный, поэтому речь попадает в текст ── */
const FORM = { а: [800, 1250], я: [760, 1500], о: [500, 880], ё: [480, 1100], у: [330, 700], ю: [320, 1100], е: [480, 1850], э: [560, 1700], и: [300, 2250], ы: [340, 1550] };
const VOICES = { bulk: { name: 'бульк', f: 250, k: 1.15, wave: 'triangle', wet: 1 }, squeak: { name: 'писк', f: 430, k: 1.5, wave: 'triangle', wet: .3, g: .8 }, bass: { name: 'бас', f: 118, k: .85, wave: 'sawtooth', wet: .2, g: 1.6 }, robot: { name: 'робот', f: 190, k: 1, wave: 'square', flat: true, wet: 0, g: 1.4 } };
const CLONE_VOICE = { coward: { f: 360, k: 1.35, wave: 'triangle', shake: .07, rate: 1.25 }, bully: { f: 128, k: .85, wave: 'sawtooth', rate: 1, g: 1.6 }, sleepy: { f: 165, k: .95, wave: 'triangle', rate: .6 }, nerd: { f: 300, k: 1.3, wave: 'square', flat: true, rate: 1.15 }, sweet: { f: 390, k: 1.4, wave: 'triangle', sing: true, rate: .95 }, artist: { f: 215, k: 1.05, wave: 'sawtooth', wide: 2, rate: .85, g: 1.4 } };
let voiceTill = 0; const talking = {};
const syllables = s => (s.toLowerCase().match(/[^аяоёуюеэиы\s]*[аяоёуюеэиы]|\s+|[.,!?…]+/g) || []);
/* Раскладка фразы: [когда, частота, гласная, шипящая ли, длина]. Отдельно от звука, её можно проверить */
function speechPlan(text, v, o = {}) {
  const S = syllables(text).slice(0, 44), q = /\?\s*$/.test(text), loud = text.length > 3 && text === text.toUpperCase() && /[А-Я]/.test(text), rate = (v.rate || 1) * (o.rate || 1), step = clamp(.092 / rate, .055, .17), out = [], n = S.filter(z => /[а-яё]/.test(z)).length || 1; let t = 0, k = 0;
  for (const z of S) {
    if (/^\s/.test(z)) { t += step * .35; continue; } if (/^[.,!?…]/.test(z)) { t += step * 1.4; continue; }
    const u = k / n, tune2 = v.flat ? 0 : v.sing ? [0, 4, 7, 4, 2, 5][k % 6] : (Math.sin(k * 2.4 + text.length) * 2.2 + (1 - u) * 2 - 1) * (v.wide || 1), end = q && u > .7 ? (u - .7) * 22 : 0;
    out.push([t, v.f * (o.pitch || 1) * 2 ** ((tune2 + end + (loud ? 4 : 0)) / 12), z[z.length - 1], /[сшщчцхфткп]/.test(z), step * (k === n - 1 ? 1.7 : 1.05)]); t += step; k++;
  }
  return { list: out, T: t + step, loud };
}
function voiceNote(c, out, t, [, f, vow, hiss, d], v, vol) {
  const s = c.createOscillator(), g = c.createGain(); s.type = v.wave; s.frequency.setValueAtTime(f * (v.wet ? 1 + .12 * v.wet : 1), t); s.frequency.exponentialRampToValueAtTime(f * (1 - .06 * (v.wet || 0)), t + d);
  if (v.shake) for (let i = 1; i < 5; i++) s.frequency.linearRampToValueAtTime(f * (1 + (i % 2 ? 1 : -1) * v.shake), t + d * i / 5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, d * .2)); g.gain.setValueAtTime(vol, t + d * .55); g.gain.linearRampToValueAtTime(0, t + d);
  const dry = c.createGain(); dry.gain.value = v.wave === 'triangle' ? .5 : .12; s.connect(dry); dry.connect(g);
  FORM[vow].forEach((F, i) => { const b = c.createBiquadFilter(), a = c.createGain(); b.type = 'bandpass'; b.frequency.value = F * v.k; b.Q.value = 5; a.gain.value = [1.5, .9][i]; s.connect(b); b.connect(a); a.connect(g); });
  g.connect(out); s.start(t); s.stop(t + d + .02); if (hiss) hissAt(c, out, t, .03, vol * .3, 'bandpass', 3500 * v.k);
}
function voiceOut(who, text, v, o = {}) {
  if (!ac || ac.state !== 'running' || muted || !opts.volume || !v) return 0; hush(who);
  const p = speechPlan(text, v, o), g = ac.createGain(), t = ac.currentTime + .02; g.gain.value = 1; g.connect(speaker()); p.list.forEach(n => voiceNote(ac, g, t + n[0], n, v, .2 * (v.g || 1) * opts.volume / 7 * (p.loud ? 1.3 : 1) * (o.vol || 1)));
  talking[who] = g; voiceTill = Math.max(voiceTill, t + p.T); return p.T;
}
function hush(who) { const g = talking[who]; if (g) { g.gain.setTargetAtTime(0, ac.currentTime, .015); setTimeout(() => g.disconnect(), 150); delete talking[who]; } }
/* Настроение слышно: злой говорит ниже, испуганный выше, уставший тянет слова */
const slimeTone = () => ({ pitch: (1 - mood.anger * .22 + mood.fear * .25) / Math.sqrt(grow * ctl.size), rate: clamp(1 + mood.anger * .25 + mood.fear * .35 - (mood.energy < .3 ? .35 : 0), .6, 1.6) });
const say1 = text => { const v = VOICES[opts.voice]; return v ? voiceOut('me', text, mood.fear > .55 ? { ...v, shake: .06 } : v, slimeTone()) : 0; };
const say2 = (c, text) => opts.voice === 'off' ? 0 : voiceOut('c' + c.n, text, CLONE_VOICE[c.char] || { f: 330, k: 1.3, wave: 'triangle' });
/* Чужие персонажи: чем крупнее, тем ниже */
const say3 = (p, text) => { if (opts.voice === 'off') return 0; if (clones.includes(p)) return say2(p, text); const r = p.r || 10, h = [...(typeof p.pal === 'string' ? p.pal : 'boss')].reduce((s, q) => s + q.charCodeAt(0), 0) % 7; return voiceOut('foe', text, { f: clamp(3400 / r, 85, 400) * (1 + h * .03), k: clamp(1.7 - r * .04, .75, 1.5), wave: r > 14 ? 'sawtooth' : 'triangle', wet: r > 14 ? 0 : .5 }); };
