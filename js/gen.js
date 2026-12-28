/* Générateurs d'exercices (1/2) : outils, arbres, graphes, algorithmique, logique, automates, IA. */
{
const AG = window.AG, R = AG.R, { int, pick, shuffle, sample } = R;
const G = AG.G = {};

/* ---------- outils ---------- */
G.near = (n, extra = []) => shuffle([n + 1, n - 1, n + 2, n - 2, n + 3, n * 2, n - 3, n + 4]).filter(x => x >= 0).concat(extra);
G.nearAny = n => shuffle([n + 1, n - 1, n + 2, n - 2, n + 3, n - 3, n + 4, n * 2, -n]);
G.seq = a => a.join(', ');
G.swap2 = a => { const b = a.slice(), i = int(0, b.length - 2), j = int(i + 1, b.length - 1); [b[i], b[j]] = [b[j], b[i]]; return b; };
G.perturb = (a, k = 8) => { const out = []; for (let i = 0; i < k; i++) out.push(G.swap2(i % 3 === 2 ? G.swap2(a) : a)); return out; };
G.letters = n => 'ABCDEFGHIJKLMNOP'.slice(0, n).split('');
const fix = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', ',');
G.fix = fix;

/* ---------- arbres binaires ---------- */
// arbre = {v, l, r} ; conversion vers le format de rendu
G.toTree = (t, hl) => t ? { v: t.v, h: hl && hl.includes(t.v), c: (t.l || t.r) ? [G.toTree(t.l, hl), G.toTree(t.r, hl)] : [] } : null;
G.randTree = (n, labels) => {
  // arbre binaire aléatoire à n nœuds, étiquettes dans l'ordre du parcours en largeur
  if (n === 0) return null;
  const root = { v: null }; const free = [[root, 'l'], [root, 'r']]; const nodes = [root];
  for (let i = 1; i < n; i++) { const k = int(0, free.length - 1); const [p, s] = free.splice(k, 1)[0]; const c = { v: null }; p[s] = c; nodes.push(c); free.push([c, 'l'], [c, 'r']); }
  const bfs = G.bfsT(root); bfs.forEach((x, i) => x.v = labels[i]);
  return root;
};
G.bfsT = t => { const out = [], q = t ? [t] : []; while (q.length) { const x = q.shift(); out.push(x); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } return out; };
G.pre = t => t ? [t.v, ...G.pre(t.l), ...G.pre(t.r)] : [];
G.inf = t => t ? [...G.inf(t.l), t.v, ...G.inf(t.r)] : [];
G.post = t => t ? [...G.post(t.l), ...G.post(t.r), t.v] : [];
G.height = t => t ? 1 + Math.max(G.height(t.l), G.height(t.r)) : -1;
G.size = t => t ? 1 + G.size(t.l) + G.size(t.r) : 0;
G.leaves = t => !t ? 0 : (!t.l && !t.r ? 1 : G.leaves(t.l) + G.leaves(t.r));
G.bstIns = (t, v) => { if (!t) return { v }; if (v < t.v) t.l = G.bstIns(t.l, v); else t.r = G.bstIns(t.r, v); return t; };

AG.gen('algo', 'parcours', () => {
  const n = int(6, 9), t = G.randTree(n, G.letters(n));
  const P = { 'préfixe': G.pre(t), 'infixe': G.inf(t), 'postfixe': G.post(t), 'en largeur': G.bfsT(t).map(x => x.v) };
  const k = pick(Object.keys(P)), a = G.seq(P[k]);
  const others = Object.keys(P).filter(x => x !== k).map(x => G.seq(P[x]));
  return { q: `Quel est l'ordre de visite du parcours **${k}** de cet arbre ?`, s: { type: 'tree', root: G.toTree(t) }, a,
    w: [...others, G.seq(P[k].slice().reverse()), ...G.perturb(P[k]).map(G.seq)],
    e: `Préfixe : racine, gauche, droite. Infixe : gauche, racine, droite. Postfixe : gauche, droite, racine. Largeur : niveau par niveau.\nIci : ${a}.` };
});

AG.gen('algo', 'mesures', () => {
  const n = int(6, 11), t = G.randTree(n, Array.from({ length: n }, (_, i) => i + 1));
  const m = pick(['hauteur', 'nombre de feuilles', 'nombre de nœuds internes']);
  const v = m === 'hauteur' ? G.height(t) : m === 'nombre de feuilles' ? G.leaves(t) : n - G.leaves(t);
  return { q: `Quel est le **${m}** de cet arbre binaire (hauteur d'une feuille = 0) ?`, s: { type: 'tree', root: G.toTree(t) }, a: v, w: G.near(v, [n, n - 1]),
    e: `Hauteur ${G.height(t)}, ${G.leaves(t)} feuilles, ${n - G.leaves(t)} nœuds internes, ${n} nœuds.` };
});

AG.gen('algo', 'abr', () => {
  const n = int(6, 8), keys = sample(Array.from({ length: 30 }, (_, i) => i + 1), n);
  let t = null; for (const k of keys) t = G.bstIns(t, k);
  const kind = pick(['hauteur', 'préfixe', 'postfixe', 'feuilles']);
  let a, w;
  if (kind === 'hauteur') { a = G.height(t); w = G.near(a, [n - 1, Math.floor(Math.log2(n))]); }
  else if (kind === 'feuilles') { a = G.leaves(t); w = G.near(a); }
  else { const p = kind === 'préfixe' ? G.pre(t) : G.post(t); a = G.seq(p); w = [G.seq(G.inf(t)), G.seq(keys), G.seq(kind === 'préfixe' ? G.post(t) : G.pre(t)), ...G.perturb(p).map(G.seq)]; }
  const lab = { hauteur: 'Quelle est la hauteur de l\'ABR obtenu ?', 'préfixe': 'Quel est le parcours préfixe de l\'ABR obtenu ?', postfixe: 'Quel est le parcours postfixe de l\'ABR obtenu ?', feuilles: 'Combien de feuilles a l\'ABR obtenu ?' }[kind];
  return { q: `On insère successivement (aux feuilles) les clés ${G.seq(keys)} dans un ABR initialement vide. ${lab}`, a, w, e: 'Voici l\'ABR obtenu :', es: { type: 'tree', root: G.toTree(t) } };
});

const heapIns = (h, x) => { h.push(x); let i = h.length - 1; while (i > 0 && h[(i - 1) >> 1] > h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; i = p; } return h; };
const heapPop = h => { const r = h[0], x = h.pop(); if (h.length) { h[0] = x; let i = 0; for (;;) { const l = 2 * i + 1, rr = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (rr < h.length && h[rr] < h[m]) m = rr; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return r; };
const arrTree = (h, i = 0) => i < h.length ? { v: h[i], l: arrTree(h, 2 * i + 1), r: arrTree(h, 2 * i + 2) } : null;
AG.gen('algo', 'tas', () => {
  const keys = sample(Array.from({ length: 40 }, (_, i) => i + 1), int(6, 8));
  const h = []; keys.forEach(k => heapIns(h, k));
  if (Math.random() < .5) {
    const a = `[${G.seq(h)}]`;
    return { q: `On insère successivement ${G.seq(keys)} dans un tas min initialement vide (tableau indicé à partir de 0). Quel est le tableau obtenu ?`, a,
      w: [`[${G.seq(keys.slice().sort((x, y) => x - y))}]`, `[${G.seq(keys)}]`, ...G.perturb(h).map(x => `[${G.seq(x)}]`)], e: 'Chaque insertion se fait en fin de tableau puis remonte tant qu\'elle est plus petite que son parent.', es: { type: 'tree', root: G.toTree(arrTree(h)) } };
  }
  const h2 = h.slice(); heapPop(h2);
  return { q: `Voici un tas min. Quel est le tableau après une extraction du minimum ?`, s: [{ type: 'tree', root: G.toTree(arrTree(h)) }, { type: 'arr', v: h }], a: `[${G.seq(h2)}]`,
    w: [`[${G.seq(h.slice(1))}]`, ...G.perturb(h2).map(x => `[${G.seq(x)}]`)], e: 'On remplace la racine par le dernier élément puis on le fait descendre en l\'échangeant avec le plus petit de ses enfants.', es: { type: 'tree', root: G.toTree(arrTree(h2)) } };
});

/* ---------- tris ---------- */
AG.gen('algo', 'tri-trace', () => {
  const t = sample([2, 3, 5, 7, 8, 11, 13, 14, 17, 19, 21, 25], 7), k = int(2, 3);
  const algo = pick(['insertion', 'sélection']);
  const ins = (a, k) => { a = a.slice(); for (let i = 1; i <= k; i++) { const x = a[i]; let j = i; while (j > 0 && a[j - 1] > x) { a[j] = a[j - 1]; j--; } a[j] = x; } return a; };
  const sel = (a, k) => { a = a.slice(); for (let i = 0; i < k; i++) { let m = i; for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; [a[i], a[m]] = [a[m], a[i]]; } return a; };
  const good = algo === 'insertion' ? ins(t, k) : sel(t, k), other = algo === 'insertion' ? sel(t, k) : ins(t, k);
  return { q: `On trie le tableau [${G.seq(t)}] par ordre croissant avec le **tri par ${algo}**. Quel est le tableau après ${k} itérations de la boucle externe ?`, a: `[${G.seq(good)}]`,
    w: [`[${G.seq(other)}]`, `[${G.seq(algo === 'insertion' ? ins(t, k + 1) : sel(t, k + 1))}]`, `[${G.seq(algo === 'insertion' ? ins(t, k - 1) : sel(t, k - 1))}]`, `[${G.seq(t.slice().sort((a, b) => a - b))}]`, ...G.perturb(good).map(x => `[${G.seq(x)}]`)],
    e: algo === 'insertion' ? 'Insertion : à l\'itération i, on insère t[i] à sa place dans le préfixe trié t[0..i−1].' : 'Sélection : à l\'itération i, on échange t[i] avec le minimum de t[i..n−1].' };
});

AG.gen('algo', 'inversions', () => {
  const t = sample(Array.from({ length: 15 }, (_, i) => i + 1), 6); let c = 0;
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (t[i] > t[j]) c++;
  return { q: `Combien d'inversions (couples i < j avec t[i] > t[j]) contient [${G.seq(t)}] ?`, a: c, w: G.near(c, [15 - c]), e: `On compte, pour chaque élément, les plus petits situés à sa droite : total ${c}. Le tri fusion les compte en O(n log n).` };
});

/* ---------- programmation dynamique ---------- */
const lcs = (u, v) => { const L = Array.from({ length: u.length + 1 }, () => Array(v.length + 1).fill(0)); for (let i = 1; i <= u.length; i++) for (let j = 1; j <= v.length; j++) L[i][j] = u[i - 1] === v[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]); return L[u.length][v.length]; };
const lev = (u, v) => { const D = Array.from({ length: u.length + 1 }, (_, i) => Array.from({ length: v.length + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0)); for (let i = 1; i <= u.length; i++) for (let j = 1; j <= v.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (u[i - 1] === v[j - 1] ? 0 : 1)); return D[u.length][v.length]; };
const word = (n, al = 'ACGT') => Array.from({ length: n }, () => pick(al.split(''))).join('');
AG.gen('algo', 'plsc', () => { const u = word(int(5, 7)), v = word(int(5, 7)), a = lcs(u, v); return { q: `Quelle est la longueur d'une plus longue sous-suite commune de \`${u}\` et \`${v}\` ?`, a, w: G.near(a), e: 'L(i, j) = L(i−1, j−1) + 1 si u_i = v_j, sinon max(L(i−1, j), L(i, j−1)).' }; });
AG.gen('algo', 'levenshtein', () => { const pairs = [['chat', 'chien'], ['niche', 'chiens'], ['algo', 'logo'], ['graphe', 'girafe'], ['arbre', 'barre'], ['pile', 'file'], ['calcul', 'cumul'], ['tas', 'stat'], ['noeud', 'nuage'], ['lexeme', 'lemme'], ['agreg', 'regal'], ['ocaml', 'camel']]; const [u, v] = Math.random() < .5 ? pick(pairs) : [word(5, 'ab'), word(6, 'ab')]; const a = lev(u, v); return { q: `Quelle est la distance d'édition (Levenshtein) entre \`${u}\` et \`${v}\` ?`, a, w: G.near(a, [Math.abs(u.length - v.length)]), e: 'Opérations de coût 1 : insertion, suppression, substitution. d(i, j) = min(d(i−1, j) + 1, d(i, j−1) + 1, d(i−1, j−1) + [u_i ≠ v_j]).' }; });
AG.gen('algo', 'sacados', () => {
  const objs = Array.from({ length: 4 }, (_, i) => ({ n: 'o' + (i + 1), w: int(2, 6), v: int(3, 12) })); const W = int(7, 11);
  let best = 0, greedy = 0, cap = W;
  for (let m = 0; m < 16; m++) { let w = 0, v = 0; objs.forEach((o, i) => { if (m >> i & 1) { w += o.w; v += o.v; } }); if (w <= W) best = Math.max(best, v); }
  objs.slice().sort((a, b) => b.v / b.w - a.v / a.w).forEach(o => { if (o.w <= cap) { cap -= o.w; greedy += o.v; } });
  return { q: `Sac à dos 0/1 de capacité ${W}. Quelle est la valeur maximale emportée ?`, s: { type: 'table', head: ['objet', 'poids', 'valeur'], rows: objs.map(o => [o.n, o.w, o.v]) }, a: best, w: [greedy, ...G.near(best), objs.reduce((a, o) => a + o.v, 0)], e: `Optimum : ${best}. L'algorithme glouton par rapport valeur/poids donne ${greedy}${greedy === best ? ' ici, mais il n\'est pas optimal en général' : ', ce qui montre qu\'il n\'est pas optimal'}.` };
});
AG.gen('algo', 'activites', () => {
  const acts = Array.from({ length: 7 }, (_, i) => { const d = int(0, 12); return { n: 'a' + (i + 1), d, f: d + int(1, 5) }; });
  let c = 0, end = -1; acts.slice().sort((a, b) => a.f - b.f).forEach(a => { if (a.d >= end) { c++; end = a.f; } });
  return { q: 'Combien d\'activités deux à deux compatibles peut-on sélectionner au maximum (une activité [d, f[ peut commencer quand la précédente finit) ?', s: { type: 'table', head: ['activité', 'début', 'fin'], rows: acts.map(a => [a.n, a.d, a.f]) }, a: c, w: G.near(c, [7]), e: 'Glouton optimal : trier par date de fin et prendre chaque activité compatible avec la dernière choisie.' };
});
AG.gen('algo', 'huffman', () => {
  const L = G.letters(int(4, 6)), f = L.map(() => int(1, 20)); const tot = f.reduce((a, b) => a + b, 0);
  const h = f.slice().sort((a, b) => a - b); let cost = 0; while (h.length > 1) { const s = h.shift() + h.shift(); cost += s; h.push(s); h.sort((a, b) => a - b); }
  const fixed = Math.ceil(Math.log2(L.length)) * tot;
  return { q: 'Combien de bits au total occupe le texte codé par un code de Huffman optimal pour ces fréquences ?', s: { type: 'table', head: ['lettre', ...L], rows: [['occurrences', ...f]] }, a: cost, w: [fixed, ...G.near(cost), tot], e: `Le coût total est la somme des poids des nœuds internes créés par les fusions : ${cost}. Un code de longueur fixe coûterait ${fixed}.` };
});

/* ---------- graphes ---------- */
// sommets sur un réseau triangulaire (planaire) : rangées décalées
G.lattice = n => { const cols = 3, P = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; P.push({ x: c + (r % 2) * .5, y: r }); } return P; };
G.randGraph = (n, extra = 2, weighted = false) => {
  const P = G.lattice(n), ids = G.letters(n);
  const cand = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = Math.abs(P[i].x - P[j].x), dy = Math.abs(P[i].y - P[j].y); if ((dy === 0 && dx === 1) || (dy === 1 && dx === .5)) cand.push([i, j]); }
  // arbre couvrant aléatoire puis arêtes en plus
  const comp = ids.map((_, i) => i), find = x => comp[x] === x ? x : (comp[x] = find(comp[x]));
  const E = []; for (const [i, j] of shuffle(cand)) { if (find(i) !== find(j)) { comp[find(i)] = find(j); E.push([i, j]); } }
  const rest = shuffle(cand.filter(c => !E.some(e => e[0] === c[0] && e[1] === c[1]))).slice(0, extra); E.push(...rest);
  const ws = shuffle(Array.from({ length: 20 }, (_, i) => i + 1));
  return { ids, nodes: ids.map((id, i) => ({ id, x: P[i].x, y: P[i].y })), E: E.map(([i, j], k) => [ids[i], ids[j], weighted ? ws[k] : null]) };
};
G.adj = (ids, E, dir) => { const A = {}; ids.forEach(i => A[i] = []); E.forEach(([a, b, w]) => { A[a].push([b, w]); if (!dir) A[b].push([a, w]); }); for (const k in A) A[k].sort((x, y) => x[0] < y[0] ? -1 : 1); return A; };
G.bfs = (A, s) => { const seen = new Set([s]), q = [s], o = []; while (q.length) { const x = q.shift(); o.push(x); for (const [y] of A[x]) if (!seen.has(y)) { seen.add(y); q.push(y); } } return o; };
G.dfs = (A, s) => { const seen = new Set(), o = []; const go = x => { seen.add(x); o.push(x); for (const [y] of A[x]) if (!seen.has(y)) go(y); }; go(s); return o; };
const gs = (g, dir) => ({ type: 'graph', dir, nodes: g.nodes, edges: g.E });

AG.gen('algo', 'bfs-dfs', () => {
  const n = int(6, 8), g = G.randGraph(n, int(2, 4)), A = G.adj(g.ids, g.E, false);
  const B = G.bfs(A, 'A'), D = G.dfs(A, 'A'), isB = Math.random() < .5, good = isB ? B : D;
  const Arev = {}; for (const k in A) Arev[k] = A[k].slice().reverse();
  return { q: `Dans quel ordre le parcours **${isB ? 'en largeur' : 'en profondeur (récursif)'}** depuis A visite-t-il les sommets ? Les voisins sont examinés par ordre alphabétique.`, s: gs(g, false), a: G.seq(good),
    w: [G.seq(isB ? D : B), G.seq(isB ? G.bfs(Arev, 'A') : G.dfs(Arev, 'A')), G.seq(['A', ...g.ids.slice(1)]), ...G.perturb(good.slice(1)).map(x => G.seq(['A', ...x]))],
    e: isB ? 'Largeur : on utilise une file ; on marque un sommet quand on l\'enfile.' : 'Profondeur : on descend dans le premier voisin non visité avant de revenir.' };
});

G.dijkstra = (A, s) => { const d = {}; for (const k in A) d[k] = Infinity; d[s] = 0; const done = new Set(), order = []; for (;;) { let u = null; for (const k in d) if (!done.has(k) && d[k] < Infinity && (u === null || d[k] < d[u])) u = k; if (u === null) break; done.add(u); order.push(u); for (const [v, w] of A[u]) if (d[u] + w < d[v]) d[v] = d[u] + w; } return { d, order }; };
AG.gen('algo', 'dijkstra', () => {
  const n = int(6, 7), g = G.randGraph(n, 3, true); g.E.forEach(e => e[2] = int(1, 9));
  const A = G.adj(g.ids, g.E, false), { d, order } = G.dijkstra(A, 'A');
  if (Math.random() < .55) {
    const tgt = pick(g.ids.slice(2)), a = d[tgt];
    const direct = g.E.find(e => (e[0] === 'A' && e[1] === tgt) || (e[1] === 'A' && e[0] === tgt));
    return { q: `Quelle est la distance du plus court chemin de A à ${tgt} ?`, s: gs(g, false), a, w: [...(direct ? [direct[2]] : []), ...G.near(a)], e: `Distances depuis A : ${g.ids.map(k => k + ' = ' + d[k]).join(', ')}.` };
  }
  return { q: 'Dans quel ordre l\'algorithme de Dijkstra depuis A fixe-t-il définitivement les sommets ?', s: gs(g, false), a: G.seq(order), w: [G.seq(G.bfs(A, 'A')), G.seq(g.ids), ...G.perturb(order.slice(1)).map(x => G.seq(['A', ...x]))], e: `Par distance croissante : ${g.ids.map(k => k + ' = ' + d[k]).join(', ')}.` };
});

AG.gen('algo', 'kruskal', () => {
  const g = G.randGraph(int(6, 7), 4, true), comp = {}; g.ids.forEach(i => comp[i] = i); const find = x => comp[x] === x ? x : (comp[x] = find(comp[x]));
  let tot = 0; const used = []; g.E.slice().sort((a, b) => a[2] - b[2]).forEach(([a, b, w]) => { if (find(a) !== find(b)) { comp[find(a)] = find(b); tot += w; used.push(w); } });
  const smallest = g.E.map(e => e[2]).sort((a, b) => a - b).slice(0, g.ids.length - 1).reduce((a, b) => a + b, 0);
  return { q: 'Quel est le poids d\'un arbre couvrant de poids minimal de ce graphe ?', s: gs(g, false), a: tot, w: [smallest, ...G.near(tot), tot + int(3, 6)], e: `Kruskal ajoute les arêtes par poids croissant si elles ne créent pas de cycle : ${used.join(' + ')} = ${tot}.` };
});

G.randDAG = n => { const g = G.randGraph(n, int(2, 4)); const ord = shuffle(g.ids), r = {}; ord.forEach((x, i) => r[x] = i); g.E = g.E.map(([a, b]) => r[a] < r[b] ? [a, b, null] : [b, a, null]); return g; };
const isTopo = (o, E) => { const p = {}; o.forEach((x, i) => p[x] = i); return E.every(([a, b]) => p[a] < p[b]); };
AG.gen('algo', 'topo', () => {
  const g = G.randDAG(int(6, 7));
  const indeg = {}; g.ids.forEach(i => indeg[i] = 0); g.E.forEach(([, b]) => indeg[b]++);
  const o = [], q = g.ids.filter(i => !indeg[i]); while (q.length) { const x = q.splice(int(0, q.length - 1), 1)[0]; o.push(x); g.E.filter(e => e[0] === x).forEach(([, b]) => { if (!--indeg[b]) q.push(b); }); }
  const bad = []; for (let t = 0; t < 200 && bad.length < 8; t++) { const p = Math.random() < .6 ? G.swap2(o) : shuffle(o); if (!isTopo(p, g.E)) bad.push(G.seq(p)); }
  return { q: 'Lequel de ces ordres est un tri topologique de ce graphe ?', s: gs(g, true), a: G.seq(o), w: bad, e: 'Chaque arc u → v doit aller de gauche à droite dans l\'ordre. On l\'obtient en retirant les sommets sans prédécesseur, ou par dates de fin décroissantes d\'un parcours en profondeur.' };
});

AG.gen('algo', 'cfc', () => {
  const g = G.randGraph(int(6, 7), int(3, 5)); g.E = g.E.map(([a, b]) => Math.random() < .5 ? [a, b, null] : [b, a, null]);
  const A = G.adj(g.ids, g.E, true), reach = {}; g.ids.forEach(i => reach[i] = new Set(G.dfs(A, i)));
  const seen = new Set(); let c = 0; const comps = []; g.ids.forEach(i => { if (seen.has(i)) return; c++; const cc = g.ids.filter(j => reach[i].has(j) && reach[j].has(i)); cc.forEach(j => seen.add(j)); comps.push('{' + cc.join(', ') + '}'); });
  return { q: 'Combien de composantes fortement connexes a ce graphe orienté ?', s: gs(g, true), a: c, w: [1, 2, 3, 4, 5, 6, 7].filter(x => x !== c), e: `Composantes : ${comps.join(' ')}.` };
});

AG.gen('algo', 'couplage', () => {
  const nl = int(3, 4), nr = int(3, 4), Ls = Array.from({ length: nl }, (_, i) => 'L' + (i + 1)), Rs = Array.from({ length: nr }, (_, i) => 'R' + (i + 1));
  const E = []; Ls.forEach(l => sample(Rs, int(1, 2)).forEach(r => E.push([l, r, null])));
  let best = 0; const go = (i, used, k) => { if (i === nl) { best = Math.max(best, k); return; } go(i + 1, used, k); E.filter(e => e[0] === Ls[i] && !used.has(e[1])).forEach(e => { used.add(e[1]); go(i + 1, used, k + 1); used.delete(e[1]); }); }; go(0, new Set(), 0);
  const nodes = [...Ls.map((id, i) => ({ id, x: 0, y: i })), ...Rs.map((id, i) => ({ id, x: 2, y: i }))];
  return { q: 'Quelle est la taille d\'un couplage maximum de ce graphe biparti ?', s: { type: 'graph', nodes, edges: E, sx: 90, sy: 60 }, a: best, w: [0, 1, 2, 3, 4, 5].filter(x => x !== best), e: `Taille maximum : ${best}. On l\'obtient en cherchant des chemins augmentants tant qu\'il en existe (théorème de Berge).` };
});

/* ---------- logique propositionnelle ---------- */
const OPS = { and: '∧', or: '∨', imp: '→', xor: '⊕', eq: '↔' };
G.randF = (d, vars) => { if (d === 0 || Math.random() < .2) return Math.random() < .25 ? { op: 'not', a: { op: 'var', v: pick(vars) } } : { op: 'var', v: pick(vars) }; if (Math.random() < .15) return { op: 'not', a: G.randF(d - 1, vars) }; return { op: pick(['and', 'or', 'imp', 'and', 'or', 'xor', 'eq']), a: G.randF(d - 1, vars), b: G.randF(d - 1, vars) }; };
G.showF = (f, top = true) => f.op === 'var' ? f.v : f.op === 'not' ? '¬' + G.showF(f.a, false) : (top ? '' : '(') + G.showF(f.a, false) + ' ' + OPS[f.op] + ' ' + G.showF(f.b, false) + (top ? '' : ')');
G.evalF = (f, v) => { switch (f.op) { case 'var': return v[f.v]; case 'not': return !G.evalF(f.a, v); case 'and': return G.evalF(f.a, v) && G.evalF(f.b, v); case 'or': return G.evalF(f.a, v) || G.evalF(f.b, v); case 'imp': return !G.evalF(f.a, v) || G.evalF(f.b, v); case 'xor': return G.evalF(f.a, v) !== G.evalF(f.b, v); case 'eq': return G.evalF(f.a, v) === G.evalF(f.b, v); } };
G.treeF = f => f.op === 'var' ? { v: f.v, c: [] } : f.op === 'not' ? { v: '¬', c: [G.treeF(f.a)] } : { v: OPS[f.op], c: [G.treeF(f.a), G.treeF(f.b)] };
G.vals = vars => Array.from({ length: 1 << vars.length }, (_, m) => Object.fromEntries(vars.map((x, i) => [x, !!(m >> (vars.length - 1 - i) & 1)])));
const showV = v => Object.entries(v).map(([k, b]) => `${k} = ${b ? 1 : 0}`).join(', ');
const vars3 = ['p', 'q', 'r'];
const usesAll = (f, vs) => vs.every(x => G.showF(f).includes(x));

AG.gen('logique', 'modeles', () => {
  let f; do f = G.randF(3, vars3); while (!usesAll(f, vars3));
  const m = G.vals(vars3).filter(v => G.evalF(f, v)).length;
  return { q: `Combien de modèles (sur les variables p, q, r) a la formule \`${G.showF(f)}\` ?`, s: { type: 'tree', root: G.treeF(f) }, a: m, w: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== m), e: `Table de vérité :\n${G.vals(vars3).map(v => showV(v) + ' → ' + (G.evalF(f, v) ? 1 : 0)).join('\n')}` };
});
AG.gen('logique', 'valuation', () => {
  let f, M, N; do { f = G.randF(3, vars3); M = G.vals(vars3).filter(v => G.evalF(f, v)); N = G.vals(vars3).filter(v => !G.evalF(f, v)); } while (!usesAll(f, vars3) || M.length < 1 || N.length < 5);
  const inv = Math.random() < .4 && M.length >= 5 && N.length >= 1;
  return inv ? { q: `Laquelle de ces valuations **ne satisfait pas** \`${G.showF(f)}\` ?`, a: showV(pick(N)), w: sample(M, 5).map(showV), e: 'On évalue la formule de bas en haut sur chaque valuation.' }
    : { q: `Laquelle de ces valuations est un **modèle** de \`${G.showF(f)}\` ?`, a: showV(pick(M)), w: sample(N, 5).map(showV), e: `Modèles : ${M.map(v => '(' + showV(v) + ')').join(' ; ')}.` };
});
AG.gen('logique', 'taille', () => {
  let f; do f = G.randF(3, vars3); while (G.showF(f).length < 9);
  const size = x => x.op === 'var' ? 1 : x.op === 'not' ? 1 + size(x.a) : 1 + size(x.a) + size(x.b);
  const h = x => x.op === 'var' ? 0 : x.op === 'not' ? 1 + h(x.a) : 1 + Math.max(h(x.a), h(x.b));
  const isH = Math.random() < .5, a = isH ? h(f) : size(f);
  return { q: `Quelle est la **${isH ? 'hauteur' : 'taille (nombre de nœuds)'}** de la formule \`${G.showF(f)}\` (une variable a ${isH ? 'hauteur 0' : 'taille 1'}) ?`, a, w: G.near(a, [isH ? size(f) : h(f)]), e: `Taille ${size(f)}, hauteur ${h(f)}.`, es: { type: 'tree', root: G.treeF(f) } };
});
AG.gen('logique', 'classe-formule', () => {
  let f, m; do { f = G.randF(3, ['p', 'q']); m = G.vals(['p', 'q']).filter(v => G.evalF(f, v)).length; } while (!usesAll(f, ['p', 'q']));
  const cls = m === 4 ? 'Une tautologie' : m === 0 ? 'Insatisfiable (une antilogie)' : 'Satisfiable mais pas une tautologie';
  const all = ['Une tautologie', 'Insatisfiable (une antilogie)', 'Satisfiable mais pas une tautologie', 'Ni satisfiable ni insatisfiable', 'Une tautologie et insatisfiable', 'Indécidable'];
  return { q: `La formule \`${G.showF(f)}\` est :`, a: cls, w: all, e: `Elle a ${m} modèle${m > 1 ? 's' : ''} sur 4 valuations de (p, q).` };
});

/* ---------- automates ---------- */
const POS3 = [{ x: 0, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 1 }], POS4 = [{ x: 0, y: 0 }, { x: 1.4, y: 0 }, { x: 1.4, y: 1.2 }, { x: 0, y: 1.2 }];
G.randDFA = n => { const st = Array.from({ length: n }, (_, i) => 'q' + i), d = {}; st.forEach(s => d[s] = { a: pick(st), b: pick(st) }); const fin = sample(st, int(1, n - 1)); return { st, d, fin }; };
G.runDFA = (A, w) => { let s = 'q0'; for (const c of w) s = A.d[s][c]; return A.fin.includes(s); };
G.dfaSchema = A => { const P = A.st.length === 3 ? POS3 : POS4; return { type: 'auto', sx: 120, sy: 110, states: A.st.map((s, i) => ({ id: s, x: P[i].x, y: P[i].y, i: s === 'q0', f: A.fin.includes(s) })), tr: A.st.flatMap(s => ['a', 'b'].map(c => [s, A.d[s][c], c])) }; };
const rw = (n, al = 'ab') => Array.from({ length: n }, () => pick(al.split(''))).join('');
const showW = w => w === '' ? 'ε' : w;
AG.gen('logique', 'afd-mot', () => {
  for (let t = 0; t < 50; t++) {
    const A = G.randDFA(int(3, 4)); const ws = [...new Set(Array.from({ length: 40 }, () => rw(int(1, 5))))];
    const acc = ws.filter(w => G.runDFA(A, w)), rej = ws.filter(w => !G.runDFA(A, w));
    if (acc.length >= 5 && rej.length >= 5) {
      const inv = Math.random() < .4;
      return inv ? { q: 'Lequel de ces mots est **refusé** par cet automate ?', s: G.dfaSchema(A), a: pick(rej), w: sample(acc, 5), e: 'On suit l\'unique chemin depuis q0 ; le mot est accepté si l\'état d\'arrivée est final (double cercle).' }
        : { q: 'Lequel de ces mots est **accepté** par cet automate ?', s: G.dfaSchema(A), a: pick(acc), w: sample(rej, 5), e: 'On suit l\'unique chemin depuis q0 ; le mot est accepté si l\'état d\'arrivée est final (double cercle).' };
    }
  }
});
AG.gen('logique', 'determinisation', () => {
  const st = ['q0', 'q1', 'q2'], tr = [];
  st.forEach(s => ['a', 'b'].forEach(c => sample(st, int(0, 2)).forEach(t => tr.push([s, t, c]))));
  const fin = [pick(['q1', 'q2'])];
  const key = S => '{' + [...S].sort().join(',') + '}';
  const seen = new Map([[key(['q0']), ['q0']]]), q = [['q0']];
  while (q.length) { const S = q.shift(); for (const c of ['a', 'b']) { const T = [...new Set(tr.filter(t => S.includes(t[0]) && t[2] === c).map(t => t[1]))]; const k = key(T); if (!seen.has(k)) { seen.set(k, T); q.push(T); } } }
  const n = seen.size;
  return { q: 'Combien d\'états accessibles a l\'automate déterminisé par la construction des sous-ensembles (en comptant ∅ s\'il est atteint) ?', s: { type: 'auto', sx: 120, sy: 110, states: st.map((s, i) => ({ id: s, ...POS3[i], i: s === 'q0', f: fin.includes(s) })), tr }, a: n, w: [1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== n), e: `États accessibles : ${[...seen.keys()].join(' ')}.` };
});
const REGS = ['(a|b)*abb', 'a*b*', '(ab)*', '(a|ba)*', 'a(a|b)*a', '(aa|b)*', 'b*ab*ab*', '(a|b)*aa(a|b)*', 'a*ba*', '(b|ab)*', '(a|b)(a|b)', '(aa)*(bb)*', 'b(ab)*a?', '(a|b)*b', 'a(ba)*'];
AG.gen('logique', 'regex', () => {
  for (let t = 0; t < 30; t++) {
    const e = pick(REGS), re = new RegExp('^(' + e + ')$'); const ws = [...new Set(['', ...Array.from({ length: 80 }, () => rw(int(1, 6)))])];
    const yes = ws.filter(w => re.test(w)), no = ws.filter(w => !re.test(w));
    if (yes.length >= 5 && no.length >= 5) {
      const ex = e.replace('?', '|ε)').replace('b(ab)*a|ε)', 'b(ab)*(a|ε)');
      return Math.random() < .5 ? { q: `Lequel de ces mots appartient au langage de l'expression régulière \`${ex}\` ?`, a: showW(pick(yes)), w: sample(no, 5).map(showW), e: 'On cherche un découpage du mot qui suit l\'expression ; | est l\'union, * l\'étoile de Kleene.' }
        : { q: `Lequel de ces mots **n'appartient pas** au langage de \`${ex}\` ?`, a: showW(pick(no)), w: sample(yes, 5).map(showW), e: 'On cherche un découpage du mot qui suit l\'expression ; | est l\'union, * l\'étoile de Kleene.' };
    }
  }
});
AG.gen('logique', 'glushkov', () => {
  const e = pick(REGS.filter(x => !x.includes('?'))), n = (e.match(/[ab]/g) || []).length;
  return { q: `Combien d'états a l'automate de Glushkov de \`${e}\` ?`, a: n + 1, w: G.near(n + 1, [n, 2 * n, 2 ** n]), e: `Un état par occurrence de lettre (${n}) plus l'état initial.` };
});
AG.gen('logique', 'libres', () => {
  const tpl = pick([
    ['∀x (P(x, y) → ∃y Q(y, z))', 'y, z', 'Le premier y est libre (hors de ∃y), z est libre.'],
    ['∃x P(x) ∧ Q(x)', 'x', 'La portée de ∃x est P(x) : le x de Q(x) est libre.'],
    ['∀x ∃y R(x, y, z)', 'z', 'x et y sont liés.'],
    ['∀x (P(x) ∨ ∃z R(x, z)) ∧ S(z)', 'z', 'Le z de S(z) est hors de la portée de ∃z.'],
    ['∃y (P(x) ∧ ∀x R(x, y))', 'x', 'Le x de P(x) est libre ; celui de R(x, y) est lié par ∀x.'],
    ['∀x ∀y (R(x, y) → R(y, x))', 'Aucune (formule close)', 'Toutes les occurrences sont liées.'],
    ['P(x) → ∀x P(x)', 'x', 'La première occurrence de x est libre.'],
    ['∃z (R(x, z) ∧ ∀x R(z, y))', 'x, y', 'Le premier x et y sont libres.'],
  ]);
  return { q: `Quelles sont les variables ayant au moins une occurrence libre dans \`${tpl[0]}\` ?`, a: tpl[1], w: ['x', 'y', 'z', 'x, y', 'x, z', 'y, z', 'x, y, z', 'Aucune (formule close)'], e: tpl[2] };
});

/* ---------- IA ---------- */
const man = (p, q) => Math.abs(p.x - q.x) + Math.abs(p.y - q.y), eu2 = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
AG.gen('ia', 'knn', () => {
  for (let t = 0; t < 50; t++) {
    const pts = []; const used = new Set();
    while (pts.length < 8) { const x = int(0, 8), y = int(0, 6); if (used.has(x + ',' + y)) continue; used.add(x + ',' + y); pts.push({ x, y, c: Math.random() < .5 ? 'A' : 'B', l: 'P' + (pts.length + 1) }); }
    const q = { x: int(2, 6), y: int(1, 5), l: 'Q' }; if (used.has(q.x + ',' + q.y)) continue;
    const dist = pick([['Manhattan', man], ['euclidienne', eu2]]); const k = pick([3, 3, 5]);
    const s = pts.map(p => ({ p, d: dist[1](p, q) })).sort((a, b) => a.d - b.d);
    if (s[k - 1].d === s[k].d) continue;
    const nn = s.slice(0, k).map(o => o.p.l).sort((a, b) => +a.slice(1) - +b.slice(1));
    const cand = []; for (let i = 0; i < 20; i++) { const alt = s.slice(0, k + 2).map(o => o.p.l); cand.push(sample(alt, k).sort((a, b) => +a.slice(1) - +b.slice(1)).join(', ')); }
    const votes = s.slice(0, k).filter(o => o.p.c === 'A').length;
    return { q: `Quels sont les ${k} plus proches voisins de Q pour la distance ${dist[0]} ?`, s: { type: 'pts', pts, q, legend: 'Rond bleu : classe A · carré rouge : classe B' }, a: nn.join(', '), w: cand,
      e: `Distances${dist[0] === 'euclidienne' ? ' (au carré)' : ''} : ${s.map(o => o.p.l + ' = ' + o.d).join(', ')}. Classe prédite par vote majoritaire : ${votes * 2 > k ? 'A' : 'B'}.` };
  }
});
AG.gen('ia', 'distances', () => {
  const n = 4, u = Array.from({ length: n }, () => int(0, 6)), v = Array.from({ length: n }, () => int(0, 6));
  const kind = pick(['Manhattan', 'euclidienne au carré', 'Hamming', 'Tchebychev']);
  const a = kind === 'Manhattan' ? u.reduce((s, x, i) => s + Math.abs(x - v[i]), 0) : kind === 'Hamming' ? u.filter((x, i) => x !== v[i]).length : kind === 'Tchebychev' ? Math.max(...u.map((x, i) => Math.abs(x - v[i]))) : u.reduce((s, x, i) => s + (x - v[i]) ** 2, 0);
  return { q: `Quelle est la distance **${kind}** entre (${u.join(', ')}) et (${v.join(', ')}) ?`, a, w: G.near(a, [u.reduce((s, x, i) => s + Math.abs(x - v[i]), 0), u.reduce((s, x, i) => s + (x - v[i]) ** 2, 0)]), e: 'Manhattan : Σ|uᵢ − vᵢ| ; euclidienne : √Σ(uᵢ − vᵢ)² ; Hamming : nombre de coordonnées différentes ; Tchebychev : max|uᵢ − vᵢ|.' };
});
AG.gen('ia', 'jaccard', () => {
  const U = 'abcdefgh'.split(''), A = sample(U, int(3, 5)), B = sample(U, int(3, 5));
  const i = A.filter(x => B.includes(x)).length, u = new Set([...A, ...B]).size;
  const f = (p, q) => `${p}/${q}`;
  return { q: `Quel est l'indice de Jaccard de A = {${A.sort().join(', ')}} et B = {${B.sort().join(', ')}} ?`, a: f(i, u), w: [f(i, A.length + B.length), f(u - i, u), f(i, Math.min(A.length, B.length)), f(i + 1, u), f(Math.max(i - 1, 0), u), f(i, u + 1)], e: `|A ∩ B| / |A ∪ B| = ${i} / ${u}.` };
});
AG.gen('ia', 'entropie', () => {
  const p = int(1, 8), n = int(1, 8), t = p + n, H = -[p, n].reduce((s, x) => s + (x / t) * Math.log2(x / t), 0);
  const a = fix(H);
  return { q: `Quelle est l'entropie (en bits) d'un ensemble de ${p} exemples positifs et ${n} négatifs ?`, a, w: [fix(1 - H), '1', '0', fix(H / 2), fix(Math.min(p, n) / t), fix(H + .1), fix(Math.abs(H - .2))], e: `H = −(${p}/${t}) log2(${p}/${t}) − (${n}/${t}) log2(${n}/${t}) ≈ ${a}.` };
});
AG.gen('ia', 'confusion', () => {
  const VP = int(10, 50), FP = int(2, 20), FN = int(2, 20), VN = int(10, 50);
  const which = pick(['précision', 'rappel', 'exactitude']);
  const val = { 'précision': VP / (VP + FP), rappel: VP / (VP + FN), exactitude: (VP + VN) / (VP + FP + FN + VN) };
  const a = fix(val[which]);
  return { q: `Quelle est la **${which}** de ce classifieur pour la classe positive (arrondie au centième) ?`, s: { type: 'table', head: ['', 'prédit +', 'prédit −'], rows: [['réel +', VP, FN], ['réel −', FP, VN]] }, a,
    w: [...Object.values(val).map(x => fix(x)), fix(VN / (VN + FP)), fix(VP / (VP + FP + FN)), fix(FP / (FP + VP))], e: `Précision = VP / (VP + FP) = ${fix(val['précision'])} ; rappel = VP / (VP + FN) = ${fix(val.rappel)} ; exactitude = ${fix(val.exactitude)}.` };
});
const mm = (t, max) => t.c && t.c.length ? (max ? Math.max : Math.min)(...t.c.map(c => mm(c, !max))) : t.v;
const ab = (t, max, a, b, cnt) => { if (!t.c || !t.c.length) { cnt.n++; return t.v; } let v = max ? -Infinity : Infinity; for (const c of t.c) { const x = ab(c, !max, a, b, cnt); if (max) { v = Math.max(v, x); a = Math.max(a, v); } else { v = Math.min(v, x); b = Math.min(b, v); } if (a >= b) break; } return v; };
const gameTree = () => { const d = pick([2, 3]), bf = d === 2 ? 3 : 2; const mk = (lv, max) => lv === d ? { v: int(0, 20), c: [] } : { v: max ? 'max' : 'min', c: Array.from({ length: bf }, () => mk(lv + 1, !max)) }; return mk(0, true); };
AG.gen('ia', 'minimax', () => {
  const t = gameTree(), a = mm(t, true), leaves = []; const L = x => x.c.length ? x.c.forEach(L) : leaves.push(x.v); L(t);
  return { q: 'Quelle est la valeur minimax de la racine (nœud max) ?', s: { type: 'tree', root: t }, a, w: [...shuffle(leaves), mm(t, false)], e: 'On remonte les valeurs : maximum aux nœuds max, minimum aux nœuds min.' };
});
AG.gen('ia', 'alphabeta', () => {
  const t = gameTree(), cnt = { n: 0 }; ab(t, true, -Infinity, Infinity, cnt); let tot = 0; const L = x => x.c.length ? x.c.forEach(L) : tot++; L(t);
  return { q: 'Avec l\'élagage alpha-bêta (enfants explorés de gauche à droite, coupure dès que α ≥ β), combien de feuilles sont évaluées ?', s: { type: 'tree', root: t }, a: cnt.n, w: [tot, ...G.near(cnt.n)].filter(x => x <= tot), e: `Valeur de la racine : ${mm(t, true)}. ${tot - cnt.n} feuille(s) élaguée(s) sur ${tot}.` };
});
AG.gen('ia', 'kmeans', () => {
  const xs = sample(Array.from({ length: 20 }, (_, i) => i), 6).sort((a, b) => a - b), c = sample(xs, 2).sort((a, b) => a - b);
  const g1 = xs.filter(x => Math.abs(x - c[0]) <= Math.abs(x - c[1])), g2 = xs.filter(x => Math.abs(x - c[0]) > Math.abs(x - c[1]));
  if (!g1.length || !g2.length) return null;
  const m = g => fix(g.reduce((a, b) => a + b, 0) / g.length, 2);
  const a = `${m(g1)} et ${m(g2)}`;
  return { q: `Points sur une droite : ${G.seq(xs)}. Centres initiaux ${c[0]} et ${c[1]}. Quels sont les centres après une itération des k-moyennes ?`, a, w: [`${c[0]} et ${c[1]}`, `${m(xs.slice(0, 3))} et ${m(xs.slice(3))}`, `${m(g1)} et ${c[1]}`, `${c[0]} et ${m(g2)}`, `${fix(+m(g1).replace(',', '.') + 1)} et ${m(g2)}`, `${m(g1)} et ${fix(+m(g2).replace(',', '.') - 1)}`], e: `Affectation : {${G.seq(g1)}} et {${G.seq(g2)}}, puis moyenne de chaque groupe.` };
});
}
