'use strict';
/* Слайм вне игры. free: прозрачный слой поверх экрана, его держит программа для Mac или Android.
   mini: маленькое окошко поверх других окон, его умеет Chrome на компьютере */
const host = window.webkit?.messageHandlers?.slime ? m => window.webkit.messageHandlers.slime.postMessage(m) : window.SlimeApp ? m => window.SlimeApp.post(m) : null;
const canPip = () => 'documentPictureInPicture' in window;
const DESK_OFF = ['достаёт реквизит', 'вспоминает сцену', 'предлагает партию', 'залезает на пуфик', 'смотрит в окно', 'любуется обновкой', 'болтает с соседом', 'играет с клоном', 'ухаживает за грядкой', 'радуется празднику', 'зовёт гулять', 'гоняется за бабочкой', 'смотрит на город', 'прыгает по Луне', 'щёлкает лампой', 'что-то мастерит сам', 'играет с клоном в шахматы'];
const deskFree = () => desk === 'free';
function enterDesk(mode = 'free') {
  if (desk || gameOn || cup) return false; document.querySelectorAll('dialog[open]').forEach(d => d.close()); setAct(null); if (room.place !== 'room') switchPlace('room'); desk = mode; document.documentElement.classList.toggle('desk', mode === 'free'); for (const it of items) it.vx = it.vy = 0; resize(); feat('desk'); speak(mode === 'free' ? 'ого. тут просторно' : 'уютно. как в аквариуме', 2.2); return true;
}
function leaveDesk() { if (!desk) return; setAct(null); desk = ''; document.documentElement.classList.remove('desk'); resize(); speak('я дома!', 1.8); remember(); }
/* Программа сообщает, где мышь, а в ответ узнаёт, ловить ли нажатие или пропустить его к другим окнам */
function deskMouse(X, Y) { X /= P; Y /= P; if (Math.hypot(X - ptr.x, Y - ptr.y) > .5 && !ptr.held && !ptr.item && !ptr.clone) { ptr.movedAt = time; ptr.x = X; ptr.y = Y; } ptr.seen = true; return !!(ptr.held || ptr.item || ptr.clone || !ctl.hidden && inside(X, Y) || itemAt(X, Y) || cloneAt(X, Y) || petAt(X, Y)); }
function deskGive(id) { const it = fetchFromBar(id); if (it) { it.state = 'loose'; serve(it); } }

const pipParts = ['c', 'say', 'tags', 'cap'];
async function openPip() {
  if (desk || gameOn || cup) return; let w; try { w = await documentPictureInPicture.requestWindow({ width: 340, height: 320 }); } catch { speak('браузер не пустил. попробуй ещё раз', 2.4); return; }
  document.querySelectorAll('style, link[rel=stylesheet]').forEach(s => w.document.head.append(s.cloneNode(true))); w.document.title = opts.name || 'Слайм'; const mark = document.createComment('c'); canvas.before(mark); pipParts.forEach(id => w.document.body.append(document.getElementById(id) || ''));
  pip = w; $('away').hidden = false; if (!enterDesk('mini')) desk = 'mini'; w.addEventListener('pointermove', onMove); for (const t of ['pointerup', 'pointercancel']) w.addEventListener(t, release); w.document.documentElement.addEventListener('pointerleave', () => { if (!ptr.held && !ptr.item) ptr.seen = false; }); w.addEventListener('resize', resize); startLoop();
  w.addEventListener('pagehide', () => { pipParts.map(id => w.document.getElementById(id)).filter(Boolean).reverse().forEach(el => mark.after(el)); mark.remove(); pip = null; $('away').hidden = true; leaveDesk(); startLoop(); }, { once: true });
}
$('deskGo').addEventListener('click', () => { dlg.close(); if (host) host('desk'); else openPip(); });
$('awayBack').addEventListener('click', () => { if (pip) pip.close(); });

/* Установка с сайта. Игра целиком лежит в памяти телефона, интернет нужен только для обновлений */
let askInstall = null; const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function fillApp() {
  $('deskGo').hidden = !host && !canPip(); $('deskHint').textContent = host ? window.SlimeApp ? 'Слайм выйдет поверх других приложений. Вернуть его можно через уведомление или значок игры.' : 'Слайм выйдет поверх других окон. Вернуть его можно через значок слайма в верхней строке экрана.' : canPip() ? 'Слайм переедет в маленькое окошко поверх других окон. Закрой его, и он вернётся.' : 'Поверх экрана слайм выходит в Chrome на компьютере и в программе для Mac. На телефоне для этого нужно приложение APK.';
  const phone = /android/i.test(navigator.userAgent) ? 'Меню браузера (три точки), потом «Установить приложение».' : /iphone|ipad/i.test(navigator.userAgent) ? 'Кнопка «Поделиться», потом «На экран Домой».' : 'В Chrome значок установки стоит справа в адресной строке.'; $('installGo').hidden = !askInstall; $('installHint').textContent = host || standalone() ? 'Игра уже установлена и работает без интернета.' : location.protocol !== 'https:' ? 'Поставить игру на телефон можно с сайта. После этого она работает без интернета.' : `После установки игра работает без интернета. ${askInstall ? '' : phone}`;
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; fillApp(); }); addEventListener('appinstalled', () => { askInstall = null; fillApp(); });
$('installGo').addEventListener('click', async () => { if (!askInstall) return; askInstall.prompt(); await askInstall.userChoice; askInstall = null; fillApp(); });
$('gear').addEventListener('click', fillApp); fillApp();
if (!host && /^https?:$/.test(location.protocol)) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'app.webmanifest'; document.head.append(l);
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { /* без установки тоже играется */ });
}
