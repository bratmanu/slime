'use strict';
/* Спрайты нарисованы буквами: одна буква = один пиксель */
const INK = {
  k: '#3a1c33', w: '#ffffff', r: '#e8434f', o: '#ff8a3c', y: '#ffd24a', b: '#3f78d6', B: '#8fd0f5', g: '#4fae5b',
  n: '#9b5a35', N: '#d9975a', s: '#7e8798', S: '#c9d3de', p: '#ffa0c0', v: '#8a5bd0', d: '#4a4258', t: '#f3dfb4',
};
const ART = {
  cookie: `...kkkkk...
.kkNNNNNkk.
.kNNNdNNNk.
kNdNNNNNdNk
kNNNNdNNNNk
kNNNNNNNNNk
kNdNNNNdNnk
kNNNdNNNNnk
.kNNNNNNnk.
.kknnnnnkk.
...kkkkk...`,
  coffee: `kkkkkkkkk
knnnnnnnkkk
kwwwwwwwk.kk
kwrwrwwSk..k
kwrrrwwSk..k
kwwrwwwSk.kk
kwwwwwwSkkk
kwwwwwSSk
.kSSSSSk
..kkkkk`,
  ball: `..kkkkk..
.krrwwbk.
krrrwwbbk
krrrwbbbk
krrwwwbbk
kwwwyywwk
kwwyyyywk
.kwyyywk.
..kkkkk..`,
  balloon: `..kkkkk..
.krrrrrk.
krwwrrrrk
krwrrrrrk
krrrrrrrk
krrrrrrrk
krrrrrrrk
.krrrrrk.
..krrrk..
...krk...
...kkk...
....S....
....S....
....S....
....S....
....S....`,
  guitar: `..kkkk..kkk
.kNNNNkkNNNk........kkk
kNNNNNNNNNNkkkkkkkkkkSk
kNNNNddNNNNnnnnnnnnnnnk
kNNSNddNNNNSSSSSSSSSSSk
kNNNNddNNNNkkkkkkkkkkSk
kNNNNNNNNNNk........kkk
.knnnnkknnnk
..kkkk..kkk`,
  umbrella: `.........k.........
......kkkkkkk......
....kkvvpppvvkk....
..kkvvvvpppvvvvkk..
.kvvvvvpppppvvvvvk.
kvvvvvvpppppvvvvvvk
kkkvkkkvkpkvkkkvkkk
.........S.........
.........S.........
.........S.........
.........S.........
.........S.........
.........S.........
.......k.k.........
.......kkk.........`,
  umbrellaC: `...k...
...k...
..kvk..
..kpk..
..kvk..
.kvpvk.
.kvpvk.
.kvpvk.
.kvpvk.
.kkvkk.
...S...
...S...
...S...
.k.k...
.kkk...`,
  book: `kkkkkkkkkkkkkkk
kbbbbbbkbbbbbbk
kbbbbbbkbbybbbk
kbbbbbbkbyyybbk
kbbbbbbkyyyyybk
kbbbbbbkbyyybbk
kbbbbbbkbybybbk
kbbbbbbkbbbbbbk
kwwwwwwkwwwwwwk
kkkkkkkkkkkkkkk`,
  wand: `...k...
..kyk..
kkkykkk
kyyyyyk
.kyyyk.
.kykyk.
.kkdkk.
..kdk..
..kdk..
..kdk..
..kdk..
..kdk..
..kwk..
..kkk..`,
  bomb: `.......S.
......S..
.....S...
...kkkk..
..kddddk.
.kdwwdddk
kdwwdddddk
kdwddddddk
kddddddddk
kddddddddk
.kddddddk
..kddddk
...kkkk`,
  pistol: `.kkkkkkkkkkkkk
kSSSSSSSSSSSSk
kssssssssssssk
kkddddkkkkkkkk
.kddddk.k
kdddkkkk
kdddk
kdddk
kkkkk`,
  skate: `kk............kk
kpkkkkkkkkkkkkpk
.kppppppppppppk.
..kkkkkkkkkkkk..
..kyk......kyk..
..kkk......kkk..`,
  camera: `...kkkkk.....
kkkkdddkkkkkk
kddddddddddrk
kSSSkkkkkSSSk
kSSkBBBbkSSSk
kSSkBwBbkSSSk
kSSkbBBbkSSSk
kSSSkkkkkSSSk
kkkkkkkkkkkkk`,
  rod: `............kk
...........kn.
..........kn..
.........kn...
........kn....
.......kn.....
......kn......
.kkk.kn.......
kSSkkn........
kSskNk........
.kkNk.........
.kNk..........
kNk...........
kk............`,
  magnet: `kkkkk.kkkkk
kSSSk.kSSSk
kSSSk.kSSSk
kkkkk.kkkkk
krrrk.krrrk
krrrk.krrrk
krrrkkkrrrk
krrrrrrrrrk
.krrrrrrrk.
..kkkkkkk..`,
  chili: `........kgk
.......kgk.
......kggk.
.....krrrk.
....krwrrk.
...krwrrrk.
..krrrrrk..
kkrrrrrk...
krrrrkk....
.kkkk......`,
  brush: `...k...
..kpk..
.kpppk.
.kpppk.
.kpppk.
.kSSSk.
.kSssk.
..kNk..
..kNk..
..kNk..
..kNk..
..kNk..
..kkk..`,
  rocket: `..kkk.kkk..
.krrrkrrrk.
krrrrkrrrrk
kwwwwkwwwwk
kSSSSkSSSSk
kSBBSkSBBSk
kSSSSkSSSSk
kssssksssSk
kkkkkkkkkkk
.kdk...kdk.
.kkk...kkk.`,
  vacuum: `..........kkk
..kkkkkk.kdddk
.kggggggkkdkkk
kgwwggggkdk...
kgggggggddk...
kgggggggkk....
kkkkkkkkk.....
.kdk.kdk......
.kkk.kkk......`,
  hourglass: `kkkkkkkkk
kNNNNNNNk
kkkkkkkkk
.kByyyBk.
.kByyyBk.
..kByBk..
...kyk...
..kByBk..
.kBByBBk.
.kByyyBk.
kkkkkkkkk
kNNNNNNNk
kkkkkkkkk`,
  boomerang: `kkkk.......
kyyNk......
.kNyNk.....
..kNyNk....
...kNyNk...
...kNNyk...
..kNyNk....
.kNyNk.....
kNyNk......
kyyk.......
kkk........`,
  mirror: `..kkkkk..
.kyyyyyk.
kyBBBwwyk
kyBBwwByk
kyBwwBByk
kyBBBBByk
.kyyyyyk.
..kkkkk..
...kyk...
...kyk...
...kyk...
...kkk...`,
  drum: `.kkkkkkkkk.
ktttttttttk
kkkkkkkkkkk
krryrrryrrk
krryrrryrrk
kryryryryrk
krryrrryrrk
.kkkkkkkkk.`,
  lasso: `..kkkkkk...
.kNNNNNNk..
kNNkkkkNNk.
kNk....kNk.
kNk....kNk.
kNNkkkkNNk.
.kNNNNNNk..
..kkkkkNNk.
......kkNNk
........kkk`,
  yoyo: `..kkkkk..
.krrrrrk.
krrwwrrrk
krrwyyrrk
krrryyrrk
krrrrrrrk
.krrrrrk.
..kkkkk..`,
  bubbles: `..kkk....
.kBwBk...
.kBBBk...
..kkk....
...k.....
.kkkkkk..
kBBBBBBk.
kwBBBBbk.
kwBBBBbk.
kBBBBBbk.
.kkkkkk..`,
  torch: `......kkkkk
kkkkkkkdyyk
kdrddddkywk
kddddddkywk
kkkkkkkdyyk
......kkkkk`,
  pillow: `kk.......kk
kwkkkkkkkwk
.kwwwwwwwk.
.kwwwwwwSk.
.kwwpwwwSk.
.kwwwwwSSk.
kwkkkkkkkwk
kk.......kk`,
  ice: `..kkkk..
.kppppk.
kpwppppk
kppppppk
kpppvppk
kkkkkkkk
.kNnNnk.
.knNnNk.
..kNnk..
..knNk..
...kk...`,
  phone: `kkkkkkk
kdddddk
kBBBBBk
kBwwwBk
kBBBBBk
kBwwBBk
kBBBBBk
kBBBBBk
kddSddk
kkkkkkk`,
  cactus: `....kpk....
...kgggk...
.kkkgwgk...
kgkkgggkkk.
kgkkgggkkgk
kggggwgkkgk
.kkkgggggk.
...kgwgkk..
...kgggk...
..kkkkkkk..
..kooooook.
...knnnk...
...kkkkk...`,
  motor: `...kkk.....
..kyyyk.kk.
kkkkkkkkSk.
kSSSSSSkSSk
krrkrrSkSSk
kSSSSSSkSk.
kssssssk...
kkkkkkkk...
.kk..kk....`,
  car: `....kkkkkk....
...kBBkBBBk...
..kBwBkBwBBk..
.kkkkkkkkkkkk.
krrrrrrrrrrrrk
kyrrrrrrrrrrrk
krkkkrrrrkkkrk
kkdSdkkkkdSdkk
..kkk....kkk..`,
  copter: `kkkkkkkkkkkkk..
......k........
...kkkkkk...kk.
..kBBwgggk.kgk.
.kBBwBggggkkgk.
.kBBBBgggggggk.
.kggggggggkkk..
..kkkkkkkk.....
...k...k.......
.kkkkkkkkk.....`,
  ship: `.....k.....
....krk....
...krrrk...
...kwwwk...
..kwwwwwk..
..kwkkkwk..
..kwkBkwk..
..kwkkkwk..
..kwwwwSk..
.kkwwwwSkk.
krkwwwwSkrk
krkkkkkkkrk
kkk.kyk.kkk
.....k.....`,
  ufo: `.....kkkkk.....
....kBwBBBk....
...kBwBBBBBk...
...kBBBBBBBk...
.kkkkkkkkkkkkk.
kvvyvvvyvvvyvvk
kSSSSSSSSSSSSSk
.kkssssssssskk.
...kkkkkkkkk...`,
  cake: `.....r.....
.kkkkkkkkk.
kpppppppppk
kpwpppwpppk
kNpNNpNNpNk
kNNNNNNNNNk
kwwwwwwwwwk
kNNNNNNNNNk
.kkkkkkkkk.`,
  candles: `..y..y..y..
..o..o..o..
..w..b..w..
..w..b..w..
.kkkkkkkkk.
kpppppppppk
kvpvvpvvpvk
kNNNNNNNNNk
kwwwwwwwwwk
kNNNNNNNNNk
.kkkkkkkkk.`,
  party: `..kk...kk..
.kyyk.kyyk.
..kyykyyk..
kkkkkykkkkk
kvvvvyvvvvk
kkkkkykkkkk
.kpppypppk.
.kpppypppk.
.kpppypppk.
.kpppypppk.
.kkkkkkkkk.`,
  orb: `...kkkkk...
..kBBBBBk..
.kBwwBBvBk.
kBBwBBvvBBk
kBBBBvvBBBk
kBBBvBBBBbk
.kBBBBBbbk.
..kkkkkkk..
.knnnnnnnk.
.kkkkkkkkk.`,
  galaxy: `...kkkkk...
..kdvdwdk..
.kvdyddvdk.
kdwdvvdddwk
kddvyyvvddk
kdvvyyvddwk
kddddvvdddk
.kwddddydk.
..kddwddk..
...kkkkk...`,
  hatHelmet: `....kkk....
..kkyyykk..
.kyywyyyyk.
.kyyyyyyyk.
kkkkkkkkkkk
koooooooook
kkkkkkkkkkk`,
  hatAntenna: `.kk.....kk.
krrk...krrk
.kk.....kk.
..k.....k..
...k...k...
.kkkkkkkkk.
kgggggggggk
.kkkkkkkkk.`,
  arrow: `k.......
kk......
kwk.....
kwwk....
kwwwk...
kwwwwk..
kwwwwwk.
kwwkkkk.
kwkwk...
kk.kwk..
....kk..`,
  boot: `.kkkk....
.kNnk....
.kNnk....
.kNnnkkk.
.kNnnnnnk
.knnnnnnk
.kkkkkkkk`,
  fish: `...kkk....
.kkBBBkk.k
kBwBBBBBkk
kBBBbBBBk.
.kbbbbbkkk
..kkkkk..k`,
  trash: `....kkkk....
.kkkkkkkkkk.
kSSSSSSSSSSk
.kkkkkkkkkk.
.kSsSSsSSsk.
.kSsSSsSSsk.
.kSsSSsSSsk.
.kSsSSsSSsk.
.kSsSSsSSsk.
..kkkkkkkk..`,
  can: `kkkkkk
kSSSSk
krrrrk
krwwrk
krrrrk
kSSSsk
kkkkkk`,
  hatCowboy: `....kkkkkkk....
...knnnnnnnk...
...knnnnnnnk...
...kyyyyyyyk...
kkkknnnnnnnkkkk
knnnnnnnnnnnnnk
.kkkkkkkkkkkkk.`,
  hatWizard: `......kk...
.....kvk...
....kvvk...
....kvyk...
...kvvvvk..
...kyvvvk..
..kvvvvvvk.
kkkkkkkkkkk
kvvvvvvvvvk
.kkkkkkkkk.`,
  hatParty: `....y....
....k....
...kpk...
...kpk...
..kpypk..
..kpppk..
.kpbppyk.
.kpppppk.
kpyppbppk
kkkkkkkkk`,
  hatFlower: `..kkk..
.kpkpk.
kppyppk
.kyyyk.
kppyppk
.kpkpk.
..kkk..
...g...`,
  hatBow: `.kk...kk.
kprk.krpk
kpprkrppk
kprrkrrpk
kpprkrppk
kprk.krpk
.kk...kk.`,
  hatSanta: `....kkkkk...
..kkrrrrrk..
.krrrrrrrrk.
.krrrrrkkrkk
krrrrrrkkwwk
krrrrrrkkwwk
kkkkkkkkkkk.
kwwwwwwwwk..
kwwSwwwSwk..
.kkkkkkkk...`,
  hatUshanka: `...kkkkkkkkk...
..knnnnnnnnnk..
.knnkkkkkkknnk.
.kkNNNNNNNNNkk.
kNkNNNrrrNNNkNk
kNkkNNNrNNNkkNk
kNNkkkkkkkkkNNk
kNNk.......kNNk
kNNk.......kNNk
.kk.........kk.`,
  hatTop: `..kkkkkkkkk..
..kdddddddk..
..kdsdddddk..
..kdsdddddk..
..kdsdddddk..
..kvvvvvvvk..
kkkdddddddkkk
kdddddddddddk
.kkkkkkkkkkk.`,
  hatPropeller: `rrrr.k.bbbb.
kkkkkkkkkkk.
.....k......
...kkkkk....
.kkrrybbkk..
krrryyybbbk.
krrryyybbbk.
kkkkkkkkkkkk`,
  hatChef: `..kkk.kkk..
.kwwwkwwwk.
kwwwwwwwwwk
kwwwwwwwwwk
kwwSwwwSwwk
.kwSwwwSwk.
.kwwwwwwwk.
.kSSSSSSSk.
.kkkkkkkkk.`,
  hatCrown: `k....k....k
kk..kyk..kk
kyk.kyk.kyk
kyykyyykyyk
kyyyyyyyyyk
kyryybyyryk
kyyyyyyyyyk
kkkkkkkkkkk`,
  hatHalo: `..yyyyyyy..
.yy.....yy.
yy.......yy
.yy.....yy.
..yyyyyyy..`,
  hatPirate: `.....kkkkk.....
...kkdddddkk...
.kkdddwwwdddkk.
kddddwkwkwddddk
kdddddwwwdddddk
kdddwdwwwdwdddk
kyyyyyyyyyyyyyk
kkkkkkkkkkkkkkk`,
  hatPhones: `..kkkkkkk..
.ksssssssk.
ksk.....ksk
kk.......kk
krk.....krk
krrk...krrk
krrk...krrk
.kk.....kk.`,
  glasses: `kkkkkkkkkkkkk
kddddkkkddddk
kdwddk.kdwddk
.kddk...kddk.
..kk.....kk..`,
  flag: `kkkkkkkkkkkkk
kwwwwwwwwwwwk
krrwrwrrwrrwk
kwwwwwwwwwwwk
kkkkkkkkkkkkk`,
  plane: `kk.......
kwkkk....
.kwwwkkk.
..kwwwwwk
.kSSkkkk.
kkkk.....`,
  heart: `.r.r.
rrrrr
rrrrr
.rrr.
..r..`,
  note: `..kk
..k.k
..k.
kkk.
kkk.`,
  zed: `bbbb
..b.
.b..
bbbb`,
  bang: `rr
rr
rr
..
rr`,
  ask: `vvv.
..vv
.vv.
....
.v..`,
  star: `..y..
.yyy.
yywyy
.yyy.
.y.y.`,
  sweat: `.b.
.b.
bBb
bbb`,
  anger: `r.r
.r.
r.r`,
  petal: `.p.
pyp
.p.`,
};
const SPR = {};
function sprite(name, art = ART[name]) {
  const rows = art.split('\n'), w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w + 2; c.height = rows.length + 2;   // прозрачная рамка для чистого поворота
  const g = c.getContext('2d');
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (INK[ch]) { g.fillStyle = INK[ch]; g.fillRect(i + 1, j + 1, 1, 1); } }));
  return SPR[name] = c;
}
Object.keys(ART).forEach(n => sprite(n));
for (let b = 1; b <= 3; b++) {   // надкусанное печенье
  const c = sprite('cookie' + b, ART.cookie), g = c.getContext('2d');
  for (let i = 0; i < b; i++) { const X = 11 - i * 3, Y = [3, 7, 5][i]; g.clearRect(X - 1, Y - 2, 4, 5); g.clearRect(X - 2, Y - 1, 6, 3); }
}
for (const [n, x0, w] of [['guitarA', 0, 13], ['guitarB', 12, 13]]) {   // половинки разбитой гитары
  const c = SPR[n] = document.createElement('canvas'); c.width = w; c.height = SPR.guitar.height; c.getContext('2d').drawImage(SPR.guitar, -x0, 0);
}
