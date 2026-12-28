/* Exercices interactifs, 4/6 : traces d'exécution (tirées au hasard) et preuves guidées. */
{
const AG = window.AG, F = AG.fill, G = AG.fillGen, R = AG.R;
// case à trou : ⟪valeur§leurres⟫ ; les leurres sont des valeurs proches ou prises ailleurs dans le tableau
const near = (v, extra = [], k = 4) => {
  const n = Number(v), c = Number.isFinite(n) ? [n - 1, n + 1, n - 2, n + 2, n * 2, n + 10, n - 10, Math.floor(n / 2)].map(String) : [];
  return R.shuffle([...new Set([...R.shuffle(extra.map(String)), ...c])].filter(x => x !== String(v) && x !== 'NaN')).slice(0, k);
};
const hole = (v, lures) => '⟪' + v + '§' + lures.join('§') + '⟫';
// rend un tableau dont certaines cases (choisies parmi « cand ») sont des trous
function holes(rows, cand, k, pool) {
  const pick = new Set(R.sample(cand, Math.min(k, cand.length)).map(([i, j]) => i + ',' + j));
  return rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, near(c, pool)) : String(c)));
}
const cells = (rows, from = 0, cols = null) => rows.flatMap((r, i) => i < from ? [] : r.map((_, j) => [i, j]).filter(([, j]) => cols ? cols.includes(j) : j > 0));
const trace = (q, head, rows, e) => ({ t: 'trace', q, head, rows, e });

/* ---------------- Traces d'exécution ---------------- */
G('algo', 'tr-pgcd', () => {
  let a = R.int(40, 300), b = R.int(12, 120); if (a < b) [a, b] = [b, a];
  const rows = []; let k = 0;
  while (b !== 0) { rows.push([k++, a, b, a % b]); [a, b] = [b, a % b]; }
  rows.push([k, a, b, '—']);
  if (rows.length < 3) return null;
  const pool = rows.flat().filter(x => typeof x === 'number');
  return trace('Complète la trace de l\'algorithme d\'Euclide.\n```\ndef pgcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a\n```',
    ['tour', 'a', 'b', 'a % b'], holes(rows, cells(rows, 1).filter(([i, j]) => rows[i][j] !== '—'), 5, pool),
    `À chaque tour, (a, b) devient (b, a mod b). Le reste décroît strictement : c'est le variant. Le PGCD est la dernière valeur non nulle, ${rows[rows.length - 1][1]}.`);
}, { n: 40 });

G('algo', 'tr-dicho', () => {
  const t = [...new Set(Array.from({ length: 12 }, () => R.int(1, 60)))].sort((x, y) => x - y).slice(0, 10);
  if (t.length < 8) return null;
  const x = Math.random() < .7 ? R.pick(t) : R.int(1, 60);
  const rows = []; let g = 0, d = t.length - 1, k = 0;
  while (g <= d) { const m = (g + d) >> 1; rows.push([k++, g, d, m, t[m]]); if (t[m] === x) break; if (t[m] < x) g = m + 1; else d = m - 1; }
  const found = rows.length && rows[rows.length - 1][4] === x;
  const pool = [...Array(t.length).keys()].concat(t);
  return trace(`Recherche dichotomique de x = ${x} dans t = [${t.join(', ')}] (indices à partir de 0). Complète la trace.\n` + '```\ng, d = 0, len(t) - 1\nwhile g <= d:\n    m = (g + d) // 2\n    if t[m] == x: return m\n    if t[m] < x: g = m + 1\n    else: d = m - 1\nreturn -1\n```',
    ['tour', 'g', 'd', 'm', 't[m]'], holes(rows, cells(rows, 0), Math.min(6, rows.length * 2), pool),
    `m est le milieu (arrondi en dessous) de [g, d]. Si t[m] < x on garde la moitié droite, sinon la gauche. ${found ? `On trouve x à l'indice ${rows[rows.length - 1][3]}` : 'L\'intervalle devient vide : x est absent, on rend −1'} après ${rows.length} tour${rows.length > 1 ? 's' : ''}.`);
}, { n: 40 });

G('algo', 'tr-tri', () => {
  const ins = Math.random() < .5, t = R.sample([...Array(40).keys()].map(x => x + 1), 6), rows = [];
  const a = t.slice();
  if (ins) for (let i = 1; i < a.length; i++) { const x = a[i]; let j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; rows.push(['i = ' + i, ...a]); }
  else for (let i = 0; i < a.length - 1; i++) { let m = i; for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; [a[i], a[m]] = [a[m], a[i]]; rows.push(['i = ' + i, ...a]); }
  const pool = t.map(String);
  const pick = new Set(R.sample(cells(rows, 0), 7).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, R.sample(pool.filter(x => x !== String(c)), 4)) : String(c)));
  return trace(`Tri par ${ins ? 'insertion' : 'sélection'} du tableau [${t.join(', ')}]. Complète le tableau après chaque tour de la boucle externe.`,
    ['après', 't[0]', 't[1]', 't[2]', 't[3]', 't[4]', 't[5]'], rr,
    ins ? 'Au tour i, on insère t[i] à sa place dans la partie gauche déjà triée t[0..i−1], en décalant vers la droite les éléments plus grands.'
        : 'Au tour i, on cherche le minimum de t[i..n−1] et on l\'échange avec t[i] : après le tour i, les i + 1 premières cases contiennent les plus petits éléments, triés.');
}, { n: 40 });

G('algo', 'tr-expo', () => {
  let x = R.int(2, 3), n = R.int(9, 22), r = 1; const x0 = x, n0 = n, rows = [];
  rows.push(['début', n, x, r]);
  while (n > 0) { if (n % 2) r *= x; x *= x; n = Math.floor(n / 2); rows.push(['tour ' + rows.length, n, x, r]); }
  const pool = rows.flatMap(r => r.slice(1));
  return trace(`Exponentiation rapide : calcul de ${x0}^${n0}. Complète la trace.\n` + '```\nr = 1\nwhile n > 0:\n    if n % 2 == 1: r = r * x\n    x = x * x\n    n = n // 2\n```',
    ['', 'n', 'x', 'r'], holes(rows, cells(rows, 1), 6, pool),
    `On lit n en binaire de droite à gauche : x prend les valeurs ${x0}, ${x0}², ${x0}⁴… et on multiplie r par x quand le bit courant vaut 1. Résultat : ${x0}^${n0} = ${r}, en ${rows.length - 1} tours, soit O(log n) multiplications.`);
}, { n: 40 });

G('algo', 'tr-hachage', () => {
  const m = 7, keys = R.sample([...Array(60).keys()].map(x => x + 3), 6), T = Array(m).fill(null), rows = [];
  for (const k of keys) { let h = k % m, c = h; while (T[c] !== null) c = (c + 1) % m; T[c] = k; rows.push([k, h, c]); }
  const pick = new Set(R.sample(cells(rows, 0), 6).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, R.sample([0, 1, 2, 3, 4, 5, 6].filter(x => x !== c), 4)) : String(c)));
  return trace(`On insère ${keys.join(', ')} dans une table de taille 7 avec h(k) = k mod 7 et sondage linéaire (si la case est prise, on essaie la suivante, modulo 7). Complète.`,
    ['clé k', 'h(k)', 'case finale'], rr,
    'On calcule k mod 7 ; si la case est occupée, on avance d\'une case (en revenant à 0 après 6) jusqu\'à une case libre. Les collisions forment des grappes, ce qui ralentit les recherches quand la table se remplit.');
}, { n: 40 });

G('algo', 'tr-lzw', () => {
  const s = Array.from({ length: R.int(7, 9) }, () => R.pick(['A', 'B'])).join('');
  const D = new Map([['A', 0], ['B', 1]]), rows = []; let w = '';
  for (const c of s) { if (D.has(w + c)) { w += c; continue; } rows.push([w + c, D.get(w), (w + c) + ' → ' + D.size]); D.set(w + c, D.size); w = c; }
  rows.push(['fin', D.get(w), '—']);
  const pool = [...Array(D.size).keys()];
  const pick = new Set(R.sample(cells(rows, 0).filter(([i, j]) => rows[i][j] !== '—' && j === 1), 4).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, R.sample(pool.filter(x => x !== c), 4)) : String(c)));
  return trace(`Compression LZW du mot ${s}, avec le dictionnaire initial A = 0, B = 1. Complète les codes émis.`,
    ['w + c lu (absent)', 'code émis (w)', 'ajout au dictionnaire'], rr,
    'On allonge le mot courant w tant que w + c est dans le dictionnaire. Sinon on émet le code de w, on ajoute w + c au dictionnaire avec le premier numéro libre, et on repart de c. À la fin on émet le code du dernier w.');
}, { n: 40 });

G('algo', 'tr-dijkstra', () => {
  const N = ['s', 'a', 'b', 'c', 'd'];
  const E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], R.pick([[1, 4], [2, 3]])].map(([i, j]) => [i, j, R.int(1, 9)]);
  const dist = [0, Infinity, Infinity, Infinity, Infinity], done = [], rows = [];
  for (let k = 0; k < 5; k++) {
    let u = -1; for (let i = 0; i < 5; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    done[u] = 1; for (const [i, j, w] of E) { if (i === u && dist[u] + w < dist[j]) dist[j] = dist[u] + w; if (j === u && dist[u] + w < dist[i]) dist[i] = dist[u] + w; }
    rows.push([k + 1, N[u], ...dist.map(x => x === Infinity ? '∞' : x)]);
  }
  const pool = rows.flatMap(r => r.slice(2)).filter(x => x !== '∞');
  const cand = cells(rows, 0).filter(([i, j]) => j >= 1 && rows[i][j] !== '∞' && !(j >= 2 && i > 0 && rows[i][j] === rows[i - 1][j]));
  const pick = new Set(R.sample(cand, 6).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, j === 1 ? N.filter(x => x !== c).slice(0, 4) : near(c, pool)) : String(c)));
  return trace(`Dijkstra depuis s sur le graphe non orienté aux arêtes : ${E.map(([i, j, w]) => `${N[i]}–${N[j]} (${w})`).join(', ')}. Complète le sommet fixé à chaque étape et les distances après relâchement.`,
    ['étape', 'fixé', 's', 'a', 'b', 'c', 'd'], rr,
    'À chaque étape on fixe le sommet non fixé de plus petite distance provisoire, puis on relâche ses arêtes : d(v) ← min(d(v), d(u) + w(u, v)). Une distance fixée ne change plus.');
}, { n: 40 });

G('logique', 'tr-afd', () => {
  const st = ['q0', 'q1', 'q2'], d = {}; st.forEach(q => ['a', 'b'].forEach(c => d[q + c] = R.pick(st)));
  const fin = R.pick(st), w = Array.from({ length: R.int(5, 7) }, () => R.pick(['a', 'b'])).join('');
  let q = 'q0'; const rows = [];
  [...w].forEach((c, i) => { q = d[q + c]; rows.push([i + 1, c, q]); });
  const pick = new Set(R.sample(rows.map((_, i) => [i, 2]), 4).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, st.filter(x => x !== c).concat(['bloqué'])) : String(c)));
  return trace(`Automate sur {a, b}, état initial q0, état final ${fin}. Transitions :\n` + '```\n      a    b\nq0 :  ' + d.q0a + '   ' + d.q0b + '\nq1 :  ' + d.q1a + '   ' + d.q1b + '\nq2 :  ' + d.q2a + '   ' + d.q2b + '\n```\n' + `Complète l'exécution sur le mot ${w}.`,
    ['lettre n°', 'lettre', 'état après'], rr,
    `On part de q0 et on suit une transition par lettre. L'état final atteint est ${q} : le mot est ${q === fin ? 'accepté' : 'refusé'} (état final ${fin}).`);
}, { n: 40 });

G('systeme', 'tr-tourniquet', () => {
  const P = ['A', 'B', 'C'], dur = P.map(() => R.int(1, 5)), Q = 2, rest = dur.slice(), file = [0, 1, 2], rows = []; let t = 0;
  while (file.length) { const p = file.shift(), u = Math.min(Q, rest[p]); rows.push([t + '–' + (t + u), P[p], rest[p] - u]); t += u; rest[p] -= u; if (rest[p] > 0) file.push(p); }
  const pick = new Set(R.sample(cells(rows, 0).filter(([i, j]) => j >= 1), Math.min(6, rows.length)).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, j === 1 ? P.filter(x => x !== c).concat(['aucun', 'ordonnanceur']) : R.sample([0, 1, 2, 3, 4].filter(x => x !== c), 4)) : String(c)));
  return trace(`Ordonnancement en tourniquet (round robin), quantum 2. Processus arrivés à t = 0 dans l'ordre A, B, C, de durées ${P.map((p, i) => p + ' = ' + dur[i]).join(', ')}. Complète.`,
    ['tranche', 'élu', 'reste à faire'], rr,
    `Chaque processus s'exécute au plus 2 unités puis retourne en fin de file s'il n'a pas fini. Tout est terminé à t = ${t}.`);
}, { n: 40 });

G('reseau', 'tr-tcp', () => {
  let cwnd = 1, ss = R.pick([8, 16]); const loss = R.int(5, 8), rows = [];
  for (let r = 1; r <= 10; r++) {
    rows.push([r, cwnd, ss]);
    if (r === loss) { ss = Math.max(2, Math.floor(cwnd / 2)); cwnd = 1; }
    else cwnd = cwnd < ss ? Math.min(cwnd * 2, ss) : cwnd + 1;
  }
  const pool = rows.flatMap(r => r.slice(1));
  return trace(`Contrôle de congestion TCP (version Tahoe) : démarrage lent jusqu'au seuil, puis +1 par aller-retour ; une perte est détectée à l'aller-retour ${loss} (seuil ← fenêtre / 2, fenêtre ← 1). Complète la fenêtre de congestion (en segments).`,
    ['aller-retour', 'fenêtre', 'seuil'], holes(rows, cells(rows, 1, [1, 2]), 6, pool),
    'Sous le seuil, la fenêtre double à chaque aller-retour (démarrage lent, plafonné au seuil) ; au-dessus, elle croît de 1 (évitement de congestion). Après une perte, le seuil passe à la moitié de la fenêtre et la fenêtre repart de 1.');
}, { n: 40 });

G('archi', 'tr-cache', () => {
  const adr = Array.from({ length: 8 }, () => R.int(0, 15)), C = Array(4).fill(null), rows = [];
  for (const a of adr) { const l = a % 4, hit = C[l] === a; rows.push([a, l, hit ? 'succès' : 'échec']); C[l] = a; }
  const pick = new Set(R.sample(cells(rows, 0), 7).map(([i, j]) => i + ',' + j));
  const rr = rows.map((r, i) => r.map((c, j) => pick.has(i + ',' + j) ? hole(c, j === 2 ? [c === 'succès' ? 'échec' : 'succès'] : R.sample([0, 1, 2, 3].filter(x => x !== c), 3)) : String(c)));
  return trace(`Cache à correspondance directe de 4 lignes (un mot par ligne), vide au départ : l'adresse a va dans la ligne a mod 4. Complète pour la suite d'accès ${adr.join(', ')}.`,
    ['adresse', 'ligne', 'résultat'], rr,
    'Un succès n\'a lieu que si la ligne contient déjà cette adresse précise. Deux adresses de même reste modulo 4 se chassent l\'une l\'autre (défauts de conflit), même si les autres lignes sont libres.');
}, { n: 40 });

G('ocaml', 'tr-ref', () => {
  const n = R.int(4, 6), k = R.int(2, 4), rows = []; let i = 0, s = 0;
  rows.push(['avant', i, s]);
  while (i < n) { s = s + k * i + 1; i++; rows.push(['tour ' + i, i, s]); }
  const pool = rows.flatMap(r => r.slice(1));
  return trace(`Complète les valeurs de !i et !s à la fin de chaque tour.\n` + '```\nlet i = ref 0 and s = ref 0 in\nwhile !i < ' + n + ' do\n  s := !s + ' + k + ' * !i + 1;\n  incr i\ndone\n```',
    ['', '!i', '!s'], holes(rows, cells(rows, 1), 6, pool),
    `À chaque tour, s reçoit ${k} × i + 1 avec la valeur de i **avant** incr. Valeur finale : !s = ${s}.`);
}, { n: 30 });

/* ---------------- Preuves guidées (déduction naturelle) ---------------- */
// les preuves en déduction naturelle sont des arbres interactifs : voir js/nd.js

}
