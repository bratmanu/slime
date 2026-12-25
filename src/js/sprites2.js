'use strict';
/* Спрайты для сцен, причёски и шахматные фигуры */
Object.assign(INK, { D: '#2b2838', G: '#74c95c', P: '#ff6f96', T: '#8a8398' });
const spikes = `......k....k....k......
..k..kck..kck..kck..k..
.kck.kcck.kck.kcck.kck.
.kcckkccckcccckccckcck.
k.kccccccccccccccccck.k
ckkccclcccccccccccccckc
kccccllccccccccccccccck
.kcccclcccccccccccccck.
kccccccccccccccccccccck
kcckccckccckcccckcccckk
.kk.kkk.kkk.kkkk.kkkk..`;
const bob = `......kkkkkkkkkkk......
....kkcccccccccccckk...
...kccccllccccccccccck.
..kccccllccccccccccccck
.kccccclcccccccccccccck
.kcccccccccccccccccccck
kccccccccccccccccccccck
kcccckccccckcccckcccck.
kcck.kccck.kcck.kccck..
.kk...kkk...kk...kkk...`;
const hair = (n, art, c, l) => { INK.c = c; INK.l = l; sprite(n, art); };
hair('hairGold', spikes, '#ffd24a', '#fff2a8'); hair('hairWhite', spikes, '#e8eef4', '#ffffff'); hair('hairBlack', bob, '#2b2838', '#5b5a72');
hair('hairBrown', bob, '#7a4630', '#9b5a35'); hair('hairGinger', bob, '#e07a34', '#ffbd59');
hair('hairPink', `...k...............k...
..kdk.............kdk..
..kydkkkkkkkkkkkkkdyk..
.kdddcccccccccccccdddk.
..kccccllccccccccccck..
.kccccllccccccccccccck.
.kccccccccccccccccccck.
kcccckccccckcccckccccck
kcck.kccck.kcck.kck.kck
.kk...kkk...kk...k...k.`, '#ff93b8', '#ffd0de');
hair('hairMoon', `..kkkk...........kkkk..
.kcclck.........kcclck.
.kccccckkkkkkkkkcccccck
..kccccccccrcccccccck..
.kccccllccrrrccccccccck
.kcccllcccckcccccccccck
kccckcccccckccccckccccc
kcck.kcccck.kccck.kccck
kcck..kkkk...kkk..kccck
kcck..............kccck
kcck...............kcck
kcck...............kcck
.kck...............kck.
.kck...............kck.
..k.................k..`, '#ffd24a', '#fff2a8');
hair('hairBraid', `......kkkkkkkkkkk......
....kkccccccccccckk....
...kccccllcccccccccck..
..kccccllccccccccccck..
.kccccccccccccccccccck.
.kccccccccccccccccccck.
kcckcckcckcckcckcckccck
kcck.k..k..k..k..k.kcck
kck.................kck
.kck...............kck.
kck.................kck
.kck...............kck.
kck.................kck
.kwk...............kwk.
.kck...............kck.
..k.................k..`, '#2b2838', '#5b5a72');
const ART2 = {
  hatStraw: `.......kkkkkkkkk.......
.....kkyyyyyyyyykk.....
....kyyytyyyyyyyyyk....
....kyytyyyytyyyyyk....
....krrrrrrrrrrrrrk....
kkkkkrrrrrrrrrrrrrkkkkk
kyytyyytyyyytyyyytyyyyk
.kkyyyyyytyyyytyyyyykk.
...kkkkkkkkkkkkkkkkk...`,
  band: `kkkkkkkkkkkkkkkkkkkkkkk
kbbbbkSSSSSSSSSSSkbbbbk
kbbbbkSSSSdddSSSSkbbbbk
kbbbbkSSSdSSSdSSSkbbbbk
kbbbbkSSSSddSdSSSkbbbbk
kbbbbkSSSSSSSSSSSkbbbbk
kkkkkkkkkkkkkkkkkkkkkkk`,
  hatPork: `....kkkkk.kkkkk....
...kdddddkdddddk...
...kdsdddddddddk...
...kdsdddddddddk...
...kDDDDDDDDDDDk...
kkkkDDDDDDDDDDDkkkk
kddddddddddddddddsk
.kkkkkkkkkkkkkkkkk.`,
  shades: `DDDDDDDDDDDDDDDDD
.DDDDDDD.DDDDDDD.
.DwDwDDD.DwDwDDD.
.DDwDwD...DDwDwD.
..DDDD.....DDDD..`,
  hatBat: `.kk...............kk.
.kDk.............kDk.
.kDDk...........kDDk.
.kDDDk..kkkkk..kDDDk.
.kDDDDkkDDDDDkkDDDDk.
.kDDDDDDDDDDDDDDDDDk.
kDDDDDDDDDDDDDDDDDDDk
kDDDkkDDDDkDDDDkkDDDk
.kkk..kkkk.kkkk..kkk.`,
  hatSort: `..........kkk........
........kknnk........
.......knnnk.........
......knnnnnk........
.....knnkknnnk.......
.....knnnnnnnnk......
....knkknnnkknnk.....
....knnkknnknnnk.....
...knnnnnnnnnnnnk....
...knnkkkkkkkknnk....
kkkknnnnnnnnnnnnnkkkk
knnnNnnnnnnnnnNnnnnnk
.kkkkkkkkkkkkkkkkkkk.`,
  saw: `......kkk......
.....kSSwk.....
....kSsSSwk....
.kk.kSssSwk.kk.
...kkSssSSkk...
.kk.kSssSwk.kk.
...kkSssSSkk...
.kk.kSssSwk.kk.
...kkSssSSkk...
.kkkkkkkkkkkkk.
krrrrrrrrrroook
krrkrkrkrrroook
.kkkkkkkkkkkkk.`,
  tie: `.kkkkk.
.krrrk.
..krk..
.krrrk.
.krPrk.
krrrrrk
krrPrrk
krrrrrk
.krrrk.
..krk..
...k...`,
  tanger: `.....gg..
....kgk..
..kkoookk
.kooyoook
koyoooook
kooooooook
koooooook
.kooooook
..kkkkkk.`,
  sword: `...k...
..kwk..
..kSk..
..kSk..
..kSk..
..kSk..
..kSk..
..kSk..
..kSk..
..kSk..
..kSk..
..kSk..
kkkSkkk
kyyyyyk
kkkkkkk
..knk..
..knk..
..kyk..
...k...`,
  dnote: `kkkkkkkkkkk
kDDDDDDDDDk
kDwDwwDwDDk
kDwwDwwDwDk
kDDDDDDDDDk
kDDDDDDDDDk
kDDDDDDDDDk
kDDDDDDDDDk
kDDDDDDDDDk
kSSSSSSSSSk
kkkkkkkkkkk`,
  pokeball: `...kkkkk...
.kkrrrrrkk.
.krwrrrrrk.
krwrrrrrrrk
krrrkkkrrrk
kkkkkwkkkkk
kwwwkkkwwwk
kwwwwwwwwwk
.kwwwwwwSk.
.kkwwwSSkk.
...kkkkk...`,
  ak: `.................k.......
kkk...kkkkkkkkkkkkkkkk...
knnkkkkddddddknnnnkssskkk
knnnnnkdddddddnnnnkkkkkkk
knnnkkkkkdkkkkkkkk.......
kkkk..knnkddk............
......knk.kddk...........
......kkk..kddk..........
............kk...........`,
  knife: `................kkk
..kkkkkkkkkkkkkkSk.
.kdddddkSSSSSSSSk..
kddyddykwwwwwwkk...
kdddddkkkkkkkk.....
kddkkk.............
kkkk...............`,
  pencil: `.k.
kdk
ktk
kyk
kyk
kyk
kyk
kyk
kyk
kSk
kpk
.k.`,
  mushroom: `...kkkkk...
..krrrwwk..
.kwwrrwwrk.
krwwrrrrrrk
krrrrwwrrrk
krrrrwwrrwk
kkkkkkkkkkk
..kwkwkwk..
..kwwwwwk..
..kwwwwwk..
...kkkkk...`,
  crate: `kkkkkkkkkkkkk
kNNNNNNNNNNNk
kNkkkkkkkkkNk
kNkNnnnnnNkNk
kNknNnnnNnkNk
kNknnNnNnnkNk
kNknnnNnnnkNk
kNknnNnNnnkNk
kNknNnnnNnkNk
kNkNnnnnnNkNk
kNkkkkkkkkkNk
kNNNNNNNNNNNk
kkkkkkkkkkkkk`,
  leaf: `.....kkkk
..kkkGGGk
.kGGGGgk.
kGGGggGk.
kGggGGk..
kgkkkk...
k........`,
  feather: `........kk.
......kkwk.
....kkwwwk.
...kwwwSk..
..kwwSwwk..
..kwSwwk...
.kwSwkk....
.kSkk......
.kk........
k..........`,
  mic: `.kkk.
kSsSk
ksSsk
kSsSk
.kkk.
.kdk.
.kdk.
.kdk.
.kdk.
..k..`,
  ring: `..kkkk..
.kyyyyk.
kywkkyyk
kyk..kyk
kyk..kyk
kyyykyyk
.kyyyyk.
..kkkk..`,
};
for (const n in ART2) sprite(n, ART2[n]);
const CAP = `.....kkkkkkkk.......
...kkccccccccck.....
..kcccclwwwlccck....
..kccccwwrwwcccck...
.kccccclwwwlccccck..
.kccccccccccccccckkk
.kcccccckkkkkkkkcccck
.kkkkkkk.......kkkkk.`;
hair('capRed', CAP, '#e8434f', '#ff8a8f'); hair('capGreen', `...............kk...
.kkkk.......kkkcck..
kccccckkkkkkccccck..
.kcccccccccccccccck.
..kkccclcccccccccck.
...kccclccccccccccck
..kcccccccccccccccck
..kyyyyyyyyyyyyyyyyk
...kkkkkkkkkkkkkkkk.`, '#4fae5b', '#74c95c');
{ const s = SPR.starOff = document.createElement('canvas'); s.width = SPR.star.width; s.height = SPR.star.height; const g = s.getContext('2d'); g.drawImage(SPR.star, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#4a4258'; g.fillRect(0, 0, s.width, s.height); }
/* Фигуры: c основной тон, l блик, k контур */
const MEN = {
  P: `...........
...kkkkk...
..kcclcck..
..kcclcck..
..kccccck..
...kccck...
..kccccck..
...kccck...
..kccccck..
.kccccccck.
.kkkkkkkkk.`,
  N: `...kk.kk...
..kcckck...
.kcccclcck.
.kckcccclck
kccccccccck
kcccccccclk
.kkkkkccclk
..kccccclck
.kcccccccck
.kccccccccc
.kkkkkkkkkk`,
  B: `....kkk....
....kck....
...kclck...
..kclckck..
..kcckcck..
..kckccck..
...kccck...
..kkkkkkk..
...kccck...
.kccccccck.
.kkkkkkkkk.`,
  R: `.kkk.k.kkk.
.kckkkkkck.
.kclcccccck
.kkkkkkkkk.
..kclccck..
..kclccck..
..kclccck..
..kclccck..
.kkkkkkkkk.
.kccccccck.
.kkkkkkkkk.`,
  Q: `k...kkk...k
kk..kck..kk
kck.kck.kck
kckkkckkkck
kcckclckcck
kccccccccck
.kclcccclk.
.kkkkkkkkk.
..kclccck..
.kccccccck.
.kkkkkkkkk.`,
  K: `....kkk....
...kkckk...
...kccck...
.kkkkckkkk.
kcckkckkcck
kclccccccck
kclccccccck
.kclccccck.
.kkkkkkkkk.
.kccccccck.
.kkkkkkkkk.`,
};
for (const n in MEN) { hair(`c${n}w`, MEN[n].replace('kccccccccc\n', 'kcccccccck\n'), '#fdf3df', '#ffffff'); hair(`c${n}b`, MEN[n].replace('kccccccccc\n', 'kcccccccck\n'), '#4a4258', '#8a8398'); }
delete INK.c; delete INK.l;
/* Картинка сцены в списке */
const REF_ICON = {
  jjk: 'hairWhite', naruto: 'band', dbz: 'hairGold', onepiece: 'hatStraw', deathnote: 'dnote', aot: 'sword', jojo: 'hourglass', onepunch: 'boomerang', sailor: 'hairMoon', eva: 'heart', chainsaw: 'saw', demon: 'sword', spy: 'hairPink', totoro: 'umbrella', initiald: 'car', pokemon: 'pokeball',
  fightclub: 'anger', matrix: 'shades', titanic: 'heart', starwars: 'torch', lotr: 'ring', potter: 'hatSort', breaking: 'hatPork', thrones: 'hatCrown', stranger: 'hairBrown', squid: 'cookie', jaws: 'fish', jurassic: 'bang', terminator: 'shades', spiderman: 'mirror', batman: 'hatBat', johnwick: 'pencil', interstellar: 'galaxy', wednesday: 'hairBraid', office: 'coffee', shrek: 'leaf', homealone: 'can', brat: 'ask', pooh: 'balloon', nupogodi: 'boot',
  cs2: 'ak', cscase: 'knife', gta: 'car', minecraft: 'crate', souls: 'sword', amongus: 'ask', mario: 'capRed', pacman: 'cookie', tetris: 'crate', flappy: 'feather', dino: 'cactus', portal: 'cake', undertale: 'heart', dota: 'rod', fortnite: 'crate', skyrim: 'hatHelmet', zelda: 'capGreen', fighter: 'anger', sims: 'phone', witcher: 'hairWhite',
  sigma: 'hatTop', skibidi: 'camera', doge: 'cookie', thug: 'shades', rickroll: 'mic', fine: 'coffee', boyfriend: 'hatBow', stonks: 'tie', drake: 'phone', bongo: 'drum', capybara: 'tanger', sixseven: 'ball', brainrot: 'fish', npc: 'ice', boom: 'bang', aura: 'star', coffin: 'party', pressf: 'cookie', winerror: 'arrow', chill: 'sweat', hamster: 'sweat', mewing: 'mirror',
  cPyramid: 'hatParty', cRing: 'note', cReal: 'ask', cBall: 'ball', cTrain: 'motor', cSumo: 'anger', cWave: 'hatPropeller', cGiant: 'heart',
};

