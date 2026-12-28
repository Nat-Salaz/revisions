/* Générateurs d'exercices (3/4) : algorithmique, logique et automates, calculabilité, IA. */
{
const AG = window.AG, R = AG.R, G = AG.G, { int, pick, shuffle, sample } = R, fix = G.fix;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const arrS = a => `[${G.seq(a)}]`;
const gs = (g, dir) => ({ type: 'graph', dir, nodes: g.nodes, edges: g.E });

/* ================= ALGORITHMIQUE ================= */

AG.gen('algo', 'dichotomie', () => {
  const t = sample(range(1, 60), int(11, 15)).sort((a, b) => a - b);
  const present = Math.random() < .6, x = present ? pick(t) : pick(range(1, 60).filter(v => !t.includes(v)));
  let lo = 0, hi = t.length - 1; const mids = [];
  while (lo <= hi) { const m = (lo + hi) >> 1; mids.push(t[m]); if (t[m] === x) break; if (t[m] < x) lo = m + 1; else hi = m - 1; }
  const kind = pick(['suite', 'nombre']);
  if (kind === 'nombre') return { q: `Recherche dichotomique de ${x} dans ${arrS(t)} (milieu m = (g + d) / 2 arrondi en dessous). Combien d'éléments du tableau sont comparés à ${x} ?`, a: mids.length, w: G.near(mids.length, [t.length, Math.ceil(Math.log2(t.length))]), e: `Éléments examinés : ${G.seq(mids)}. ${present ? 'On s\'arrête en trouvant ' + x : 'L\'intervalle devient vide : ' + x + ' est absent'}. Au plus ⌊log₂ n⌋ + 1 comparaisons.` };
  const w = []; for (let i = 0; i < 12; i++) { const s = mids.slice(); const j = int(0, s.length - 1); s[j] = pick(t); w.push(G.seq(s)); }
  w.push(G.seq(mids.slice(0, -1)), G.seq([...mids, pick(t)]));
  return { q: `Recherche dichotomique de ${x} dans ${arrS(t)} (indice du milieu arrondi en dessous). Quels éléments sont examinés, dans l'ordre ?`, a: G.seq(mids), w, e: `On compare au milieu puis on garde la moitié utile : ${G.seq(mids)}.` };
}, { n: 2, h: 'À chaque étape on regarde t[(g + d) / 2] et on élimine la moitié qui ne peut pas contenir x.' });

const bstDel = (t, v) => {
  if (!t) return null;
  if (v < t.v) { t.l = bstDel(t.l, v); return t; }
  if (v > t.v) { t.r = bstDel(t.r, v); return t; }
  if (!t.l) return t.r; if (!t.r) return t.l;
  let m = t.r; while (m.l) m = m.l; t.v = m.v; t.r = bstDel(t.r, m.v); return t;
};
const clone = t => t ? { v: t.v, l: clone(t.l), r: clone(t.r) } : null;
AG.gen('algo', 'abr-suppression', () => {
  for (let k = 0; k < 40; k++) {
    const keys = sample(range(1, 40), int(7, 9)); let t = null; for (const x of keys) t = G.bstIns(t, x);
    const two = G.bfsT(t).filter(n => n.l && n.r); if (!two.length) continue;
    const v = pick(two).v, t2 = bstDel(clone(t), v);
    // variante fausse : remplacement par le prédécesseur
    const predDel = (u, x) => { if (!u) return null; if (x < u.v) { u.l = predDel(u.l, x); return u; } if (x > u.v) { u.r = predDel(u.r, x); return u; } if (!u.l) return u.r; if (!u.r) return u.l; let m = u.l; while (m.r) m = m.r; u.v = m.v; u.l = bstDel(u.l, m.v); return u; };
    const t3 = predDel(clone(t), v), a = G.seq(G.pre(t2));
    return { q: `On supprime ${v} de cet ABR en le remplaçant par le **minimum de son sous-arbre droit** (son successeur). Quel est le parcours préfixe de l'arbre obtenu ?`, s: { type: 'tree', root: G.toTree(t, [v]) }, a,
      w: [G.seq(G.pre(t3)), G.seq(G.pre(t).filter(x => x !== v)), G.seq(G.inf(t2)), ...G.perturb(G.pre(t2)).map(G.seq)], e: 'Arbre obtenu :', es: { type: 'tree', root: G.toTree(t2) } };
  }
}, { h: 'Un nœud à deux enfants prend la valeur de son successeur (le plus à gauche du sous-arbre droit), puis on supprime ce successeur.' });

AG.gen('algo', 'tas-construction', () => {
  const t = sample(range(1, 40), int(7, 9)), h = t.slice(), n = h.length;
  const down = (a, i) => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < n && a[l] > a[m]) m = l; if (r < n && a[r] > a[m]) m = r; if (m === i) return; [a[i], a[m]] = [a[m], a[i]]; i = m; } };
  for (let i = (n >> 1) - 1; i >= 0; i--) down(h, i);
  const ins = []; t.forEach(x => { ins.push(x); let i = ins.length - 1; while (i > 0 && ins[(i - 1) >> 1] < ins[i]) { const p = (i - 1) >> 1; [ins[p], ins[i]] = [ins[i], ins[p]]; i = p; } });
  const arrT = (a, i = 0) => i < a.length ? { v: a[i], l: arrT(a, 2 * i + 1), r: arrT(a, 2 * i + 2) } : null;
  return { q: `On transforme le tableau ${arrS(t)} en **tas max** par la construction ascendante (on fait descendre les nœuds d'indice ⌊n/2⌋ − 1 jusqu'à 0). Quel tableau obtient-on ?`, s: { type: 'tree', root: G.toTree(arrT(t)) },
    a: arrS(h), w: [arrS(ins), arrS(t.slice().sort((a, b) => b - a)), ...G.perturb(h).map(arrS)], e: `Construction en O(n). ${G.seq(ins) !== G.seq(h) ? 'Des insertions successives donneraient ' + arrS(ins) + ', un autre tas.' : ''}`, es: { type: 'tree', root: G.toTree(arrT(h)) } };
}, { h: 'On parcourt les nœuds internes du dernier au premier ; chacun descend en s\'échangeant avec son plus grand enfant.' });

AG.gen('algo', 'file-deux-piles', () => {
  const ops = []; let next = 1, size = 0;
  for (let i = 0; i < int(7, 10); i++) { if (size > 0 && Math.random() < .4) { ops.push('défiler'); size--; } else { ops.push('enfiler ' + next++); size++; } }
  const inS = [], out = [], got = [];
  ops.forEach(o => { if (o.startsWith('enfiler')) inS.push(+o.split(' ')[1]); else { if (!out.length) while (inS.length) out.push(inS.pop()); got.push(out.pop()); } });
  const kind = pick(['sortie', 'entree']);
  if (kind === 'sortie') {
    const a = `entrée [${G.seq(inS)}], sortie [${G.seq(out)}]`, f = (x, y) => `entrée [${G.seq(x)}], sortie [${G.seq(y)}]`;
    return { q: `File implémentée par deux piles (on enfile sur « entrée » ; pour défiler, si « sortie » est vide on y renverse « entrée »). Contenu des piles (fond à gauche) après : ${ops.join(', ')} ?`, a,
      w: [f(out, inS), f(inS.slice().reverse(), out), f(inS, out.slice().reverse()), f([], [...out, ...inS.slice().reverse()]), f([...out.slice().reverse(), ...inS], []), f(inS.slice(1), out)], e: `Valeurs défilées : ${G.seq(got) || 'aucune'}. Chaque élément est déplacé au plus une fois : coût amorti O(1).` };
  }
  return { q: `Pour une file (FIFO), quelles valeurs sont renvoyées par les « défiler » de la suite : ${ops.join(', ')} ?`, a: G.seq(got), w: [G.seq(got.slice().reverse()), ...G.perturb(got.length > 1 ? got : [...got, next]).map(G.seq), G.seq(got.map(x => x + 1))], e: 'Premier entré, premier sorti, quelle que soit l\'implémentation (deux piles ou tableau circulaire).' };
}, { n: 2, h: 'Une file à deux piles : on n\'inverse la pile d\'entrée dans la pile de sortie que lorsque cette dernière est vide.' });

AG.gen('algo', 'unir-trouver', () => {
  const n = int(7, 9), p = range(0, n - 1), find = x => p[x] === x ? x : (p[x] = find(p[x]));
  const ops = []; for (let i = 0; i < int(4, 6); i++) { const a = int(0, n - 1); let b; do b = int(0, n - 1); while (b === a); ops.push([a, b]); p[find(a)] = find(b); }
  const classes = new Set(range(0, n - 1).map(find)).size;
  if (Math.random() < .5) return { q: `Éléments 0 à ${n - 1}, chacun dans sa propre classe. On fait ${ops.map(([a, b]) => `union(${a}, ${b})`).join(', ')}. Combien reste-t-il de classes ?`, a: classes, w: G.near(classes, [n - ops.length]), e: `Classes : ${[...new Set(range(0, n - 1).map(find))].map(r => '{' + range(0, n - 1).filter(x => find(x) === r).join(', ') + '}').join(' ')}.` };
  const pairs = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) pairs.push([a, b]);
  const same = pairs.filter(([a, b]) => find(a) === find(b)), diff = pairs.filter(([a, b]) => find(a) !== find(b));
  if (!same.length || diff.length < 5) return null;
  const sh = ([a, b]) => `${a} et ${b}`;
  return { q: `Éléments 0 à ${n - 1}, chacun dans sa propre classe. Après ${ops.map(([a, b]) => `union(${a}, ${b})`).join(', ')}, quels éléments sont dans la même classe ?`, a: sh(pick(same)), w: sample(diff, 6).map(sh), e: `Classes : ${[...new Set(range(0, n - 1).map(find))].map(r => '{' + range(0, n - 1).filter(x => find(x) === r).join(', ') + '}').join(' ')}.` };
}, { n: 2, h: 'Chaque union fusionne deux classes (si elles sont distinctes) : le nombre de classes baisse de 1.' });

const randDigraph = (n, m, wmin, wmax) => {
  const ids = G.letters(n), E = [], seen = new Set();
  for (let i = 0; i < n - 1; i++) { E.push([ids[i], ids[i + 1], int(wmin, wmax)]); seen.add(ids[i] + ids[i + 1]); }
  while (E.length < m) { const a = pick(ids), b = pick(ids); if (a === b || seen.has(a + b) || seen.has(b + a)) continue; seen.add(a + b); E.push([a, b, int(wmin, wmax)]); }
  return { ids, E: shuffle(E) };
};
const fw = (ids, E) => { const d = {}; ids.forEach(a => { d[a] = {}; ids.forEach(b => d[a][b] = a === b ? 0 : Infinity); }); E.forEach(([a, b, w]) => d[a][b] = Math.min(d[a][b], w)); for (const k of ids) for (const i of ids) for (const j of ids) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; return d; };
const negCycle = (ids, d) => ids.some(a => d[a][a] < 0);
AG.gen('algo', 'floyd-warshall', () => {
  for (let t = 0; t < 50; t++) {
    const g = randDigraph(4, int(5, 6), -2, 9), d = fw(g.ids, g.E); if (negCycle(g.ids, d)) continue;
    const pairs = []; g.ids.forEach(a => g.ids.forEach(b => { if (a !== b && d[a][b] < Infinity) pairs.push([a, b]); })); if (!pairs.length) continue;
    const [a, b] = pick(pairs), v = d[a][b], direct = g.E.find(e => e[0] === a && e[1] === b);
    return { q: `Après l'algorithme de Floyd-Warshall, que vaut d(${a}, ${b}) ?`, s: { type: 'graph', dir: true, nodes: g.ids.map(id => ({ id })), edges: g.E }, a: v, w: [...(direct ? [direct[2]] : []), ...G.nearAny(v)],
      e: `Matrice finale :\n${g.ids.map(x => x + ' : ' + g.ids.map(y => d[x][y] === Infinity ? '∞' : d[x][y]).join('  ')).join('\n')}\nRécurrence : d_k(i, j) = min(d_{k−1}(i, j), d_{k−1}(i, k) + d_{k−1}(k, j)).` };
  }
}, { h: 'Floyd-Warshall calcule tous les plus courts chemins, poids négatifs compris (sans cycle de poids négatif).' });

AG.gen('algo', 'bellman-ford', () => {
  for (let t = 0; t < 50; t++) {
    const g = randDigraph(5, int(7, 8), -3, 8), d = fw(g.ids, g.E); if (negCycle(g.ids, d)) continue;
    const tg = pick(g.ids.slice(1).filter(x => d.A[x] < Infinity)); if (!tg) continue;
    const v = d.A[tg];
    // Dijkstra (incorrect avec poids négatifs) pour un distracteur plausible
    const A = {}; g.ids.forEach(i => A[i] = []); g.E.forEach(([a, b, w]) => A[a].push([b, w])); const dj = G.dijkstra(A, 'A').d[tg];
    return { q: `Quelle est la distance de A à ${tg} (Bellman-Ford, arcs pondérés éventuellement négatifs) ?`, s: { type: 'graph', dir: true, nodes: g.ids.map(id => ({ id })), edges: g.E }, a: v, w: [dj, ...G.nearAny(v)],
      e: `Distances depuis A : ${g.ids.map(x => x + ' = ' + (d.A[x] === Infinity ? '∞' : d.A[x])).join(', ')}. ${dj !== v ? 'Dijkstra donnerait ' + dj + ' ici : il est faux avec des poids négatifs.' : ''} Bellman-Ford relâche tous les arcs n − 1 fois.` };
  }
}, { h: 'Relâcher tous les arcs n − 1 fois : d(v) ← min(d(v), d(u) + w(u, v)).' });

AG.gen('algo', 'prim', () => {
  const g = G.randGraph(int(6, 7), 4, true), A = G.adj(g.ids, g.E, false), inT = new Set(['A']), order = ['A']; let tot = 0;
  while (inT.size < g.ids.length) { let best = null; for (const u of inT) for (const [v, w] of A[u]) if (!inT.has(v) && (!best || w < best[1])) best = [v, w]; inT.add(best[0]); order.push(best[0]); tot += best[1]; }
  return { q: 'Dans quel ordre l\'algorithme de Prim, partant de A, ajoute-t-il les sommets à l\'arbre ?', s: gs(g, false), a: G.seq(order), w: [G.seq(G.bfs(A, 'A')), G.seq(G.dfs(A, 'A')), G.seq(g.ids), ...G.perturb(order.slice(1)).map(x => G.seq(['A', ...x]))], e: `À chaque étape, on ajoute le sommet relié à l'arbre par l'arête de poids minimal. Poids total : ${tot}.` };
}, { h: 'Prim fait grossir un seul arbre : on prend toujours l\'arête la plus légère qui sort de l\'arbre courant.' });

AG.gen('algo', 'partition', () => {
  const t = sample(range(1, 30), int(7, 8)), p = t[t.length - 1], a = t.slice(); let i = -1;
  for (let j = 0; j < a.length - 1; j++) if (a[j] <= p) { i++; [a[i], a[j]] = [a[j], a[i]]; }
  [a[i + 1], a[a.length - 1]] = [a[a.length - 1], a[i + 1]];
  const naive = [...t.filter(x => x < p), p, ...t.filter(x => x > p)];
  return { q: `Partition de Lomuto du tableau ${arrS(t)} avec pour pivot le **dernier** élément (${p}). Quel est le tableau obtenu ?`, a: arrS(a), w: [arrS(naive), arrS(t.slice().sort((x, y) => x - y)), ...G.perturb(a).map(arrS)], e: `On maintient t[0..i] ≤ pivot : chaque t[j] ≤ ${p} est échangé avec t[i + 1], puis le pivot est placé en i + 1 = ${i + 1}.` };
}, { h: 'Lomuto : un indice i délimite la zone des éléments ≤ pivot ; à la fin le pivot va juste après cette zone.' });

AG.gen('algo', 'euclide', () => {
  const g = int(1, 12), a = g * int(5, 30), b = g * int(2, 25); const [x, y] = a > b ? [a, b] : [b, a];
  let u = x, v = y, n = 0; const st = []; while (v) { st.push(`${u} = ${Math.floor(u / v)} × ${v} + ${u % v}`); [u, v] = [v, u % v]; n++; }
  if (Math.random() < .5) return { q: `Que vaut pgcd(${x}, ${y}) ?`, a: u, w: G.near(u, [y, x % y, Math.floor(x / y)]).filter(z => z > 0), e: st.join('\n') };
  return { q: `Combien de divisions euclidiennes l'algorithme d'Euclide effectue-t-il pour pgcd(${x}, ${y}) (on s'arrête quand le reste est nul) ?`, a: n, w: G.near(n, [u]), e: st.join('\n') + `\nLe nombre d'étapes est en O(log min(a, b)) (théorème de Lamé).` };
}, { n: 2, h: 'pgcd(a, b) = pgcd(b, a mod b), et pgcd(a, 0) = a.' });

AG.gen('algo', 'expo-rapide', () => {
  const n = int(9, 100), b = n.toString(2), sq = b.length - 1, mu = [...b].filter(c => c === '1').length - 1;
  return { q: `Combien de multiplications fait l'exponentiation rapide (x^n = (x^(n/2))² si n pair, x · x^(n−1) sinon) pour calculer x^${n} ?`, a: sq + mu, w: G.near(sq + mu, [n - 1, sq, b.length * 2]), e: `${n} = ${b}₂ : ${sq} élévations au carré et ${mu} multiplications par x, soit ${sq + mu}. Complexité O(log n).` };
}, { h: 'Écrire n en binaire : un carré par bit après le premier, une multiplication par x pour chaque 1 après le premier.' });

AG.gen('algo', 'trie', () => {
  const pool = ['arbre', 'arc', 'are', 'art', 'tas', 'tri', 'trie', 'tri', 'pile', 'pire', 'pis', 'file', 'fil', 'fin', 'ami', 'amie', 'as', 'a', 'car', 'cas', 'cast', 'cat', 'pi', 'pic'];
  const ws = [...new Set(sample(pool, int(5, 7)))]; const nodes = new Set(['']); ws.forEach(w => { for (let i = 1; i <= w.length; i++) nodes.add(w.slice(0, i)); });
  const a = nodes.size, tot = ws.reduce((s, w) => s + w.length, 0) + 1;
  return { q: `Combien de nœuds (racine comprise) a le trie contenant les mots : ${ws.join(', ')} ?`, a, w: G.near(a, [tot, a - 1]), e: `Un nœud par préfixe distinct (plus la racine, préfixe vide) : ${a}. Les préfixes communs sont partagés.` };
}, { h: 'Un trie a exactement un nœud par préfixe distinct des mots, le mot vide étant la racine.' });

const lzw = s => { const D = { a: 0, b: 1, c: 2 }; let nx = 3, w = '', out = []; for (const c of s) { if (D[w + c] != null) w += c; else { out.push(D[w]); D[w + c] = nx++; w = c; } } if (w) out.push(D[w]); return { out, D }; };
AG.gen('algo', 'lzw', () => {
  const s = Array.from({ length: int(7, 10) }, () => pick(['a', 'b', 'a', 'b', 'c'])).join(''), { out, D } = lzw(s);
  const added = Object.entries(D).filter(([, v]) => v >= 3).map(([k, v]) => `${v} = ${k}`).join(', ');
  if (Math.random() < .5) {
    const w = [out.slice(0, -1), [...out, 0], out.map((x, i) => i === out.length - 1 ? x + 1 : x), [...s].map(c => D[c]), out.slice().reverse(), out.map(x => x > 2 ? x + 1 : x)].map(G.seq);
    return { q: `Compression LZW de \`${s}\` avec le dictionnaire initial a = 0, b = 1, c = 2 (nouveaux codes à partir de 3). Quelle suite de codes est émise ?`, a: G.seq(out), w, e: `Entrées ajoutées : ${added}.` };
  }
  const w = []; for (let i = 0; i < 10; i++) { const t = [...s]; const j = int(0, t.length - 1); t[j] = pick(['a', 'b', 'c'].filter(c => c !== t[j])); w.push(t.join('')); }
  return { q: `Décompression LZW de la suite ${G.seq(out)} avec a = 0, b = 1, c = 2 (nouveaux codes à partir de 3). Quel texte obtient-on ?`, a: s, w, e: `Entrées reconstruites : ${added}. Cas particulier : un code pas encore connu vaut « précédent + première lettre du précédent ».` };
}, { n: 2, h: 'LZW : on lit le plus long préfixe w présent dans le dictionnaire, on émet son code et on ajoute w + lettre suivante.' });

AG.gen('algo', 'horspool', () => {
  const p = Array.from({ length: int(4, 6) }, () => pick(['a', 'b', 'c', 'd'])).join(''), m = p.length;
  const sh = c => { for (let i = m - 2; i >= 0; i--) if (p[i] === c) return m - 1 - i; return m; };
  const c = pick(['a', 'b', 'c', 'd', 'e']), a = sh(c);
  return { q: `Boyer-Moore simplifié (Horspool) avec le motif \`${p}\` : de combien décale-t-on le motif quand le caractère du texte aligné avec la **dernière** position du motif est \`${c}\` ?`, a, w: range(0, 7).filter(x => x !== a), e: `Décalage = m − 1 − (dernière position de ${c} dans le motif privé de sa dernière lettre), ou m = ${m} si ${c} n'y figure pas. Table : ${['a', 'b', 'c', 'd'].map(x => x + ' → ' + sh(x)).join(', ')}, autre → ${m}.` };
}, { h: 'Table des décalages : pour chaque lettre, distance entre sa dernière occurrence (hors dernière case) et la fin du motif.' });

AG.gen('algo', 'rabin-karp', () => {
  const B = 10, Q = pick([7, 11, 13]), txt = Array.from({ length: 8 }, () => int(0, 9)).join(''), m = 3;
  const h = s => [...s].reduce((x, c) => (x * B + +c) % Q, 0), pat = txt.slice(int(0, 5)).slice(0, m), hp = h(pat);
  let hits = 0, real = 0; for (let i = 0; i + m <= txt.length; i++) { if (h(txt.slice(i, i + m)) === hp) { hits++; if (txt.slice(i, i + m) === pat) real++; } }
  return { q: `Rabin-Karp sur le texte \`${txt}\` avec le motif \`${pat}\`, empreinte h(s) = (valeur décimale de s) mod ${Q}. À combien de positions les empreintes coïncident-elles ?`, a: hits, w: G.near(hits, [real, txt.length - m + 1]), e: `h(${pat}) = ${hp}. ${hits} coïncidence(s) dont ${real} vraie(s) occurrence(s) : les autres sont de fausses alertes, éliminées par comparaison directe.` };
}, { h: 'On compare les empreintes de chaque fenêtre de longueur m ; égalité d\'empreinte ne veut pas dire égalité de mot.' });

AG.gen('algo', 'maitre', () => {
  const a = pick([1, 2, 3, 4, 8]), b = pick([2, 2, 4]), d = pick([0, 1, 2]);
  const c = Math.log(a) / Math.log(b), nd = ['1', 'n', 'n²'][d];
  const P = e => { const r = Math.round(e * 100) / 100; return r === 0 ? '1' : r === 1 ? 'n' : r === 2 ? 'n²' : r === 3 ? 'n³' : r === 1.5 ? 'n^1,5' : 'n^' + String(r).replace('.', ','); };
  let ans; if (Math.abs(c - d) < 1e-9) ans = d === 0 ? 'Θ(log n)' : `Θ(${nd} log n)`; else if (c > d) ans = `Θ(${P(c)})`; else ans = `Θ(${nd})`;
  const w = ['Θ(1)', 'Θ(log n)', 'Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n² log n)', 'Θ(n³)', `Θ(${P(c)} log n)`, 'Θ(2^n)'];
  return { q: `Quelle est la solution de T(n) = ${a === 1 ? '' : a}T(n/${b}) + Θ(${nd}) ?`, a: ans, w, e: `On compare log_${b}(${a}) = ${fix(c)} à l'exposant ${d} du coût non récursif : ${Math.abs(c - d) < 1e-9 ? 'égalité, on gagne un facteur log n' : c > d ? 'les feuilles dominent' : 'la racine domine'}.` };
}, { h: 'Théorème maître : comparer log_b(a) à l\'exposant d de f(n) = Θ(n^d).' });

AG.gen('algo', 'fusion-comparaisons', () => {
  const all = sample(range(1, 40), int(8, 10)), k = int(3, all.length - 3), A = all.slice(0, k).sort((x, y) => x - y), B = all.slice(k).sort((x, y) => x - y);
  let i = 0, j = 0, c = 0; while (i < A.length && j < B.length) { c++; if (A[i] < B[j]) i++; else j++; }
  return { q: `Combien de comparaisons fait la fusion des listes triées ${arrS(A)} et ${arrS(B)} (on s'arrête dès qu'une liste est vide) ?`, a: c, w: G.near(c, [A.length + B.length - 1, Math.min(A.length, B.length)]), e: `Entre min(n₁, n₂) = ${Math.min(A.length, B.length)} et n₁ + n₂ − 1 = ${A.length + B.length - 1} comparaisons ; ici ${c}.` };
}, { h: 'Chaque comparaison place un élément ; quand une liste est vide, le reste de l\'autre est recopié sans comparaison.' });

AG.gen('algo', 'hachage', () => {
  const m = pick([7, 11, 13]), keys = sample(range(1, 60), int(5, 7));
  if (Math.random() < .5) {
    const T = Array(m).fill('·'); let probes = 0; keys.forEach(k => { let i = k % m; while (T[i] !== '·') { i = (i + 1) % m; probes++; } T[i] = k; });
    const a = T.join(' '), naive = Array(m).fill('·'); keys.forEach(k => { naive[k % m] = k; });
    const w = [naive.join(' '), ...G.perturb(T).map(x => x.join(' '))];
    return { q: `Table de taille ${m}, h(k) = k mod ${m}, sondage linéaire. On insère ${G.seq(keys)}. Quel est le contenu de la table (cases 0 à ${m - 1}, · = vide) ?`, a, w, e: `En cas de collision on essaie la case suivante (circulairement). ${probes} sondage(s) supplémentaire(s).` };
  }
  const L = Array.from({ length: m }, () => 0); keys.forEach(k => L[k % m]++); const a = Math.max(...L);
  return { q: `Table de hachage à chaînage de taille ${m}, h(k) = k mod ${m}. On insère ${G.seq(keys)}. Quelle est la longueur de la plus longue liste ?`, a, w: G.near(a, [keys.length]).filter(x => x > 0), e: `Restes : ${keys.map(k => k + ' → ' + (k % m)).join(', ')}.` };
}, { n: 2, h: 'Calculer k mod m pour chaque clé ; en sondage linéaire, une case occupée renvoie à la suivante.' });

AG.gen('algo', 'somme-sous-ensemble', () => {
  const S = sample(range(1, 15), 5), tgt = int(8, 30);
  let c = 0; for (let m = 1; m < 32; m++) { let s = 0; S.forEach((x, i) => { if (m >> i & 1) s += x; }); if (s === tgt) c++; }
  return { q: `Combien de sous-ensembles de {${G.seq(S.sort((a, b) => a - b))}} ont pour somme ${tgt} ?`, a: c, w: range(0, 6).filter(x => x !== c), e: `Programmation dynamique : N(i, s) = N(i − 1, s) + N(i − 1, s − xᵢ). Ici ${c}. Le problème de décision associé est NP-complet (pseudo-polynomial en la cible).` };
}, { h: 'Tableau booléen ou de comptes indexé par (nombre d\'éléments utilisés, somme visée).' });

AG.gen('algo', 'monnaie', () => {
  const sys = pick([[1, 3, 4], [1, 5, 6], [1, 4, 6], [1, 2, 5, 10], [1, 6, 9], [1, 7, 10], [1, 5, 12]]), x = int(8, 30);
  const dp = [0]; for (let v = 1; v <= x; v++) dp[v] = Math.min(...sys.filter(p => p <= v).map(p => dp[v - p] + 1));
  let g = 0, r = x; sys.slice().reverse().forEach(p => { g += Math.floor(r / p); r %= p; });
  const ask = pick(['opt', 'glouton']), a = ask === 'opt' ? dp[x] : g;
  return { q: `Système de pièces {${G.seq(sys)}}. Combien de pièces utilise ${ask === 'opt' ? 'un rendu **optimal**' : 'l\'algorithme **glouton** (plus grande pièce d\'abord)'} pour rendre ${x} ?`, a, w: G.near(a, [ask === 'opt' ? g : dp[x], x]), e: `Optimal (programmation dynamique) : ${dp[x]} ; glouton : ${g}. ${g === dp[x] ? 'Ils coïncident ici' : 'Le glouton n\'est pas optimal pour ce système'}.` };
}, { n: 2, h: 'Optimal : M(v) = 1 + min M(v − p) sur les pièces p ≤ v. Glouton : prendre la plus grande pièce possible.' });

AG.gen('algo', 'fils-gauche-frere-droit', () => {
  const lab = G.letters(int(7, 9)); const root = { v: lab[0], c: [] }, nodes = [root];
  lab.slice(1).forEach(l => { const p = pick(nodes.filter(n => n.c.length < 3)); const x = { v: l, c: [] }; p.c.push(x); nodes.push(x); });
  const toB = (n, sib) => n ? { v: n.v, l: n.c.length ? toB(n.c[0], n.c.slice(1)) : null, r: sib && sib.length ? toB(sib[0], sib.slice(1)) : null } : null;
  const b = toB(root, []), pre = t => [t.v, ...t.c.flatMap(pre)], post = t => [...t.c.flatMap(post), t.v];
  const kind = pick(['infixe', 'hauteur']);
  if (kind === 'hauteur') { const a = G.height(b); return { q: 'On convertit cet arbre en arbre binaire « fils gauche, frère droit ». Quelle est la hauteur de l\'arbre binaire obtenu ?', s: { type: 'tree', root }, a, w: G.near(a, [lab.length - 1]), e: 'Arbre binaire obtenu :', es: { type: 'tree', root: G.toTree(b) } }; }
  return { q: 'On convertit cet arbre en arbre binaire « fils gauche, frère droit ». Quel est le parcours **infixe** de l\'arbre binaire ?', s: { type: 'tree', root }, a: G.seq(G.inf(b)), w: [G.seq(pre(root)), G.seq(G.post(b)), ...G.perturb(G.inf(b)).map(G.seq)], e: 'Le préfixe est conservé, et l\'infixe du binaire est le postfixe de l\'arbre d\'origine. Arbre binaire :', es: { type: 'tree', root: G.toTree(b) } };
}, { n: 2, h: 'Le premier enfant devient le fils gauche, le frère suivant devient le fils droit.' });

AG.gen('algo', 'bornes-arbres', () => {
  const h = int(2, 7), kind = pick(['max', 'min', 'hmin']);
  if (kind === 'max') return { q: `Combien de nœuds au **maximum** a un arbre binaire de hauteur ${h} (hauteur d'une feuille = 0) ?`, a: 2 ** (h + 1) - 1, w: [2 ** h, 2 ** h - 1, 2 ** (h + 1), h + 1, 2 * h + 1, 2 ** (h + 2) - 1], e: `1 + 2 + … + 2^${h} = 2^${h + 1} − 1 (arbre parfait).` };
  if (kind === 'min') return { q: `Combien de nœuds au **minimum** a un arbre binaire de hauteur ${h} ?`, a: h + 1, w: [h, 2 * h + 1, 2 ** h, h + 2, 2 ** (h + 1) - 1, 2 * h], e: `Un « peigne » : un nœud par niveau, ${h + 1} nœuds.` };
  const n = int(10, 200), a = Math.floor(Math.log2(n));
  return { q: `Quelle est la hauteur **minimale** d'un arbre binaire à ${n} nœuds ?`, a, w: G.near(a, [n - 1, Math.ceil(Math.log2(n))]), e: `h ≥ ⌈log₂(n + 1)⌉ − 1 = ⌊log₂ n⌋ = ${a}.` };
}, { n: 3, h: 'Au niveau k il y a au plus 2^k nœuds.' });

AG.gen('algo', 'composantes', () => {
  const n = int(7, 9), ids = G.letters(n), E = []; const m = int(3, 6);
  while (E.length < m) { const a = pick(ids), b = pick(ids); if (a === b || E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) continue; E.push([a, b, null]); }
  const A = G.adj(ids, E, false), seen = new Set(); let c = 0; ids.forEach(i => { if (!seen.has(i)) { c++; G.dfs(A, i).forEach(x => seen.add(x)); } });
  return { q: 'Combien de composantes connexes a ce graphe non orienté ?', s: { type: 'graph', nodes: ids.map(id => ({ id })), edges: E }, a: c, w: range(1, 9).filter(x => x !== c), e: `Un parcours lancé depuis chaque sommet non encore visité découvre une composante : ${c}. Au moins n − m = ${n - m} composantes.` };
}, { h: 'Lancer un parcours depuis chaque sommet non visité ; chaque lancement = une composante.' });

AG.gen('algo', 'dates-dfs', () => {
  const g = G.randDAG(int(5, 6)); g.E = g.E.map(([a, b]) => [a, b, null]); const A = G.adj(g.ids, g.E, true);
  let t = 0; const deb = {}, fin = {}; const go = x => { deb[x] = ++t; for (const [y] of A[x]) if (!deb[y]) go(y); fin[x] = ++t; }; g.ids.forEach(x => { if (!deb[x]) go(x); });
  const v = pick(g.ids), kind = pick(['fin', 'debut']), a = kind === 'fin' ? fin[v] : deb[v];
  return { q: `Parcours en profondeur de ce graphe orienté, sommets pris par ordre alphabétique (au départ et parmi les voisins), horloge démarrant à 1. Quelle est la date de **${kind === 'fin' ? 'fin' : 'début'}** de ${v} ?`, s: gs(g, true), a, w: range(1, 2 * g.ids.length).filter(x => x !== a),
    e: `${g.ids.map(x => `${x} : ${deb[x]}/${fin[x]}`).join(', ')}. Les dates de fin décroissantes donnent un tri topologique.` };
}, { n: 2, h: 'L\'horloge avance à chaque découverte et à chaque fin de traitement d\'un sommet.' });

AG.gen('algo', 'amorti', () => {
  const n = int(9, 100); let cap = 1, copies = 0; for (let i = 1; i <= n; i++) { if (i > cap) { copies += cap; cap *= 2; } }
  return { q: `Tableau dynamique de capacité initiale 1, dont la capacité double quand il est plein (on recopie alors tous les éléments). Combien de recopies d'éléments au total pour ${n} ajouts ?`, a: copies, w: G.near(copies, [n, n * (n - 1) / 2, cap]), e: `Recopies : 1 + 2 + 4 + … < 2n, soit ${copies} ici. Coût amorti O(1) par ajout.` };
}, { h: 'Une recopie de k éléments a lieu quand on dépasse la capacité k = 1, 2, 4, 8…' });

/* ================= LOGIQUE ET AUTOMATES ================= */
const V2 = ['p', 'q'], V3 = ['p', 'q', 'r'];
const tt = (f, vs) => G.vals(vs).map(v => G.evalF(f, v) ? 1 : 0).join('');
const usesAll = (f, vs) => vs.every(x => G.showF(f).includes(x));

AG.gen('logique', 'equivalence', () => {
  let f; do f = G.randF(2, V2); while (!usesAll(f, V2) || /^(0+|1+)$/.test(tt(f, V2)));
  const target = tt(f, V2), eq = [], ne = [];
  for (let i = 0; i < 400 && (eq.length < 1 || ne.length < 8); i++) { const g = G.randF(int(1, 3), V2); const s = G.showF(g); if (s === G.showF(f)) continue; (tt(g, V2) === target ? eq : ne).push(s); }
  if (!eq.length) return null;
  return { q: `Laquelle de ces formules est **équivalente** à \`${G.showF(f)}\` ?`, a: pick(eq), w: [...new Set(ne)], e: `Table de vérité de la formule pour (p, q) = 00, 01, 10, 11 : ${target}. On compare les tables.` };
}, { h: 'Deux formules sont équivalentes si elles ont la même table de vérité.' });

AG.gen('logique', 'formes-normales', () => {
  let f; do f = G.randF(3, V3); while (!usesAll(f, V3));
  const m = G.vals(V3).filter(v => G.evalF(f, v)).length, kind = pick(['FND', 'FNC']), a = kind === 'FND' ? m : 8 - m;
  return { q: `Combien de ${kind === 'FND' ? 'monômes' : 'clauses'} contient la ${kind} **canonique** (complète, sur p, q, r) de \`${G.showF(f)}\` ?`, a, w: range(0, 8).filter(x => x !== a), e: `${m} modèle(s) sur 8. FND canonique : un monôme par modèle ; FNC canonique : une clause par valuation qui falsifie la formule.` };
}, { n: 2, h: 'FND canonique : un monôme par ligne à 1 de la table ; FNC canonique : une clause par ligne à 0.' });

AG.gen('logique', 'consequence', () => {
  for (let t = 0; t < 40; t++) {
    const H = [G.randF(2, V3), G.randF(1, V3)], vs = G.vals(V3).filter(v => H.every(h => G.evalF(h, v)));
    if (!vs.length || vs.length > 5) continue;
    const yes = [], no = [];
    for (let i = 0; i < 300 && (yes.length < 1 || no.length < 8); i++) { const g = G.randF(int(1, 2), V3); const s = G.showF(g); if (/^(0+|1+)$/.test(tt(g, V3))) continue; (vs.every(v => G.evalF(g, v)) ? yes : no).push(s); }
    if (!yes.length || no.length < 5) continue;
    return { q: `On suppose Γ = { ${H.map(h => G.showF(h)).join(' ; ')} }. Laquelle de ces formules est une **conséquence logique** de Γ ?`, a: pick(yes), w: [...new Set(no)], e: `Γ ⊧ φ si tout modèle de Γ est un modèle de φ. Modèles de Γ : ${vs.map(v => '(' + V3.map(x => x + ' = ' + (v[x] ? 1 : 0)).join(', ') + ')').join(' ; ')}.` };
  }
}, { h: 'Lister les valuations qui rendent vraies toutes les hypothèses, puis vérifier la formule sur chacune.' });

const nWords = (n, al = 'ab') => { let r = ['']; for (let i = 0; i < n; i++) r = r.flatMap(w => [...al].map(c => w + c)); return r; };
AG.gen('logique', 'compter-mots', () => {
  for (let t = 0; t < 30; t++) {
    const A = G.randDFA(int(3, 4)), n = int(2, 4), c = nWords(n).filter(w => G.runDFA(A, w)).length;
    if (c === 0 || c === 2 ** n) continue;
    return { q: `Combien de mots de longueur exactement ${n} sur {a, b} cet automate accepte-t-il ?`, s: G.dfaSchema(A), a: c, w: G.near(c, [2 ** n, 2 ** n - c]), e: `On propage le nombre de chemins : N_{k+1}(q') = Σ N_k(q) sur les transitions q → q'. Total sur les états finaux : ${c}.` };
  }
}, { h: 'Compter, état par état, le nombre de mots de longueur k qui y mènent, pour k = 0, 1, … , n.' });

const POS3 = [{ x: 0, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 1 }];
const randNFA = () => { const st = ['q0', 'q1', 'q2'], tr = []; st.forEach(s => ['a', 'b'].forEach(c => sample(st, int(0, 2)).forEach(t => tr.push([s, t, c])))); return { st, tr, fin: [pick(['q1', 'q2'])] }; };
const runNFA = (A, w) => { let S = new Set(['q0']); for (const c of w) { const T = new Set(); A.tr.forEach(([s, t, x]) => { if (x === c && S.has(s)) T.add(t); }); S = T; } return [...S].some(s => A.fin.includes(s)); };
const nfaSchema = A => ({ type: 'auto', sx: 120, sy: 110, states: A.st.map((s, i) => ({ id: s, ...POS3[i], i: s === 'q0', f: A.fin.includes(s) })), tr: A.tr });
AG.gen('logique', 'afnd-mot', () => {
  for (let t = 0; t < 60; t++) {
    const A = randNFA(), ws = [...new Set(Array.from({ length: 50 }, () => Array.from({ length: int(1, 5) }, () => pick(['a', 'b'])).join('')))];
    const y = ws.filter(w => runNFA(A, w)), n = ws.filter(w => !runNFA(A, w)); if (y.length < 5 || n.length < 5) continue;
    const inv = Math.random() < .4;
    return { q: `Lequel de ces mots est ${inv ? '**refusé**' : '**accepté**'} par cet automate non déterministe ?`, s: nfaSchema(A), a: pick(inv ? n : y), w: sample(inv ? y : n, 6), e: 'Un mot est accepté s\'il existe **au moins un** chemin étiqueté par ce mot de l\'état initial à un état final. On suit l\'ensemble des états atteignables lettre par lettre.' };
  }
}, { n: 2, h: 'Suivre l\'ensemble des états possibles après chaque lettre (c\'est la déterminisation à la volée).' });

AG.gen('logique', 'minimisation', () => {
  for (let t = 0; t < 40; t++) {
    const A = G.randDFA(4), acc = new Set(['q0']), q = ['q0']; while (q.length) { const s = q.shift(); for (const c of ['a', 'b']) { const x = A.d[s][c]; if (!acc.has(x)) { acc.add(x); q.push(x); } } }
    if (acc.size < 3) continue;
    let part = A.st.filter(s => acc.has(s)).map(s => A.fin.includes(s) ? 1 : 0), st = A.st.filter(s => acc.has(s));
    for (;;) { const sig = st.map((s, i) => [part[i], part[st.indexOf(A.d[s].a)], part[st.indexOf(A.d[s].b)]].join()); const ks = [...new Set(sig)]; const np = sig.map(x => ks.indexOf(x)); if (new Set(np).size === new Set(part).size) break; part = np; }
    const a = new Set(part).size;
    return { q: 'Combien d\'états a l\'automate **minimal** (complet) équivalent à cet automate ?', s: G.dfaSchema(A), a, w: range(1, 6).filter(x => x !== a), e: `États accessibles : ${[...acc].sort().join(', ')}. L'algorithme de Moore sépare d'abord finaux et non finaux, puis raffine selon les classes des successeurs : ${a} classe(s).` };
  }
}, { h: 'Retirer les états inaccessibles, puis fusionner les états indistinguables (algorithme de Moore).' });

AG.gen('logique', 'emondage', () => {
  const st = ['q0', 'q1', 'q2', 'q3', 'q4'], tr = []; st.forEach(s => sample(st, int(0, 2)).forEach(t => tr.push([s, t, pick(['a', 'b'])])));
  const fin = sample(st.slice(1), int(1, 2));
  const reach = (from, rev) => { const S = new Set(from), q = [...from]; while (q.length) { const x = q.shift(); tr.forEach(([a, b]) => { const [u, v] = rev ? [b, a] : [a, b]; if (u === x && !S.has(v)) { S.add(v); q.push(v); } }); } return S; };
  const acc = reach(['q0']), co = reach(fin, true), utile = st.filter(s => acc.has(s) && co.has(s)).length;
  const P = [{ x: 0, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 1, y: 2 }];
  return { q: 'Combien d\'états reste-t-il après **émondage** de cet automate (on garde les états accessibles et co-accessibles) ?', s: { type: 'auto', sx: 110, sy: 80, states: st.map((s, i) => ({ id: s, ...P[i], i: s === 'q0', f: fin.includes(s) })), tr }, a: utile, w: range(0, 5).filter(x => x !== utile),
    e: `Accessibles : ${[...acc].sort().join(', ')}. Co-accessibles : ${[...co].sort().join(', ')}. Utiles : ${st.filter(s => acc.has(s) && co.has(s)).join(', ') || 'aucun'}.` };
}, { h: 'Accessible : atteignable depuis un état initial. Co-accessible : un état final est atteignable depuis lui.' });

AG.gen('logique', 'fnc-modeles', () => {
  const vs = ['x', 'y', 'z'], lit = () => (Math.random() < .5 ? '¬' : '') + pick(vs);
  const C = Array.from({ length: int(3, 4) }, () => { let a, b; do { a = lit(); b = lit(); } while (a.replace('¬', '') === b.replace('¬', '')); return [a, b]; });
  const ev = (l, v) => l[0] === '¬' ? !v[l[1]] : v[l]; const m = G.vals(vs).filter(v => C.every(c => c.some(l => ev(l, v)))).length;
  return { q: `Combien de modèles (sur x, y, z) a la formule 2-SAT \`${C.map(c => '(' + c.join(' ∨ ') + ')').join(' ∧ ')}\` ?`, a: m, w: range(0, 8).filter(x => x !== m), e: `On teste les 8 valuations. La satisfiabilité de 2-SAT se décide en temps linéaire avec le graphe d'implication (¬a → b, ¬b → a) et ses composantes fortement connexes.` };
}, { h: 'Chaque clause a ∨ b exclut les valuations où a et b sont tous deux faux.' });

const REGS2 = ['(a|b)*abb', 'a*b*', '(ab)*', '(a|ba)*', 'a(a|b)*a', '(aa|b)*', 'b*ab*', '(a|b)*aa(a|b)*', '(b|ab)*', '(aa)*(bb)*', '(a|b)*b', 'a(ba)*', '(a|b)(a|b)*', 'b*(abb*)*'];
AG.gen('logique', 'regex-compte', () => {
  const e = pick(REGS2), re = new RegExp('^(' + e + ')$'), n = int(2, 4), c = nWords(n).filter(w => re.test(w)).length;
  return { q: `Combien de mots de longueur exactement ${n} appartiennent au langage de \`${e}\` ?`, a: c, w: G.near(c, [2 ** n]), e: `Mots de longueur ${n} : ${nWords(n).filter(w => re.test(w)).join(', ') || 'aucun'}.` };
}, { h: 'Énumérer les 2^n mots de longueur n ou raisonner sur la structure de l\'expression.' });

AG.gen('logique', 'thompson', () => {
  const e = pick(['a|b', 'ab', 'a*', '(a|b)*', 'ab*', '(ab)*', 'a|bc', '(a|b)c', 'a*b*']);
  // convention : lettre 2 états ; union +2 ; concaténation : on relie par ε (pas de fusion) ; étoile +2
  const parse = s => { let i = 0; const E = () => { let x = T(); while (s[i] === '|') { i++; x = { op: '|', a: x, b: T() }; } return x; }; const T = () => { let x = F(); while (i < s.length && s[i] !== '|' && s[i] !== ')') x = { op: '.', a: x, b: F() }; return x; }; const F = () => { let x; if (s[i] === '(') { i++; x = E(); i++; } else x = { op: 'l', c: s[i++] }; while (s[i] === '*') { i++; x = { op: '*', a: x }; } return x; }; return E(); };
  const cnt = x => x.op === 'l' ? 2 : x.op === '|' ? cnt(x.a) + cnt(x.b) + 2 : x.op === '.' ? cnt(x.a) + cnt(x.b) : cnt(x.a) + 2;
  const a = cnt(parse(e)), L = (e.match(/[a-c]/g) || []).length;
  return { q: `Construction de Thompson (lettre : 2 états ; union et étoile : 2 nouveaux états ; concaténation : on relie par une ε-transition). Combien d'états a l'automate de \`${e}\` ?`, a, w: G.near(a, [L + 1, 2 * L]), e: `Avec cette convention, chaque lettre, union et étoile apporte 2 états : ${a}. L'automate a une taille linéaire en l'expression, avec des ε-transitions.` };
}, { h: 'Compter 2 états par lettre, par union et par étoile.' });

/* ================= CALCULABILITÉ / COMPLEXITÉ ================= */
const randCNF3 = (nv, m) => { const vs = range(1, nv).map(i => 'x' + i); return Array.from({ length: m }, () => sample(vs, 3).map(v => (Math.random() < .5 ? '¬' : '') + v)); };
const showCNF = C => C.map(c => '(' + c.join(' ∨ ') + ')').join(' ∧ ');
AG.gen('calc', '3sat-stable', () => {
  const m = int(2, 4), C = randCNF3(int(3, 4), m);
  let conf = 0; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (const a of C[i]) for (const b of C[j]) if (a.replace('¬', '') === b.replace('¬', '') && a !== b) conf++;
  const kind = pick(['sommets', 'aretes', 'seuil']);
  if (kind === 'sommets') return { q: `Réduction 3-SAT ≤ₚ STABLE : un sommet par occurrence de littéral, triangle par clause, arête entre littéraux opposés. Combien de sommets pour \`${showCNF(C)}\` ?`, a: 3 * m, w: [m, 2 * m, 3 * m + 3, 6 * m, 3 * m - 1, 4 * m], e: `3 sommets par clause : 3 × ${m} = ${3 * m}.` };
  if (kind === 'seuil') return { q: `Réduction 3-SAT ≤ₚ STABLE pour \`${showCNF(C)}\` : quelle taille k de stable cherche-t-on ?`, a: m, w: [3 * m, m + 1, m - 1, 2 * m, Math.ceil(m / 2), 3], e: `La formule est satisfiable ssi le graphe a un stable de taille m = ${m} (un littéral vrai choisi par clause).` };
  return { q: `Réduction 3-SAT ≤ₚ STABLE (triangle par clause + arêtes entre littéraux opposés de clauses différentes). Combien d'arêtes pour \`${showCNF(C)}\` ?`, a: 3 * m + conf, w: G.near(3 * m + conf, [3 * m, conf]), e: `${3 * m} arêtes de triangles + ${conf} arêtes de conflit (x / ¬x) = ${3 * m + conf}.` };
}, { n: 3, h: 'Un sommet par occurrence de littéral ; on cherche un stable contenant un sommet par clause.' });

const smallGraph = () => { const n = int(5, 6), ids = G.letters(n), E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < .45) E.push([ids[i], ids[j], null]); return { ids, E }; };
AG.gen('calc', 'clique-stable-couverture', () => {
  const g = smallGraph(), n = g.ids.length, adj = (a, b) => g.E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
  let cl = 0, st = 0; for (let m = 1; m < 1 << n; m++) { const S = g.ids.filter((_, i) => m >> i & 1); let c = true, s = true; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { if (adj(S[i], S[j])) s = false; else c = false; } if (c) cl = Math.max(cl, S.length); if (s) st = Math.max(st, S.length); }
  const kind = pick(['clique', 'stable', 'couverture']), a = kind === 'clique' ? cl : kind === 'stable' ? st : n - st;
  const lab = { clique: 'la plus grande clique', stable: 'le plus grand stable (ensemble indépendant)', couverture: 'la plus petite couverture de sommets' }[kind];
  return { q: `Quelle est la taille de ${lab} de ce graphe ?`, s: { type: 'graph', nodes: g.ids.map(id => ({ id })), edges: g.E }, a, w: range(0, 6).filter(x => x !== a), e: `Clique max ${cl}, stable max ${st}, couverture min ${n} − ${st} = ${n - st} (le complémentaire d'un stable est une couverture). Ces problèmes de décision sont NP-complets.` };
}, { n: 3, h: 'S est un stable ssi V \\ S est une couverture ; S est une clique ssi S est un stable du complémentaire.' });

AG.gen('calc', 'certificat-coloration', () => {
  for (let t = 0; t < 40; t++) {
    const g = smallGraph(); if (g.E.length < 5) continue;
    const ok = [], ko = []; for (let i = 0; i < 400 && (ok.length < 1 || ko.length < 8); i++) { const c = g.ids.map(() => pick(['1', '2', '3'])); const good = g.E.every(([a, b]) => c[g.ids.indexOf(a)] !== c[g.ids.indexOf(b)]); const s = g.ids.map((x, j) => x + '=' + c[j]).join(' '); (good ? ok : ko).push(s); }
    if (!ok.length || ko.length < 5) continue;
    return { q: 'Lequel de ces certificats est une 3-coloration **valide** de ce graphe ?', s: { type: 'graph', nodes: g.ids.map(id => ({ id })), edges: g.E }, a: pick(ok), w: [...new Set(ko)], e: 'On vérifie en temps polynomial que chaque arête relie deux couleurs différentes : c\'est pourquoi 3-COLORATION est dans NP.' };
  }
}, { h: 'Vérifier chaque arête : ses deux extrémités doivent avoir des couleurs différentes.' });

AG.gen('calc', 'sat-certificat', () => {
  for (let t = 0; t < 40; t++) {
    const C = randCNF3(4, int(3, 4)), vs = ['x1', 'x2', 'x3', 'x4'];
    const ev = (l, v) => l[0] === '¬' ? !v[l.slice(1)] : v[l];
    const all = G.vals(vs), ok = all.filter(v => C.every(c => c.some(l => ev(l, v)))), ko = all.filter(v => !C.every(c => c.some(l => ev(l, v))));
    if (!ok.length || ko.length < 5) continue;
    const sh = v => vs.map(x => (v[x] ? 1 : 0)).join('');
    return { q: `Quelle valuation (x1 x2 x3 x4) satisfait \`${showCNF(C)}\` ?`, a: sh(pick(ok)), w: sample(ko, 6).map(sh), e: `Une valuation est un certificat de taille polynomiale vérifiable en temps linéaire. Modèles : ${ok.map(sh).join(', ')}.` };
  }
}, { h: 'Une clause est satisfaite si au moins un de ses littéraux est vrai.' });

AG.gen('calc', 'diagonale', () => {
  const n = 5, M = Array.from({ length: n }, () => Array.from({ length: n }, () => int(0, 1)));
  const d = M.map((r, i) => 1 - r[i]).join('');
  const w = [M.map((r, i) => r[i]).join(''), ...M.map(r => r.join('')), d.split('').reverse().join('')];
  return { q: 'Le tableau donne fᵢ(j) pour cinq suites binaires f₀…f₄. Quelle suite (pour j = 0…4) diffère de chacune des fᵢ par l\'argument diagonal de Cantor ?', s: { type: 'table', head: ['', ...range(0, 4).map(j => 'j=' + j)], rows: M.map((r, i) => ['f' + i, ...r]) }, a: d, w, e: 'On prend g(i) = 1 − fᵢ(i) : g diffère de fᵢ en i. C\'est le schéma de la preuve d\'indécidabilité de l\'arrêt.' };
}, { h: 'Inverser chaque coefficient diagonal fᵢ(i).' });

/* ================= IA ================= */
AG.gen('ia', 'cosinus', () => {
  const u = Array.from({ length: 3 }, () => int(0, 5)), v = Array.from({ length: 3 }, () => int(0, 5));
  if (!u.some(x => x) || !v.some(x => x)) return null;
  const dot = u.reduce((s, x, i) => s + x * v[i], 0), nu = Math.hypot(...u), nv = Math.hypot(...v), c = dot / (nu * nv);
  return { q: `Quelle est la similarité cosinus entre (${u.join(', ')}) et (${v.join(', ')}) (arrondie au centième) ?`, a: fix(c), w: [fix(dot / (nu + nv)), fix(1 - c), fix(dot / (nu * nu)), fix(c / 2), fix(Math.min(1, c + .1)), fix(Math.max(0, c - .1)), '1', '0'], e: `u · v = ${dot}, ‖u‖ = ${fix(nu)}, ‖v‖ = ${fix(nv)} : cos = ${fix(c)}.` };
}, { h: 'cos(u, v) = u · v / (‖u‖ ‖v‖).' });

const H2 = (p, n) => { const t = p + n; return t === 0 || p === 0 || n === 0 ? 0 : -(p / t) * Math.log2(p / t) - (n / t) * Math.log2(n / t); };
AG.gen('ia', 'gain', () => {
  const p1 = int(0, 5), n1 = int(0, 5), p2 = int(0, 5), n2 = int(0, 5), P = p1 + p2, N = n1 + n2, T = P + N; if (p1 + n1 === 0 || p2 + n2 === 0) return null;
  const g = H2(P, N) - ((p1 + n1) / T) * H2(p1, n1) - ((p2 + n2) / T) * H2(p2, n2);
  return { q: 'Quel est le gain d\'information (en bits, arrondi au centième) de l\'attribut A ?', s: { type: 'table', head: ['', 'classe +', 'classe −'], rows: [['A = vrai', p1, n1], ['A = faux', p2, n2]] }, a: fix(g), w: [fix(H2(P, N)), fix(H2(P, N) - g), fix(g + .1), fix(Math.abs(g - .1)), fix(H2(p1, n1)), fix(H2(p2, n2)), '1', '0,5'], e: `H(S) = ${fix(H2(P, N))}. Gain = H(S) − Σ |Sᵥ|/|S| · H(Sᵥ) = ${fix(g)}. ID3 choisit l'attribut de gain maximal.` };
}, { h: 'Gain = entropie avant − moyenne pondérée des entropies des sous-ensembles.' });

AG.gen('ia', 'admissible', () => {
  const g = G.randGraph(5, 2, true); g.E.forEach(e => e[2] = int(1, 7)); const A = G.adj(g.ids, g.E, false);
  const goal = 'E', d = G.dijkstra(A, goal).d, kind = pick(['admissible', 'non']);
  const mk = adm => g.ids.map(x => x === goal ? 0 : adm ? int(0, d[x]) : d[x] + int(1, 3));
  const show = h => g.ids.map((x, i) => `h(${x})=${h[i]}`).join(' ');
  const good = [], bad = []; for (let i = 0; i < 40; i++) { const h = g.ids.map(x => x === goal ? 0 : int(0, d[x] + 2)); (h.every((v, i) => v <= d[g.ids[i]]) ? good : bad).push(show(h)); }
  if (kind === 'admissible') { const a = show(mk(true)); return { q: `But : ${goal}. Laquelle de ces heuristiques est **admissible** ?`, s: gs(g, false), a, w: [...new Set(bad)], e: `Admissible : h(x) ≤ distance réelle au but pour tout x. Distances réelles : ${g.ids.map(x => x + ' = ' + d[x]).join(', ')}.` }; }
  const a = show(mk(false)); return { q: `But : ${goal}. Laquelle de ces heuristiques n'est **pas** admissible ?`, s: gs(g, false), a, w: [...new Set(good.filter(x => x !== a))], e: `Il suffit d'un sommet où h dépasse la vraie distance. Distances réelles : ${g.ids.map(x => x + ' = ' + d[x]).join(', ')}.` };
}, { n: 2, h: 'Calculer les vraies distances au but (Dijkstra depuis le but) puis comparer.' });

AG.gen('ia', 'astar', () => {
  const g = G.randGraph(6, 3, true); g.E.forEach(e => e[2] = int(1, 6)); const A = G.adj(g.ids, g.E, false), goal = 'F', d = G.dijkstra(A, goal).d;
  const h = {}; g.ids.forEach(x => h[x] = Math.max(0, d[x] - int(0, 2)));
  const gS = { A: 0 }, open = new Set(['A']), closed = new Set(), order = [];
  while (open.size) { let u = null; for (const x of open) if (u === null || gS[x] + h[x] < gS[u] + h[u] || (gS[x] + h[x] === gS[u] + h[u] && x < u)) u = x; open.delete(u); closed.add(u); order.push(u); if (u === goal) break; for (const [v, w] of A[u]) if (!closed.has(v) && (gS[v] == null || gS[u] + w < gS[v])) { gS[v] = gS[u] + w; open.add(v); } }
  if (order.length < 3) return null;
  return { q: `A* de A vers F (égalités départagées par ordre alphabétique). Heuristique : ${g.ids.map(x => `h(${x}) = ${h[x]}`).join(', ')}. Dans quel ordre les sommets sont-ils développés ?`, s: gs(g, false), a: G.seq(order),
    w: [G.seq(G.dijkstra(A, 'A').order.slice(0, order.length)), G.seq(G.bfs(A, 'A').slice(0, order.length)), ...G.perturb(order.slice(1, -1)).map(x => G.seq(['A', ...x, goal]))], e: `On développe le sommet ouvert de plus petit f = g + h. Coût trouvé : ${gS[goal]} (optimal car h est admissible).` };
}, { h: 'A* développe toujours le sommet ouvert de plus petit f(x) = g(x) + h(x).' });

AG.gen('ia', 'attracteur', () => {
  // jeu d'accessibilité : positions de J1 (ronds) et J2 ; J1 veut atteindre la cible
  for (let t = 0; t < 60; t++) {
    const ids = G.letters(7), own = {}; ids.forEach(x => own[x] = Math.random() < .5 ? 1 : 2);
    const E = []; ids.forEach(x => sample(ids.filter(y => y !== x), int(1, 2)).forEach(y => E.push([x, y, null])));
    const tgt = new Set([pick(ids)]), Att = new Set(tgt); let ch = true;
    while (ch) { ch = false; for (const x of ids) { if (Att.has(x)) continue; const succ = E.filter(e => e[0] === x).map(e => e[1]); if ((own[x] === 1 && succ.some(y => Att.has(y))) || (own[x] === 2 && succ.every(y => Att.has(y)))) { Att.add(x); ch = true; } } }
    const a = Att.size; if (a === 1 || a === 7) continue;
    return { q: `Jeu d'accessibilité : J1 joue sur ${ids.filter(x => own[x] === 1).join(', ')}, J2 sur ${ids.filter(x => own[x] === 2).join(', ')}. J1 veut atteindre ${[...tgt][0]}. Combien de positions sont dans l'attracteur de J1 (cible comprise) ?`, s: { type: 'graph', dir: true, nodes: ids.map(id => ({ id })), edges: E }, a, w: range(1, 7).filter(x => x !== a),
      e: `Attracteur : ${[...Att].sort().join(', ')}. On ajoute une position de J1 si **un** successeur est dans l'attracteur, une position de J2 si **tous** ses successeurs y sont.` };
  }
}, { h: 'Calcul itératif : J1 a besoin d\'un bon coup, J2 doit être forcé (tous ses coups mènent à l\'attracteur).' });

AG.gen('ia', 'cah', () => {
  const xs = sample(range(0, 30), 5).sort((a, b) => a - b); const C = xs.map(x => [x]); const merges = [];
  const link = pick(['minimum (saut minimal)', 'maximum (diamètre)']), f = link[1] === 'i' ? Math.min : Math.max;
  const dist = (A, B) => f(...A.flatMap(a => B.map(b => Math.abs(a - b))));
  while (C.length > 1) { let bi = 0, bj = 1; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) if (dist(C[i], C[j]) < dist(C[bi], C[bj])) { bi = i; bj = j; } merges.push(dist(C[bi], C[bj])); C[bi] = [...C[bi], ...C[bj]]; C.splice(bj, 1); }
  const k = int(2, 4), a = merges[k - 1];
  return { q: `Classification hiérarchique ascendante des points ${G.seq(xs)} sur une droite, lien **${link}**. À quelle distance se fait la ${k}e fusion ?`, a, w: G.near(a, merges), e: `Distances des fusions successives : ${G.seq(merges)}. On fusionne à chaque étape les deux classes les plus proches.` };
}, { h: 'Lien minimum : distance entre les deux points les plus proches des classes ; lien maximum : les plus éloignés.' });

AG.gen('ia', 'normalisation', () => {
  const xs = sample(range(0, 50), 5), x = pick(xs), mn = Math.min(...xs), mx = Math.max(...xs), a = (x - mn) / (mx - mn);
  return { q: `Normalisation min-max des valeurs ${G.seq(xs)} dans [0, 1]. Que devient ${x} (arrondi au centième) ?`, a: fix(a), w: [fix(x / mx), fix(1 - a), fix((x - mn) / mx), fix(x / (mx + mn)), fix(Math.min(1, a + .1)), fix(Math.max(0, a - .1))], e: `(x − min) / (max − min) = (${x} − ${mn}) / (${mx} − ${mn}) = ${fix(a)}. Sans normalisation, un descripteur à grande échelle écrase les autres dans une distance.` };
}, { h: 'x\' = (x − min) / (max − min).' });

AG.gen('ia', 'arbre-kd', () => {
  const P = []; const used = new Set(); while (P.length < 7) { const x = int(0, 9), y = int(0, 9); if (used.has(x) || used.has('y' + y)) continue; used.add(x); used.add('y' + y); P.push({ x, y }); }
  const build = (pts, d) => { if (!pts.length) return null; const k = d % 2 ? 'y' : 'x'; const s = pts.slice().sort((a, b) => a[k] - b[k]); const m = s.length >> 1; return { v: `(${s[m].x},${s[m].y})`, l: build(s.slice(0, m), d + 1), r: build(s.slice(m + 1), d + 1) }; };
  const t = build(P, 0), sh = p => `(${p.x},${p.y})`;
  const kind = pick(['racine', 'gauche']);
  if (kind === 'racine') return { q: `On construit un arbre 2-d (coupe d'abord selon x, médiane = élément d'indice ⌊n/2⌋ après tri) sur ${P.map(sh).join(' ')}. Quel point est à la racine ?`, a: t.v, w: P.map(sh), e: 'Arbre obtenu :', es: { type: 'tree', root: G.toTree(t) } };
  return { q: `On construit un arbre 2-d (coupe selon x à la racine, puis y, médiane = indice ⌊n/2⌋ après tri) sur ${P.map(sh).join(' ')}. Quel est le fils gauche de la racine ?`, a: t.l.v, w: P.map(sh), e: 'Arbre obtenu :', es: { type: 'tree', root: G.toTree(t) } };
}, { n: 2, h: 'À la profondeur paire on coupe selon x, à la profondeur impaire selon y, en prenant la médiane.' });

}
