/* Générateurs d'exercices (2/2) : réseau, architecture, système, compilation, calculabilité, SQL, langages. */
{
const AG = window.AG, R = AG.R, G = AG.G, { int, pick, shuffle, sample } = R, fix = G.fix;

/* ---------- réseau ---------- */
const ip2n = a => a.reduce((s, x) => s * 256 + x, 0), n2ip = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.');
const maskN = p => p === 0 ? 0 : (2 ** 32 - 2 ** (32 - p));
const netOf = (n, p) => n - (n % 2 ** (32 - p)), bcOf = (n, p) => netOf(n, p) + 2 ** (32 - p) - 1;
const randIP = () => [pick([10, 172, 192, 130, 145, 82]), int(0, 255), int(0, 255), int(1, 254)];
AG.gen('reseau', 'sous-reseau', () => {
  const ip = randIP(), p = int(17, 30), n = ip2n(ip), kind = pick(['réseau', 'diffusion', 'machines', 'masque']);
  const s = `${ip.join('.')}/${p}`;
  if (kind === 'machines') { const a = 2 ** (32 - p) - 2; return { q: `Combien d'adresses de machines sont utilisables dans le réseau de ${s} ?`, a, w: [a + 2, a + 1, 2 ** (31 - p) - 2, 2 ** (33 - p) - 2, 32 - p, a - 1], e: `2^(32 − ${p}) − 2 = ${a} (on retire l'adresse du réseau et celle de diffusion).` }; }
  if (kind === 'masque') { const a = n2ip(maskN(p)); return { q: `Quel est le masque décimal pointé d'un préfixe /${p} ?`, a, w: [n2ip(maskN(p - 1)), n2ip(maskN(p + 1)), n2ip(maskN(Math.max(p - 8, 8))), n2ip(maskN(Math.min(p + 8, 31))), n2ip(2 ** 32 - 1 - maskN(p))], e: `${p} bits à 1 puis ${32 - p} bits à 0 : ${a}.` }; }
  const f = kind === 'réseau' ? netOf : bcOf, a = n2ip(f(n, p));
  return { q: `Quelle est l'adresse ${kind === 'réseau' ? 'du réseau' : 'de diffusion'} de ${s} ?`, a, w: [n2ip(f(n, p - 1)), n2ip(f(n, p + 1)), n2ip((kind === 'réseau' ? bcOf : netOf)(n, p)), n2ip(f(n, Math.max(8, 8 * Math.floor(p / 8)))), n2ip(f(n, p) + (kind === 'réseau' ? 1 : -1)), n2ip(f(n, p - 2))],
    e: `On garde les ${p} premiers bits ${kind === 'réseau' ? 'et on met les autres à 0' : 'et on met les autres à 1'} : ${a}.` };
});
AG.gen('reseau', 'appartenance', () => {
  const ip = randIP(), p = int(20, 28), n = ip2n(ip), net = netOf(n, p), size = 2 ** (32 - p);
  const inside = n2ip(net + int(1, size - 2)), outs = [n2ip(net - int(1, 5)), n2ip(net + size + int(0, 5)), n2ip(net + size * 2 + int(1, 3)), n2ip(net - size + int(1, size - 2)), n2ip(net + size * int(3, 5)), n2ip(net + 256 * int(1, 3))].filter(x => { const v = ip2n(x.split('.').map(Number)); return v < net || v >= net + size; });
  return { q: `Laquelle de ces adresses appartient au réseau ${n2ip(net)}/${p} ?`, a: inside, w: outs, e: `Le réseau va de ${n2ip(net)} à ${n2ip(net + size - 1)}.` };
});
AG.gen('reseau', 'delai', () => {
  const L = pick([500, 1000, 1500, 2000, 4000]), D = pick([1, 2, 10, 100]), km = pick([100, 200, 1000, 2000, 4000]);
  const tr = L * 8 / (D * 1e6) * 1e3, pr = km * 1e3 / 2e8 * 1e3, tot = tr + pr;
  return { q: `Un paquet de ${L} octets est émis sur un lien de ${D} Mbit/s long de ${km} km (vitesse de propagation 2 × 10⁸ m/s). Quel est le délai total (transmission + propagation) en ms ?`, a: fix(tot, 3), w: [fix(tr, 3), fix(pr, 3), fix(L / (D * 1e6) * 1e3 + pr, 3), fix(tot * 2, 3), fix(tr + pr / 2, 3), fix(tr * 8 + pr, 3)], e: `Transmission : ${L * 8} bits / ${D} Mbit/s = ${fix(tr, 3)} ms. Propagation : ${km} km / 2 × 10⁸ m/s = ${fix(pr, 3)} ms.` };
});
AG.gen('reseau', 'ipv6', () => {
  const g = Array.from({ length: 8 }, () => int(0, 65535).toString(16)); const st = int(1, 4), len = int(2, 4); for (let i = st; i < st + len && i < 8; i++) g[i] = '0';
  g[0] = pick(['2001', 'fe80', '2a01', 'fd00']); if (Math.random() < .5) g[7] = (int(1, 255)).toString(16);
  const full = g.map(x => x.padStart(4, '0')).join(':');
  const L = g.slice(0, st).join(':'), Rr = g.slice(st + len).join(':'), a = L + '::' + Rr;
  return { q: `Quelle est l'écriture abrégée correcte de \`${full}\` ?`, a, w: [g.join(':'), L + ':' + Rr, L + '::0::' + Rr, full.replace(/:0000/g, '::'), g.map(x => x.padStart(4, '0')).slice(0, st).join(':') + '::' + Rr, L + '::' + g.slice(st + len).map(x => x.padStart(4, '0')).join(':')], e: 'On supprime les zéros de tête de chaque groupe et on remplace une seule suite de groupes nuls par ::.' };
});
AG.gen('reseau', 'vecteur-distance', () => {
  const g = G.randGraph(int(5, 6), 2, true); g.E.forEach(e => e[2] = int(1, 6));
  const A = G.adj(g.ids, g.E, false), { d } = G.dijkstra(A, 'A'), tgt = pick(g.ids.slice(1));
  return { q: `Après convergence du routage à vecteur de distance (Bellman-Ford réparti), quelle distance le routeur A annonce-t-il vers ${tgt} ?`, s: { type: 'graph', nodes: g.nodes, edges: g.E }, a: d[tgt], w: G.near(d[tgt]), e: `Le vecteur de distance converge vers les plus courts chemins : ${g.ids.map(k => k + ' = ' + d[k]).join(', ')}.` };
});

/* ---------- architecture ---------- */
const bin = (n, k) => (n >>> 0).toString(2).padStart(k, '0').slice(-k);
AG.gen('archi', 'complement2', () => {
  const k = 8;
  if (Math.random() < .5) { const v = int(-128, -1), a = bin(v & 255, 8); return { q: `Quelle est l'écriture de ${v} en complément à 2 sur 8 bits ?`, a, w: [bin((~(-v)) & 255, 8), '1' + bin(-v, 7), bin(-v, 8), bin((v & 255) + 1, 8), bin((v & 255) - 1, 8), bin(((~(-v)) & 255) ^ 1, 8)], e: `On écrit ${-v} en binaire, on inverse les bits, on ajoute 1 ; ou 256 − ${-v} = ${256 + v}.` }; }
  const u = int(128, 255), s = u - 256, b = bin(u, k);
  return { q: `Quel entier signé représente \`${b}\` en complément à 2 sur 8 bits ?`, a: s, w: [u, -(u - 128), s + 1, s - 1, -(255 - u), 255 - u], e: `Le bit de poids fort vaut −128 : ${u} − 256 = ${s}.` };
});
AG.gen('archi', 'bases', () => {
  const n = int(20, 255), kind = pick(['b2d', 'd2h', 'h2d', 'd2b']);
  if (kind === 'b2d') return { q: `Quelle est la valeur décimale de \`${n.toString(2)}\` (binaire non signé) ?`, a: n, w: [...G.nearAny(n).filter(x => x > 0), parseInt(n.toString(2).split('').reverse().join(''), 2)], e: 'Somme des puissances de 2 des bits à 1.' };
  if (kind === 'd2h') return { q: `Quelle est l'écriture hexadécimale de ${n} ?`, a: n.toString(16).toUpperCase(), w: [(n + 1), n + 16, n - 16, n ^ 15, n + 0x10 * 2].map(x => x.toString(16).toUpperCase()).concat([n.toString(16).split('').reverse().join('').toUpperCase()]), e: `${n} = ${Math.floor(n / 16)} × 16 + ${n % 16}.` };
  if (kind === 'h2d') { const h = n.toString(16).toUpperCase(); return { q: `Quelle est la valeur décimale de \`0x${h}\` ?`, a: n, w: [...G.nearAny(n).filter(x => x > 0), parseInt(h, 10) || n + 10, n + 16, n - 16], e: `${h} = ${h.split('').map((c, i) => parseInt(c, 16) + ' × 16^' + (h.length - 1 - i)).join(' + ')}.` }; }
  return { q: `Quelle est l'écriture binaire de ${n} ?`, a: n.toString(2), w: [n + 1, n - 1, n ^ 2, n ^ 4, n ^ 8, n ^ 16].map(x => x.toString(2)), e: 'Divisions successives par 2, on lit les restes de bas en haut.' };
});
AG.gen('archi', 'ieee754', () => {
  const m = pick([1, 1.5, 1.25, 1.75, 1.125, 1.375, 1.625, 1.875]), e = int(-3, 6), s = Math.random() < .4 ? 1 : 0, v = (s ? -1 : 1) * m * 2 ** e;
  const E = e + 127, frac = bin(Math.round((m - 1) * 8), 3) + '0'.repeat(20), bits = `${s} ${bin(E, 8)} ${frac}`;
  const show = x => String(x).replace('.', ',');
  if (Math.random() < .5) return { q: `Quel nombre représente ce flottant simple précision IEEE 754 (signe, exposant, mantisse) ?\n\`${bits}\``, a: show(v), w: [-v, v * 2, v / 2, (s ? -1 : 1) * (m - 1) * 2 ** e, (s ? -1 : 1) * m * 2 ** (E - 128), (s ? -1 : 1) * (m + 1) * 2 ** e].map(show), e: `Valeur = (−1)^${s} × 1,${frac.slice(0, 3)}₂ × 2^(${E} − 127) = ${show(v)}.` };
  return { q: `Quel est l'exposant **stocké** (biaisé, en décimal) du flottant simple précision représentant ${show(v)} ?`, a: E, w: [e, E + 1, E - 1, e + 1023, e + 128, 127 - e], e: `${show(v)} = ${s ? '−' : ''}${show(m)} × 2^${e} ; exposant stocké = ${e} + 127 = ${E}.` };
});
AG.gen('archi', 'circuit', () => {
  let f; do f = G.randF(2, ['a', 'b', 'c']); while (!['a', 'b', 'c'].every(x => G.showF(f).includes(x)) || !['and', 'or', 'xor'].includes(f.op));
  const col = ff => G.vals(['a', 'b', 'c']).map(v => G.evalF(ff, v) ? 1 : 0).join('');
  const a = col(f), alts = []; for (let i = 0; i < 12; i++) { let g; do g = G.randF(2, ['a', 'b', 'c']); while (false); alts.push(col(g)); }
  const flip = i => a.slice(0, i) + (a[i] === '1' ? '0' : '1') + a.slice(i + 1);
  return { q: `Quelle est la colonne de sortie du circuit \`${G.showF(f).replace(/∧/g, 'ET').replace(/∨/g, 'OU').replace(/⊕/g, 'XOR').replace(/¬/g, 'NON ').replace(/→/g, '⇒').replace(/↔/g, '⇔')}\` pour abc = 000, 001, …, 111 ?`, s: { type: 'tree', root: G.treeF(f) }, a, w: [flip(int(0, 7)), flip(int(0, 7)), a.split('').reverse().join(''), ...alts], e: 'On évalue le circuit sur les 8 combinaisons d\'entrées, dans l\'ordre binaire.' };
});
AG.gen('archi', 'cache', () => {
  const B = pick([16, 32, 64]), lines = pick([64, 128, 256, 512]), k = pick([1, 2, 4]);
  const off = Math.log2(B), idx = Math.log2(lines / k), tag = 32 - off - idx;
  const f = (t, i, o) => `étiquette ${t}, index ${i}, décalage ${o}`;
  return { q: `Cache de ${lines} lignes de ${B} octets, ${k === 1 ? 'à correspondance directe' : `associatif à ${k} voies`}, adresses de 32 bits. Comment se découpe une adresse ?`, a: f(tag, idx, off), w: [f(tag + off, idx, 0), f(32 - off - Math.log2(lines), Math.log2(lines), off), f(tag - 1, idx + 1, off), f(tag, off, idx), f(32 - idx, idx, 0), f(tag + 1, idx - 1, off), f(tag + 1, idx, off - 1), f(tag - 1, idx, off + 1), f(tag + 2, idx - 2, off)], e: `Décalage : log2(${B}) = ${off}. Ensembles : ${lines}/${k} = ${lines / k}, d'où ${idx} bits d'index. Étiquette : ${tag} bits.` };
});

/* ---------- système ---------- */
AG.gen('systeme', 'fork', () => {
  const n = int(2, 4);
  const T = pick([
    [`for (int i = 0; i < ${n}; i = i + 1) fork();\nprintf("x\\n");`, 2 ** n, `Chaque tour double le nombre de processus : 2^${n}.`],
    [`fork();\nif (fork() == 0) fork();\nprintf("x\\n");`, 6, '2 processus après le premier fork, chacun en donne 3 ensuite : 6.'],
    [`if (fork() == 0) fork();\nprintf("x\\n");`, 3, 'Le père, le fils, et le fils du fils.'],
    [`fork() && fork();\nprintf("x\\n");`, 3, 'Dans le fils, fork() vaut 0 : le && court-circuite. Le père refait un fork : 3 processus.'],
    [`fork() || fork();\nprintf("x\\n");`, 3, 'Dans le père, fork() est non nul : le || court-circuite. Le fils refait un fork : 3 processus.'],
    [`for (int i = 0; i < ${n}; i = i + 1) {\n  if (fork() == 0) break;\n}\nprintf("x\\n");`, n + 1, `Chaque fils sort aussitôt de la boucle ; le père crée ${n} fils : ${n + 1} processus.`],
    [`for (int i = 0; i < ${n}; i = i + 1) {\n  if (fork() != 0) break;\n}\nprintf("x\\n");`, n + 1, `Chaîne de processus : chaque père sort, le fils continue. ${n + 1} processus.`],
    [`fork();\nfork() && fork();\nprintf("x\\n");`, 6, 'Deux processus, chacun en produit 3 : 6.'],
  ]);
  return { q: `Combien de fois \`x\` est-il affiché ?\n~~~\n${T[0]}\n~~~`, a: T[1], w: G.near(T[1], [2 ** n, n, 2 * n]), e: T[2] };
});
AG.gen('systeme', 'pagination', () => {
  const k = pick([10, 12]), ps = 2 ** k, pages = 4, tbl = shuffle([3, 7, 1, 9, 5, 12, 2]).slice(0, pages);
  const vp = int(0, pages - 1), off = int(0, ps - 1), va = vp * ps + off, pa = tbl[vp] * ps + off, h = x => '0x' + x.toString(16).toUpperCase();
  return { q: `Pages de ${ps === 1024 ? '1 Kio' : '4 Kio'}. Avec cette table des pages, quelle est l'adresse physique de l'adresse virtuelle ${h(va)} ?`, s: { type: 'table', head: ['page virtuelle', 'cadre physique'], rows: tbl.map((f, i) => [i, f]) }, a: h(pa), w: [h(va), h(tbl[vp] + off), h(tbl[(vp + 1) % pages] * ps + off), h(vp * ps + tbl[vp]), h(tbl[vp] * ps), h(pa + ps)], e: `Page = ${h(va)} div ${ps} = ${vp}, décalage = ${off}. Cadre ${tbl[vp]} : ${tbl[vp]} × ${ps} + ${off} = ${h(pa)}.` };
});
const rwx = d => (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-');
AG.gen('systeme', 'droits', () => {
  const o = [pick([7, 6, 7, 5]), pick([5, 4, 6, 0, 7]), pick([4, 0, 5, 1])], oc = o.join(''), s = o.map(rwx).join('');
  if (Math.random() < .5) return { q: `Quels droits correspondent à \`chmod ${oc}\` ?`, a: s, w: [[o[1], o[0], o[2]], [o[0], o[2], o[1]], [o[0] ^ 1, o[1], o[2]], [o[0], o[1] ^ 2, o[2]], [o[0], o[1], o[2] ^ 4]].map(x => x.map(rwx).join('')), e: 'r = 4, w = 2, x = 1, pour propriétaire, groupe, autres.' };
  return { q: `Quelle est l'écriture octale des droits \`${s}\` ?`, a: oc, w: [[o[1], o[0], o[2]], [o[0] ^ 1, o[1], o[2]], [o[0], o[1] ^ 1, o[2]], [o[0], o[1], o[2] ^ 1], [o[2], o[1], o[0]], [o[0], o[1] ^ 4, o[2]]].map(x => x.join('')), e: 'r = 4, w = 2, x = 1, pour propriétaire, groupe, autres.' };
});
AG.gen('systeme', 'ordonnancement', () => {
  const P = ['P1', 'P2', 'P3', 'P4'].map(n => ({ n, d: int(1, 8) })), algo = pick(['FIFO', 'SJF', 'tourniquet (quantum 2)']);
  const wait = (order) => { let t = 0, s = 0; order.forEach(p => { s += t; t += p.d; }); return s / order.length; };
  let a;
  if (algo === 'FIFO') a = wait(P); else if (algo === 'SJF') a = wait(P.slice().sort((x, y) => x.d - y.d)); else { const rem = P.map(p => p.d), fin = []; let t = 0, q = [0, 1, 2, 3]; while (q.length) { const i = q.shift(), r = Math.min(2, rem[i]); t += r; rem[i] -= r; if (rem[i]) q.push(i); else fin[i] = t; } a = fin.reduce((s, f, i) => s + f - P[i].d, 0) / 4; }
  return { q: `Quatre processus arrivent à t = 0 dans l'ordre P1, P2, P3, P4. Avec l'ordonnancement **${algo}**, quel est le temps d'attente moyen ?`, s: { type: 'table', head: ['processus', ...P.map(p => p.n)], rows: [['durée', ...P.map(p => p.d)]] }, a: fix(a), w: [fix(wait(P)), fix(wait(P.slice().sort((x, y) => x.d - y.d))), fix(wait(P.slice().sort((x, y) => y.d - x.d))), fix(a + 1), fix(a + P.reduce((s, p) => s + p.d, 0) / 4), fix(Math.max(0, a - 1))], e: 'Attente d\'un processus = date de fin − durée (tous arrivent à 0). SJF minimise l\'attente moyenne.' };
});

/* ---------- compilation ---------- */
const randE = d => d === 0 || Math.random() < .25 ? { v: int(1, 9) } : { op: pick(['+', '-', '*']), a: randE(d - 1), b: randE(d - 1) };
const evE = e => e.v != null ? e.v : e.op === '+' ? evE(e.a) + evE(e.b) : e.op === '-' ? evE(e.a) - evE(e.b) : evE(e.a) * evE(e.b);
const shE = (e, top = true) => e.v != null ? String(e.v) : (top ? '' : '(') + shE(e.a, false) + ' ' + e.op + ' ' + shE(e.b, false) + (top ? '' : ')');
const postE = e => e.v != null ? [String(e.v)] : [...postE(e.a), ...postE(e.b), e.op];
const preE = e => e.v != null ? [String(e.v)] : [e.op, ...preE(e.a), ...preE(e.b)];
const codeE = e => e.v != null ? [`push ${e.v}`] : [...codeE(e.a), ...codeE(e.b), { '+': 'add', '-': 'sub', '*': 'mul' }[e.op]];
const codeSwap = e => e.v != null ? [`push ${e.v}`] : [...codeSwap(e.b), ...codeSwap(e.a), { '+': 'add', '-': 'sub', '*': 'mul' }[e.op]];
const treeE = e => e.v != null ? { v: e.v, c: [] } : { v: e.op, c: [treeE(e.a), treeE(e.b)] };
AG.gen('compil', 'postfixe', () => {
  let e; do e = randE(3); while (postE(e).length < 7);
  const p = postE(e);
  return { q: 'Quelle est la notation postfixe (polonaise inverse) de cette expression ?', s: { type: 'tree', root: treeE(e) }, a: p.join(' '), w: [preE(e).join(' '), p.slice().reverse().join(' '), shE(e).replace(/[()]/g, ''), ...G.perturb(p).map(x => x.join(' '))], e: `Parcours postfixe de l'arbre : ${p.join(' ')}. C'est l'ordre du code pour machine à pile.` };
});
AG.gen('compil', 'machine-pile', () => {
  let e; do e = randE(3); while (codeE(e).length < 5 || e.v != null);
  if (Math.random() < .5) { const c = codeE(e), v = evE(e); return { q: `Que vaut le sommet de la pile après exécution de ce code ?\n~~~\n${c.join('\n')}\n~~~\n(\`sub\` dépile b puis a et empile a − b)`, a: v, w: [evE({ ...e, op: e.op === '-' ? '+' : '-' }), ...G.nearAny(v)], e: `Le code calcule ${shE(e)} = ${v}.` }; }
  const c = codeE(e);
  return { q: `Quel code pour machine à pile calcule \`${shE(e)}\` ? (\`sub\` calcule a − b où b est au sommet)`, a: c.join(' ; '), w: [codeSwap(e).join(' ; '), [...c.filter(x => x.startsWith('push')), ...c.filter(x => !x.startsWith('push'))].join(' ; '), preE(e).map(x => /\d/.test(x) ? 'push ' + x : { '+': 'add', '-': 'sub', '*': 'mul' }[x]).join(' ; '), ...G.perturb(c).map(x => x.join(' ; '))], e: 'On compile les deux opérandes dans l\'ordre (parcours postfixe), puis l\'opération.' };
});

/* ---------- calculabilité et complexité ---------- */
G.subsetsMax = (n, ok) => { let best = 0, arg = 0; for (let m = 0; m < 1 << n; m++) { const c = m.toString(2).split('1').length - 1; if (c > best && ok(m)) { best = c; arg = m; } } return [best, arg]; };
AG.gen('calc', 'graphe-np', () => {
  const g = G.randGraph(6, int(3, 5)), n = 6, id = {}; g.ids.forEach((x, i) => id[x] = i); const E = g.E.map(([a, b]) => [id[a], id[b]]);
  const stable = m => E.every(([a, b]) => !((m >> a & 1) && (m >> b & 1))), clique = m => { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if ((m >> i & 1) && (m >> j & 1) && !E.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) return false; return true; };
  const kind = pick(['stable', 'couverture', 'clique', 'chromatique']);
  const [st] = G.subsetsMax(n, stable), [cl] = G.subsetsMax(n, clique);
  let chi = 1; for (; chi <= n; chi++) { let okc = false; const col = Array(n).fill(-1); const go = i => { if (i === n) return true; for (let c = 0; c < chi; c++) if (E.every(([a, b]) => !((a === i && col[b] === c) || (b === i && col[a] === c)))) { col[i] = c; if (go(i + 1)) return true; col[i] = -1; } return false; }; okc = go(0); if (okc) break; }
  const lab = { stable: ['la taille maximale d\'un stable', st], couverture: ['la taille minimale d\'une couverture de sommets', n - st], clique: ['la taille maximale d\'une clique', cl], chromatique: ['le nombre chromatique', chi] }[kind];
  return { q: `Quelle est ${lab[0]} de ce graphe ?`, s: { type: 'graph', nodes: g.nodes, edges: g.E }, a: lab[1], w: [1, 2, 3, 4, 5, 6].filter(x => x !== lab[1]), e: `Stable maximum : ${st}, donc couverture minimum : ${n - st} (complémentaire d'un stable). Clique maximum : ${cl}. Nombre chromatique : ${chi}.` };
});
AG.gen('calc', 'sat-3sat', () => {
  const ks = Array.from({ length: int(3, 5) }, () => int(3, 7)), cl = ks.reduce((s, k) => s + k - 2, 0), nv = ks.reduce((s, k) => s + k - 3, 0);
  const isC = Math.random() < .5, a = isC ? cl : nv;
  return { q: `Une formule en FNC a des clauses de longueurs ${G.seq(ks)}. Avec la réduction usuelle de SAT à 3-SAT (une clause de longueur k ≥ 3 devient k − 2 clauses avec k − 3 nouvelles variables), combien obtient-on de ${isC ? 'clauses' : 'nouvelles variables'} ?`, a, w: [isC ? nv : cl, ...G.near(a), ks.reduce((s, k) => s + k, 0), ks.length], e: `Clauses : Σ(k − 2) = ${cl}. Nouvelles variables : Σ(k − 3) = ${nv}. La taille reste linéaire.` };
});
AG.gen('calc', 'turing', () => {
  const w = Array.from({ length: int(3, 6) }, () => pick(['0', '1'])).join('');
  const M = pick([
    ['complément', w.split('').map(c => c === '0' ? '1' : '0').join(''), [['q0', '0', '1, →, q0'], ['q0', '1', '0, →, q0'], ['q0', '□', '□, ·, qf']]],
    ['incrément', (parseInt(w, 2) + 1).toString(2), [['q0', '0 ou 1', 'inchangé, →, q0'], ['q0', '□', '□, ←, q1'], ['q1', '1', '0, ←, q1'], ['q1', '0', '1, ·, qf'], ['q1', '□', '1, ·, qf']]],
    ['doublement', w + '0', [['q0', '0 ou 1', 'inchangé, →, q0'], ['q0', '□', '0, ·, qf']]],
  ]);
  const flips = [M[1] + '0', M[1].slice(1) || '0', w, M[1].split('').reverse().join(''), (parseInt(w, 2) + 1).toString(2), w.split('').map(c => c === '0' ? '1' : '0').join(''), w + '0', '1' + w];
  return { q: `La machine de Turing ci-dessous démarre en q0 sur le premier symbole de \`${w}\` (□ = blanc). Quel mot reste sur le ruban quand elle s'arrête en qf ?`, s: { type: 'table', head: ['état', 'lu', 'écrit, déplacement, nouvel état'], rows: M[2] }, a: M[1], w: flips, e: `Cette machine calcule le ${M[0]} du mot binaire.` };
});

/* ---------- SQL ---------- */
AG.gen('bdd', 'requete', () => {
  const P = ['stylo', 'cahier', 'gomme', 'règle'], V = ['Lyon', 'Lille', 'Nantes'];
  const rows = Array.from({ length: 7 }, (_, i) => [i + 1, pick(P), pick(V), int(1, 9)]);
  const p = pick(rows)[1], v = pick(rows)[2], s = int(3, 6);
  const Q = pick([
    [`SELECT COUNT(*) FROM Vente WHERE ville = '${v}'`, rows.filter(r => r[2] === v).length],
    [`SELECT SUM(qte) FROM Vente WHERE produit = '${p}'`, rows.filter(r => r[1] === p).reduce((a, r) => a + r[3], 0)],
    [`SELECT COUNT(DISTINCT produit) FROM Vente`, new Set(rows.map(r => r[1])).size],
    [`SELECT MAX(qte) FROM Vente WHERE ville <> '${v}'`, Math.max(0, ...rows.filter(r => r[2] !== v).map(r => r[3]))],
    [`SELECT COUNT(*) FROM Vente WHERE qte >= ${s}`, rows.filter(r => r[3] >= s).length],
    [`SELECT COUNT(*) FROM (SELECT ville FROM Vente GROUP BY ville HAVING SUM(qte) > ${s * 3}) AS t`, V.filter(x => rows.filter(r => r[2] === x).reduce((a, r) => a + r[3], 0) > s * 3).length],
  ]);
  return { q: `Que renvoie cette requête ?\n~~~\n${Q[0]}\n~~~`, s: { type: 'table', cap: 'Table Vente', head: ['id', 'produit', 'ville', 'qte'], rows }, a: Q[1], w: G.near(Q[1], [7, 0]), e: 'On applique WHERE ligne par ligne, puis GROUP BY et HAVING, puis l\'agrégat.' };
});

/* ---------- OCaml ---------- */
AG.gen('ocaml', 'fold', () => {
  const l = Array.from({ length: int(3, 4) }, () => int(1, 9)), i0 = int(0, 5);
  const F = pick([
    [`List.fold_left (fun acc x -> acc - x) ${i0} [${l.join('; ')}]`, l.reduce((a, x) => a - x, i0), l.reduceRight((a, x) => x - a, i0)],
    [`List.fold_right (fun x acc -> x - acc) [${l.join('; ')}] ${i0}`, l.reduceRight((a, x) => x - a, i0), l.reduce((a, x) => a - x, i0)],
    [`List.fold_left (fun acc x -> 2 * acc + x) ${i0} [${l.join('; ')}]`, l.reduce((a, x) => 2 * a + x, i0), l.reduceRight((a, x) => 2 * a + x, i0)],
    [`List.fold_right (fun x acc -> 2 * acc + x) [${l.join('; ')}] ${i0}`, l.reduceRight((a, x) => 2 * a + x, i0), l.reduce((a, x) => 2 * a + x, i0)],
    [`List.fold_left (fun acc x -> max acc x - 1) ${i0} [${l.join('; ')}]`, l.reduce((a, x) => Math.max(a, x) - 1, i0), Math.max(i0, ...l)],
  ]);
  return { q: `Que vaut cette expression ?\n~~~\n${F[0]}\n~~~`, a: F[1], w: [F[2], ...G.nearAny(F[1])], e: 'fold_left f a [x1; …; xn] = f (… (f a x1) …) xn ; fold_right f [x1; …; xn] a = f x1 (… (f xn a) …).' };
});
AG.gen('ocaml', 'recursion', () => {
  const a = int(0, 3), b = int(1, 3), c = int(-2, 3), k = int(3, 5); let v = a; for (let i = 0; i < k; i++) v = b * v + c;
  const cs = c < 0 ? `- ${-c}` : `+ ${c}`;
  let v2 = a; for (let i = 0; i < k - 1; i++) v2 = b * v2 + c; let v3 = a; for (let i = 0; i < k + 1; i++) v3 = b * v3 + c;
  return { q: `Que vaut \`f ${k}\` ?\n~~~\nlet rec f n = if n = 0 then ${a} else ${b} * f (n - 1) ${cs}\n~~~`, a: v, w: [v2, v3, ...G.nearAny(v)], e: `f 0 = ${a}, puis on applique ${k} fois x ↦ ${b}x ${cs}.` };
});
AG.gen('ocaml', 'match', () => {
  const l = Array.from({ length: int(0, 4) }, () => int(1, 9));
  const f = l => l.length === 0 ? 0 : l.length === 1 ? l[0] : l[0] + l[1] === 10 ? 100 : l[1];
  const v = f(l);
  return { q: `Que vaut \`f [${l.join('; ')}]\` ?\n~~~\nlet f l = match l with\n  | [] -> 0\n  | [x] -> x\n  | x :: y :: _ when x + y = 10 -> 100\n  | _ :: y :: _ -> y\n~~~`, a: v, w: [0, 100, ...l, l.length, l.reduce((a, b) => a + b, 0), -1], e: 'Les motifs sont essayés dans l\'ordre ; le garde `when` doit être vrai pour que le cas s\'applique.' };
});

/* ---------- C ---------- */
AG.gen('c', 'debordement', () => {
  const T = pick([['uint8_t', 256, 0], ['int8_t', 256, -128], ['uint16_t', 65536, 0]]);
  const x = T[0] === 'uint16_t' ? int(65000, 65535) : T[0] === 'int8_t' ? int(100, 127) : int(200, 255), y = T[0] === 'uint16_t' ? int(100, 900) : int(30, 90);
  const op = pick(['+', '*']); let r = op === '+' ? x + y : x * y; r = ((r % T[1]) + T[1]) % T[1]; if (T[2] < 0 && r > 127) r -= 256;
  return { q: `Que vaut \`z\` (sur une machine en complément à 2) ?\n~~~\n${T[0]} x = ${x};\n${T[0]} y = ${y};\n${T[0]} z = x ${op} y;\n~~~`, a: r, w: [op === '+' ? x + y : x * y, ...G.nearAny(r), T[1] - 1, r + T[1] / 2], e: `On calcule modulo ${T[1]}${T[2] < 0 ? ' puis on réinterprète en signé (la conversion vers int8_t dépend de l\'implémentation, ici complément à 2)' : ''}.` };
});
AG.gen('c', 'division', () => {
  const a = int(7, 30) * (Math.random() < .5 ? -1 : 1), b = int(2, 6) * (Math.random() < .3 ? -1 : 1), op = pick(['/', '%']);
  const q = Math.trunc(a / b), r = a - b * q, v = op === '/' ? q : r;
  return { q: `En C99, que vaut \`${a} ${op} ${b}\` ?`, a: v, w: [op === '/' ? Math.floor(a / b) : ((a % b) + Math.abs(b)) % Math.abs(b), -v, v + 1, v - 1, op === '/' ? r : q, Math.abs(v), v + 2, v - 2, op === '/' ? Math.ceil(a / b) : -r - 1], e: 'La division entière tronque vers zéro ; le reste a le signe du dividende : a = (a / b) × b + a % b.' };
});
AG.gen('c', 'linearisation', () => {
  const n = int(3, 8), m = int(3, 8), i = int(1, n - 1), j = int(1, m - 1);
  return { q: `Une matrice n × m (n = ${n}, m = ${m}) est stockée ligne par ligne dans \`int* t\`. À quel indice se trouve la case (i, j) = (${i}, ${j}) ?`, a: i * m + j, w: [i * n + j, j * m + i, j * n + i, i + j, (i + 1) * m + j, i * m + j + 1], e: `Indice i × m + j = ${i} × ${m} + ${j}.` };
});

/* ---------- Python ---------- */
const pyslice = (a, s, e, st) => { const n = a.length; st = st ?? 1; const norm = (x, d) => x == null ? d : x < 0 ? Math.max(x + n, st > 0 ? 0 : -1) : Math.min(x, st > 0 ? n : n - 1); const s0 = norm(s, st > 0 ? 0 : n - 1), e0 = norm(e, st > 0 ? n : -1); const out = []; if (st > 0) for (let i = s0; i < e0; i += st) out.push(a[i]); else for (let i = s0; i > e0; i += st) out.push(a[i]); return out; };
AG.gen('python', 'tranches', () => {
  const a = sample([1, 2, 3, 4, 5, 6, 7, 8, 9], int(6, 8)), n = a.length;
  const S = pick([[int(1, 3), int(4, n), null], [null, null, 2], [int(1, 2), null, 2], [-3, null, null], [null, -2, null], [null, null, -1], [n - 2, 0, -1], [int(1, 3), int(4, n), 2]]);
  const show = x => x == null ? '' : x, expr = `t[${show(S[0])}:${show(S[1])}${S[2] != null ? ':' + S[2] : ''}]`;
  const v = pyslice(a, S[0], S[1], S[2]), L = x => `[${x.join(', ')}]`;
  return { q: `Avec \`t = ${L(a)}\`, que vaut \`${expr}\` ?`, a: L(v), w: [L(pyslice(a, S[0] == null ? null : S[0] + 1, S[1], S[2])), L(pyslice(a, S[0], S[1] == null ? null : S[1] + 1, S[2])), L(pyslice(a, S[0] == null ? null : S[0] - 1, S[1], S[2])), L(pyslice(a, S[0], S[1] == null ? null : S[1] - 1, S[2])), L(v.slice().reverse()), L(a.slice(1))], e: 'Une tranche t[d:f:p] va de d inclus à f exclu par pas de p ; les indices négatifs comptent depuis la fin.' };
});
AG.gen('python', 'comprehension', () => {
  const n = int(5, 9), m = int(2, 3), r = int(0, m - 1), f = pick([['x * x', x => x * x], ['2 * x + 1', x => 2 * x + 1], ['x // 2', x => Math.floor(x / 2)], ['x % 3', x => x % 3]]);
  const v = Array.from({ length: n }, (_, x) => x).filter(x => x % m === r).map(f[1]), L = x => `[${x.join(', ')}]`;
  const alt = Array.from({ length: n + 1 }, (_, x) => x).filter(x => x % m === r).map(f[1]), alt2 = Array.from({ length: n }, (_, x) => x).filter(x => x % m !== r).map(f[1]), alt3 = Array.from({ length: n }, (_, x) => x).filter(x => x % m === r);
  return { q: `Que vaut \`[${f[0]} for x in range(${n}) if x % ${m} == ${r}]\` ?`, a: L(v), w: [L(alt), L(alt2), L(alt3), L(Array.from({ length: n }, (_, x) => x).map(f[1])), L(v.slice(1)), L(v.slice(0, -1))], e: `x parcourt 0 à ${n - 1} ; on garde ceux qui vérifient la condition puis on applique ${f[0]}.` };
});
}
