'use strict';
/* Фотоальбом: на каждое новое достижение игра сама делает снимок. Картинки маленькие и лежат в браузере */
const ALB_MAX = 30, ALB_W = 96, ALB_H = 72; let album = [], albSel = -1, shotWant = null, shotLast = -99;
try { const a = JSON.parse(localStorage.getItem('slime-album') || '[]'); if (Array.isArray(a)) album = a.filter(p => p && typeof p.d === 'string' && p.d.startsWith('data:image/png') && Number.isFinite(p.t)).map(p => ({ d: p.d, n: String(p.n || ''), t: p.t })).slice(-ALB_MAX); } catch { /* начнём новый */ }
function saveAlbum() { for (;;) try { localStorage.setItem('slime-album', JSON.stringify(album)); return; } catch { if (!album.length) return; album.shift(); } }   // не влезло: уходит самый старый снимок
function snapShot(n) {
  const c = document.createElement('canvas'), w = Math.min(W, ALB_W), h = Math.min(H, ALB_H); c.width = ALB_W; c.height = ALB_H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(canvas, clamp(Math.round(body.cx - w / 2), 0, W - w), clamp(Math.round(body.cy - h * .6), 0, Math.max(0, H - h)), w, h, 0, 0, ALB_W, ALB_H); album.push({ d: c.toDataURL('image/png'), n, t: Date.now() }); if (album.length > ALB_MAX) album.shift(); saveAlbum(); shotLast = time;
}
const wantShot = n => { if (!shotWant && ago(shotLast) > 20) shotWant = { n, at: time + .9 }; };
function stepAlbum() { if (!shotWant || time < shotWant.at || ctl.hidden) return; const n = shotWant.n; shotWant = null; snapShot(n); }

const albDlg = document.getElementById('album'), dateText = t => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
function fillAlbum() {
  const big = albSel >= 0 && album[albSel]; if (!big) albSel = -1; sEl('albGrid').hidden = !!big; sEl('albBig').hidden = !big; sEl('albEmpty').hidden = album.length > 0; sEl('albOut').textContent = `${album.length}/${ALB_MAX}`;
  if (big) { sEl('albImg').src = big.d; sEl('albImg').alt = `Снимок: ${big.n}`; sEl('albName').textContent = big.n; sEl('albDate').textContent = `${dateText(big.t)}, ${albSel + 1} из ${album.length}`; const a = sEl('albSave'); a.href = big.d; a.download = `slime-${albSel + 1}.png`; sEl('albPrev').disabled = albSel === 0; sEl('albNext').disabled = albSel === album.length - 1; return; }
  sEl('albList').replaceChildren(...album.map((p, i) => { const b = document.createElement('button'), im = new Image(), n = document.createElement('b'), s = document.createElement('small'); b.type = 'button'; im.src = p.d; im.alt = ''; n.textContent = p.n; s.textContent = dateText(p.t); b.append(im, n, s); b.addEventListener('click', () => { albSel = i; fillAlbum(); sEl('albBack').focus(); }); return b; }).reverse());
}
const turnPage = d => { const n = albSel + d; if (albSel < 0 || !album[n]) return; albSel = n; fillAlbum(); sfx(500 + d * 60, .05, 'triangle', .08); };
sEl('albGo').addEventListener('click', () => { document.getElementById('show').close(); albSel = -1; fillAlbum(); albDlg.showModal(); sEl('albClose').focus(); });
sEl('albClose').addEventListener('click', () => albDlg.close()); albDlg.addEventListener('click', e => { if (e.target === albDlg) albDlg.close(); }); albDlg.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) turnPage(d); });
sEl('albPrev').addEventListener('click', () => turnPage(-1)); sEl('albNext').addEventListener('click', () => turnPage(1)); sEl('albBack').addEventListener('click', () => { albSel = -1; fillAlbum(); sEl('albClose').focus(); });
sEl('albDel').addEventListener('click', () => { album.splice(albSel, 1); albSel = Math.min(albSel, album.length - 1); saveAlbum(); fillAlbum(); if (albSel < 0) sEl('albClose').focus(); });
sEl('albSnap').addEventListener('click', () => { draw(); snapShot(actName ? `Слайм ${actName}` : 'Просто слайм'); sfx(1400, .05, 'square', .08); noise(.08, .16, 3000); feat('photo'); fillAlbum(); });
