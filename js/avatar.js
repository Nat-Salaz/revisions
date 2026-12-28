/* Avatar pixel art qui se transforme avec les niveaux (formes de plus en plus puissantes, aura, éclairs).
   Le sprite est décrit par demi-lignes de 16 caractères, recopiées en miroir. */
{
const AG = window.AG;

// corps et visage, lignes 0 à 35 (les lignes absentes sont vides)
const BASE = {
  4: '..........KKKKKK',
  5: '........KKSSSSSS',
  6: '.......KSSSSSSSS',
  7: '......KSSSSSSSSS',
  8: '......KSSSSSSSSS',
  9: '.....KSSSSSSSSSS',
  10: '.....KSBBBSSSSSS',
  11: '.....KSSBBBBSSSS',
  12: '...KsKSSSWEESSSS',
  13: '...KssSSSWEESSSS',
  14: '...KsKSSSWEESSSS',
  15: '....KKSPPSSSSSSs',
  16: '.....KSSSSSSMMMM',
  17: '.....KSSSSSmMMMM',
  18: '......KSSSSSSSRR',
  19: '......KSSSSSSSSS',
  20: '......KsSSSSSSSS',
  21: '.......KKKKKKKKK',
  22: '........KTTTTTCS',
  23: '......KKTTTTTTCS',
  24: '.....KTTTTTTTTTC',
  25: '....KTTTKTTTTTTT',
  26: '....KTtTKTTTTTTT',
  27: '....KTtTKTTTTTTT',
  28: '....KTtTKTTTTTTT',
  29: '....KTTTKtTTTTTT',
  30: '....KSSSKNNNNNNN',
  31: '....KSSsKNNNNNGG',
  32: '....KSSsKJJJJJJJ',
  33: '.....KKKKJJJJJJJ',
  34: '........KJJJJJJK',
  35: '........KJJJJjJK',
  36: '........KJJJJjK.',
  37: '........KjjjjjK.',
  38: '.......KFFFFFFK.',
  39: '......KFFFFFFFK.',
  40: '......KfffffffK.',
  41: '.......KKKKKKK..',
};
// coiffures : « . » garde le pixel du dessous, « b » est une mèche de derrière (dessinée seulement sur le vide)
const HAIR = {
  mi: {   // cheveux mi-longs plaqués, raie sur le côté, mèches blondes (lignes complètes, sans miroir)
    0: '..........HHHHHHHHHHHH..........',
    1: '........HHHHHHHHHHHHHHHH........',
    2: '......HHHHHHYHHHHHHHHHHHHH......',
    3: '.....HHHHHHYHhHHHHHYHHHHHHH.....',
    4: '....HHHHHHYHhHHHHHHYHHHHHHHH....',
    5: '....HHHHHYHHhHHHHHHHYHHHHHHH....',
    6: '...HHHHHHYHHhHHHHHHHHYHHHHHHH...',
    7: '...HHHHHHHHh.hHHHHHHHHYHHHHHH...',
    8: '...HHHHHHHh...hhHHHHHHHYHHHHH...',
    9: '...HHHHHH........hhhHHHHHHHHH...',
    10: '...HHHH..................HHHH...',
    11: '..HHHH....................HHHH..',
    12: '.HH..........................HH.',
    13: '.HH..........................HH.',
    14: '.HH..........................HH.',
    15: '.HHH........................HHH.',
    16: '.HHHH......................HHHH.',
    17: '.HHHH......................HYHH.',
    18: '.HHHHb....................bHYHH.',
    19: '.HHHHb....................bHYHH.',
    20: '..HHHbb..................bbHYH..',
    21: '..HHHHbbb..............bbbHHYH..',
    22: '..HHHH....................HHYH..',
    23: '..HHH......................HYH..',
    24: '...HH......................HH...',
  },
  pic: {  // cheveux dressés en grandes pointes (le contour noir est ajouté automatiquement)
    '-8': '..........I.....',
    '-7': '.........hI.....',
    '-6': '...I.....hHI....',
    '-5': '...hI...hHHI....',
    '-4': '...hHI..hHHHI..I',
    '-3': '....hHI.hHHHI.hI',
    '-2': '....hHHIhHHHHIhH',
    '-1': '.....hHHhHHHHHhH',
    '0': 'I....hHHHhHHHHHH',
    '1': 'hHI..hHHHhHHHHHH',
    '2': '.hHHIhHHHHHHHHHH',
    '3': '..hHHHHHHHHHHHHH',
    '4': '...hHHHHHHHHHHHH',
    '5': '..hHHHHHHHHHHHHH',
    '6': '...hHHHHHHHHHHHH',
    '7': '....hHHHHHhHHhHh',
    '8': '.....hHH.Hh..hH.',
    '9': '......Hh..h...h.',
    '10': '......h.........',
  },
};
// crinière très longue : pointes + mèches qui descendent dans le dos
HAIR.long = Object.assign({}, HAIR.pic, {
  '2': 'hHHHIhHHHHHHHHHH',
  '3': 'HHHHHHHHHHHHHHHH',
  '4': 'HHHHHHHHHHHHHHHH',
  '5': 'HHHHHHHHHHHHHHHH',
  '6': 'HHHHHHHHHHHHHHHH',
  '7': 'HHHhHHHHHHhHHhHh',
  '8': 'HHIhHhHH.Hh..hH.',
  '9': 'HHIhHhHh..h...h.',
  '10': 'HHIhHhh.........',
  '11': 'HHIhHh..........',
  '12': 'HHIhHh..........',
  '13': 'HHIhHhb.........',
  '14': 'HHIhHhb.........',
  '15': '.HIhHhb.........',
  '16': '.HIhHhbb........',
  '17': '.HIhHhbb........',
  '18': '.HHhHhbbb.......',
  '19': '.HHhHhbbb.......',
  '20': '..HhHhbbbb......',
  '21': '..HhHhbbbbb.....',
  '22': '..HhHh..........',
  '23': '..HhH...........',
  '24': '..H.H...........',
});
const BAND = { 9: '.....DDDDDDDDDDD', 10: '...DdD..........', 11: '..Dd............', 12: '.Dd.............' };

// accessoires des tenues (X/x : couleurs de l'accessoire, g : verre, O : or, c : cape dessinée derrière)
const ACC = {
  lunettes: { 12: '.......KKKKKKKKK', 13: '........KXggK...', 14: '.........KKK....' },
  echarpe: { 22: '........XXXXXXXX', 23: '.......KxXXXXxXX', 24: '..........KXxK..', 25: '..........KxXK..', 26: '...........KK...' },
  cape: { 22: '.......cc.......', 23: '.....cc.........', 24: '....cc..........', 25: '...cc...........', 26: '...cc...........', 27: '..ccc...........', 28: '..ccc...........', 29: '..ccc...........', 30: '.cccc...........', 31: '.cccc...........', 32: '.cccc...........', 33: '.ccccc..........', 34: 'cccccc..........', 35: 'cccccc..........', 36: 'cccccccc........', 37: 'cccccccc........', 38: 'cccccc..........' },
  casque: { '-1': '..........KKKKKK', 0: '........KKXXXXXX', 1: '.......KXK......', 2: '......KXK.......', 3: '.....KXK........', 4: '....KXK.........', 5: '....KXK.........', 6: '...KXK..........', 7: '...KXK..........', 8: '...KXK..........', 9: '...KXK..........', 10: '..KXXK..........', 11: '..KXXK..........', 12: '..KXxK..........', 13: '..KXxK..........', 14: '..KXxK..........', 15: '..KKKK..........' },
  couronne: { '-4': '..........K...K.', '-3': '.........KOK.KOK', '-2': '.........KOOKOOO', '-1': '.........KOOxOOO', 0: '.........KKKKKKK' },
  chaine: { 23: '..........O.....', 24: '...........O....', 25: '............O...', 26: '.............OOO', 27: '..............XX', 28: '..............xx' },
};
// tenues gagnées contre les boss (une par chapitre, plus une couronne pour les 13)
const OUTFITS = {
  ocaml: { name: 'Nomade du λ', shirt: ['#e98a3a', '#b5631f', '#ffd27a'], acc: 'echarpe', X: ['#f3e0b0', '#c9a76a'] },
  c: { name: 'Hacker du pointeur', shirt: ['#2a2a33', '#18181f', '#39ff88'], acc: 'lunettes', X: ['#39ff88', '#1e8a4a'] },
  python: { name: 'Charmeur de serpents', shirt: ['#3f8f4f', '#2b6537', '#ffd43b'], acc: 'echarpe', X: ['#ffd43b', '#c9a31f'] },
  algo: { name: 'Maître du tas', shirt: ['#2f5fbf', '#1f418a', '#ffcf33'], acc: 'chaine', X: ['#ff4fb0', '#b0207a'] },
  reseau: { name: 'Routeur nomade', shirt: ['#1fa3a3', '#14706f', '#ffffff'], acc: 'casque', X: ['#ff4fb0', '#b0207a'] },
  systeme: { name: 'Super-utilisateur', shirt: ['#4a4a5a', '#30303c', '#ff5a5a'], acc: 'cape', X: ['#7a1020', '#4a0812'] },
  ia: { name: 'Réseau de neurones', shirt: ['#7a3fd0', '#55299a', '#2de2ff'], acc: 'casque', X: ['#2de2ff', '#1a8aa0'] },
  compil: { name: 'Analyseur lexical', shirt: ['#c8323c', '#8e2029', '#ffffff'], acc: 'lunettes', X: ['#9fe8ff', '#4aa0c0'] },
  archi: { name: 'Ingénieur silicium', shirt: ['#e8eef5', '#b3bfcc', '#2d8cff'], acc: 'chaine', X: ['#2d8cff', '#1a5aa8'] },
  logique: { name: 'Logicien', shirt: ['#1f2f6b', '#141f4a', '#ffcf33'], acc: 'cape', X: ['#3a5bd8', '#22379a'] },
  calc: { name: 'Machine de Turing', shirt: ['#8a5a3a', '#5e3c26', '#e8d8b0'], acc: 'lunettes', X: ['#a0d8ff', '#5a8ab0'] },
  bdd: { name: 'Gardien des tables', shirt: ['#6a3a9a', '#47266b', '#ffcf33'], acc: 'echarpe', X: ['#ffcf33', '#c99a1a'] },
  genie: { name: 'Chef de projet', shirt: ['#2a7a6a', '#1b544a', '#ffffff'], acc: 'chaine', X: ['#ffcf33', '#c99a1a'] },
  couronne: { name: 'Agrégé couronné', shirt: ['#f5f0ff', '#c8bce0', '#ffcf33'], acc: 'couronne', X: ['#ff2e63', '#a0103a'] },
};

/* ---------- démons des boss de chapitre (même gabarit que l'avatar) ---------- */
const DEMON = {
  0: '....K...........', 1: '....KK..........', 2: '....KHK.........', 3: '....KHHK........', 4: '.....KHHK.KKKKKK',
  5: '......KHHKDDDDDD', 6: '.......KHKDDDDDD', 7: '......KDDDDDDDDD', 8: '......KDDDDDDDDD', 9: '.....KDDDDDDDDDD',
  10: '.....KDDKKDDDDDD', 11: '.....KDDDKKKDDDD', 12: '..K..KDDDYYkDDDD', 13: '..KdKKDDDYYkDDDD', 14: '..KddKDDDDDDDDDD',
  15: '...KdKDddDDDDDDd', 16: '....KKDDDDDDDDDD', 17: '.....KDDDKKKKKKK', 18: '.....KDDDKWKWKWK', 19: '......KDDDKKKKKK',
  20: '......KDDDDDDDDD', 21: '.......KKKKKKKKK',
  22: '........KDDDDDDD', 23: '......KKDDDDDDDD', 24: '.....KDDDDDDDDDD', 25: '....KDDDKDDDDdDD', 26: '....KDdDKDDddDDD',
  27: '....KDdDKDDDDDdD', 28: '....KDdDKDDDDDDd', 29: '....KDDDKDDDDDdD', 30: '....KDDDKNNNNNNN', 31: '....KDDDKNNNNNGG',
  32: '....KWKWKJJJJJJJ', 33: '.....K.KKJJJJJJJ', 34: '........KJJJJJJK', 35: '........KJJJJjJK', 36: '........KJJJJjK.',
  37: '........KjjjjjK.', 38: '.......KFFFFFFK.', 39: '......KFFFFFFFK.', 40: '......KfffffffK.', 41: '.......KKKKKKK..',
};
const WING = { 16: '.K..............', 17: '.KK.............', 18: '.KwK............', 19: '.KwwK...........', 20: '.KwwwK..........', 21: '.KwwwwK.........', 22: 'KwwwwwwK........', 23: 'KwKwwwww........', 24: 'KwKwwww.........', 25: 'Kw.Kwww.........', 26: 'K..Kww..........', 27: 'K...Kw..........', 28: '....K...........' };
const DEMONS = {
  ocaml: ['Typhon l\'Inféré', '#8a3cc8', '#5c2390', '#2e0f4f'], c: ['Segfault le Dévoreur', '#d8324a', '#9e1f35', '#5a1030'],
  python: ['Ouroboros l\'Indenté', '#3fa860', '#26703d', '#123a20'], algo: ['Kruskal le Glouton', '#e0702a', '#a44c18', '#4a1f08'],
  reseau: ['Paquet-Perdu', '#2aa8a0', '#1a706a', '#0a3532'], systeme: ['Zombie de fork', '#7a7a8a', '#505060', '#24242e'],
  ia: ['Surapprentissage', '#e0449a', '#a02a6c', '#4a0f30'], compil: ['Ambiguïtor', '#3a6ad8', '#24459a', '#101f4a'],
  archi: ['Débordement', '#d8a830', '#9a7418', '#4a3608'], logique: ['Le Tiers-Exclu', '#4a3ad8', '#2e2496', '#150f48'],
  calc: ['L\'Indécidable', '#3a3448', '#221e2c', '#0e0c14'], bdd: ['Jointure Cartésienne', '#a03ad8', '#6c2496', '#300f48'],
  genie: ['Dette Technique', '#b0103a', '#700a24', '#30040f'],
};

// formes : niveau d'apparition, nom, coiffure, couleurs (cheveux H/h/I, yeux, haut, aura a/b, éclairs)
const FORMS = [
  { L: 1, name: 'Forme de base', hair: 'mi', H: ['#3d2418', '#22130b', '#5e3a26'], Y: '#e6c26a', eye: '#2a1a12', shirt: ['#f1e6cf', '#c9b493', '#ff4fb0'] },
  { L: 3, name: 'Concentration', hair: 'mi', band: 1, H: ['#3d2418', '#22130b', '#5e3a26'], Y: '#e6c26a', eye: '#2a1a12', shirt: ['#f1e6cf', '#c9b493', '#ff4fb0'], aura: ['#b48cff', '#e9dcff'] },
  { L: 5, name: 'Éveil doré', hair: 'pic', H: ['#ffd23f', '#d89a12', '#fff4a8'], eye: '#1fb8a8', shirt: ['#3a2a8a', '#2a1d66', '#ff4fb0'], aura: ['#ffc21a', '#fff2a0'] },
  { L: 8, name: 'Éveil doré II', hair: 'pic', H: ['#ffd23f', '#d89a12', '#fff4a8'], eye: '#1fb8a8', shirt: ['#2a1d66', '#1a1048', '#ffcf33'], aura: ['#ffc21a', '#fff2a0'], bolt: '#bff6ff', big: 1 },
  { L: 11, name: 'Éveil doré III', hair: 'long', H: ['#ffd23f', '#d89a12', '#fff4a8'], eye: '#1fb8a8', shirt: ['#2a1d66', '#1a1048', '#ffcf33'], aura: ['#ffb000', '#fff2a0'], bolt: '#bff6ff', big: 1 },
  { L: 15, name: 'Forme écarlate', hair: 'pic', H: ['#ff4a5a', '#b81d3a', '#ffb0b8'], eye: '#ff4a5a', shirt: ['#3b0d2a', '#26081b', '#ffcf33'], aura: ['#ff2e63', '#ffc2cf'], bolt: '#ffe3ea' },
  { L: 20, name: 'Forme néon', hair: 'long', H: ['#ff4fb0', '#b0207a', '#ffc4ea'], eye: '#2de2ff', shirt: ['#1a0638', '#100322', '#2de2ff'], aura: ['#ff4fb0', '#2de2ff'], bolt: '#2de2ff', big: 1 },
  { L: 26, name: 'Forme ultime', hair: 'pic', H: ['#e9f4ff', '#9fb6d8', '#ffffff'], eye: '#8a5cff', shirt: ['#141436', '#0b0b24', '#ffcf33'], aura: ['#7ad7ff', '#ffffff'], bolt: '#ffffff', big: 1 },
];
const W = 40, H = 58, OX = 4, OY = 14;        // grille complète, marge pour l'aura
const SKIN = { K: '#241626', S: '#e2b088', s: '#bf8a62', P: '#e48a74', W: '#fff6ea', R: '#6e3326', G: '#ffcf33', D: '#ff4fb0', d: '#b0207a', N: '#5a3420', J: '#36405e', j: '#262e48', F: '#7a5234', f: '#4e321e' };

const formOf = L => { let i = 0; FORMS.forEach((f, j) => { if (f.L <= L) i = j; }); return i; };
const mirror = r => r + [...r].reverse().join('');
// petit générateur pseudo-aléatoire, pour que chaque image d'animation soit stable
const rnd = seed => () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

// pose des lignes (demi-lignes recopiées en miroir, ou lignes complètes de 32) ; « b » et « c » ne se posent que sur le vide
function layer(ch, rows, shiftY = 0) {
  Object.entries(rows).forEach(([y, half]) => [...(half.length === 32 ? half : mirror(half))].forEach((c, x) => {
    const Y = +y + OY + shiftY, X = x + OX;
    if (c === '.' || Y < 0 || Y >= H || ('bc'.includes(c) && ch[Y][X])) return;
    ch[Y][X] = c;
  }));
}
// contour noir automatique autour des pixels de certains types
function outline(ch, kinds) {
  const edge = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!ch[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => kinds.includes((ch[y + dy] || [])[x + dx] || '.'))) edge.push([x, y]);
  edge.forEach(([x, y]) => { ch[y][x] = 'K'; });
}
// respiration : la tête (lignes 0 à 21 du sprite) descend d'un pixel
function breathe(ch) {
  const chin = ch[OY + 21];
  for (let y = OY + 21; y > 0; y--) ch[y] = ch[y - 1];
  ch[0] = Array(W).fill(null);
  ch[OY + 22] = ch[OY + 22].map((c, x) => chin[x] || c);
}
// aura en flammes : on s'éloigne moins vite vers le haut, d'où des langues qui montent
function aura(g, col, big, seed, frame, bolt) {
  const r = rnd(seed + (frame % 4) * 131 + 7);
  const tip = Array.from({ length: W }, () => r() < .3 ? 2 + r() * (3 + 2 * big) : r() * .8);
  const out = g.map(row => row.slice()), R1 = 1.2, R2 = 2.4 + big * .8;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x]) continue;
    let d = 9;
    for (let dy = -4; dy <= 14; dy++) for (let dx = -4; dx <= 4; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy < 0 || yy >= H || xx < 0 || xx >= W || !g[yy][xx]) continue;
      const k = Math.max(Math.abs(dx) * (dy > 0 ? 1 + dy / 6 : 1), dy > 0 ? dy * .6 - tip[x] : -dy * 1.3);
      if (k < d) d = k;
    }
    if (d <= R1) out[y][x] = col[0] + 'dd';
    else if (d <= R2) out[y][x] = col[0] + '70';
  }
  for (let i = 0; i < 5 + 6 * big; i++) {                  // étincelles qui montent
    const x = Math.floor(r() * W), y = Math.floor(r() * (H - 12));
    if (!out[y][x]) out[y][x] = col[1];
  }
  if (bolt && frame % 4 < 2) {                              // éclair en zigzag
    let x = r() < .5 ? 3 + Math.floor(r() * 6) : W - 4 - Math.floor(r() * 6), y = 8 + Math.floor(r() * 14);
    for (let n = 0; n < 10; n++) { if (y >= 0 && y < H && x >= 0 && x < W) out[y][x] = bolt; y++; if (n % 3 === 2) x += r() < .5 ? -1 : 1; }
  }
  return out;
}

// grille de couleurs (null = transparent) de l'avatar pour une forme, une image d'animation, une aura et une tenue
// power : undefined = aura de la forme, 0 = sans aura, 1 ou 2 = aura forcée (combo en cours)
function grid(fi, frame = 0, power, outfit) {
  const f = FORMS[fi], o = OUTFITS[outfit === undefined ? AG.avatar.outfit : outfit];
  const shirt = o ? o.shirt : f.shirt;
  const pal = Object.assign({}, SKIN, {
    H: f.H[0], h: f.H[1], I: f.H[2], B: f.H[1], M: f.H[1], m: f.H[1], b: f.H[1], Y: f.Y || f.H[2], E: f.eye, T: shirt[0], t: shirt[1], C: shirt[2],
    X: o ? o.X[0] : '#fff', x: o ? o.X[1] : '#ccc', c: o ? o.X[0] : '#000', g: '#141428', O: '#ffcf33',
  });
  const ch = Array.from({ length: H }, () => Array(W).fill(null));
  if (o && o.acc === 'cape') layer(ch, ACC.cape);
  layer(ch, BASE); layer(ch, HAIR[f.hair]); if (f.band) layer(ch, BAND);
  if (frame % 26 === 25) {                                     // clignement des yeux
    ch[OY + 12] = ch[OY + 12].map(c => 'WE'.includes(c) ? 'K' : c);
    ch[OY + 13] = ch[OY + 13].map(c => 'WE'.includes(c) ? 'S' : c);
    ch[OY + 14] = ch[OY + 14].map(c => 'WE'.includes(c) ? 'S' : c);
  }
  if (o && o.acc !== 'cape') layer(ch, ACC[o.acc]);
  if (frame % 12 >= 6) breathe(ch);
  outline(ch, 'HhIYbc');
  const g = ch.map(row => row.map(c => c && pal[c]));
  const col = power ? (f.aura || FORMS[2].aura) : power === 0 ? null : f.aura;
  return col ? aura(g, col, (f.big || power > 1) ? 1 : 0, fi * 977, frame, f.bolt) : g;
}

// grille d'un démon : ailes qui battent, respiration, yeux qui brillent, aura sombre
function demonGrid(id, frame = 0) {
  const [, D, d, w] = DEMONS[id] || DEMONS.c;
  const pal = { K: '#1a0a14', D, d, w, H: '#f3e3c3', Y: frame % 8 < 4 ? '#ffe14d' : '#fff7b0', k: '#1a0010', W: '#ffffff', N: '#2a0a1a', G: '#ffcf33', J: '#2b1030', j: '#1c0820', F: '#1a0a12', f: '#0e0509' };
  const ch = Array.from({ length: H }, () => Array(W).fill(null));
  layer(ch, DEMON);
  // ailes dessinées derrière le corps, relevées une image sur deux
  const up = frame % 6 >= 3 ? -2 : 0;
  Object.entries(WING).forEach(([y, half]) => [...mirror(half)].forEach((c, x) => {
    const Y = +y + OY + up, X = x + OX;
    if (c !== '.' && Y >= 0 && Y < H && !ch[Y][X]) ch[Y][X] = c;
  }));
  if (frame % 12 >= 6) breathe(ch);
  const g = ch.map(row => row.map(c => c && pal[c]));
  return aura(g, [d, D], 0, 4242, frame, null);
}

// dessin sur un canvas ; crop = [x, y, largeur, hauteur] dans la grille
function draw(cv, fi, frame, opt = {}) {
  const [cx, cy, cw, ch] = opt.crop || [0, 0, W, H], s = opt.scale || 4;
  cv.width = cw * s; cv.height = ch * s;
  const c = cv.getContext('2d'), g = opt.demon ? demonGrid(opt.demon, frame) : grid(fi, frame, opt.power, opt.outfit);
  c.clearRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    let col = g[y + cy] && g[y + cy][x + cx]; if (!col) continue;
    if (opt.locked) col = '#2a1d44';
    c.fillStyle = col; c.fillRect(x * s, y * s, s, s);
  }
}

// les canvas class="ava" se dessinent seuls : data-form, data-opt (JSON), data-anim pour l'animation (respiration, clignement, aura)
let tick = 0;
const optOf = cv => JSON.parse(cv.dataset.opt || '{}');
function paint(root = document) {
  root.querySelectorAll('canvas.ava:not([data-done])').forEach(cv => { draw(cv, +cv.dataset.form, 'anim' in cv.dataset ? tick : 0, optOf(cv)); cv.dataset.done = 1; });
}
if (typeof document !== 'undefined') setInterval(() => {
  paint();
  if (document.hidden || document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  tick++;
  document.querySelectorAll('canvas.ava[data-anim]').forEach(cv => draw(cv, +cv.dataset.form, tick, optOf(cv)));
}, 160);
// balise prête à insérer
const tag = (fi, opt = {}, anim, label) => `<canvas class="ava" data-form="${fi}" data-opt='${JSON.stringify(opt).replace(/'/g, '&#39;')}' ${anim ? 'data-anim' : ''} role="img" aria-label="${label || (opt.demon ? 'Démon : ' + DEMONS[opt.demon][0] : 'Avatar : ' + FORMS[fi].name)}"></canvas>`;

AG.avatar = { FORMS, OUTFITS, DEMONS, W, H, formOf, grid, demonGrid, draw, paint, tag, outfit: null, HUD: [2, 6, 36, 52] };
}
