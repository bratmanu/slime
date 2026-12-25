'use strict';
/* Шахматы. Полные правила: рокировка, взятие на проходе, превращение, пат, повторение, 50 ходов.
   Фигуры: 1 пешка, 2 конь, 3 слон, 4 ладья, 5 ферзь, 6 король. Белые > 0, чёрные < 0. Клетка 0 = a8. */
const Chess = (() => {
  const DN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], DB = [[1, 1], [1, -1], [-1, 1], [-1, -1]], DR = [[1, 0], [-1, 0], [0, 1], [0, -1]], DK = [...DB, ...DR];
  const VAL = [0, 100, 320, 330, 500, 900, 0], START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
  function load(fen = START) {
    const [rows, t, c, e] = fen.split(' '), b = new Int8Array(64); let i = 0;
    for (const ch of rows) { if (ch === '/') continue; if (ch > '0' && ch < '9') { i += +ch; continue; } const p = ' pnbrqk'.indexOf(ch.toLowerCase()); b[i++] = ch === ch.toLowerCase() ? -p : p; }
    return { b, t: t === 'w' ? 1 : -1, c: 'KQkq'.split('').reduce((m, x, k) => m | (c.includes(x) ? 1 << k : 0), 0), e: e && e !== '-' ? 'abcdefgh'.indexOf(e[0]) + (8 - e[1]) * 8 : -1, h: 0, keys: [] };
  }
  function attacked(b, s, by) {   // бьёт ли сторона by клетку s
    const X = s & 7, Y = s >> 3;
    for (const d of [-1, 1]) { const y = Y + by, x = X + d; if (x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === by) return true; }
    for (const [dx, dy] of DN) { const x = X + dx, y = Y + dy; if (x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === 2 * by) return true; }
    for (let k = 0; k < 8; k++) { const [dx, dy] = DK[k], line = k < 4 ? 3 : 4; let x = X + dx, y = Y + dy, n = 0; while (x >= 0 && x < 8 && y >= 0 && y < 8) { const p = b[y * 8 + x] * by; if (p) { if (p === line || p === 5 || p === 6 && !n) return true; break; } n++; x += dx; y += dy; } }
    return false;
  }
  const king = (b, t) => b.indexOf(6 * t);
  const inCheck = (g, t = g.t) => attacked(g.b, king(g.b, t), -t);
  function pseudo(g, caps) {
    const out = [], { b, t } = g, add = (f, to, o) => out.push({ f, to, p: b[f], x: b[to], ...o });
    for (let f = 0; f < 64; f++) {
      const p = b[f] * t; if (p <= 0) continue; const X = f & 7, Y = f >> 3;
      if (p === 1) {
        const to = f - 8 * t, last = (to >> 3) === (t > 0 ? 0 : 7), put = (q, o) => { if (last) for (const pr of caps ? [5] : [5, 4, 3, 2]) add(f, q, { ...o, pr }); else add(f, q, o); };
        if (!b[to] && (!caps || last)) { put(to); if (!caps && Y === (t > 0 ? 6 : 1) && !b[to - 8 * t]) add(f, to - 8 * t, { two: true }); }
        for (const d of [-1, 1]) { if (X + d < 0 || X + d > 7) continue; const q = to + d; if (b[q] * t < 0) put(q); else if (q === g.e) add(f, q, { ep: true, x: -t }); }
      } else if (p === 2 || p === 6) {
        for (const [dx, dy] of p === 2 ? DN : DK) { const x = X + dx, y = Y + dy; if (x < 0 || x > 7 || y < 0 || y > 7) continue; const q = b[y * 8 + x] * t; if (q > 0 || caps && !q) continue; add(f, y * 8 + x); }
        if (p === 6 && !caps) { const m = t > 0 ? 1 : 4, r = t > 0 ? 56 : 0;
          if (g.c & m && b[r + 7] === 4 * t && !b[r + 5] && !b[r + 6] && ![4, 5, 6].some(i => attacked(b, r + i, -t))) add(f, r + 6, { cs: 1 });
          if (g.c & m * 2 && b[r] === 4 * t && !b[r + 1] && !b[r + 2] && !b[r + 3] && ![4, 3, 2].some(i => attacked(b, r + i, -t))) add(f, r + 2, { cs: -1 }); }
      } else for (const [dx, dy] of p === 3 ? DB : p === 4 ? DR : DK) { let x = X + dx, y = Y + dy; while (x >= 0 && x < 8 && y >= 0 && y < 8) { const q = b[y * 8 + x] * t; if (q > 0) break; if (q < 0 || !caps) add(f, y * 8 + x); if (q) break; x += dx; y += dy; } }
    }
    return out;
  }
  const CR = new Uint8Array(64).fill(15); CR[63] = 14; CR[56] = 13; CR[60] = 12; CR[7] = 11; CR[0] = 7; CR[4] = 3;
  function make(g, m) {
    m.u = [g.c, g.e, g.h]; const { b, t } = g; b[m.to] = m.pr ? m.pr * t : m.p; b[m.f] = 0; if (m.ep) b[m.to + 8 * t] = 0;
    if (m.cs) { const r = m.f & 56; if (m.cs > 0) { b[r + 5] = b[r + 7]; b[r + 7] = 0; } else { b[r + 3] = b[r]; b[r] = 0; } }
    g.c &= CR[m.f] & CR[m.to]; g.e = m.two ? m.f - 8 * t : -1; g.h = m.x || Math.abs(m.p) === 1 ? 0 : g.h + 1; g.t = -t;
  }
  function undo(g, m) {
    g.t = -g.t; const { b, t } = g; b[m.f] = m.p; b[m.to] = m.ep ? 0 : m.x; if (m.ep) b[m.to + 8 * t] = m.x;
    if (m.cs) { const r = m.f & 56; if (m.cs > 0) { b[r + 7] = b[r + 5]; b[r + 5] = 0; } else { b[r] = b[r + 3]; b[r + 3] = 0; } }
    [g.c, g.e, g.h] = m.u;
  }
  function legal(g, caps) { const t = g.t; return pseudo(g, caps).filter(m => { make(g, m); const ok = !attacked(g.b, king(g.b, t), -t); undo(g, m); return ok; }); }
  const key = g => g.b.join('') + g.t + g.c + g.e;
  function state(g) {
    if (!legal(g).length) return inCheck(g) ? 'mate' : 'stalemate'; if (g.h >= 100) return 'fifty';
    const k = key(g); if (g.keys.filter(q => q === k).length >= 3) return 'repeat';
    const left = [...g.b].filter(p => p && Math.abs(p) !== 6).map(Math.abs); if (!left.length || left.length === 1 && (left[0] === 2 || left[0] === 3)) return 'dead'; return '';
  }
  /* Оценка: материал, центр, продвижение пешек, укрытие короля. Стиль соперника добавляет тягу к королю врага */
  function evalu(g, st) {
    let s = 0, wk = 0, bk = 0, mat = 0; const { b } = g; for (let i = 0; i < 64; i++) { if (b[i] === 6) wk = i; else if (b[i] === -6) bk = i; else mat += VAL[Math.abs(b[i])]; } const end = mat < 2600;
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p) continue; const t = p > 0 ? 1 : -1, a = p * t, x = i & 7, y = i >> 3, r = t > 0 ? 7 - y : y, c = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5)); let v = VAL[a];
      if (a === 1) v += r * r * (end ? 3 : 1) + (x > 1 && x < 6 ? r * 3 : 0) + (x === 3 || x === 4 ? (r > 2 ? 14 : 0) : 0); else if (a === 2) v += c * 12 - (r ? 0 : 14); else if (a === 3) v += c * 6 - (r ? 0 : 12); else if (a === 4) v += r === 6 ? 18 : 0; else if (a === 5) v += c * 2; else v += end ? c * 12 : (r ? -26 * r : 0) + (x === 6 || x === 2 || x === 1 ? 26 : x === 4 ? 0 : -8);
      if (a > 1 && a < 6 && st.att) { const k = t > 0 ? bk : wk; v += st.att * (7 - Math.max(Math.abs((k & 7) - x), Math.abs((k >> 3) - y))); }
      s += v * t;
    }
    if (mat < 1700 && Math.abs(s) > 300) { const w = Math.sign(s), k = w > 0 ? bk : wk; s += w * (30 * Math.max(Math.abs((k & 7) - 3.5), Math.abs((k >> 3) - 3.5)) - 9 * (Math.abs((wk & 7) - (bk & 7)) + Math.abs((wk >> 3) - (bk >> 3)))); }   // загоняет короля к краю
    return s * g.t;
  }
  let stop = 0, nodes = 0; const now = () => performance.now(), rank = m => (m.x ? 10 * VAL[Math.abs(m.x)] - VAL[Math.abs(m.p)] + 10000 : 0) + (m.pr ? 8000 + m.pr : 0) + (m.cs ? 50 : 0);
  function quiet(g, a, z, st, d) {
    if ((++nodes & 511) === 0 && now() > stop) throw stop; const e = evalu(g, st); if (e >= z) return z; if (e > a) a = e; if (d <= 0) return a;
    for (const m of pseudo(g, true).sort((p, q) => rank(q) - rank(p))) { if (Math.abs(m.x) === 6) return 90000; const t = g.t; make(g, m); if (attacked(g.b, king(g.b, t), -t)) { undo(g, m); continue; } let v; try { v = -quiet(g, -z, -a, st, d - 1); } finally { undo(g, m); } if (v >= z) return z; if (v > a) a = v; } return a;
  }
  function search(g, d, a, z, st, ply) {
    if ((++nodes & 511) === 0 && now() > stop) throw stop; const chk = inCheck(g); if (d <= 0 && !chk) return quiet(g, a, z, st, 6); if (g.h >= 100) return 0; let n = 0; const t = g.t;
    for (const m of pseudo(g).sort((p, q) => rank(q) - rank(p))) { make(g, m); if (attacked(g.b, king(g.b, t), -t)) { undo(g, m); continue; } n++; let v; try { v = -search(g, Math.max(0, d - 1), -z, -a, st, ply + 1); } finally { undo(g, m); } if (v >= z) return z; if (v > a) a = v; if (ply > 14) break; }
    return n ? a : chk ? -80000 + ply : 0;
  }
  function think(g, st) {   // углубляется, пока есть время
    const L = legal(g); if (L.length === 1) return { m: L[0], v: 0 }; if (st.wild && Math.random() < st.wild) return { m: pick(L), v: 0 };
    stop = now() + (st.ms || 300); nodes = 0; let best = L.map(m => ({ m, v: rank(m) })).sort((p, q) => q.v - p.v), done = best;
    try { for (let d = 1; d <= (st.d || 4); d++) { const cur = []; let a = -1e6; for (const { m } of done) { make(g, m); let v; const rep = g.keys.filter(q => q === key(g)).length; try { v = rep > 1 ? 0 : -search(g, d - 1, -1e6, -a + (st.fuzz || 12), st, 1); } finally { undo(g, m); } cur.push({ m, v }); if (v > a) a = v; } done = cur.sort((p, q) => q.v - p.v); if (done[0].v > 70000) break; } } catch (e) { if (e !== stop) throw e; }
    const top = done.filter((q, i) => !i || Math.abs(done[0].v) < 70000 && q.v > done[0].v - (st.fuzz || 12)); best = pick(top); return best;
  }
  const sq = i => 'abcdefgh'[i & 7] + (8 - (i >> 3));
  function name(g, m) { const L = legal(g); let s = m.cs ? (m.cs > 0 ? 'O-O' : 'O-O-O') : ['', '', 'К', 'С', 'Л', 'Ф', 'Кр'][Math.abs(m.p)]; if (!m.cs) { const o = Math.abs(m.p) > 1 && L.filter(q => q.p === m.p && q.to === m.to && q.f !== m.f); if (o && o.length) s += o.some(q => (q.f & 7) === (m.f & 7)) ? sq(m.f)[1] : sq(m.f)[0]; if (m.x) s += (Math.abs(m.p) === 1 ? sq(m.f)[0] : '') + 'x'; s += sq(m.to); if (m.pr) s += '=' + ['', '', 'К', 'С', 'Л', 'Ф'][m.pr]; } make(g, m); const c = inCheck(g); s += c ? legal(g).length ? '+' : '#' : ''; undo(g, m); return s; }
  const play = (g, m) => { make(g, m); g.keys.push(key(g)); };
  const perft = (g, d) => { if (!d) return 1; let n = 0; for (const m of legal(g)) { make(g, m); n += perft(g, d - 1); undo(g, m); } return n; };
  return { load, legal, make, undo, play, state, inCheck, think, name, perft, evalu, sq, key, king };
})();

/* ── Соперники: пародии на манеру игры ── */
const FOES = {
  bulk: { name: 'Слайм-новичок', pal: 'green', hat: 'hatPropeller', st: { d: 1, wild: .4, fuzz: 60 }, tag: 'ходит куда хочется', hi: 'конь ходит буквой Г, да?', on: ['а так можно?', 'красивая лошадка', 'я слежу за твоей рукой', 'это пешка или печенье?'], win: 'я победил? как?', lose: 'зато я съел две пешки. правда съел' },
  harmon: { name: 'Слайм Хармон', pal: 'coffee', hat: 'hairGinger', st: { d: 2, fuzz: 25 }, tag: 'видит доску на потолке', book: ['d2d4', 'c2c4'], hi: 'я уже всё доиграла на потолке', on: ['на потолке было красивее', 'ферзь любит центр', 'подожди, досмотрю вариант', 'это ход из моего детства'], win: 'на потолке было так же', lose: 'переиграю ночью. на потолке' },
  tal: { name: 'Слайм Таль', pal: 'red', hat: 'hatPirate', st: { d: 3, att: 11, fuzz: 40, ms: 500 }, tag: 'жертвует всё и сразу', hi: 'фигуры нужны, чтобы их отдавать', on: ['это жертва. или зевок. разбирайся', 'в лесу, где 2+2=5, хорошо', 'смотрю тебе прямо в курсор', 'атакую, а там посмотрим'], win: 'и никто не понял как', lose: 'зато красиво горело' },
  fischer: { name: 'Слайм Фишер', pal: 'blue', hat: 'tie', neck: true, st: { d: 3, fuzz: 8, ms: 600 }, book: ['e2e4'], tag: 'только e4 и только точно', hi: 'стул скрипит. лампа яркая. начнём', on: ['лучший ход. проверено', 'камеры жужжат', 'мне нравится этот момент', 'верю в хорошие ходы'], win: 'я верил в ходы, а не в психологию', lose: 'требую другой стул' },
  hikaru: { name: 'Слайм Накамура', pal: 'gold', hat: 'hatPhones0', st: { d: 4, fuzz: 14, ms: 160 }, fast: true, tag: 'думает быстрее, чем говорит', hi: 'чат, сейчас быстренько', on: ['сюда, сюда, сюда, взял, взял', 'чат, это просто выиграно', 'лёгко. наверное', 'кружочек, стрелочка, ещё стрелочка'], win: 'чат, изи. буквально изи', lose: 'чат, мышка соскользнула' },
  kasparov: { name: 'Слайм Каспаров', pal: 'violet', hat: 'hatCrown', st: { d: 4, att: 5, fuzz: 6, ms: 900 }, tag: 'давит взглядом', hi: 'я снял часы. это плохой знак для тебя', on: ['смотрю на доску с выражением', 'инициатива у меня', 'однажды я играл с холодильником. он был умный', 'центр мой'], win: 'надеваю часы обратно', lose: 'покажите логи этой мышки!' },
  magnus: { name: 'Слайм Карлсен', pal: 'orange', hat: 'hairBrown', st: { d: 5, fuzz: 4, ms: 1300 }, tag: 'дожмёт из ничего', hi: 'сыграю любой дебют. мне скучно', on: ['зевну и сделаю ход', 'позиция равная. значит, моя', 'я пришёл в джинсах. это проблема?', 'ладейник на 80 ходов? давай'], win: 'обычный вторник', lose: 'стук кулачком по столу' },
};
const cdlg = $C('chess'), boardEl = $C('board');
function $C(id) { return document.getElementById(id); }
let G = null, me = 1, foeId = 'bulk', sel = -1, L = [], hist = [], busy = false, over = '', lastM = null, chessTurn = 0;
const NAMES = ['', 'пешка', 'конь', 'слон', 'ладья', 'ферзь', 'король'], PIECE = ['', 'cP', 'cN', 'cB', 'cR', 'cQ', 'cK'];
const cells = Array.from({ length: 64 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; boardEl.append(b); b.addEventListener('click', () => tapCell(me > 0 ? i : 63 - i)); b.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]; if (d && cells[i + d]) { e.preventDefault(); cells[i + d].focus(); } }); return b; });
function pieceIcon(p) { const s = SPR[PIECE[Math.abs(p)] + (p > 0 ? 'w' : 'b')], c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return c; }
function drawBoard() {
  const tgt = new Set(L.filter(m => m.f === sel).map(m => m.to)), chk = Chess.inCheck(G) ? Chess.king(G.b, G.t) : -1;
  cells.forEach((b, k) => { const i = me > 0 ? k : 63 - k, p = G.b[i]; b.replaceChildren(); if (p) b.append(pieceIcon(p)); b.className = ((i & 7) + (i >> 3)) % 2 ? 'dk' : 'lt'; if (i === sel) b.classList.add('sel'); if (tgt.has(i)) b.classList.add('to'); if (lastM && (lastM.f === i || lastM.to === i)) b.classList.add('last'); if (i === chk) b.classList.add('chk'); b.setAttribute('aria-label', `${Chess.sq(i)}${p ? `, ${p > 0 ? 'белые' : 'чёрные'}: ${NAMES[Math.abs(p)]}` : ''}`); });
  const e = Chess.evalu(G, {}) * G.t * me; $C('evalBar').style.transform = `scaleY(${clamp(.5 + e / 1400, .03, .97)})`;
  $C('moves').textContent = hist.reduce((s, h, i) => s + (i % 2 ? ' ' : `  ${i / 2 + 1}. `) + h.n, '').trim() || 'ходов пока нет'; $C('moves').scrollLeft = 1e6; $C('back').disabled = busy || hist.length < 2 || !!over;
  $C('turn').textContent = over || (busy ? 'соперник думает' : Chess.inCheck(G) ? 'тебе шах' : 'твой ход');
}
function foeSay(t) { $C('foeSay').textContent = t; foeFace.talk = voiceOut('foe', t, opts.voice === 'off' ? null : { f: 200, k: 1.1, wave: 'triangle', wet: .5 }) || .9; }
const foeFace = { talk: 0, eyes: 'open', mouth: 'smile', blink: 2, jump: 0 };
function newGame(id = foeId, side = me) {
  foeId = id; me = side; G = Chess.load(); hist = []; sel = -1; busy = false; over = ''; lastM = null; chessTurn++; L = Chess.legal(G); const f = FOES[id]; $C('foeName').textContent = f.name; $C('foeTag').textContent = f.tag; foeFace.eyes = 'open'; foeFace.mouth = 'smile'; foeSay(f.hi);
  $C('foes').querySelectorAll('input').forEach(i => { i.checked = i.value === id; }); $C('side').textContent = me > 0 ? 'Я за белых' : 'Я за чёрных'; ctl.eyes = ctl.mouth = null; drawBoard(); if (G.t !== me) reply2();
}
function doMove(m) {
  const mine = G.t === me, n = Chess.name(G, m), cap2 = !!m.x; hist.push({ m, n }); Chess.play(G, m); lastM = m; sel = -1; L = Chess.legal(G); sfx(cap2 ? 220 : 520, .06, 'square', .1, cap2 ? 110 : 380); noise(.04, .14, 1400);
  if (mine) { if (m.ep) feat('enPassant'); if (m.cs) feat('castle'); if (m.pr) feat('promote'); if (Math.abs(m.p) === 6 && hist.length <= 4) feat('bongcloud'); if (m.x === -5 * me) { feat('queenEat'); } if (Math.abs(m.x) === 5) foeFace.eyes = 'wide'; } else if (Math.abs(m.x) === 5) { ctl.eyes = 'wide'; ctl.mouth = 'big'; }
  const s = Chess.state(G); if (s) finish(s, mine); return s;
}
function finish(s, mine) {
  const f = FOES[foeId]; feat('chessPlay');
  if (s === 'mate') { over = mine ? 'мат. ты победил!' : 'мат. победил соперник'; foeSay(mine ? f.lose : f.win); foeFace.eyes = mine ? 'closed' : 'happy'; foeFace.mouth = mine ? 'sad' : 'big'; ctl.eyes = mine ? 'hearts' : 'wide'; ctl.mouth = mine ? 'big' : 'sad'; if (mine) { feat('beat:' + foeId); if (hist.length <= 7) feat('scholar'); if (Math.abs(lastM.p) === 1 || lastM.pr) feat('pawnMate'); tune([523, 659, 784, 1047, 1319], .12); feel({ joy: .3, trust: .08 }); } else sfx(200, .6, 'square', .1, 70); care(mine ? 8 : 3); }
  else { over = { stalemate: 'пат. ничья', fifty: 'ничья: 50 ходов без взятий', repeat: 'ничья: позиция повторилась', dead: 'ничья: ставить мат нечем' }[s]; foeSay('ничья? ну, поделим печенье'); feat(s === 'stalemate' ? 'pat' : 'draw'); care(4); }
}
function reply2() {
  busy = true; drawBoard(); const t = chessTurn, f = FOES[foeId];
  setTimeout(() => {
    if (t !== chessTurn || !cdlg.open || over) return; let m = null; const bk = f.book && me < 0 && f.book[hist.length >> 1]; if (bk) m = L.find(q => Chess.sq(q.f) + Chess.sq(q.to) === bk); if (!m) m = Chess.think(G, f.st).m;
    busy = false; if (!doMove(m) && (Math.random() < .3 || m.x)) foeSay(m.x && Math.abs(m.x) > 3 && Math.random() < .6 ? pick(['ням', 'это я заберу', 'спасибо за угощение']) : pick(f.on)); drawBoard();
  }, f.fast ? 180 : rand(420, 800));
}
let promo = null;
function tapCell(i) {
  if (busy || over || G.t !== me || promo) return; wakeAudio(); const c = L.filter(m => m.f === sel && m.to === i);
  if (c.length > 1) { askPromo(c); return; } if (c.length) { if (!doMove(c[0])) reply2(); drawBoard(); return; }
  sel = G.b[i] * me > 0 && sel !== i ? i : -1; if (sel >= 0) { sfx(700, .03, 'triangle', .08); if (!L.some(m => m.f === sel)) speak('эта не может'); } drawBoard();
}
function askPromo(c) { promo = c; const b = $C('promo'); b.hidden = false; b.replaceChildren(...c.map(m => { const q = document.createElement('button'); q.type = 'button'; q.append(pieceIcon(m.pr * me)); q.setAttribute('aria-label', NAMES[m.pr]); q.addEventListener('click', () => { promo = null; b.hidden = true; if (m.pr !== 5) feat('underPromo'); if (!doMove(m)) reply2(); drawBoard(); cells[0].focus(); }); return q; })); b.firstChild.focus(); }
for (const [id, f] of Object.entries(FOES)) { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); i.type = 'radio'; i.name = 'foe'; i.value = id; s.textContent = f.name.replace('Слайм ', '').replace('Слайм-', ''); l.append(i, s); $C('foes').append(l); i.addEventListener('change', () => newGame(id)); }
$C('newG').addEventListener('click', () => newGame()); $C('side').addEventListener('click', () => newGame(foeId, -me));
$C('back').addEventListener('click', () => { if (busy || over || hist.length < 2) return; for (let i = 0; i < 2; i++) { Chess.undo(G, hist.pop().m); G.keys.pop(); } lastM = hist.length ? hist[hist.length - 1].m : null; sel = -1; L = Chess.legal(G); feat('takeback'); foeSay(pick(['я ничего не видел', 'касание, вообще-то', 'ладно, но печенье с тебя'])); drawBoard(); });
$C('chessClose').addEventListener('click', () => cdlg.close()); cdlg.addEventListener('click', e => { if (e.target === cdlg) cdlg.close(); });
cdlg.addEventListener('close', () => { promo = null; $C('promo').hidden = true; if (actName === 'играет в шахматы') { setAct(null); speak(over ? 'хорошая партия' : 'доиграем потом. я запомнил доску'); } if (busy) { busy = false; } });
function* chessRoom() {   // в комнате он сидит рядом и переживает за тебя
  yield* at(W / 2); const X = body.cx; wear('glasses', { eyes: true }); front(() => { rect('#3a1c33', X - 18, FLOOR - 9, 36, 3); rect('#9b5a35', X - 17, FLOOR - 8, 34, 1); rect('#3a1c33', X - 14, FLOOR - 6, 2, 6); rect('#3a1c33', X + 12, FLOOR - 6, 2, 6); spr('cKw', X - 9, FLOOR - 16); spr('cQb', X + 9, FLOOR - 16); }); ctl.squash = .05; while (cdlg.open) { ctl.lean = Math.sin(time * .8) * .05; if (Math.random() < dT * .12) speak(pick(['конём! конём!', 'я бы пошёл пуфиком', 'не зевни ферзя', 'хм. круглая позиция', 'он нервничает'])); yield; }
}
function openChess() { wakeAudio(); if (held) letGo(false); if (!G) newGame(); cdlg.showModal(); setAct(chessRoom(), 'играет в шахматы', 'ref'); cells[me > 0 ? 52 : 11].focus({ preventScroll: true }); drawBoard(); if (G.t !== me && !over) reply2(); }
let offerT = 0;
function* offerChess() {   // приносит доску и ждёт, согласишься ли ты
  offerT = time + 90; yield* at(W / 2); front(() => { const X = body.cx, Y = body.top - 22 + Math.sin(time * 3) * 2; slab(X - 16, Y - 8, 32, 16, '#9b5a35'); for (let i = 0; i < 28; i++) rect((i % 7 + (i / 7 | 0)) % 2 ? '#c08457' : '#f3dfb4', X - 14 + i % 7 * 4, Y - 8 + (i / 7 | 0) * 4, 4, 4); spr('cKw', X - 8, Y - 12); spr('cKb', X + 8, Y - 12); });
  ctl.eyes = 'wide'; speak(pick(['сыграем? я уже расставил', 'партию? я почти знаю, как ходит конь', 'спорим, я продержусь десять ходов']), 3); cap('нажми, и сыграем', 'sub'); ctl.tap = () => { ctl.tap = null; openChess(); }; yield* during(7, (u, t) => { ctl.squash = Math.sin(t * 5) * .04; }); ctl.tap = null; cap(); ctl.mouth = 'flat'; yield* tell(real() ? 'ладно. сыграю с собой' : 'ладно. в другой раз', 1.4); if (real()) queued = 'dChess';
}
/* Портрет соперника */
const fc = $C('foePic'), fctx = fc.getContext('2d');
function drawFoe(dt) {
  if (!cdlg.open) return; foeFace.talk -= dt; if ((foeFace.blink -= dt) < -.12) foeFace.blink = rand(1.5, 4); const f = FOES[foeId];
  ctxSwap(fctx, () => { rect('#4d7ea8', 0, 0, 58, 50); rect('#a9cbdc', 0, 0, 58, 38); blob({ x: 29, y: 46, r: 14, sq: Math.sin(time * 2.6) * .03 + (busy ? .04 : 0), pal: f.pal, hat: f.neck || f.hat === 'hatPhones0' ? null : f.hat, sink: 6, eyes: foeFace.blink < 0 ? 'closed' : busy ? 'angry' : foeFace.eyes, mouth: foeFace.mouth, talk: foeFace.talk, look: { x: 10, y: 60 }, over(o, X, Y) { if (f.neck) spr('tie', X, Y + 12); if (f.hat === 'hatPhones0') for (const s of [-1, 1]) { rect('#3a1c33', X + s * 14 - 3, Y - 5, 6, 9); rect('#e8434f', X + s * 14 - 2, Y - 4, 4, 7); } } }); });
  const pc = $C('mePic').getContext('2d'); pc.imageSmoothingEnabled = false; pc.fillStyle = '#4d7ea8'; pc.fillRect(0, 0, 58, 50); pc.drawImage(canvas, clamp(Math.round(body.cx - 29), 0, Math.max(0, W - 58)), clamp(Math.round(body.cy - 32), 0, H - 50), 58, 50, 0, 0, 58, 50);
}
