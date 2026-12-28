/* Problèmes en plusieurs parties : un énoncé commun (texte, schéma) et 4 à 6 questions liées, comme à l'écrit.
   Chaque générateur rend { ctx, s, parts: [{ q, a, w, e }] } ; une partie est une question à 6 réponses. */
{
const AG = window.AG, R = AG.R, G = AG.G, { int, pick, shuffle, sample } = R;
AG.PROBS = [];
const P = (th, id, t, gen) => AG.PROBS.push({ th, id, t, gen });
const nums = (v, k = 8, lo = 0) => shuffle([...new Set([v - 1, v + 1, v - 2, v + 2, v + 3, v * 2, v - 3, v + 4, v + 5].filter(x => x >= lo && x !== v))]).slice(0, k);
const perms = (arr, k = 6) => { const s = new Set([arr.join(', ')]); for (let t = 0; t < 200 && s.size < k; t++) { const c = arr.slice(); const i = int(0, c.length - 1), j = int(0, c.length - 1); [c[i], c[j]] = [c[j], c[i]]; if (Math.random() < .5) { const a = int(0, c.length - 1), b = int(0, c.length - 1); [c[a], c[b]] = [c[b], c[a]]; } s.add(c.join(', ')); } return [...s].slice(1); };

// matérialise un problème : une question par partie, avec l'énoncé commun attaché
AG.buildProblem = function (p) {
  for (let t = 0; t < 40; t++) {
    let pb = null; try { pb = p.gen(); } catch (e) { console.error(p.id, e); }
    if (!pb) continue;
    const n = pb.parts.length, ctx = { t: p.t, txt: pb.ctx, s: pb.s || null };
    const qs = pb.parts.map((part, k) => {
      // réponse numérique : on complète les leurres avec des valeurs voisines s'il en manque
      const w = typeof part.a === 'number' ? [...part.w, ...nums(part.a, 12, Math.min(0, part.a))] : part.w;
      const src = { id: `${p.th}:pb:${p.id}:${k}`, th: p.th, k: 'exo', make: () => ({ ...part, w }) };
      if (new Set(w.map(String).filter(x => x !== String(part.a))).size < 5) return null;
      const q = AG.build(src);
      if (q) { q.ctx = ctx; q.part = [k + 1, n]; }
      return q;
    });
    if (qs.every(Boolean)) return qs;
  }
  return [];
};

/* ---------- Automate ---------- */
P('logique', 'afd', 'Un automate déterministe', () => {
  const A = G.randDFA(3), words = n => Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (_, i) => (m >> (n - 1 - i)) & 1 ? 'b' : 'a').join(''));
  const acc3 = words(3).filter(w => G.runDFA(A, w)).length;
  const all = [0, 1, 2, 3, 4].flatMap(words), acc = all.filter(w => G.runDFA(A, w)), rej = all.filter(w => !G.runDFA(A, w));
  if (!acc.length || rej.length < 5 || acc.length < 2) return null;
  const reach = new Set(['q0']), f = ['q0']; while (f.length) { const s = f.pop(); for (const c of 'ab') { const t = A.d[s][c]; if (!reach.has(t)) { reach.add(t); f.push(t); } } }
  const w1 = pick(words(4)), run = w => { let s = 'q0'; for (const c of w) s = A.d[s][c]; return s; };
  const shortest = acc.find(w => true), good = pick(acc.filter(w => w.length >= 2) .concat(acc).slice(0, 4));
  const show = w => w === '' ? 'ε' : w;
  return { ctx: `On considère l'automate déterministe ci-dessous sur l'alphabet {a, b}, d'état initial q0 (états finaux doublement cerclés).`, s: G.dfaSchema(A),
    parts: [
      { q: `Dans quel état arrive-t-on après avoir lu le mot ${w1} ?`, a: run(w1), w: ['q0', 'q1', 'q2', 'aucun : l\'automate se bloque', 'q0 et q2 à la fois', 'q3'], e: `On suit une transition par lettre depuis q0 : on termine en ${run(w1)}.` },
      { q: 'Lequel de ces mots est accepté ?', a: show(good), w: sample(rej.filter(w => w.length >= 1), 5).map(show), e: `${show(good)} mène à un état final ; les autres mots finissent dans un état non final.` },
      { q: 'Quel est le plus court mot accepté (le premier dans l\'ordre alphabétique en cas d\'égalité) ?', a: show(shortest), w: [...new Set([...acc.slice(1, 4), ...rej.slice(0, 6)].map(show))].filter(x => x !== show(shortest)), e: `Un parcours en largeur depuis q0 trouve d'abord ${show(shortest)}.` },
      { q: 'Combien de mots de longueur 3 sont acceptés ?', a: acc3, w: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== acc3), e: `Il y a 8 mots de longueur 3 ; on teste chacun : ${words(3).filter(w => G.runDFA(A, w)).join(', ') || 'aucun'}.` },
      { q: 'Combien d\'états sont accessibles depuis q0 ?', a: reach.size, w: [0, 1, 2, 3, 4, 5, 6].filter(x => x !== reach.size), e: `États accessibles : ${[...reach].sort().join(', ')}.` },
    ] };
});

/* ---------- Graphe pondéré ---------- */
P('algo', 'graphe', 'Un graphe pondéré', () => {
  const n = int(6, 7), g = G.randGraph(n, int(2, 3), true), A = G.adj(g.ids, g.E, false);
  const deg = Object.fromEntries(g.ids.map(x => [x, A[x].length])), v = pick(g.ids.slice(1));
  const B = G.bfs(A, 'A');
  const dist = { A: 0 }, done = new Set(); while (done.size < n) { let u = null; for (const x of g.ids) if (!done.has(x) && dist[x] !== undefined && (u === null || dist[x] < dist[u])) u = x; done.add(u); for (const [y, w] of A[u]) if (dist[y] === undefined || dist[u] + w < dist[y]) dist[y] = dist[u] + w; }
  const t = pick(g.ids.slice(2));
  const comp = Object.fromEntries(g.ids.map(x => [x, x])), find = x => comp[x] === x ? x : (comp[x] = find(comp[x]));
  let acm = 0; g.E.slice().sort((a, b) => a[2] - b[2]).forEach(([a, b, w]) => { if (find(a) !== find(b)) { comp[find(a)] = find(b); acm += w; } });
  const tot = g.E.reduce((s, e) => s + e[2], 0);
  return { ctx: `On considère le graphe non orienté pondéré ci-dessous, à ${n} sommets et ${g.E.length} arêtes. Les voisins sont toujours examinés par ordre alphabétique.`, s: { type: 'graph', nodes: g.nodes, edges: g.E },
    parts: [
      { q: `Quel est le degré du sommet ${v} ?`, a: deg[v], w: [0, 1, 2, 3, 4, 5, 6].filter(x => x !== deg[v]), e: `${v} a pour voisins ${A[v].map(x => x[0]).join(', ')}.` },
      { q: 'Dans quel ordre un parcours en largeur depuis A visite-t-il les sommets ?', a: B.join(', '), w: perms(B), e: 'On traite les sommets dans l\'ordre de la file : d\'abord A, puis ses voisins par ordre alphabétique, puis les voisins de ceux-ci.' },
      { q: `Quelle est la distance (somme des poids) du plus court chemin de A à ${t} ?`, a: dist[t], w: nums(dist[t], 8, 1), e: `Dijkstra depuis A donne : ${g.ids.map(x => x + ' = ' + dist[x]).join(', ')}.` },
      { q: 'Quel est le poids total d\'un arbre couvrant de poids minimal ?', a: acm, w: [...nums(acm, 6, 1), tot], e: `Kruskal : on prend les arêtes par poids croissant en évitant les cycles. Poids total ${acm}.` },
      { q: 'Combien d\'arêtes faut-il retirer, au minimum, pour obtenir un arbre couvrant ?', a: g.E.length - n + 1, w: nums(g.E.length - n + 1, 8, 0).concat([n - 1, g.E.length]), e: `Un arbre à ${n} sommets a ${n - 1} arêtes : il faut en retirer ${g.E.length} − ${n - 1} = ${g.E.length - n + 1}.` },
    ] };
});

/* ---------- Arbre binaire de recherche ---------- */
P('algo', 'abr', 'Un arbre binaire de recherche', () => {
  const keys = sample(Array.from({ length: 40 }, (_, i) => i + 1), 8);
  let root = null; const ins = (t, v) => t ? (v < t.v ? { ...t, g: ins(t.g, v) } : { ...t, d: ins(t.d, v) }) : { v, g: null, d: null };
  keys.forEach(k => root = ins(root, k));
  const h = t => t ? 1 + Math.max(h(t.g), h(t.d)) : -1, pre = t => t ? [t.v, ...pre(t.g), ...pre(t.d)] : [], post = t => t ? [...post(t.g), ...post(t.d), t.v] : [];
  const leaves = t => !t ? 0 : !t.g && !t.d ? 1 : leaves(t.g) + leaves(t.d);
  const mn = t => t.g ? mn(t.g) : t.v, succ = root.d ? mn(root.d) : (root.g ? root.g.v : null);
  if (succ === null) return null;
  const sorted = keys.slice().sort((a, b) => a - b);
  return { ctx: `On insère successivement, dans un ABR initialement vide, les clés : ${keys.join(', ')} (sans rééquilibrage ; hauteur d'une feuille = 0).`,
    parts: [
      { q: 'Quelle est la hauteur de l\'arbre obtenu ?', a: h(root), w: [1, 2, 3, 4, 5, 6, 7].filter(x => x !== h(root)), e: `La hauteur est la longueur du plus long chemin de la racine ${root.v} à une feuille : ${h(root)}.` },
      { q: 'Quel est son parcours préfixe ?', a: pre(root).join(', '), w: [keys.join(', '), sorted.join(', '), post(root).join(', '), ...perms(pre(root), 4)], e: 'Préfixe : la racine, puis le sous-arbre gauche, puis le droit, récursivement.' },
      { q: 'Combien a-t-il de feuilles ?', a: leaves(root), w: [1, 2, 3, 4, 5, 6].filter(x => x !== leaves(root)), e: `Une feuille n'a aucun fils ; on en compte ${leaves(root)}.` },
      { q: 'Quel est son parcours infixe ?', a: sorted.join(', '), w: [keys.join(', '), pre(root).join(', '), post(root).join(', '), ...perms(sorted, 3)], e: 'Le parcours infixe d\'un ABR donne toujours les clés triées.' },
      { q: `On supprime la racine ${root.v} en la remplaçant par ${root.d ? 'son successeur (le minimum du sous-arbre droit)' : 'son fils gauche'}. Quelle est la nouvelle racine ?`, a: succ, w: sample(keys.filter(k => k !== succ), 5), e: root.d ? `Le successeur de ${root.v} est la plus petite clé du sous-arbre droit : ${succ}.` : `La racine n'a pas de fils droit : son fils gauche ${succ} prend sa place.` },
    ] };
});

/* ---------- Tas ---------- */
P('algo', 'tas', 'Un tas-max dans un tableau', () => {
  const vals = sample(Array.from({ length: 50 }, (_, i) => i + 1), 7), t = [];
  const up = () => { let i = t.length - 1; while (i > 0 && t[(i - 1) >> 1] < t[i]) { [t[i], t[(i - 1) >> 1]] = [t[(i - 1) >> 1], t[i]]; i = (i - 1) >> 1; } };
  vals.forEach(v => { t.push(v); up(); });
  const after = t.slice(); const mx = after[0]; after[0] = after.pop(); let i = 0;
  for (;;) { const g = 2 * i + 1, d = g + 1; let m = i; if (g < after.length && after[g] > after[m]) m = g; if (d < after.length && after[d] > after[m]) m = d; if (m === i) break; [after[i], after[m]] = [after[m], after[i]]; i = m; }
  const swaps = (() => { const u = []; let c = 0; vals.forEach(v => { u.push(v); let k = u.length - 1; while (k > 0 && u[(k - 1) >> 1] < u[k]) { [u[k], u[(k - 1) >> 1]] = [u[(k - 1) >> 1], u[k]]; k = (k - 1) >> 1; c++; } }); return c; })();
  return { ctx: `On insère successivement ${vals.join(', ')} dans un tas-max vide, stocké dans un tableau indexé à partir de 0 (les fils de i sont 2i + 1 et 2i + 2).`,
    parts: [
      { q: 'Quel est le tableau après les 7 insertions ?', a: '[' + t.join(', ') + ']', w: ['[' + vals.join(', ') + ']', '[' + vals.slice().sort((a, b) => b - a).join(', ') + ']', ...perms(t, 6).map(x => '[' + x + ']')], e: 'Chaque nouvel élément est placé à la fin puis remonte tant qu\'il est plus grand que son père.' },
      { q: 'Combien d\'échanges ont été faits au total pendant ces insertions ?', a: swaps, w: nums(swaps, 8, 0), e: `En comptant les remontées de chaque insertion : ${swaps} échanges.` },
      { q: 'Quel est le père de la case d\'indice 5 ?', a: t[2], w: sample(t.filter(x => x !== t[2]), 5), e: `Le père de l'indice 5 est l'indice ⌊(5 − 1) / 2⌋ = 2, qui contient ${t[2]}.` },
      { q: `On extrait le maximum (${mx}). Quel est le tableau ensuite ?`, a: '[' + after.join(', ') + ']', w: ['[' + t.slice(1).join(', ') + ']', ...perms(after, 6).map(x => '[' + x + ']')], e: 'On met le dernier élément à la racine, puis on le fait descendre en l\'échangeant avec son plus grand fils tant que nécessaire.' },
    ] };
});

/* ---------- Réseau : découpage en sous-réseaux ---------- */
P('reseau', 'cidr', 'Un plan d\'adressage', () => {
  const n = pick([22, 23, 24, 25]), ip = [pick([10, 172, 192]), int(0, 255), int(0, 255), int(0, 255)];
  const v = ((ip[0] << 24) | (ip[1] << 16) | (ip[2] << 8) | ip[3]) >>> 0, msk = n => (0xFFFFFFFF << (32 - n)) >>> 0;
  const dot = x => [24, 16, 8, 0].map(k => (x >>> k) & 255).join('.'), net = (v & msk(n)) >>> 0, bc = (net | (~msk(n) >>> 0)) >>> 0;
  const n2 = n + 2, size2 = 2 ** (32 - n2), sub3 = net + 2 * size2, bc3 = sub3 + size2 - 1;
  return { ctx: `Une entreprise reçoit le bloc contenant l'adresse ${ip.join('.')}/${n}. Elle veut le découper en 4 sous-réseaux de même taille.`,
    parts: [
      { q: `Quel est le masque du bloc /${n} ?`, a: dot(msk(n)), w: [dot(msk(n - 1)), dot(msk(n + 1)), dot(msk(n + 2)), '255.255.255.0', '255.255.0.0', '255.255.255.255'], e: `${n} bits à 1 : ${dot(msk(n))}.` },
      { q: 'Quelle est l\'adresse du réseau ?', a: dot(net), w: [ip.join('.'), dot(bc), dot((v & msk(n - 1)) >>> 0), dot((v & msk(n + 1)) >>> 0), dot((v & msk(24)) >>> 0), dot(net + 1), dot(net + 2 ** (32 - n)), dot(net - 2 ** (32 - n)), dot(net + 2 ** (33 - n))], e: `Adresse ET masque = ${dot(net)}.` },
      { q: 'Combien de machines peut-on adresser dans le bloc entier ?', a: 2 ** (32 - n) - 2, w: [2 ** (32 - n), 2 ** (32 - n) - 1, 2 ** (31 - n) - 2, 2 ** (33 - n) - 2, 32 - n, 2 ** (32 - n) + 2], e: `2^${32 - n} − 2 = ${2 ** (32 - n) - 2}.` },
      { q: 'Quel est le préfixe de chacun des 4 sous-réseaux ?', a: '/' + n2, w: ['/' + (n + 1), '/' + (n + 3), '/' + (n + 4), '/' + n, '/' + (n - 2)], e: '4 = 2² sous-réseaux : on emprunte 2 bits à la partie machine.' },
      { q: 'Quelle est l\'adresse de diffusion du troisième sous-réseau ?', a: dot(bc3), w: [dot(sub3), dot(bc3 - size2), dot(bc3 + size2), dot(bc3 - 1), dot(sub3 - 1), dot(bc3 + 1), dot(sub3 + 1), dot(net + size2 - 1)], e: `Les sous-réseaux font ${size2} adresses ; le 3e commence à ${dot(sub3)} et finit à ${dot(bc3)}.` },
    ] };
});

/* ---------- Logique : une formule ---------- */
P('logique', 'formule', 'Une formule propositionnelle', () => {
  const vars = ['p', 'q', 'r']; let f, m;
  do { f = G.randF(3, vars); m = G.vals(vars).filter(v => G.evalF(f, v)).length; } while (!vars.every(x => G.showF(f).includes(x)) || m === 0 || m === 8);
  const V = G.vals(vars), v0 = pick(V), val = G.evalF(f, v0);
  const size = g => g.op === 'var' ? 1 : g.op === 'not' ? 1 + size(g.a) : 1 + size(g.a) + size(g.b);
  const hh = g => g.op === 'var' ? 0 : g.op === 'not' ? 1 + hh(g.a) : 1 + Math.max(hh(g.a), hh(g.b));
  const models = V.filter(v => G.evalF(f, v)).map(v => vars.map(x => v[x] ? 1 : 0).join(''));
  return { ctx: `On considère la formule φ = \`${G.showF(f)}\`.`,
    parts: [
      { q: 'Quelle est la taille de φ (nombre de nœuds de son arbre) ?', a: size(f), w: nums(size(f), 8, 1), e: 'Chaque variable et chaque connecteur compte pour un nœud.' },
      { q: 'Quelle est la hauteur de son arbre (une variable seule a la hauteur 0) ?', a: hh(f), w: [0, 1, 2, 3, 4, 5, 6].filter(x => x !== hh(f)), e: 'C\'est le nombre maximal de connecteurs imbriqués.' },
      { q: `Que vaut φ pour p = ${+v0.p}, q = ${+v0.q}, r = ${+v0.r} ?`, a: val ? 'vrai (1)' : 'faux (0)', w: [val ? 'faux (0)' : 'vrai (1)', 'indéfini', 'cela dépend de l\'ordre d\'évaluation', 'vrai et faux', 'on ne peut pas savoir sans FNC'], e: 'On évalue de l\'intérieur vers l\'extérieur.' },
      { q: 'Combien de modèles a φ (parmi les 8 valuations) ?', a: m, w: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== m), e: `Modèles (p q r) : ${models.join(', ')}.` },
      { q: 'Que peut-on dire de φ ?', a: 'Satisfiable mais pas une tautologie', w: ['Une tautologie', 'Insatisfiable', 'Équivalente à ⊤', 'Ni satisfiable ni insatisfiable', 'Indécidable'], e: `Elle a ${m} modèle${m > 1 ? 's' : ''} sur 8 : satisfiable, et pas valide.` },
    ] };
});

/* ---------- Système : fork en boucle ---------- */
P('systeme', 'fork', 'Des fork dans une boucle', () => {
  const k = int(2, 4);
  return { ctx: `On exécute ce programme C (on suppose que fork n'échoue jamais) :\n\`\`\`\nint main(void) {\n  for (int i = 0; i < ${k}; i++) {\n    fork();\n    printf("i = %d\\n", i);\n  }\n  return 0;\n}\n\`\`\``,
    parts: [
      { q: 'Combien de processus existent au total à la fin (père initial compris) ?', a: 2 ** k, w: [k, k + 1, 2 * k, 2 ** k - 1, 2 ** (k + 1), k * k].filter(x => x !== 2 ** k), e: `Chaque tour double le nombre de processus : 2^${k} = ${2 ** k}.` },
      { q: 'Combien de lignes sont affichées au total ?', a: 2 ** (k + 1) - 2, w: [2 ** k, 2 ** k - 1, k * 2 ** k, 2 ** (k + 1), k, 2 ** (k + 1) - 1].filter(x => x !== 2 ** (k + 1) - 2), e: `Au tour i, 2^(i+1) processus affichent une ligne : 2 + 4 + … + 2^${k} = 2^${k + 1} − 2 = ${2 ** (k + 1) - 2}.` },
      { q: `Combien de lignes « i = ${k - 1} » sont affichées ?`, a: 2 ** k, w: [k, 2 ** (k - 1), 1, 2 ** k - 1, 2 ** (k + 1)].filter(x => x !== 2 ** k), e: `Au dernier tour, les ${2 ** k} processus affichent chacun cette ligne.` },
      { q: 'Que deviennent les fils qui se terminent avant leur père, qui ne fait pas wait ?', a: 'Ils restent zombies jusqu\'à la fin du père', w: ['Ils sont tués immédiatement par le noyau', 'Ils deviennent orphelins et sont adoptés par init', 'Ils bloquent le père', 'Ils redémarrent la boucle', 'Ils sont fusionnés avec le père'], e: 'Un fils terminé dont le père n\'a pas appelé wait reste zombie. Quand le père se termine, init l\'adopte et le récupère.' },
      { q: 'L\'ordre des lignes affichées est-il toujours le même d\'une exécution à l\'autre ?', a: 'Non : il dépend de l\'ordonnanceur', w: ['Oui : le père affiche toujours avant ses fils', 'Oui : les fils affichent toujours avant le père', 'Oui : par ordre croissant de PID', 'Non : printf mélange les caractères', 'Oui : par ordre croissant de i'], e: 'Les processus s\'exécutent en parallèle ; l\'entrelacement est choisi par l\'ordonnanceur.' },
    ] };
});

/* ---------- Complexité : réduction 3-SAT → stable ---------- */
P('calc', 'stable', 'La réduction de 3-SAT à Stable', () => {
  const m = int(3, 5), vars = ['x', 'y', 'z', 't'].slice(0, int(3, 4));
  const cl = Array.from({ length: m }, () => sample(vars, 3).map(v => (Math.random() < .5 ? '¬' : '') + v));
  let conflict = 0; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (const a of cl[i]) for (const b of cl[j]) if (a === '¬' + b || b === '¬' + a) conflict++;
  return { ctx: `On réduit 3-SAT à Stable. Pour la formule à ${m} clauses\nφ = ${cl.map(c => '(' + c.join(' ∨ ') + ')').join(' ∧ ')},\non crée un sommet par littéral de chaque clause, on relie les 3 sommets d'une même clause (triangle), et on relie deux sommets de clauses différentes qui portent des littéraux opposés (x et ¬x).`,
    parts: [
      { q: 'Combien de sommets a le graphe construit ?', a: 3 * m, w: [m, 2 * m, 3 * m + 1, vars.length, 2 * vars.length, m * m], e: `Trois sommets par clause : 3 × ${m} = ${3 * m}.` },
      { q: 'Combien d\'arêtes « triangle » (à l\'intérieur des clauses) ?', a: 3 * m, w: [m, 6 * m, 2 * m, 3 * m + 3, m * m], e: 'Un triangle a 3 arêtes, un par clause.' },
      { q: 'Combien d\'arêtes « conflit » (littéraux opposés) ?', a: conflict, w: nums(conflict, 8, 0), e: `On compte les couples (x dans une clause, ¬x dans une autre) : ${conflict}.` },
      { q: 'Quelle taille de stable demande-t-on ?', a: m, w: [3 * m, vars.length, m - 1, m + 1, 2 * m], e: 'Un stable contient au plus un sommet par triangle ; φ est satisfiable si et seulement s\'il existe un stable de taille m (un littéral vrai par clause, sans conflit).' },
      { q: 'Pourquoi cette réduction montre-t-elle que Stable est NP-difficile ?', a: 'Elle se calcule en temps polynomial et préserve les réponses', w: ['Elle se calcule en temps exponentiel', 'Elle réduit Stable à 3-SAT', 'Elle montre que 3-SAT est dans P', 'Elle donne un algorithme polynomial pour Stable', 'Elle ne marche que pour 2-SAT'], e: 'On réduit un problème NP-complet connu (3-SAT) vers Stable, en temps polynomial, en préservant oui/non.' },
    ] };
});

/* ---------- OCaml : un programme à analyser ---------- */
P('ocaml', 'prog', 'Analyse d\'un programme OCaml', () => {
  const l = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], int(3, 5)), s = l.reduce((a, x) => a + x * x, 0);
  return { ctx: `On considère :\n\`\`\`\nlet rec f l = match l with\n  | [] -> 0\n  | x :: q -> x * x + f q\n\nlet g l =\n  let rec aux acc l = match l with\n    | [] -> acc\n    | x :: q -> aux (acc + x * x) q\n  in aux 0 l\n\`\`\``,
    parts: [
      { q: 'Quel est le type de f ?', a: 'int list -> int', w: ['\'a list -> int', 'int -> int', 'int list -> int list', '\'a list -> \'a', 'int * int list -> int'], e: '`x * x` impose x : int, et le cas [] rend 0 : f : int list -> int.' },
      { q: `Que vaut f [${l.join('; ')}] ?`, a: s, w: nums(s, 8, 0).concat([l.reduce((a, x) => a + x, 0)]), e: `Somme des carrés : ${l.map(x => x + '²').join(' + ')} = ${s}.` },
      { q: 'Laquelle des deux fonctions est récursive terminale ?', a: 'g seulement (via aux)', w: ['f seulement', 'les deux', 'aucune', 'f, car le match est en dernier', 'cela dépend de la liste'], e: 'Dans f, il reste une addition après l\'appel récursif. Dans aux, l\'appel récursif est le dernier calcul.' },
      { q: 'Quelle est la complexité de f sur une liste de longueur n ?', a: 'O(n)', w: ['O(1)', 'O(log n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], e: 'Un appel par élément, chacun en temps constant.' },
      { q: 'Que se passe-t-il pour f sur une liste d\'un million d\'éléments (pile par défaut) ?', a: 'Risque de débordement de pile, pas pour g', w: ['g déborde, pas f', 'les deux renvoient une erreur de type', 'f est plus rapide car elle n\'a pas d\'accumulateur', 'aucune différence', 'les deux bouclent indéfiniment'], e: 'f empile un cadre par élément ; g, récursive terminale, s\'exécute en espace de pile constant.' },
    ] };
});

/* ---------- SQL : une petite base ---------- */
P('bdd', 'base', 'Une petite base de données', () => {
  const villes = ['Lyon', 'Nice', 'Lille'], cl = Array.from({ length: 6 }, (_, i) => [i + 1, ['Ana', 'Bo', 'Cy', 'Dé', 'Eli', 'Fa'][i], pick(villes)]);
  const co = []; for (let k = 0; k < 7; k++) co.push([k + 1, pick(cl)[0], int(1, 9) * 10]);
  const sans = cl.filter(c => !co.some(o => o[1] === c[0])).length;
  const byV = villes.map(v => [v, cl.filter(c => c[2] === v).length]), big = byV.filter(x => x[1] >= 2).length;
  const tot = co.filter(o => o[2] > 40).length, maxc = Math.max(...cl.map(c => co.filter(o => o[1] === c[0]).length));
  return { ctx: 'Tables :', s: [{ type: 'table', cap: 'clients', head: ['id', 'nom', 'ville'], rows: cl }, { type: 'table', cap: 'commandes', head: ['id', 'client_id', 'montant'], rows: co }],
    parts: [
      { q: 'Combien de lignes rend `SELECT * FROM commandes WHERE montant > 40` ?', a: tot, w: nums(tot, 8, 0), e: 'On compte les commandes de montant strictement supérieur à 40.' },
      { q: 'Combien de lignes rend `SELECT ville, COUNT(*) FROM clients GROUP BY ville HAVING COUNT(*) >= 2` ?', a: big, w: [0, 1, 2, 3, 4, 6].filter(x => x !== big), e: `Clients par ville : ${byV.map(x => x.join(' : ')).join(', ')}.` },
      { q: 'Combien de clients n\'ont passé aucune commande ?', a: sans, w: [0, 1, 2, 3, 4, 5, 6].filter(x => x !== sans), e: 'Ce sont les id de clients absents de la colonne client_id.' },
      { q: 'Quelle requête trouve ces clients sans commande ?', a: 'SELECT nom FROM clients WHERE id NOT IN (SELECT client_id FROM commandes)', w: ['SELECT nom FROM clients JOIN commandes ON id = client_id', 'SELECT nom FROM clients WHERE id IN (SELECT client_id FROM commandes)', 'SELECT nom FROM commandes WHERE client_id IS NULL', 'SELECT nom FROM clients GROUP BY id HAVING COUNT(*) = 0', 'SELECT nom FROM clients WHERE id <> client_id'], e: 'NOT IN garde les id qui n\'apparaissent pas dans la sous-requête. La jointure interne, elle, ne garde que les clients qui ont des commandes.' },
      { q: 'Quel est le plus grand nombre de commandes passées par un même client ?', a: maxc, w: [0, 1, 2, 3, 4, 5, 6, 7].filter(x => x !== maxc), e: 'On regroupe les commandes par client_id et on prend le COUNT maximal.' },
    ] };
});

/* ---------- Compilation : une grammaire d'expressions ---------- */
P('compil', 'gram', 'Une grammaire d\'expressions', () => ({
  ctx: 'On considère la grammaire G d\'axiome E :\n```\nE → E + T | T\nT → T * F | F\nF → ( E ) | id\n```',
  parts: [
    { q: 'Quelle est la racine de l\'arbre de syntaxe de `id + id * id` ?', a: 'E → E + T', w: ['E → T', 'T → T * F', 'F → ( E )', 'F → id', 'T → F'], e: '× est plus profond dans la grammaire, donc prioritaire : le + est à la racine.' },
    { q: 'G est-elle ambiguë ?', a: 'Non : priorité et associativité sont imposées par la grammaire', w: ['Oui, comme toute grammaire d\'expressions', 'Oui, à cause des parenthèses', 'Oui, car + et * sont associatifs', 'On ne peut pas le savoir (indécidable)', 'Non, car elle est régulière'], e: 'Chaque mot a un seul arbre : E → E + T force l\'associativité à gauche, et * est sous +. (L\'ambiguïté est indécidable en général, mais ici on la vérifie.)' },
    { q: 'Que vaut Premiers(E) ?', a: '{ (, id }', w: ['{ +, * }', '{ E, T, F }', '{ id }', '{ ( }', '{ ), id }'], e: 'E commence par T, qui commence par F, qui commence par ( ou id.' },
    { q: 'Pourquoi G ne convient-elle pas telle quelle à une analyse descendante récursive ?', a: 'Elle est récursive à gauche', w: ['Elle est ambiguë', 'Elle n\'est pas régulière', 'Elle contient des parenthèses', 'Elle a trop de non-terminaux', 'Elle n\'a pas de règle ε'], e: 'E → E + T ferait appeler E() par E() sans consommer de lexème.' },
    { q: 'Par quoi remplace-t-on les règles de E pour l\'analyse descendante ?', a: 'E → T E\', E\' → + T E\' | ε', w: ['E → T + E | T', 'E → E T +', 'E → + T E', 'E → T | E + T', 'E → ( E ) | id'], e: 'C\'est l\'élimination de la récursivité gauche ; T se traite de la même façon.' },
  ],
}));

/* ---------- Architecture : un flottant ---------- */
P('archi', 'ieee', 'Un flottant IEEE 754', () => {
  const m = pick([1.25, 1.5, 1.75, 1.125, 1.375, 1.625, 1.875]), k = int(-3, 6), sgn = pick([1, -1]), x = sgn * m * 2 ** k;
  const frac = m.toString(2).split('.')[1], mant = (frac + '0000').slice(0, 4), e = k + 127;
  const shown = String(x).replace('.', ',');
  return { ctx: `On code x = ${shown} en IEEE 754 simple précision (1 bit de signe, 8 bits d'exposant biaisé de 127, 23 bits de mantisse).`,
    parts: [
      { q: 'Quelle est l\'écriture normalisée de |x| en base 2 ?', a: `1,${frac} × 2^${k}`, w: [`1,${frac} × 2^${k + 1}`, `1,${frac} × 2^${k - 1}`, `0,1${frac} × 2^${k}`, `${frac},1 × 2^${k}`, `1,${frac}1 × 2^${k}`], e: `${Math.abs(x)} = ${m} × 2^${k}, et ${m} s'écrit 1,${frac} en binaire.` },
      { q: 'Quelle est la valeur (en décimal) du champ exposant ?', a: e, w: [k, k + 128, k + 126, 127 - k, e + 1, 255 - e].filter(v => v !== e), e: `Exposant biaisé = ${k} + 127 = ${e}.` },
      { q: 'Quels sont les 4 premiers bits de la mantisse stockée ?', a: mant, w: ['1' + mant.slice(0, 3), mant.split('').reverse().join(''), '0000', '1111', mant.slice(1) + '1', '0' + mant.slice(0, 3)].filter(v => v !== mant), e: 'Le 1 avant la virgule est implicite : on stocke seulement les bits après la virgule.' },
      { q: 'Quel est le bit de signe et que vaut -x ?', a: `${sgn < 0 ? 1 : 0}, et -x s'obtient en inversant seulement ce bit`, w: [`${sgn < 0 ? 0 : 1}, et -x s'obtient en inversant seulement ce bit`, `${sgn < 0 ? 1 : 0}, et -x s'obtient par complément à 2 des 32 bits`, `${sgn < 0 ? 0 : 1}, et -x s'obtient par complément à 2 des 32 bits`, `${sgn < 0 ? 1 : 0}, et -x s'obtient en inversant l'exposant`, `${sgn < 0 ? 1 : 0}, et -x s'obtient en ajoutant 127`], e: 'IEEE 754 utilise un bit de signe séparé (signe et valeur absolue), pas le complément à 2.' },
    ] };
});
}
