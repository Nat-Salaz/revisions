/* Générateurs d'exercices (4/4) : réseau, système, architecture, compilation, langages, SQL, génie logiciel. */
{
const AG = window.AG, R = AG.R, G = AG.G, { int, pick, shuffle, sample } = R, fix = G.fix;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* ================= RÉSEAU ================= */
const n2ip = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.');
AG.gen('reseau', 'agregation', () => {
  const k = int(1, 4), cnt = 2 ** k, b2 = int(0, 255 / cnt | 0) * cnt, base = [pick([10, 172, 192, 145]), int(0, 255)];
  const nets = range(0, cnt - 1).map(i => `${base[0]}.${base[1]}.${b2 + i}.0/24`), a = `${base[0]}.${base[1]}.${b2}.0/${24 - k}`;
  return { q: `Quel préfixe agrège exactement les réseaux ${nets.join(', ')} ?`, a, w: [`${base[0]}.${base[1]}.${b2}.0/${24 - k - 1}`, `${base[0]}.${base[1]}.${b2}.0/${24 - k + 1}`, `${base[0]}.${base[1]}.${b2}.0/24`, `${base[0]}.${base[1]}.0.0/16`, `${base[0]}.${base[1]}.${b2 + cnt - 1}.0/${24 - k}`, `${base[0]}.${base[1]}.${b2}.0/${24 + k}`], e: `${cnt} = 2^${k} réseaux /24 contigus et alignés (${b2} est multiple de ${cnt}) : on retire ${k} bit(s) au préfixe, /${24 - k}.` };
}, { h: 'Agréger 2^k réseaux contigus et alignés revient à raccourcir le préfixe de k bits.' });

AG.gen('reseau', 'decoupage', () => {
  const p = pick([16, 20, 22, 24]), N = pick([2, 3, 4, 5, 6, 8, 10, 16]), b = Math.ceil(Math.log2(N)), np = p + b, hosts = 2 ** (32 - np) - 2;
  if (Math.random() < .5) return { q: `On découpe un réseau /${p} en ${N} sous-réseaux de même taille, la plus grande possible. Quel préfixe ont-ils ?`, a: '/' + np, w: [p + N, p + b + 1, p + b - 1, p, 32 - b, p + 2 * b].filter(x => x > p && x <= 32).map(x => '/' + x).concat(['/' + (np + 2), '/' + (np - 2)]), e: `Il faut ${b} bit(s) pour numéroter ${N} sous-réseaux (2^${b} ≥ ${N}) : /${p} + ${b} = /${np}.` };
  return { q: `On découpe un réseau /${p} en ${N} sous-réseaux de même taille, la plus grande possible. Combien d'adresses de machines par sous-réseau ?`, a: hosts, w: [hosts + 2, 2 ** (32 - p) / N - 2, 2 ** (32 - np - 1) - 2, 2 ** (32 - np + 1) - 2, 2 ** (32 - p) - 2, hosts + 1].filter(x => Number.isInteger(x) && x > 0), e: `Préfixe /${np} : 2^${32 - np} − 2 = ${hosts} adresses utilisables.` };
}, { n: 2, h: 'Pour N sous-réseaux il faut ⌈log₂ N⌉ bits supplémentaires dans le préfixe.' });

AG.gen('reseau', 'plus-long-prefixe', () => {
  const a = pick([10, 172, 192]), b = int(0, 255), c = int(0, 255), d = int(1, 254);
  const routes = [[`${a}.0.0.0/8`, 'eth0'], [`${a}.${b}.0.0/16`, 'eth1'], [`${a}.${b}.${c & 0xF0}.0/20`, 'eth2'], [`${a}.${b}.${c}.0/24`, 'eth3'], ['0.0.0.0/0', 'eth4']];
  const variant = pick([0, 1, 2, 3]);
  const dst = variant === 0 ? `${a}.${b}.${c}.${d}` : variant === 1 ? `${a}.${b}.${(c & 0xF0) + ((c & 15) + 1) % 16}.${d}` : variant === 2 ? `${a}.${(b + 1) % 256}.${c}.${d}` : `${(a + 1)}.${b}.${c}.${d}`;
  const ans = ['eth3', 'eth2', 'eth0', 'eth4'][variant];
  return { q: `Table de routage ci-contre. Par quelle interface part un paquet destiné à ${dst} ?`, s: { type: 'table', head: ['destination', 'interface'], rows: routes }, a: ans, w: ['eth0', 'eth1', 'eth2', 'eth3', 'eth4', 'aucune (paquet détruit)'], e: 'On retient la route dont le préfixe correspondant est **le plus long** ; la route par défaut 0.0.0.0/0 correspond à tout.' };
}, { h: 'Parmi les routes qui contiennent l\'adresse, choisir celle de plus long préfixe.' });

AG.gen('reseau', 'rip', () => {
  const dests = ['N1', 'N2', 'N3', 'N4'], cost = int(1, 3);
  const mine = dests.map(() => int(1, 8)), vecB = dests.map(() => int(0, 7)), i = int(0, 3);
  const via = vecB[i] + cost, a = Math.min(mine[i], via);
  return { q: `Le routeur A (distances actuelles : ${dests.map((x, j) => x + ' = ' + mine[j]).join(', ')}) reçoit du voisin B, à distance ${cost}, le vecteur ${dests.map((x, j) => x + ' = ' + vecB[j]).join(', ')}. Quelle distance A retient-il vers ${dests[i]} ?`, a, w: G.near(a, [vecB[i], mine[i], via, mine[i] + vecB[i]]), e: `min(${mine[i]}, ${vecB[i]} + ${cost}) = ${a}. (Si B est déjà le prochain saut vers ${dests[i]}, A prend ${via} même si c'est plus grand.)` };
}, { h: 'Bellman-Ford réparti : d(A, N) = min(d(A, N), c(A, B) + d(B, N)).' });

AG.gen('reseau', 'tcp-congestion', () => {
  const ss = pick([8, 16, 32]), k = int(3, 8); let w = 1; const tr = [w]; for (let i = 0; i < k; i++) { w = w < ss ? Math.min(2 * w, ss) : w + 1; tr.push(w); }
  return { q: `TCP : fenêtre de congestion initiale 1 MSS, seuil ${ss} MSS, aucune perte. Que vaut la fenêtre après ${k} RTT (doublement sous le seuil, +1 au-delà) ?`, a: w, w: G.near(w, [2 ** k, ss, k + 1]), e: `Évolution : ${G.seq(tr)}. Démarrage lent (exponentiel) jusqu'au seuil puis évitement de congestion (linéaire).` };
}, { h: 'Slow start : on double à chaque RTT jusqu\'au seuil ; ensuite on ajoute 1 MSS par RTT.' });

AG.gen('reseau', 'stop-and-wait', () => {
  const L = pick([1000, 1500, 2000]), D = pick([1, 10, 100]), km = pick([200, 1000, 2000, 5000]);
  const tt = L * 8 / (D * 1e6), tp = km * 1e3 / 2e8, u = tt / (tt + 2 * tp);
  return { q: `Protocole « envoyer et attendre » (bit alterné) : trames de ${L} octets, lien ${D} Mbit/s, ${km} km (2 × 10⁸ m/s), acquittements de durée négligeable. Quel est le taux d'utilisation du lien (en %, arrondi) ?`, a: fix(u * 100, 1), w: [fix(tt / (tt + tp) * 100, 1), fix(100, 1), fix(tp / (tt + 2 * tp) * 100, 1), fix(u * 200, 1), fix(u * 50, 1), fix((1 - u) * 100, 1)], e: `T_trans = ${fix(tt * 1e3, 3)} ms, aller-retour de propagation = ${fix(2 * tp * 1e3, 3)} ms. U = T_trans / (T_trans + 2 T_prop) = ${fix(u * 100, 1)} %. Une fenêtre glissante améliore ce taux.` };
}, { h: 'U = temps d\'émission / (temps d\'émission + aller-retour).' });

/* ================= SYSTÈME ================= */
const rwx = d => (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-');
AG.gen('systeme', 'umask', () => {
  const u = [0, pick([0, 2, 2, 7]), pick([2, 7, 7, 5, 6])], dir = Math.random() < .5, base = dir ? [7, 7, 7] : [6, 6, 6], r = base.map((b, i) => b & ~u[i]);
  return { q: `Avec \`umask 0${u.join('')}\`, quels droits a un ${dir ? 'répertoire créé par mkdir' : 'fichier ordinaire créé par touch'} ?`, a: r.map(rwx).join(''), w: [base.map((b, i) => b - u[i] < 0 ? 0 : b - u[i]), u, base, base.map((b, i) => (dir ? 6 : 7) & ~u[i]), [r[0], r[2], r[1]], [r[0], r[1] | 1, r[2]]].map(x => x.map(rwx).join('')), e: `Droits demandés ${base.join('')} (${dir ? 'répertoire' : 'fichier'}) ET NON umask ${u.join('')} = ${r.join('')}.` };
}, { n: 2, h: 'Droits = droits par défaut (666 fichier, 777 répertoire) privés des bits du umask.' });

const fault = (refs, k, algo) => {
  let M = [], f = 0;
  refs.forEach((p, i) => {
    const hit = M.includes(p);
    if (hit) { if (algo === 'LRU') { M = M.filter(x => x !== p); M.push(p); } return; }
    f++;
    if (M.length < k) { M.push(p); return; }
    if (algo === 'OPT') { let v = M[0], far = -1; M.forEach(x => { const nx = refs.indexOf(x, i + 1); const d = nx < 0 ? Infinity : nx; if (d > far) { far = d; v = x; } }); M = M.filter(x => x !== v); M.push(p); }
    else { M.shift(); M.push(p); }
  });
  return f;
};
AG.gen('systeme', 'remplacement-pages', () => {
  const refs = Array.from({ length: int(10, 12) }, () => int(1, 5)), k = pick([3, 3, 4]), algo = pick(['FIFO', 'LRU', 'OPT']), a = fault(refs, k, algo);
  return { q: `Mémoire de ${k} cadres initialement vides. Combien de défauts de page provoque la suite de références ${G.seq(refs)} avec l'algorithme **${algo}** ?`, a, w: G.near(a, ['FIFO', 'LRU', 'OPT'].map(x => fault(refs, k, x)).concat([refs.length, new Set(refs).size])), e: `FIFO : ${fault(refs, k, 'FIFO')} ; LRU : ${fault(refs, k, 'LRU')} ; OPT : ${fault(refs, k, 'OPT')}. OPT (remplacer la page utilisée le plus tard) est optimal mais irréalisable en pratique.` };
}, { n: 3, h: 'FIFO : la plus ancienne chargée. LRU : la moins récemment utilisée. OPT : celle dont la prochaine utilisation est la plus lointaine.' });

AG.gen('systeme', 'semaphore', () => {
  const k = int(0, 2); let v = k, blocked = 0; const ops = [];
  for (let i = 0; i < int(5, 8); i++) { const op = Math.random() < .55 ? 'P' : 'V'; ops.push(op); if (op === 'P') { if (v > 0) v--; else blocked++; } else { if (blocked > 0) blocked--; else v++; } }
  if (Math.random() < .5) return { q: `Sémaphore initialisé à ${k}. Des processus distincts exécutent dans l'ordre : ${ops.map(o => o === 'P' ? 'wait' : 'post').join(', ')}. Combien de processus restent bloqués ?`, a: blocked, w: range(0, 6).filter(x => x !== blocked), e: `wait décrémente si la valeur est positive, sinon bloque ; post réveille un bloqué s'il y en a, sinon incrémente. Valeur finale ${v}, ${blocked} bloqué(s).` };
  return { q: `Sémaphore initialisé à ${k}. Des processus distincts exécutent dans l'ordre : ${ops.map(o => o === 'P' ? 'wait' : 'post').join(', ')}. Quelle est la valeur finale du compteur (jamais négatif) ?`, a: v, w: range(0, 6).filter(x => x !== v), e: `Valeur finale ${v}, ${blocked} processus bloqué(s). Invariant : valeur − bloqués = ${k} + #post − #wait.` };
}, { n: 2, h: 'Invariant : valeur − nombre de bloqués = initial + nombre de post − nombre de wait.' });

AG.gen('systeme', 'liens', () => {
  let links = 1; const cmds = ['touch f'], names = ['f'];
  for (let i = 0; i < int(3, 5); i++) {
    const r = Math.random();
    if (r < .4) { const n = 'h' + i; cmds.push(`ln ${pick(names)} ${n}`); names.push(n); links++; }
    else if (r < .7) { cmds.push(`ln -s f s${i}`); }
    else if (names.length > 1) { const n = names.splice(int(1, names.length - 1), 1)[0]; cmds.push(`rm ${n}`); links--; }
    else cmds.push('ls -l f');
  }
  return { q: `Après ces commandes, quel est le nombre de liens physiques de l'inode du fichier f ?\n~~~\n${cmds.join('\n')}\n~~~`, a: links, w: range(0, 6).filter(x => x !== links), e: 'ln crée un nouveau nom pour le même inode (+1) ; ln -s crée un nouvel inode qui contient un chemin (0) ; rm retire un nom (−1). Le fichier disparaît quand le compteur tombe à 0 et qu\'il n\'est plus ouvert.' };
}, { h: 'Seuls les liens physiques (ln sans -s) et rm modifient le compteur de liens de l\'inode.' });

AG.gen('systeme', 'tlb', () => {
  const h = pick([80, 90, 95, 98, 99]), t = pick([1, 2, 5, 10]), m = pick([50, 100]), eat = h / 100 * (t + m) + (1 - h / 100) * (t + 2 * m);
  return { q: `TLB consultée en ${t} ns, mémoire en ${m} ns, taux de succès TLB ${h} %, table des pages à un niveau. Quel est le temps moyen d'accès mémoire (ns) ?`, a: fix(eat, 1), w: [fix(h / 100 * t + (1 - h / 100) * (t + m), 1), fix(t + m, 1), fix(t + 2 * m, 1), fix(h / 100 * (t + m) + (1 - h / 100) * (2 * m), 1), fix(eat + m, 1), fix(m, 1)], e: `Succès : ${t} + ${m} ; échec : ${t} + ${m} (table) + ${m} (donnée). Moyenne : ${fix(eat, 1)} ns.` };
}, { h: 'En cas d\'échec TLB, il faut un accès mémoire de plus pour lire la table des pages.' });

AG.gen('systeme', 'tourniquet', () => {
  const P = ['P1', 'P2', 'P3'].map(n => ({ n, d: int(2, 9) })), q = pick([1, 2, 3, 4]), rem = P.map(p => p.d), fin = []; let t = 0, Q = [0, 1, 2];
  while (Q.length) { const i = Q.shift(), r = Math.min(q, rem[i]); t += r; rem[i] -= r; if (rem[i]) Q.push(i); else fin[i] = t; }
  const k = int(0, 2), a = fin[k];
  return { q: `Tourniquet de quantum ${q}, processus arrivés à t = 0 dans l'ordre P1, P2, P3, durées ${P.map(p => p.n + ' = ' + p.d).join(', ')}, changement de contexte négligé. À quel instant ${P[k].n} se termine-t-il ?`, a, w: G.near(a, [P[k].d, P.reduce((s, p) => s + p.d, 0)]), e: `Fins : ${P.map((p, i) => p.n + ' à ' + fin[i]).join(', ')}.` };
}, { h: 'Chaque processus prend au plus un quantum puis repasse en fin de file.' });

/* ================= ARCHITECTURE ================= */
const bin = (n, k) => (n >>> 0).toString(2).padStart(k, '0').slice(-k);
AG.gen('archi', 'addition-8bits', () => {
  const x = int(-128, 127), y = int(-128, 127), s = x + y, r = ((s + 256) % 256 + 256) % 256, of = s > 127 || s < -128, cy = ((x & 255) + (y & 255)) > 255;
  const kind = pick(['res', 'flags']);
  if (kind === 'res') return { q: `En complément à 2 sur 8 bits, quel est le résultat (bits) de \`${bin(x & 255, 8)}\` + \`${bin(y & 255, 8)}\` ?`, a: bin(r, 8), w: [bin(r ^ 1, 8), bin(r ^ 128, 8), bin(r + 1, 8), bin(r - 1, 8), bin(~r, 8), bin(r ^ 16, 8)], e: `${x} + ${y} = ${s}${of ? ', hors de [−128, 127] : on garde les 8 bits de poids faible' : ''}.` };
  const f = (c, o) => `retenue ${c ? 1 : 0}, débordement ${o ? 1 : 0}`;
  return { q: `On additionne \`${bin(x & 255, 8)}\` et \`${bin(y & 255, 8)}\` sur 8 bits. Quels sont les indicateurs de retenue sortante (C) et de débordement signé (V) ?`, a: f(cy, of), w: [f(!cy, of), f(cy, !of), f(!cy, !of), 'retenue 2, débordement 0', 'retenue 0, débordement 2', 'retenue 1, débordement 1 et 0'], e: `Signé : ${x} + ${y} = ${s} → débordement ${of ? 'oui' : 'non'}. Non signé : ${x & 255} + ${y & 255} = ${(x & 255) + (y & 255)} → retenue ${cy ? 'oui' : 'non'}. Le débordement signé n'arrive que si les deux opérandes ont le même signe.` };
}, { n: 2, h: 'Débordement signé : deux opérandes de même signe et un résultat de signe opposé.' });

AG.gen('archi', 'mealy', () => {
  // détecteur à états : sortie 1 quand on lit la même lettre que la précédente (ou machine aléatoire)
  const st = ['q0', 'q1', 'q2'], d = {}; st.forEach(s => d[s] = { a: [pick(st), pick(['0', '1'])], b: [pick(st), pick(['0', '1'])] });
  const w = Array.from({ length: int(4, 6) }, () => pick(['a', 'b'])).join(''); let s = 'q0', out = '';
  for (const c of w) { out += d[s][c][1]; s = d[s][c][0]; }
  const P = [{ x: 0, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 1 }];
  const flip = i => out.slice(0, i) + (out[i] === '1' ? '0' : '1') + out.slice(i + 1);
  return { q: `Machine de Mealy (étiquette lettre/sortie). Quel mot de sortie produit l'entrée \`${w}\` depuis q0 ?`, s: { type: 'auto', sx: 120, sy: 110, states: st.map((x, i) => ({ id: x, ...P[i], i: x === 'q0' })), tr: st.flatMap(x => ['a', 'b'].map(c => [x, d[x][c][0], c + '/' + d[x][c][1]])) },
    a: out, w: [...range(0, out.length - 1).map(flip), out.split('').reverse().join(''), out.slice(1) + '0'], e: 'Dans une machine de Mealy, la sortie dépend de l\'état **et** de la lettre lue : on émet un symbole par transition.' };
}, { h: 'Suivre les transitions depuis q0 et noter la sortie portée par chaque transition empruntée.' });

AG.gen('archi', 'cache-simulation', () => {
  const lines = pick([4, 8]), B = pick([4, 8, 16]), addrs = Array.from({ length: int(7, 9) }, () => int(0, 15) * B + int(0, B - 1)).map(x => x % (lines * B * 3));
  const C = Array(lines).fill(null); let miss = 0; const tr = [];
  addrs.forEach(a => { const blk = Math.floor(a / B), i = blk % lines; if (C[i] === blk) tr.push(a + ' : succès'); else { miss++; C[i] = blk; tr.push(a + ' : défaut (bloc ' + blk + ' → ligne ' + i + ')'); } });
  return { q: `Cache à correspondance directe de ${lines} lignes de ${B} octets, initialement vide. Combien de défauts de cache pour les adresses (octets) ${G.seq(addrs)} ?`, a: miss, w: range(0, addrs.length).filter(x => x !== miss), e: `Bloc = ⌊adresse / ${B}⌋, ligne = bloc mod ${lines}.\n${tr.join('\n')}` };
}, { h: 'Bloc = adresse / taille de ligne ; ligne du cache = bloc mod nombre de lignes ; défaut si l\'étiquette diffère.' });

AG.gen('archi', 'assembleur', () => {
  const a0 = int(1, 6), b0 = int(2, 5), op = pick(['add r0, r0, r1', 'add r0, r0, r2', 'sub r0, r0, r2', 'mul r0, r0, r2']);
  let r0 = a0, r1 = b0, r2 = int(2, 3); const r2i = r2;
  while (r1 !== 0) { if (op.startsWith('add r0, r0, r1')) r0 += r1; else if (op.startsWith('add')) r0 += r2; else if (op.startsWith('sub')) r0 -= r2; else r0 *= r2; r1 -= 1; }
  const prog = `    mov r0, ${a0}\n    mov r1, ${b0}\n    mov r2, ${r2i}\nboucle:\n    ${op}\n    sub r1, r1, 1\n    jnz r1, boucle   ; saute si r1 ≠ 0\n    halt`;
  return { q: `Que contient r0 à l'arrêt de ce programme ?\n~~~\n${prog}\n~~~`, a: r0, w: G.nearAny(r0).concat([a0, b0]), e: `La boucle s'exécute ${b0} fois (r1 = ${b0}, …, 1). Résultat r0 = ${r0}.` };
}, { h: 'Compter le nombre de tours de la boucle : r1 diminue de 1 à chaque tour jusqu\'à 0.' });

AG.gen('archi', 'pile-appels', () => {
  const n = int(4, 9), fib = [1, 1]; for (let i = 2; i <= n + 1; i++) fib[i] = fib[i - 1] + fib[i - 2];
  const calls = 2 * fib[n] - 1; // appels de fib n avec fib 0 = fib 1 = 1 (base n < 2)
  if (Math.random() < .5) return { q: `\`int f(int n) { return n < 2 ? 1 : f(n - 1) + f(n - 2); }\`. Combien de cadres d'activation de f au maximum sont simultanément sur la pile lors de l'appel f(${n}) ?`, a: n, w: G.near(n, [calls, n + 1, n - 1]), e: `La pile contient la chaîne f(${n}), f(${n - 1}), …, f(1) : profondeur ${n}.` };
  return { q: `\`int f(int n) { return n < 2 ? 1 : f(n - 1) + f(n - 2); }\`. Combien d'appels à f au total provoque f(${n}) (appel initial compris) ?`, a: calls, w: G.near(calls, [fib[n], 2 ** n, n]), e: `A(n) = 1 + A(n − 1) + A(n − 2), A(0) = A(1) = 1 : A(${n}) = ${calls}. Croissance exponentielle.` };
}, { n: 2, h: 'Profondeur de pile = plus longue chaîne d\'appels imbriqués ; nombre d\'appels : A(n) = 1 + A(n − 1) + A(n − 2).' });

AG.gen('archi', 'flynn-amdahl', () => {
  const p = pick([50, 75, 80, 90, 95]), n = pick([2, 4, 8, 16]), s = 1 / ((1 - p / 100) + p / 100 / n);
  return { q: `Loi d'Amdahl : ${p} % du programme est parallélisable. Quelle accélération théorique avec ${n} cœurs ?`, a: fix(s), w: [fix(n), fix(n * p / 100), fix(1 / (1 - p / 100)), fix(s + .5), fix(s - .3), fix(p / 100 + n)], e: `S = 1 / ((1 − p) + p / n) = 1 / (${fix(1 - p / 100)} + ${fix(p / 100 / n, 3)}) ≈ ${fix(s)}. Borne quand n → ∞ : ${fix(1 / (1 - p / 100))}.` };
}, { h: 'S(n) = 1 / ((1 − p) + p / n), où p est la fraction parallélisable.' });

/* ================= COMPILATION ================= */
const GRAMS = [
  { n: 'E → T E\' ; E\' → + T E\' | ε ; T → F T\' ; T\' → * F T\' | ε ; F → ( E ) | id', P: { E: [['T', "E'"]], "E'": [['+', 'T', "E'"], []], T: [['F', "T'"]], "T'": [['*', 'F', "T'"], []], F: [['(', 'E', ')'], ['id']] }, S: 'E' },
  { n: 'S → a S b | c', P: { S: [['a', 'S', 'b'], ['c']] }, S: 'S' },
  { n: 'S → A B ; A → a A | ε ; B → b B | c', P: { S: [['A', 'B']], A: [['a', 'A'], []], B: [['b', 'B'], ['c']] }, S: 'S' },
  { n: 'S → A a | b ; A → c A | ε', P: { S: [['A', 'a'], ['b']], A: [['c', 'A'], []] }, S: 'S' },
  { n: 'S → if E then S L | a ; L → else S | ε ; E → b', P: { S: [['if', 'E', 'then', 'S', 'L'], ['a']], L: [['else', 'S'], []], E: [['b']] }, S: 'S' },
  { n: 'L → I L\' ; L\' → , I L\' | ε ; I → x | [ L ]', P: { L: [['I', "L'"]], "L'": [[',', 'I', "L'"], []], I: [['x'], ['[', 'L', ']']] }, S: 'L' },
];
const firstFollow = g => {
  const NT = Object.keys(g.P), F = {}, Fo = {}; NT.forEach(x => { F[x] = new Set(); Fo[x] = new Set(); }); Fo[g.S].add('$');
  const firstSeq = s => { const r = new Set(); for (const x of s) { if (!g.P[x]) { r.add(x); return r; } F[x].forEach(y => y !== 'ε' && r.add(y)); if (!F[x].has('ε')) return r; } r.add('ε'); return r; };
  let ch = true; while (ch) { ch = false; for (const A of NT) for (const p of g.P[A]) { const f = firstSeq(p); f.forEach(y => { if (!F[A].has(y)) { F[A].add(y); ch = true; } }); p.forEach((x, i) => { if (!g.P[x]) return; const rest = firstSeq(p.slice(i + 1)); rest.forEach(y => { if (y !== 'ε' && !Fo[x].has(y)) { Fo[x].add(y); ch = true; } }); if (rest.has('ε')) Fo[A].forEach(y => { if (!Fo[x].has(y)) { Fo[x].add(y); ch = true; } }); }); } }
  return { F, Fo, NT };
};
AG.gen('compil', 'premiers-suivants', () => {
  const g = pick(GRAMS), { F, Fo, NT } = firstFollow(g), X = pick(NT), kind = pick(['Premier', 'Suivant']), S = kind === 'Premier' ? F[X] : Fo[X];
  const sh = s => '{ ' + [...s].sort().join(', ') + ' }', a = sh(S);
  const terms = [...new Set(Object.values(g.P).flat(2).filter(x => !g.P[x]).concat(['$', 'ε']))];
  const w = [...NT.map(y => sh(F[y])), ...NT.map(y => sh(Fo[y]))];
  for (let i = 0; i < 10; i++) { const s = new Set(S); const t = pick(terms); s.has(t) ? s.delete(t) : s.add(t); if (s.size) w.push(sh(s)); }
  return { q: `Grammaire : \`${g.n}\`. Que vaut **${kind}(${X})** ?`, a, w, e: `${NT.map(y => `Premier(${y}) = ${sh(F[y])}, Suivant(${y}) = ${sh(Fo[y])}`).join('\n')}\nPremier : terminaux qui peuvent commencer un mot dérivé (ε si effaçable). Suivant : terminaux qui peuvent suivre (et $ pour l'axiome).` };
}, { n: 2, h: 'Premier(X) : premières lettres des mots dérivés de X. Suivant(X) : ce qui peut apparaître juste après X dans une dérivation depuis l\'axiome.' });

AG.gen('compil', 'lexemes', () => {
  const lines = ['x1 = y + 42 * (z - 3);', 'if (a <= b) return a;', 'while (i < n) i = i + 1;', 'let rec f x = x * 2 in f 21', 'int t[10]; t[0] = 7;', 'y = foo(a, b, 12) + bar;', 'for (int i = 0; i < 10; i++) s += i;', 'z = x >= 10 && y != 0;', 'printf("%d", n);', 'a.b = c->d + 3.14;'];
  const L = pick(lines), toks = L.match(/"[^"]*"|\d+\.\d+|\d+|[A-Za-z_]\w*|<=|>=|==|!=|&&|\|\||\+\+|\+=|->|[-+*\/=<>();,\[\]{}.!&|]/g), a = toks.length;
  return { q: `Combien de lexèmes contient \`${L}\` (identificateurs, mots-clés, constantes, chaînes et opérateurs à deux caractères comme \`<=\`, \`++\`, \`->\` comptent chacun pour un) ?`, a, w: G.near(a, [L.split(' ').length, L.replace(/\s/g, '').length]), e: `Lexèmes : ${toks.map(t => '`' + t + '`').join(' ')}. L'analyseur lexical prend à chaque fois le plus long préfixe reconnu.` };
}, { h: 'Règle du plus long préfixe : « <= » est un seul lexème, les espaces séparent sans compter.' });

AG.gen('compil', 'ambiguite', () => {
  const k = int(3, 7), cat = n => { let c = 1; for (let i = 0; i < n; i++) c = c * 2 * (2 * i + 1) / (i + 2); return Math.round(c); };
  const a = cat(k - 1), expr = Array.from({ length: k }, () => 'n').join(' + ');
  return { q: `Avec la grammaire ambiguë E → E + E | n, combien d'arbres d'analyse distincts a le mot \`${expr}\` ?`, a, w: G.near(a, [1, k - 1, 2 ** (k - 2), k]), e: `Le nombre de parenthésages de ${k} opérandes est le nombre de Catalan C_${k - 1} = ${a}. On lève l'ambiguïté en imposant l'associativité à gauche : E → E + n | n.` };
}, { h: 'Chaque arbre correspond à un parenthésage complet : nombres de Catalan.' });

AG.gen('compil', 'derivation', () => {
  const GR = [
    ['S → a S b | ε', w => /^a*b*$/.test(w) && w.split('a').length - 1 === w.split('b').length - 1],
    ['S → a S a | b S b | ε', w => w.length % 2 === 0 && w === [...w].reverse().join('')],
    ['S → S S | ( S ) | ε (avec a pour « ( » et b pour « ) »)', w => { let h = 0; for (const c of w) { h += c === 'a' ? 1 : -1; if (h < 0) return false; } return h === 0; }],
    ['S → a S | b A ; A → b A | ε', w => /^a*bb*$/.test(w)],
    ['S → a S b b | ε', w => /^a*b*$/.test(w) && 2 * (w.split('a').length - 1) === w.split('b').length - 1],
    ['S → a B ; B → b S | b', w => /^(ab)+$/.test(w)],
  ];
  for (let t = 0; t < 20; t++) {
    const [g, f] = pick(GR), ws = [...new Set(Array.from({ length: 200 }, () => Array.from({ length: int(1, 6) }, () => pick(['a', 'b'])).join('')))];
    const y = ws.filter(f), n = ws.filter(w => !f(w)); if (!y.length || n.length < 5) continue;
    return { q: `Lequel de ces mots est engendré par la grammaire \`${g}\` ?`, a: pick(y), w: sample(n, 6), e: 'On cherche une dérivation depuis S. ' + ({ 0: '', 1: '' }[0]) + 'Les autres mots ne respectent pas la structure imposée par les règles.' };
  }
}, { h: 'Essayer de dériver le mot depuis l\'axiome en choisissant la règle qui produit la première lettre.' });

/* ================= OCAML ================= */
AG.gen('ocaml', 'portee', () => {
  const a = int(1, 9), b = int(10, 20), c = int(1, 5);
  const kind = pick(['let', 'ref']);
  if (kind === 'let') return { q: `Que vaut cette expression ?\n~~~\nlet x = ${a} in\nlet f y = x + y in\nlet x = ${b} in\nf ${c}\n~~~`, a: a + c, w: [b + c, a + b, a + b + c, c, b], e: `Portée lexicale : f capture la valeur de x au moment de sa définition (${a}). Le second let crée une **nouvelle** liaison sans modifier la première.` };
  return { q: `Que vaut cette expression ?\n~~~\nlet x = ref ${a} in\nlet f y = !x + y in\nx := ${b};\nf ${c}\n~~~`, a: b + c, w: [a + c, a + b, a + b + c, c, b], e: `f capture la **référence** x ; elle lit son contenu au moment de l'appel, qui vaut alors ${b}.` };
}, { n: 2, h: 'Une fonction capture les liaisons visibles à sa définition ; une référence capturée peut changer de contenu.' });

AG.gen('ocaml', 'matrice-partagee', () => {
  const n = int(2, 4), i = int(0, n - 1), j = int(0, n - 1), v = int(1, 9);
  return { q: `Que vaut \`s\` ?\n~~~\nlet m = Array.make ${n} (Array.make ${n} 0) in\nm.(${i}).(${j}) <- ${v};\nlet s = ref 0 in\nArray.iter (Array.iter (fun x -> s := !s + x)) m;\n!s\n~~~`, a: n * v, w: [v, n * n * v, 0, (n - 1) * v, v + n, 2 * v].filter(x => x !== n * v), e: `Array.make ${n} t place **le même** tableau t dans chaque case : les ${n} lignes sont partagées, donc la case (k, ${j}) vaut ${v} pour toutes les lignes. Il faut Array.make_matrix.` };
}, { h: 'Array.make copie la valeur initiale de façon superficielle : toutes les lignes sont le même tableau.' });

AG.gen('ocaml', 'boucles-ref', () => {
  const n = int(3, 7), k = int(1, 3), kind = pick(['for', 'downto', 'while']);
  let s = 0, prog;
  if (kind === 'for') { for (let i = 1; i <= n; i++) s += i * k; prog = `let s = ref 0 in\nfor i = 1 to ${n} do s := !s + ${k} * i done;\n!s`; }
  else if (kind === 'downto') { let acc = 1; for (let i = n; i >= 1; i--) acc = acc * 2 - i; s = acc; prog = `let a = ref 1 in\nfor i = ${n} downto 1 do a := 2 * !a - i done;\n!a`; }
  else { let i = 0, c = 0; while (i < n * k) { i += k + 1; c++; } s = c; prog = `let i = ref 0 and c = ref 0 in\nwhile !i < ${n * k} do i := !i + ${k + 1}; incr c done;\n!c`; }
  return { q: `Que renvoie ce code OCaml ?\n~~~\n${prog}\n~~~`, a: s, w: G.nearAny(s).concat([n, n * k]), e: 'On déroule la boucle à la main ; `for i = a to b` inclut les deux bornes.' };
}, { n: 3, h: 'Dérouler la boucle en notant la valeur des références à chaque tour ; for inclut les deux bornes.' });

AG.gen('ocaml', 'list-fonctions', () => {
  const l = Array.from({ length: int(4, 6) }, () => int(-5, 9)), k = int(2, 4);
  const T = pick([
    [`List.filter (fun x -> x mod ${k} = 0) [${l.join('; ')}]`, `[${l.filter(x => x % k === 0).join('; ')}]`, `[${l.filter(x => x % k !== 0).join('; ')}]`],
    [`List.map (fun x -> x * x - ${k}) [${l.join('; ')}]`, `[${l.map(x => x * x - k).join('; ')}]`, `[${l.map(x => x * (x - k)).join('; ')}]`],
    [`List.rev_map (fun x -> x + ${k}) [${l.join('; ')}]`, `[${l.map(x => x + k).reverse().join('; ')}]`, `[${l.map(x => x + k).join('; ')}]`],
    [`List.exists (fun x -> x > ${k + 5}) [${l.join('; ')}]`, String(l.some(x => x > k + 5)), String(!l.some(x => x > k + 5))],
    [`List.for_all (fun x -> x >= ${-k}) [${l.join('; ')}]`, String(l.every(x => x >= -k)), String(!l.every(x => x >= -k))],
    [`List.partition (fun x -> x > 0) [${l.join('; ')}]`, `([${l.filter(x => x > 0).join('; ')}], [${l.filter(x => x <= 0).join('; ')}])`, `([${l.filter(x => x <= 0).join('; ')}], [${l.filter(x => x > 0).join('; ')}])`],
  ]);
  const extra = T[1] === 'true' || T[1] === 'false' ? ['Erreur de typage', 'Exception Not_found', '[]', '()'] : [`[${l.join('; ')}]`, `[${l.slice().reverse().join('; ')}]`, 'Erreur de typage', '[]', `[${l.slice(1).join('; ')}]`];
  return { q: `Que vaut \`${T[0]}\` ?`, a: T[1], w: [T[2], ...extra], e: 'map applique la fonction à chaque élément, filter garde ceux qui vérifient le prédicat, exists/for_all testent « au moins un »/« tous », partition sépare (vrais, faux). En OCaml, (−3) mod 3 = 0 et (−5) mod 2 = −1.' };
}, { n: 6, h: 'Appliquer la fonction élément par élément, dans l\'ordre de la liste.' });

/* ================= C ================= */
AG.gen('c', 'pointeurs', () => {
  const a = int(1, 9), b = int(1, 9), k = int(2, 5);
  const T = pick([
    [`void f(int *p, int q) { *p = *p + q; q = 0; }\n…\nint a = ${a}, b = ${b};\nf(&a, b);\nprintf("%d %d", a, b);`, `${a + b} ${b}`, [`${a} ${b}`, `${a + b} 0`, `${a} 0`, `${b} ${a}`, `${a + b} ${a + b}`]],
    [`void echange(int x, int y) { int t = x; x = y; y = t; }\n…\nint a = ${a}, b = ${b};\nechange(a, b);\nprintf("%d %d", a, b);`, `${a} ${b}`, [`${b} ${a}`, `${a} ${a}`, `${b} ${b}`, '0 0', 'Erreur de compilation']],
    [`int a = ${a};\nint *p = &a;\nint *q = p;\n*q = *p * ${k};\nprintf("%d", a);`, `${a * k}`, [`${a}`, `${k}`, `${a * k * k}`, `${a + k}`, 'Comportement indéfini']],
    [`void divmod(int a, int b, int *q, int *r) { *q = a / b; *r = a % b; }\n…\nint q, r;\ndivmod(${a * 7 + 3}, 7, &q, &r);\nprintf("%d %d", q, r);`, `${a} 3`, [`3 ${a}`, `${a + 1} 3`, `${a} 4`, `${a - 1} 3`, `${a} 0`]],
    [`int t[3] = {${a}, ${b}, ${k}};\nint *p = &t[1];\n*p = *p + t[0];\nprintf("%d", t[1]);`, `${a + b}`, [`${b}`, `${a}`, `${b + k}`, `${a + k}`, 'Erreur de segmentation']],
  ]);
  return { q: `Qu'affiche ce code C ?\n~~~\n${T[0]}\n~~~`, a: T[1], w: T[2], e: 'En C, les paramètres sont passés par valeur : pour modifier une variable de l\'appelant on passe son adresse (&a) et on écrit via *p.' };
}, { n: 5, h: 'Passage par valeur : la fonction reçoit une copie ; seule une écriture via un pointeur modifie l\'appelant.' });

AG.gen('c', 'chaines', () => {
  const s1 = sample('abcdefgh'.split(''), int(2, 4)).join(''), s2 = sample('ijklmn'.split(''), int(1, 3)).join('');
  const kind = pick(['strlen', 'sizeof', 'strcat']);
  if (kind === 'strlen') return { q: `Que vaut \`strlen(s)\` après \`char s[] = "${s1}\\0${s2}";\` ?`, a: s1.length, w: G.near(s1.length, [s1.length + s2.length + 1, s1.length + s2.length + 2, s1.length + s2.length]), e: `strlen compte les caractères jusqu'au premier '\\0' : ${s1.length}.` };
  if (kind === 'sizeof') return { q: `Que vaut \`sizeof(s)\` après \`char s[] = "${s1}\\0${s2}";\` ?`, a: s1.length + s2.length + 2, w: G.near(s1.length + s2.length + 2, [s1.length, s1.length + 1, 8]), e: `Le tableau contient ${s1.length} + 1 + ${s2.length} caractères plus le '\\0' final ajouté par le littéral : ${s1.length + s2.length + 2} octets.` };
  return { q: `Que vaut \`strlen(t)\` après \`char t[20]; strcpy(t, "${s1}"); strcat(t, "${s2}");\` ?`, a: s1.length + s2.length, w: G.near(s1.length + s2.length, [20, s1.length, s1.length + s2.length + 1]), e: `strcpy copie "${s1}" et son '\\0' ; strcat ajoute "${s2}" à la place de ce '\\0' : longueur ${s1.length + s2.length}.` };
}, { n: 3, h: 'Une chaîne C s\'arrête au premier \'\\0\' ; sizeof d\'un tableau compte tous ses octets.' });

AG.gen('c', 'operations-bits', () => {
  const a = int(1, 255), b = int(1, 255), k = int(1, 3);
  const ops = [['a & b', a & b], ['a | b', a | b], ['a ^ b', a ^ b], [`a << ${k}`, (a << k) & 255], [`a >> ${k}`, a >> k], ['~a', ~a & 255]];
  const [e, v] = pick(ops);
  return { q: `Avec \`uint8_t a = ${a}, b = ${b};\`, que vaut \`(uint8_t)(${e})\` ?`, a: v, w: [...ops.map(o => o[1]), a + b & 255, Math.abs(a - b)], e: `a = ${bin(a, 8)}, b = ${bin(b, 8)}. ${e} = ${bin(v, 8)} = ${v}.` };
}, { n: 6, h: 'Écrire a et b en binaire sur 8 bits, appliquer l\'opération bit à bit, puis relire en décimal.' });

AG.gen('c', 'boucle-for', () => {
  const a = int(0, 3), b = int(8, 20), st = int(2, 4), kind = pick(['lt', 'le']);
  let c = 0, s = 0; for (let i = a; kind === 'lt' ? i < b : i <= b; i += st) { c++; s += i; }
  return { q: `Que vaut \`s\` après \`int s = 0; for (int i = ${a}; i ${kind === 'lt' ? '<' : '<='} ${b}; i += ${st}) s += i;\` ?`, a: s, w: G.near(s, [c, s + b, s - a]), e: `i prend les valeurs ${range(0, c - 1).map(j => a + j * st).join(', ')} : somme ${s}.` };
}, { n: 2, h: 'Lister les valeurs de i : départ, puis + pas, tant que la condition est vraie.' });

/* ================= PYTHON ================= */
AG.gen('python', 'alias', () => {
  const l = Array.from({ length: int(2, 4) }, () => int(1, 9)), x = int(10, 20), y = int(21, 30);
  const T = pick([
    [`a = ${JSON.stringify(l)}\nb = a\nb.append(${x})\nc = a[:]\nc.append(${y})\nprint(a)`, `[${[...l, x].join(', ')}]`, [`[${l.join(', ')}]`, `[${[...l, x, y].join(', ')}]`, `[${[...l, y].join(', ')}]`]],
    [`a = ${JSON.stringify(l)}\nb = a\nb = b + [${x}]\nprint(a)`, `[${l.join(', ')}]`, [`[${[...l, x].join(', ')}]`, `[${[x, ...l].join(', ')}]`]],
    [`a = ${JSON.stringify(l)}\nb = a\nb += [${x}]\nprint(a)`, `[${[...l, x].join(', ')}]`, [`[${l.join(', ')}]`, `[${[x, ...l].join(', ')}]`]],
    [`def f(t):\n    t.append(${x})\n    t = [${y}]\na = ${JSON.stringify(l)}\nf(a)\nprint(a)`, `[${[...l, x].join(', ')}]`, [`[${y}]`, `[${l.join(', ')}]`, `[${[...l, x, y].join(', ')}]`]],
    [`m = [[0] * 2] * 2\nm[0][1] = ${x}\nprint(m)`, `[[0, ${x}], [0, ${x}]]`, [`[[0, ${x}], [0, 0]]`, `[[${x}, 0], [${x}, 0]]`, `[[0, 0], [0, ${x}]]`]],
  ]);
  return { q: `Qu'affiche ce programme ?\n~~~\n${T[0]}\n~~~`, a: T[1], w: [...T[2], 'TypeError', '[]', `[${l.slice().reverse().join(', ')}]`, 'None'], e: 'Une affectation `b = a` crée un alias (même objet). `a[:]` et `b + [...]` créent de nouvelles listes, alors que `append` et `+=` modifient la liste en place.' };
}, { n: 5, h: 'Se demander à chaque ligne : crée-t-on un nouvel objet ou modifie-t-on l\'objet existant ?' });

AG.gen('python', 'dictionnaires', () => {
  const w = sample(['banane', 'abracadabra', 'mississippi', 'programme', 'agregation', 'kayak', 'hachage', 'automate'], 1)[0];
  const d = {}; for (const c of w) d[c] = (d[c] || 0) + 1;
  const kind = pick(['len', 'max', 'val']);
  if (kind === 'len') return { q: `Que vaut \`len(d)\` ?\n~~~\nd = {}\nfor c in "${w}":\n    d[c] = d.get(c, 0) + 1\n~~~`, a: Object.keys(d).length, w: G.near(Object.keys(d).length, [w.length]), e: `Une clé par lettre distincte : ${Object.keys(d).join(', ')}.` };
  if (kind === 'max') { const m = Math.max(...Object.values(d)); return { q: `Que vaut \`max(d.values())\` ?\n~~~\nd = {}\nfor c in "${w}":\n    d[c] = d.get(c, 0) + 1\n~~~`, a: m, w: G.near(m, [w.length, Object.keys(d).length]), e: `Occurrences : ${Object.entries(d).map(([k, v]) => k + ' : ' + v).join(', ')}.` }; }
  const c = pick(Object.keys(d)); return { q: `Que vaut \`d["${c}"]\` ?\n~~~\nd = {}\nfor c in "${w}":\n    d[c] = d.get(c, 0) + 1\n~~~`, a: d[c], w: G.near(d[c], [w.indexOf(c)]).concat(['KeyError']), e: `d.get(c, 0) renvoie 0 si c est absente : on compte les occurrences. "${c}" apparaît ${d[c]} fois.` };
}, { n: 3, h: 'd.get(c, 0) renvoie la valeur associée à c, ou 0 si c n\'est pas encore une clé.' });

AG.gen('python', 'ensembles', () => {
  const A = sample(range(1, 9), int(3, 5)).sort(), B = sample(range(1, 9), int(3, 5)).sort();
  const sh = s => s.length ? '{' + s.sort((x, y) => x - y).join(', ') + '}' : 'set()';
  const ops = [['A | B', [...new Set([...A, ...B])]], ['A & B', A.filter(x => B.includes(x))], ['A - B', A.filter(x => !B.includes(x))], ['A ^ B', [...A.filter(x => !B.includes(x)), ...B.filter(x => !A.includes(x))]], ['B - A', B.filter(x => !A.includes(x))]];
  const [o, v] = pick(ops);
  return { q: `Avec A = ${sh(A.slice())} et B = ${sh(B.slice())}, que vaut \`${o}\` ?`, a: sh(v.slice()), w: ops.map(x => sh(x[1].slice())).concat([sh(A.slice()), sh(B.slice())]), e: '| union, & intersection, - différence, ^ différence symétrique.' };
}, { n: 5, h: '| union, & intersection, - différence, ^ différence symétrique.' });

AG.gen('python', 'tri-cle', () => {
  const ws = sample(['pile', 'tas', 'arbre', 'graphe', 'file', 'trie', 'ab', 'liste'], 5);
  const kind = pick(['len', 'neg', 'last']);
  const f = { len: [w => w.length, 'len'], neg: [w => -w.length, 'lambda w: -len(w)'], last: [w => w[w.length - 1], 'lambda w: w[-1]'] }[kind];
  const s = ws.map((w, i) => [w, i]).sort((a, b) => { const x = f[0](a[0]), y = f[0](b[0]); return x < y ? -1 : x > y ? 1 : a[1] - b[1]; }).map(x => x[0]);
  const show = l => '[' + l.map(x => `'${x}'`).join(', ') + ']';
  return { q: `Que vaut \`sorted(${show(ws)}, key=${f[1]})\` ?`, a: show(s), w: [show(ws.slice().sort()), show(ws), show(s.slice().reverse()), ...G.perturb(s).map(show)], e: 'sorted trie selon la clé ; le tri de Python est **stable** : à clé égale, l\'ordre d\'origine est conservé.' };
}, { n: 3, h: 'Calculer la clé de chaque élément ; à égalité de clé, l\'ordre initial est conservé (tri stable).' });

/* ================= SQL ================= */
AG.gen('bdd', 'jointure', () => {
  const C = ['Ana', 'Bob', 'Cyd', 'Dan'], cl = C.map((n, i) => [i + 1, n, pick(['Lyon', 'Lille', 'Brest'])]);
  const cmd = Array.from({ length: int(4, 7) }, (_, i) => [100 + i, int(1, 5), int(5, 50)]);
  const v = pick(['Lyon', 'Lille', 'Brest']), seuil = int(10, 40);
  const Q = pick([
    ['SELECT COUNT(*) FROM Client c JOIN Commande o ON c.id = o.client', cmd.filter(o => o[1] <= 4).length],
    [`SELECT COUNT(*) FROM Client c JOIN Commande o ON c.id = o.client WHERE c.ville = '${v}'`, cmd.filter(o => o[1] <= 4 && cl[o[1] - 1][2] === v).length],
    ['SELECT COUNT(DISTINCT o.client) FROM Commande o', new Set(cmd.map(o => o[1])).size],
    [`SELECT COUNT(*) FROM Commande WHERE montant > ${seuil}`, cmd.filter(o => o[2] > seuil).length],
    ['SELECT COUNT(*) FROM Client WHERE id NOT IN (SELECT client FROM Commande)', cl.filter(c => !cmd.some(o => o[1] === c[0])).length],
    ['SELECT COUNT(*) FROM Client c, Commande o', cl.length * cmd.length],
  ]);
  return { q: `Que renvoie cette requête ?\n~~~\n${Q[0]}\n~~~`, s: [{ type: 'table', cap: 'Client', head: ['id', 'nom', 'ville'], rows: cl }, { type: 'table', cap: 'Commande', head: ['num', 'client', 'montant'], rows: cmd }], a: Q[1], w: G.near(Q[1], [cmd.length, cl.length * cmd.length, cl.length]), e: 'Une jointure ne garde que les couples de lignes qui vérifient la condition ON (ici, une commande dont le client 5 n\'existe pas disparaît). Sans condition, on obtient le produit cartésien.' };
}, { n: 6, h: 'Une jointure interne associe chaque commande au client de même identifiant ; sans ON, c\'est le produit cartésien.' });

AG.gen('bdd', 'group-by', () => {
  const D = ['info', 'maths', 'phys'], rows = Array.from({ length: int(6, 8) }, (_, i) => ['e' + (i + 1), pick(D), int(5, 20)]);
  const s = int(9, 14), g = {}; rows.forEach(r => { (g[r[1]] = g[r[1]] || []).push(r[2]); });
  const Q = pick([
    ['SELECT dept, COUNT(*) FROM Etudiant GROUP BY dept', Object.keys(g).length, 'Combien de lignes renvoie'],
    [`SELECT dept FROM Etudiant GROUP BY dept HAVING AVG(note) >= ${s}`, Object.values(g).filter(v => v.reduce((a, b) => a + b, 0) / v.length >= s).length, 'Combien de lignes renvoie'],
    [`SELECT dept FROM Etudiant WHERE note >= ${s} GROUP BY dept`, Object.values(g).filter(v => v.some(x => x >= s)).length, 'Combien de lignes renvoie'],
    ['SELECT MAX(c) FROM (SELECT COUNT(*) AS c FROM Etudiant GROUP BY dept) AS t', Math.max(...Object.values(g).map(v => v.length)), 'Que renvoie'],
  ]);
  return { q: `${Q[2]} cette requête ?\n~~~\n${Q[0]}\n~~~`, s: { type: 'table', cap: 'Etudiant', head: ['nom', 'dept', 'note'], rows }, a: Q[1], w: range(0, 8).filter(x => x !== Q[1]), e: `Groupes : ${Object.entries(g).map(([k, v]) => k + ' → ' + v.join(', ')).join(' ; ')}. WHERE filtre les lignes **avant** le regroupement, HAVING filtre les groupes **après**.` };
}, { n: 4, h: 'WHERE filtre les lignes avant GROUP BY ; HAVING filtre les groupes après.' });

/* ================= GÉNIE LOGICIEL, SÉCURITÉ ================= */
AG.gen('genie', 'hoare-wp', () => {
  const a = int(1, 5), b = int(2, 9), c = int(2, 3), kind = pick(['add', 'mul', 'seq']);
  if (kind === 'add') return { q: `Quelle est la plus faible précondition de \`x := x + ${a}\` pour la postcondition \`x > ${b}\` ?`, a: `x > ${b - a}`, w: [`x > ${b + a}`, `x > ${b}`, `x ≥ ${b - a}`, `x < ${b - a}`, `x + ${a} > ${b - a}`, `x > ${b - a - 1}`], e: `wp(x := E, P) = P[x ← E] : x + ${a} > ${b}, soit x > ${b - a}.` };
  if (kind === 'mul') return { q: `Quelle est la plus faible précondition de \`y := ${c} * x\` pour la postcondition \`y ≥ ${c * b}\` (x entier) ?`, a: `x ≥ ${b}`, w: [`x ≥ ${c * b}`, `y ≥ ${b}`, `x > ${b}`, `x ≥ ${c * b * c}`, `y ≥ ${c * b}`, `x ≤ ${b}`], e: `On remplace y par ${c} * x : ${c}x ≥ ${c * b}, soit x ≥ ${b}.` };
  return { q: `Quelle est la plus faible précondition de \`x := x + ${a}; y := x * ${c}\` pour la postcondition \`y = ${c * (b + a)}\` ?`, a: `x = ${b}`, w: [`x = ${b + a}`, `x = ${b - a}`, `x = ${c * b}`, `y = ${c * b}`, `x = ${c * (b + a)}`, `x = ${b + 2 * a}`], e: `On remonte depuis la fin : wp(y := x * ${c}) donne x * ${c} = ${c * (b + a)}, soit x = ${b + a} ; puis wp(x := x + ${a}) donne x + ${a} = ${b + a}, soit x = ${b}.` };
}, { n: 3, h: 'Règle de l\'affectation : {P[x ← E]} x := E {P}. Pour une séquence, on remonte depuis la dernière instruction.' });

AG.gen('genie', 'cesar-vigenere', () => {
  const W = pick(['AGREG', 'GRAPHE', 'ARBRE', 'TURING', 'KLEENE', 'PILE', 'NOYAU', 'SOCKET']), k = int(1, 25);
  const sh = (s, d) => [...s].map(c => String.fromCharCode((c.charCodeAt(0) - 65 + d + 26) % 26 + 65)).join('');
  if (Math.random() < .5) return { q: `Chiffrement de César de décalage ${k}. Comment se chiffre \`${W}\` ?`, a: sh(W, k), w: [sh(W, -k), sh(W, k + 1), sh(W, k - 1), sh(W, 26 - k + 1), [...sh(W, k)].reverse().join(''), sh(W, 2 * k)], e: `Chaque lettre avance de ${k} positions (modulo 26). Avec 25 clés possibles, la force brute est immédiate.` };
  const key = pick(['AB', 'BC', 'CLE', 'KEY']), enc = [...W].map((c, i) => sh(c, key.charCodeAt(i % key.length) - 65)).join('');
  return { q: `Chiffrement de Vigenère de clé \`${key}\` (A = décalage 0). Comment se chiffre \`${W}\` ?`, a: enc, w: [sh(W, key.charCodeAt(0) - 65), [...W].map((c, i) => sh(c, -(key.charCodeAt(i % key.length) - 65))).join(''), [...W].map((c, i) => sh(c, key.charCodeAt(i % key.length) - 64)).join(''), W, enc.slice(1) + enc[0], [...enc].reverse().join('')], e: 'La i-ème lettre est décalée de la valeur de la (i mod |clé|)-ème lettre de la clé : un chiffrement symétrique polyalphabétique.' };
}, { n: 2, h: 'César : même décalage pour toutes les lettres. Vigénère : décalage donné par la lettre de clé correspondante.' });

AG.gen('genie', 'rsa', () => {
  const [p, q] = pick([[3, 11], [5, 11], [3, 7], [5, 7], [7, 11], [5, 13], [3, 17]]), n = p * q, phi = (p - 1) * (q - 1);
  const gcd = (a, b) => b ? gcd(b, a % b) : a, es = range(3, phi - 1).filter(e => gcd(e, phi) === 1), e = pick(es.slice(0, 4));
  let d = 1; while ((d * e) % phi !== 1) d++;
  const m = int(2, n - 1), pw = (b, x, mod) => { let r = 1; for (let i = 0; i < x; i++) r = r * b % mod; return r; }, c = pw(m, e, n);
  const kind = pick(['phi', 'd', 'c']);
  if (kind === 'c' && c === m) return null;
  if (kind === 'phi') return { q: `RSA avec p = ${p} et q = ${q}. Que vaut φ(n) ?`, a: phi, w: [n, n - 1, phi + 2, (p + 1) * (q + 1), p + q, phi - 2], e: `φ(n) = (p − 1)(q − 1) = ${phi}.` };
  if (kind === 'd') return { q: `RSA avec p = ${p}, q = ${q} et e = ${e}. Quelle est la clé privée d (e · d ≡ 1 mod φ(n)) ?`, a: d, w: G.near(d, [e, phi - e, n - d]).filter(x => x > 0), e: `φ(n) = ${phi} et ${e} × ${d} = ${e * d} = ${Math.floor(e * d / phi)} × ${phi} + 1. On calcule d avec l'algorithme d'Euclide étendu.` };
  return { q: `RSA avec n = ${n} et e = ${e}. Quel est le chiffré de m = ${m} ?`, a: c, w: G.near(c, [m * e % n, pw(m, d, n), m]).filter(x => x < n), e: `c = m^e mod n = ${m}^${e} mod ${n} = ${c}. On déchiffre avec m = c^d mod n (d = ${d}).` };
}, { n: 3, h: 'n = pq, φ(n) = (p − 1)(q − 1), e·d ≡ 1 mod φ(n), chiffré c = m^e mod n.' });

/* ================= nombre de variantes et indices des générateurs plus anciens ================= */
const META = {
  'algo:g:parcours': [4, 'Préfixe : racine puis sous-arbres ; infixe : gauche, racine, droite ; postfixe : sous-arbres puis racine ; largeur : niveau par niveau.'],
  'algo:g:mesures': [3, 'Hauteur : plus longue branche en arêtes (feuille = 0, arbre vide = −1).'],
  'algo:g:abr': [4, 'Insérer chaque clé en descendant à gauche si elle est plus petite, à droite sinon.'],
  'algo:g:tas': [2, 'Insertion : en fin de tableau puis on remonte ; extraction : le dernier prend la racine puis descend.'],
  'algo:g:tri-trace': [2, 'Insertion : le préfixe est trié. Sélection : le préfixe contient les plus petits éléments à leur place définitive.'],
  'algo:g:dijkstra': [2, 'Dijkstra fixe à chaque étape le sommet non fixé de plus petite distance provisoire.'],
  'algo:g:bfs-dfs': [2, 'Largeur : file ; profondeur : pile ou récursion.'],
  'algo:g:kruskal': [1, 'Kruskal : arêtes par poids croissant, en refusant celles qui ferment un cycle.'],
  'algo:g:topo': [1, 'Chaque arc u → v impose u avant v.'],
  'algo:g:cfc': [1, 'u et v sont dans la même composante forte s\'il existe un chemin de u à v et un de v à u.'],
  'algo:g:couplage': [1, 'Un couplage est maximum s\'il n\'existe plus de chemin augmentant.'],
  'algo:g:plsc': [1, 'Remplir le tableau L(i, j) ligne par ligne.'],
  'algo:g:levenshtein': [1, 'Remplir le tableau d(i, j) ; d(i, 0) = i, d(0, j) = j.'],
  'algo:g:sacados': [1, 'Tester les sous-ensembles ou remplir V(i, c) = max(V(i − 1, c), vᵢ + V(i − 1, c − pᵢ)).'],
  'algo:g:huffman': [1, 'Fusionner les deux plus petits poids ; le coût est la somme des poids créés.'],
  'algo:g:activites': [1, 'Glouton : trier par date de fin.'],
  'algo:g:inversions': [1, 'Pour chaque élément, compter les plus petits à sa droite.'],
  'logique:g:modeles': [1, 'Faire la table de vérité sur les 8 valuations.'], 'logique:g:valuation': [2, 'Évaluer la formule sur chaque valuation proposée.'],
  'logique:g:taille': [2, 'Taille = nombre de nœuds de l\'arbre ; hauteur = plus longue branche.'], 'logique:g:classe-formule': [3, 'Compter les modèles sur les 4 valuations de (p, q).'],
  'logique:g:afd-mot': [2, 'Suivre l\'unique chemin depuis l\'état initial.'], 'logique:g:determinisation': [1, 'Partir de {q0} et calculer les ensembles atteints par a et par b.'],
  'logique:g:regex': [2, 'Chercher un découpage du mot qui suit l\'expression.'], 'logique:g:glushkov': [1, 'Un état par occurrence de lettre, plus un état initial.'], 'logique:g:libres': [8, 'Une occurrence est liée si elle est dans la portée d\'un quantificateur sur la même variable.'],
  'ia:g:knn': [2, 'Calculer la distance de Q à chaque point puis garder les k plus petites.'], 'ia:g:distances': [4, 'Manhattan Σ|Δ|, euclidienne Σ Δ², Hamming : coordonnées différentes, Tchebychev max |Δ|.'], 'ia:g:jaccard': [1, '|A ∩ B| / |A ∪ B|.'],
  'ia:g:entropie': [1, 'H = −Σ pᵢ log₂ pᵢ.'], 'ia:g:confusion': [3, 'Précision = VP / (VP + FP), rappel = VP / (VP + FN).'], 'ia:g:minimax': [2, 'Max aux nœuds max, min aux nœuds min, de bas en haut.'], 'ia:g:alphabeta': [2, 'Coupure dès que α ≥ β.'], 'ia:g:kmeans': [1, 'Affecter chaque point au centre le plus proche puis recalculer les moyennes.'],
  'reseau:g:sous-reseau': [4, 'Réseau : ET avec le masque ; diffusion : bits d\'hôte à 1 ; machines : 2^(32 − p) − 2.'], 'reseau:g:appartenance': [1, 'Comparer les p premiers bits.'], 'reseau:g:delai': [1, 'Transmission = L / D ; propagation = distance / vitesse.'], 'reseau:g:ipv6': [1, 'Zéros de tête supprimés, une seule suite de groupes nuls remplacée par ::.'], 'reseau:g:vecteur-distance': [1, 'À convergence, ce sont les plus courts chemins.'],
  'archi:g:complement2': [2, 'Complément à 2 : inverser les bits et ajouter 1.'], 'archi:g:bases': [4, 'Divisions successives ou somme des puissances.'], 'archi:g:ieee754': [2, 'Valeur = (−1)^s × 1,m × 2^(E − 127).'], 'archi:g:circuit': [1, 'Évaluer le circuit sur les 8 entrées.'], 'archi:g:cache': [3, 'Décalage = log₂(taille de ligne), index = log₂(nombre d\'ensembles), le reste est l\'étiquette.'],
  'systeme:g:fork': [8, 'Chaque fork duplique le processus courant : après k forks successifs non conditionnels, 2^k processus.'], 'systeme:g:pagination': [2, 'Numéro de page = adresse / taille de page, décalage = adresse mod taille.'], 'systeme:g:droits': [2, 'r = 4, w = 2, x = 1.'], 'systeme:g:ordonnancement': [3, 'Temps d\'attente = date de début d\'exécution (ou de fin − durée) pour chaque processus.'],
  'compil:g:postfixe': [1, 'Postfixe : opérandes puis opérateur.'], 'compil:g:machine-pile': [2, 'Compiler a op b : code(a), code(b), op.'],
  'calc:g:graphe-np': [4, 'Ces problèmes sont NP-complets mais vérifiables en temps polynomial.'], 'calc:g:sat-3sat': [2, 'Une clause de k > 3 littéraux devient k − 2 clauses avec k − 3 variables nouvelles.'], 'calc:g:turing': [3, 'Suivre la table de transition case par case.'],
  'bdd:g:requete': [6, 'Appliquer WHERE ligne par ligne, puis GROUP BY / HAVING, puis l\'agrégat.'],
  'ocaml:g:fold': [5, 'fold_left f a [x1; …; xn] = f (… (f a x1) …) xn ; fold_right f [x1; …; xn] b = f x1 (… (f xn b)).'], 'ocaml:g:recursion': [1, 'Dérouler les appels récursifs à la main.'], 'ocaml:g:match': [1, 'Le premier motif qui filtre gagne.'],
  'c:g:debordement': [3, 'uintN_t : calcul modulo 2^N.'], 'c:g:division': [2, 'En C, / tronque vers 0 et a % b a le signe de a.'], 'c:g:linearisation': [1, 'Case (i, j) d\'une matrice n × m linéarisée : indice i × m + j.'],
  'python:g:tranches': [8, 't[a:b:p] : de a inclus à b exclu, par pas de p ; indices négatifs comptés depuis la fin.'], 'python:g:comprehension': [4, 'Évaluer l\'expression pour chaque élément qui passe le filtre.'],
};
for (const s of AG.src) { const m = META[s.id]; if (m) { s.nt = m[0]; if (!s.h) s.h = m[1]; } }
}
