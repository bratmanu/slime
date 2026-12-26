'use strict';
/* Имя и настройки. Хранятся в браузере, применяются сразу. */
const OPTS0 = { name: '', volume: 7, color: 'orange', talk: 2, jelly: 3, meters: true, hat: '', music: 6, voice: 'bulk', folded: false };
const opts = { ...OPTS0 };
try { Object.assign(opts, JSON.parse(localStorage.getItem('slime-settings') || '{}')); } catch { /* останутся обычные */ }
function saveOpts() { try { localStorage.setItem('slime-settings', JSON.stringify(opts)); } catch { /* только до закрытия */ } }

const $ = id => document.getElementById(id);
const dlg = $('settings'), nameIn = $('fName'), COLORS = { orange: 'мандарин', pink: 'малина', green: 'лайм', blue: 'лёд', gold: 'мёд', violet: 'слива' };
const TALK = ['молчит', 'редко', 'обычно', 'болтун'], JELLY = ['', 'резина', 'плотный', 'желе', 'мягкое желе', 'пудинг'];

function radios(box, group, list) {   // [значение, подпись, цвет?]
  for (const [v, label, c] of list) {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    i.type = 'radio'; i.name = group; i.value = v; s.textContent = label; if (c) { s.className = 'jar'; s.style.setProperty('--c', c[2]); s.style.setProperty('--d', c[1]); s.style.setProperty('--l', c[3]); }
    l.append(i, s); $(box).append(l);
  }
}
radios('fColor', 'color', Object.entries(COLORS).map(([k, n]) => [k, n, PALS[k]]));
radios('fVoice', 'voice', [['off', 'нет'], ...Object.entries(VOICES).map(([k, v]) => [k, v.name])]);
radios('fTalk', 'talk', TALK.map((n, i) => [i, n]));

function fillSkins() { const box = $('fColor'); box.querySelectorAll('.skin').forEach(l => l.remove()); const n = box.children.length; radios('fColor', 'color', Object.entries(SKINS).filter(([k]) => mem.eco.own.includes('k_' + k)).map(([k, name]) => [k, name.toLowerCase(), PALS[k]])); [...box.children].slice(n).forEach(l => l.classList.add('skin')); }
function applyOpts() {
  const n = opts.name; $('name').textContent = n || 'дать имя'; $('name').setAttribute('aria-label', n ? `${n}, изменить имя` : 'Дать слайму имя'); document.title = n || 'Слайм'; $('dlgTitle').textContent = n || 'Слайм без имени';
  $('volOut').textContent = opts.volume ? opts.volume * 10 + '%' : 'тихо'; $('musOut').textContent = opts.music ? opts.music * 10 + '%' : 'выключена'; $('jellyOut').textContent = JELLY[opts.jelly];
  for (const [id, max, min] of [['fVol', 10, 0], ['fMus', 10, 0], ['fJelly', 5, 1]]) $(id).style.setProperty('--p', (($(id).value - min) / (max - min) * 100) + '%');
  if ($('mood').hidden === opts.meters) { $('mood').hidden = !opts.meters; if (W) resize(); }
}
function fillForm() {
  fillHats(); fillCraft(); refreshGrowth(); fillSkins();
  nameIn.value = opts.name; $('fVol').value = opts.volume; $('fMus').value = opts.music; $('songName').textContent = songLabel(); dlg.querySelectorAll('input[name=voice]').forEach(i => { i.checked = i.value === opts.voice; }); $('fJelly').value = opts.jelly; $('fMeters').checked = opts.meters;
  dlg.querySelectorAll('input[name=color]').forEach(i => { i.checked = i.value === opts.color; });
  dlg.querySelectorAll('input[name=talk]').forEach(i => { i.checked = +i.value === opts.talk; });
}
function rename(v) {
  v = v.trim().replace(/\s+/g, ' ').slice(0, 14); nameIn.value = v; if (v === opts.name) return;
  opts.name = v; saveOpts(); applyOpts();
  if (v) { feat('named'); feel({ joy: .15, trust: .05 }); emote('heart', 3); line('named'); } else speak('снова просто слайм');
}
function openSettings(focusName) { showTab(!focusName && newHats.size ? 'Hats' : 'Look'); fillForm(); applyOpts(); disarm(); dlg.showModal(); if (focusName) nameIn.select(); else $('dlgClose').focus(); sfx(440, .08, 'square', .07, 660); }
/* Верхнее меню прячется под одну кнопку. Прыгает только само меню, комната не перестраивается */
function foldMenu(on, quiet) {
  const root = document.documentElement; if (!quiet) { root.classList.add('foldy'); $('fold').offsetWidth; }
  root.classList.toggle('folded', on); $('fold').setAttribute('aria-expanded', String(!on)); $('fold').setAttribute('aria-label', on ? 'Показать меню' : 'Скрыть меню');
  if (quiet) return; opts.folded = on; saveOpts(); sfx(on ? 620 : 380, .16, 'triangle', .1, on ? 300 : 760);
}
foldMenu(!!opts.folded, true); $('fold').addEventListener('click', () => { wakeAudio(); foldMenu(!opts.folded); });
$('name').addEventListener('click', () => { wakeAudio(); openSettings(true); });
$('gear').addEventListener('click', () => { wakeAudio(); openSettings(false); });
$('dlgClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });       // клик мимо окна
dlg.addEventListener('close', () => { rename(nameIn.value); sfx(660, .08, 'square', .07, 440); });
$('settingsForm').addEventListener('submit', e => { e.preventDefault(); if (document.activeElement === nameIn) { rename(nameIn.value); nameIn.blur(); } });
nameIn.addEventListener('change', () => rename(nameIn.value));
$('fVol').addEventListener('input', e => { opts.volume = +e.target.value; if (opts.volume && muted) setMuted(false); saveOpts(); applyOpts(); sfx(520, .08, 'triangle', .14); });
$('fMus').addEventListener('input', e => { opts.music = +e.target.value; if (opts.music && muted) setMuted(false); saveOpts(); applyOpts(); });
$('fVoice').addEventListener('change', e => { opts.voice = e.target.value; saveOpts(); if (opts.voice === 'off') hush('me'); else say1(pick(['бульк! это мой голос', 'раз, раз. проверка желе', 'я теперь так разговариваю'])); });
const songLabel = () => muted || !opts.music || !opts.volume ? 'Музыка молчит' : `Сейчас играет «${THEMES[nowSong || moodSong()].name}»`;
setInterval(() => { if (dlg.open) $('songName').textContent = songLabel(); }, 700);
$('fJelly').addEventListener('input', e => { opts.jelly = +e.target.value; saveOpts(); applyOpts(); if (body.ground && !ptr.held) launch(0, 14); });
$('fMeters').addEventListener('change', e => { opts.meters = e.target.checked; saveOpts(); applyOpts(); });
$('fColor').addEventListener('change', e => { opts.color = e.target.value; saveOpts(); puff(body.cx, body.cy, 14, { v: 70, icon: 'star', life: .6 }); sfx(600, .12, 'triangle', .12, 900); });
$('fTalk').addEventListener('change', e => { opts.talk = +e.target.value; saveOpts(); if (opts.talk) speak(['', 'ладно, буду редко', 'понял, как обычно', 'О, МНЕ ЕСТЬ ЧТО РАССКАЗАТЬ'][opts.talk]); else { bubble.t = .01; } });

/* Вкладки */
const TABS = ['Look', 'Hats', 'Craft', 'Sound', 'Game'];
function showTab(t) { for (const k of TABS) { const on = k === t, b = $('tab' + k); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('pane' + k).hidden = !on; } }
TABS.forEach((k, i) => {
  $('tab' + k).addEventListener('click', () => { showTab(k); sfx(440 + i * 80, .05, 'square', .06); });
  $('tab' + k).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = TABS[(i + d + TABS.length) % TABS.length]; showTab(n); $('tab' + n).focus(); } });
});

/* Шапки: закрытые видны силуэтом и показывают, сколько осталось */
function fillHats() {
  const box = $('fHat'), ids = Object.keys(HATS); box.replaceChildren(); $('hatsOut').textContent = `${ids.filter(hasHat).length}/${ids.length}`;
  for (const id of ['', ...ids]) {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'), p = document.createElement('span'), t = document.createElement('small'), ok = !id || hasHat(id);
    i.type = 'radio'; i.name = 'hat'; i.value = id; i.disabled = !ok; i.checked = opts.hat === id; s.className = 'cell'; p.className = 'pict'; if (id) p.append(hatIcon(id, 3));
    if (ok) t.textContent = id ? HATS[id].name : 'без шапки'; else { const [w, n, max] = HATS[id].need(); t.textContent = `${w} ${n}/${max}`; i.setAttribute('aria-label', `${HATS[id].name}, закрыта: ${w} ${n} из ${max}`); }
    if (!ok) l.className = 'locked'; else if (newHats.has(id)) l.className = 'new';
    s.append(p, t); l.append(i, s); box.append(l);
  }
}
$('fHat').addEventListener('change', e => { putHat(e.target.value); e.target.parentElement.classList.remove('new'); });

/* Рецепты: видно всё собранное и первую деталь следующего этапа */
function fillCraft() {
  const box = $('fCraft'); box.replaceChildren(); $('craftOut').textContent = `${craftCount()}/${CRAFTED.length}`;
  const cell = (id, seen, cls = '') => { const c = document.createElement('span'); c.className = 'part ' + cls; if (!seen) { c.textContent = '?'; c.setAttribute('aria-label', 'неизвестно'); return c; } const s = SPR[id], p = document.createElement('canvas'), k = Math.min(2, 38 / s.width, 34 / s.height); p.width = s.width; p.height = s.height; p.getContext('2d').drawImage(s, 0, 0); p.style.width = s.width * k + 'px'; p.style.height = s.height * k + 'px'; c.title = ITEMS[id].name; c.setAttribute('role', 'img'); c.setAttribute('aria-label', ITEMS[id].name); c.append(p); return c; };
  const sign = t => { const s = document.createElement('b'); s.textContent = t; return s; };
  for (const ch of CHAINS) {
    const h = document.createElement('p'), done = ch.steps.filter(s => !locked(s[2])).length; h.className = 'lab'; h.textContent = `${ch.name}, ${done}/${ch.steps.length}`; box.append(h);
    const upto = Math.min(ch.steps.length, ch.steps.findIndex(s => locked(s[2])) + 1 || ch.steps.length);
    for (const [a, b, r] of ch.steps.slice(0, upto)) {
      const row = document.createElement('div'), ok = !locked(r), name = document.createElement('span'); row.className = 'recipe'; name.textContent = ok ? ITEMS[r].name : locked(a) ? PAID[a] ? 'деталь продаётся в лавке' : 'сначала предыдущий этап' : 'чего-то не хватает';
      row.append(cell(a, !locked(a)), sign('+'), cell(b, ok), sign('='), cell(r, ok, 'out'), name); box.append(row);
    }
    if (upto < ch.steps.length) { const m = document.createElement('p'), k = ch.steps.length - upto; m.className = 'hint'; m.textContent = `и дальше ещё ${k} ${k === 1 ? 'этап' : k < 5 ? 'этапа' : 'этапов'}`; box.append(m); }
  }
}

/* Сброс в два нажатия, чтобы не случайно */
let armed = 0; const resetBtn = $('fReset');
function disarm() { clearTimeout(armed); armed = 0; resetBtn.textContent = 'Стереть память'; resetBtn.classList.remove('armed'); }
resetBtn.addEventListener('click', () => {
  if (!armed) { resetBtn.textContent = 'Точно стереть?'; resetBtn.classList.add('armed'); armed = setTimeout(disarm, 4000); return; }
  disarm(); mem.tricks.clear(); mem.best = {}; mem.eco = ecoFrom(); album = []; shotWant = null; saveAlbum(); palRest = {}; bgKey = ''; if (room.place !== 'room') switchPlace('room'); mem.tricks.clear(); [...clones].forEach(c => mergeClone(c, true)); mem.xp = 0; if (SKINS[opts.color]) { opts.color = 'orange'; saveOpts(); } newHats.clear(); putHat(''); fillSkins(); fillHats(); fillCraft(); refreshGrowth(); mem.met = -1; Object.assign(mood, { joy: .6, trust: .45, anger: 0, fear: .1, bore: .3, hunger: .3, energy: .9 });
  remember(); mem.met = 0; mem.shaken = mem.pet = -99; refreshBar(); freshAch.clear(); checkAch(true); speak('мы знакомы?');
});

/* Живой портрет в окне */
const pic = $('portrait'), picCtx = pic.getContext('2d');
function drawPortrait() {
  if (!dlg.open) return;
  picCtx.imageSmoothingEnabled = false; picCtx.fillStyle = '#4d7ea8'; picCtx.fillRect(0, 0, 58, 50);
  picCtx.drawImage(canvas, clamp(Math.round(body.cx - 29), 0, W - 58), clamp(Math.round(body.cy - 32), 0, H - 50), 58, 50, 0, 0, 58, 50);
}
applyOpts();
