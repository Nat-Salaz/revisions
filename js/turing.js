/* Labo de Turing : programmer des machines de Turing, les exécuter pas à pas,
   classer des problèmes (décidabilité, Rice), réductions et certificats NP. */
{
const AG = window.AG, $ = id => document.getElementById(id), esc = AG.esc, LS = AG.LS, R = AG.R;
const box = () => $('tmbox');
const B = '_', sh = c => c === B ? '□' : c;                 // blanc interne / affiché
const P = Object.assign({ st: {}, m: {} }, LS.get('tm', {}));  // étoiles par niveau, machines en cours d'écriture
const save = () => LS.set('tm', P);
let timer = 0;
const stop = () => { clearInterval(timer); timer = 0; };

/* ---------- simulateur ---------- */
// M = { n: nombre d'états q0..q(n-1), T: { 'q|a': [écrit, 'L'|'R', suivant] } } ; états d'arrêt A (accepte) et R (rejette)
function conf(w) { const t = new Map(); [...w].forEach((c, i) => t.set(i, c)); return { t, h: 0, q: 'q0', n: 0, end: null }; }
function step(M, c) {
  if (c.end) return c;
  if (c.q === 'A' || c.q === 'R') { c.end = c.q; return c; }
  const r = c.t.get(c.h) || B, tr = M.T[c.q + '|' + r];
  if (!tr) { c.end = 'R'; c.stuck = [c.q, r]; return c; }
  c.t.set(c.h, tr[0]); c.h += tr[1] === 'L' ? -1 : 1; c.q = tr[2]; c.n++;
  if (c.q === 'A' || c.q === 'R') c.end = c.q;
  return c;
}
const MAX = 3000;
function run(M, w) { const c = conf(w); while (!c.end && c.n < MAX) step(M, c); if (!c.end) c.end = 'loop'; return c; }
function bounds(c) { let lo = Infinity, hi = -Infinity; c.t.forEach((v, k) => { if (v !== B) { lo = Math.min(lo, k); hi = Math.max(hi, k); } }); return [lo, hi]; }
function out(c) { const [lo, hi] = bounds(c); let s = ''; for (let i = lo; i <= hi; i++) s += c.t.get(i) || B; return s.replace(/_/g, '□'); }
// configuration u q v (la tête lit la première lettre de v)
function cfg(c) {
  let [lo, hi] = bounds(c); if (lo > hi) lo = hi = c.h;
  lo = Math.min(lo, c.h); hi = Math.max(hi, c.h);
  let u = '', v = ''; for (let i = lo; i <= hi; i++) (i < c.h ? (u += sh(c.t.get(i) || B)) : (v += sh(c.t.get(i) || B)));
  return [u, c.q, v];
}
const qn = q => q === 'A' ? 'q<sub>acc</sub>' : q === 'R' ? 'q<sub>rej</sub>' : 'q<sub>' + q.slice(1) + '</sub>';
const cfgH = ([u, q, v]) => `<span class="tmcfg">${esc(u)}<b>${qn(q)}</b>${esc(v)}</span>`;
const cfgT = ([u, q, v]) => u + ' ' + q + ' ' + v;
const clone = c => ({ t: new Map(c.t), h: c.h, q: c.q, n: c.n, end: c.end });
// machine écrite en texte compact : 'q0 a a R q0 ; q0 _ _ L q1 ; …'
function M_(n, src) { const T = {}; src.split(';').map(x => x.trim()).filter(Boolean).forEach(x => { const [q, r, w, m, s] = x.split(/\s+/); T[q + '|' + r] = [w, m, s]; }); return { n, T }; }

/* ---------- mots de test ---------- */
function words(sig, k) { let out = [''], lay = ['']; for (let i = 0; i < k; i++) { lay = lay.flatMap(w => sig.map(a => w + a)); out = out.concat(lay); } return out; }
const rev = w => [...w].reverse().join('');

/* ---------- monde 1 : l'atelier (programmer des machines) ---------- */
// kind 'dec' : accepter exactement le langage ; kind 'out' : s'arrêter en acceptant avec le bon mot sur le ruban
const PROG = [
  { id: 'gomme', name: 'La gomme', kind: 'out', sig: ['a', 'b'], s2: 1, t3: 3,
    goal: 'Efface le mot : à la fin le ruban ne contient plus que des blancs, et la machine accepte.',
    tests: () => words(['a', 'b'], 3).concat(['abbab', 'bbbbbb']).map(w => [w, '']) },
  { id: 'miroir', name: 'Échange', kind: 'out', sig: ['a', 'b'], s2: 1, t3: 3,
    goal: 'Remplace chaque a par b et chaque b par a, puis accepte. Exemple : abb devient baa.',
    tests: () => words(['a', 'b'], 3).concat(['aabab', 'bbbba']).map(w => [w, [...w].map(c => c === 'a' ? 'b' : 'a').join('')]) },
  { id: 'pair', name: 'Longueur paire', kind: 'dec', sig: ['a'], s2: 2, t3: 3,
    goal: 'Accepte les mots de longueur paire (dont le mot vide), rejette les autres.',
    tests: () => words(['a'], 7).map(w => [w, w.length % 2 === 0]) },
  { id: 'unaire', name: 'Addition unaire', kind: 'out', sig: ['1', '+'], s2: 3, t3: 5,
    goal: 'L\'entrée est 1ⁿ+1ᵐ. Laisse 1ⁿ⁺ᵐ sur le ruban et accepte. Exemple : 11+1 devient 111.',
    tests: () => { const t = []; for (let n = 0; n <= 3; n++) for (let m = 0; m <= 3; m++) t.push(['1'.repeat(n) + '+' + '1'.repeat(m), '1'.repeat(n + m)]); return t.concat([['11111+11', '1111111']]); } },
  { id: 'finb', name: 'Finit par b', kind: 'dec', sig: ['a', 'b'], s2: 2, t3: 4,
    goal: 'Accepte les mots qui finissent par b, rejette les autres.',
    tests: () => words(['a', 'b'], 4).map(w => [w, w.endsWith('b')]) },
  { id: 'incr', name: 'Incrément binaire', kind: 'out', sig: ['0', '1'], s2: 2, t3: 6,
    goal: 'L\'entrée est un entier écrit en binaire (bit de poids fort à gauche). Laisse l\'entier + 1 et accepte. Exemple : 1011 devient 1100, 11 devient 100.',
    tests: () => words(['0', '1'], 4).filter(w => w).map(w => [w, (parseInt(w, 2) + 1).toString(2).padStart(w.length, '0')]) },
  { id: 'anbn', name: 'aⁿbⁿ', kind: 'dec', sig: ['a', 'b'], extra: ['X', 'Y'], s2: 4, t3: 11,
    goal: 'Accepte les mots aⁿbⁿ (n ≥ 0), rejette les autres. Les symboles X et Y servent à marquer les lettres déjà appariées.',
    tests: () => words(['a', 'b'], 4).concat(['aaabbb', 'aaabb', 'aabbb', 'aaaabbbb', 'abab', 'aabbab']).map(w => [w, /^(a*)(b*)$/.test(w) && w.split('a').length - 1 === w.split('b').length - 1]) },
  { id: 'pal', name: 'Palindromes', kind: 'dec', sig: ['a', 'b'], s2: 6, t3: 16,
    goal: 'Accepte les palindromes sur {a, b} (mots égaux à leur miroir), rejette les autres. Idée : efface la première lettre, va vérifier la dernière.',
    tests: () => words(['a', 'b'], 4).concat(['abbba', 'ababa', 'abbab', 'aabbaa', 'abaaba', 'abbbaa']).map(w => [w, w === rev(w)]) },
];
const gam = L => [...L.sig, ...(L.extra || []), B];
const blank = () => ({ n: 1, T: {} });
const mOf = L => P.m[L.id] || (P.m[L.id] = blank());
function check(L, M) {
  const res = L.tests().map(([w, exp]) => {
    const c = run(M, w);
    const okk = L.kind === 'dec' ? c.end !== 'loop' && (c.end === 'A') === exp : c.end === 'A' && out(c).replace(/□/g, '') === exp && !/□/.test(out(c));
    const got = c.end === 'loop' ? `plus de ${MAX} étapes` : L.kind === 'dec' ? (c.end === 'A' ? 'accepte' : 'rejette') : c.end === 'A' ? `ruban « ${out(c) || '□'} »` : 'rejette';
    return { w, exp, ok: okk, got };
  });
  return res;
}
const nTr = M => Object.keys(M.T).length;
function stars(L, M) { const s = M.n, t = nTr(M); return 1 + (s <= L.s2 ? 1 : 0) + (s <= L.s2 && t <= L.t3 ? 1 : 0); }
const expT = (L, e) => L.kind === 'dec' ? (e ? 'accepte' : 'rejette') : `ruban « ${e || '□'} »`;

/* ---------- monde 2 : pas à pas (configurations) ---------- */
const EXM = [
  { name: 'Nombre impair de a', M: M_(2, 'q0 a a R q1 ; q0 b b R q0 ; q1 a a R q0 ; q1 b b R q1 ; q1 _ _ R A'), sig: ['a', 'b'], lv: 0 },
  { name: 'Successeur unaire', M: M_(2, 'q0 1 1 R q0 ; q0 _ 1 L q1 ; q1 1 1 L q1 ; q1 _ _ R A'), sig: ['1'], lv: 0 },
  { name: 'Marque la fin', M: M_(2, 'q0 a a R q0 ; q0 b b R q0 ; q0 _ # L q1 ; q1 a a L q1 ; q1 b b L q1 ; q1 _ _ R A'), sig: ['a', 'b'], lv: 1 },
  { name: 'Complément binaire', M: M_(2, 'q0 0 1 R q0 ; q0 1 0 R q0 ; q0 _ _ L q1 ; q1 0 0 L q1 ; q1 1 1 L q1 ; q1 _ _ R A'), sig: ['0', '1'], lv: 1 },
  { name: 'aⁿb²ⁿ', M: M_(5, 'q0 a _ R q1 ; q0 _ _ R A ; q1 a a R q1 ; q1 b b R q1 ; q1 _ _ L q2 ; q2 b _ L q3 ; q3 b _ L q4 ; q4 a a L q4 ; q4 b b L q4 ; q4 _ _ R q0'), sig: ['a', 'b'], lv: 2, gen: () => { const n = R.int(1, 2), m = 2 * n + R.pick([0, 0, -1, 1]); return 'a'.repeat(n) + 'b'.repeat(Math.max(0, m)); } },
];
function tblH(M, sig) {
  const g = [...new Set([...sig, ...Object.keys(M.T).map(k => k.split('|')[1]), B])];
  const rows = Object.keys(M.T).map(k => k.split('|')[0]).filter((q, i, a) => a.indexOf(q) === i);
  return `<div class="tmtbl ro" style="--k:${g.length}"><span></span>${g.map(a => `<span class="th">${esc(sh(a))}</span>`).join('')}${rows.map(q => `<span class="th">${qn(q)}</span>${g.map(a => { const t = M.T[q + '|' + a]; return `<span>${t ? `${esc(sh(t[0]))} ${t[1] === 'L' ? '←' : '→'} ${qn(t[2])}` : '·'}</span>`; }).join('')}`).join('')}</div>`;
}
function qExec(lv) {
  const E = R.pick(EXM.filter(e => e.lv <= lv && e.lv >= lv - 1));
  for (let tries = 0; tries < 50; tries++) {
    const w = E.gen ? E.gen() : Array.from({ length: R.int(2, 4) }, () => R.pick(E.sig)).join('');
    const total = run(E.M, w).n;
    if (lv >= 2 && Math.random() < .35) {   // issue de l'exécution
      const c = run(E.M, w), ans = c.end === 'A' ? 0 : 1;
      return { q: `<p>Machine « ${esc(E.name)} » :</p>${tblH(E.M, E.sig)}<p>Une case vide (·) fait rejeter. Sur l'entrée <code>${esc(w) || 'ε'}</code>, la machine…</p>`,
        opts: ['accepte', 'rejette', 'ne s\'arrête jamais'], ok: ans, why: `Elle s'arrête après ${c.n} étape${c.n > 1 ? 's' : ''} ${c.end === 'A' ? 'dans l\'état acceptant' : c.stuck ? `faute de transition pour (${c.stuck[0]}, ${sh(c.stuck[1])})` : 'en rejetant'}.` };
    }
    if (total < 1) continue;
    const k = R.int(0, total - 1), c = conf(w); for (let i = 0; i < k; i++) step(E.M, c);
    const r = c.t.get(c.h) || B, tr = E.M.T[c.q + '|' + r]; if (!tr) continue;
    const nx = step(E.M, clone(c));
    const alt = (wr, mv, st) => { const d = clone(c); d.t.set(d.h, wr); d.h += mv === 'L' ? -1 : 1; d.q = st; return cfg(d); };
    const others = ['q0', 'q1', 'q2', 'q3', 'q4', 'A'].filter(s => s !== tr[2] && (s === 'A' || +s.slice(1) < E.M.n));
    const cands = [alt(tr[0], tr[1] === 'L' ? 'R' : 'L', tr[2]), alt(r, tr[1], tr[2]), alt(tr[0], tr[1], R.pick(others)), alt(r, tr[1] === 'L' ? 'R' : 'L', tr[2]), alt(tr[0], tr[1], R.pick(others)), cfg(c)];
    const good = cfg(nx), seen = new Set([cfgT(good)]), wr = [];
    cands.forEach(x => { if (wr.length < 3 && !seen.has(cfgT(x))) { seen.add(cfgT(x)); wr.push(x); } });
    if (wr.length < 3) continue;
    const opts = R.shuffle([good, ...wr]);
    return { q: `<p>Machine « ${esc(E.name)} », entrée <code>${esc(w)}</code>.</p>${tblH(E.M, E.sig)}<p>Configuration actuelle (u q v : la tête lit la première lettre de v) :</p><p class="mgq">${cfgH(cfg(c))}</p><p>Quelle est la configuration suivante ?</p>`,
      opts: opts.map(cfgH), ok: opts.indexOf(good),
      why: `δ(${c.q}, ${sh(r)}) = (${sh(tr[0])}, ${tr[1] === 'L' ? '←' : '→'}, ${tr[2] === 'A' ? 'q_acc' : tr[2]}) : on écrit ${sh(tr[0])} sous la tête, on la déplace ${tr[1] === 'L' ? 'à gauche' : 'à droite'} et on passe dans l'état ${tr[2] === 'A' ? 'acceptant' : tr[2]}.` };
  }
  return qExec(Math.max(0, lv - 1));
}

/* ---------- monde 3 : le tribunal de la décidabilité ---------- */
const CL = ['Décidable', 'Semi-décidable, non décidable', 'Complémentaire semi-décidable, non décidable', 'Ni l\'un ni l\'autre'];
const DEC = [
  [0, 1, '{ ⟨M⟩ | M a au plus 10 états }', 'Il suffit de lire le code de M : c\'est une propriété de la machine, pas de son langage.'],
  [0, 1, '{ ⟨M, w⟩ | M s\'arrête sur w en au plus 100 étapes }', 'On simule 100 étapes au plus, puis on répond.'],
  [0, 1, '{ ⟨A, w⟩ | A automate fini qui accepte w }', 'On exécute l\'automate sur w : il s\'arrête toujours.'],
  [0, 1, '{ ⟨A⟩ | A automate fini et L(A) = ∅ }', 'Un parcours du graphe de l\'automate dit si un état final est accessible.'],
  [0, 1, '{ ⟨G, w⟩ | G grammaire non contextuelle, w ∈ L(G) }', 'CYK (après mise en forme normale de Chomsky) décide l\'appartenance en temps polynomial.'],
  [0, 1, 'SAT', 'On essaie les 2ⁿ valuations : décidable (et NP-complet, mais c\'est une autre question).'],
  [0, 2, '{ ⟨A, B⟩ | A, B automates finis et L(A) = L(B) }', 'On minimise les deux automates déterministes et on compare, ou on teste le vide de la différence symétrique.'],
  [0, 2, '{ ⟨M⟩ | M, lancée sur le mot vide, ne sort jamais des 5 premières cases }', 'Dans 5 cases il n\'y a qu\'un nombre fini de configurations : on simule jusqu\'à sortir, s\'arrêter ou revoir une configuration déjà vue.'],
  [0, 2, '{ ⟨M, w, 1ⁿ⟩ | M accepte w en au plus n étapes }', 'Simulation bornée par n étapes.'],
  [1, 1, 'Arrêt : { ⟨M, w⟩ | M s\'arrête sur w }', 'On simule M sur w et on accepte si elle s\'arrête : semi-décidable. Indécidable par diagonalisation.'],
  [1, 1, '{ ⟨M, w⟩ | M accepte w }', 'Une machine universelle le semi-décide ; l\'arrêt s\'y réduit, donc il est indécidable.'],
  [1, 1, '{ ⟨M⟩ | M accepte le mot vide }', 'On simule M sur ε : semi-décidable. Rice : propriété non triviale du langage, donc indécidable.'],
  [1, 2, '{ ⟨M⟩ | L(M) ≠ ∅ }', 'On simule M en parallèle sur tous les mots (étape i : i pas sur les i premiers mots) : semi-décidable. Indécidable par Rice.'],
  [1, 2, '{ ⟨M⟩ | M accepte au moins 3 mots }', 'Même technique en parallèle (queues d\'aronde) : on accepte dès 3 mots acceptés. Rice donne l\'indécidabilité.'],
  [1, 2, '{ ⟨M⟩ | M s\'arrête sur au moins une entrée }', 'Simulation en parallèle sur toutes les entrées : semi-décidable, mais indécidable.'],
  [1, 3, '{ ⟨G⟩ | G grammaire non contextuelle ambiguë }', 'On énumère les mots et leurs arbres : on accepte dès qu\'un mot a deux arbres. L\'ambiguïté est indécidable (réduction depuis Post).'],
  [1, 3, 'Problème de correspondance de Post', 'On essaie toutes les suites d\'indices de longueur croissante : semi-décidable. Indécidable (réduction depuis l\'arrêt).'],
  [2, 1, '{ ⟨M, w⟩ | M ne s\'arrête pas sur w }', 'C\'est le complémentaire de l\'arrêt : il n\'est pas semi-décidable, sinon l\'arrêt serait décidable.'],
  [2, 2, '{ ⟨M⟩ | L(M) = ∅ }', 'Son complémentaire L(M) ≠ ∅ est semi-décidable et indécidable.'],
  [2, 2, '{ ⟨M⟩ | M n\'accepte pas le mot vide }', 'Complémentaire de « M accepte ε », qui est semi-décidable non décidable.'],
  [2, 2, '{ ⟨M⟩ | M ne s\'arrête sur aucune entrée }', 'Complémentaire de « s\'arrête sur au moins une entrée ».'],
  [2, 3, '{ ⟨G⟩ | G grammaire non contextuelle non ambiguë }', 'Complémentaire de l\'ambiguïté, qui est semi-décidable non décidable.'],
  [2, 3, '{ ⟨G⟩ | G non contextuelle et L(G) = Σ* }', 'Le complémentaire est semi-décidable : on cherche un mot que CYK refuse. L\'universalité est indécidable.'],
  [2, 3, '{ ⟨G₁, G₂⟩ | G₁, G₂ non contextuelles et L(G₁) ∩ L(G₂) = ∅ }', 'Intersection non vide : semi-décidable (on cherche un mot commun), indécidable via Post. Le vide de l\'intersection est donc co-semi-décidable.'],
  [3, 2, '{ ⟨M⟩ | M s\'arrête sur toutes les entrées }', 'Ni semi-décidable ni co-semi-décidable : l\'arrêt et son complémentaire s\'y réduisent tous les deux.'],
  [3, 2, '{ ⟨M⟩ | L(M) = Σ* }', 'Ni l\'un ni l\'autre : on y réduit à la fois l\'arrêt et son complémentaire.'],
  [3, 3, '{ ⟨M⟩ | L(M) est fini }', 'Ni l\'un ni l\'autre (le problème est au deuxième niveau de la hiérarchie arithmétique).'],
  [3, 3, '{ ⟨M⟩ | L(M) est régulier }', 'Ni l\'un ni l\'autre ; Rice dit seulement que c\'est indécidable.'],
  [3, 3, '{ ⟨M₁, M₂⟩ | L(M₁) = L(M₂) }', 'Ni l\'un ni l\'autre : l\'universalité s\'y réduit (prendre M₂ qui accepte tout).'],
];
const RICE = [
  ['L(M) contient le mot vide', 0], ['L(M) = Σ*', 0], ['L(M) est régulier', 0], ['L(M) est infini', 0], ['L(M) = { aⁿbⁿ | n ≥ 0 }', 0], ['L(M) contient au moins un palindrome', 0],
  ['M a au plus 10 états', 2], ['M s\'arrête sur ε en moins de 100 étapes', 2], ['M possède un état inaccessible', 2], ['M écrit un X sur son ruban lors d\'au moins une exécution', 2], ['M déplace sa tête à gauche au moins une fois sur ε', 2],
  ['L(M) est récursivement énumérable', 1], ['L(M) est un ensemble de mots', 1],
];
const RICEO = ['Oui : propriété non triviale du langage, donc indécidable', 'Non : la propriété est triviale', 'Non : c\'est une propriété de la machine, pas de son langage'];
const RICEW = ['Elle porte sur L(M) seulement et certaines machines l\'ont, d\'autres non : Rice s\'applique.', 'Tous les langages de machines ont cette propriété : elle est triviale, donc décidable (on répond toujours oui).', 'Deux machines de même langage peuvent différer sur ce point : Rice ne s\'applique pas (et la propriété peut même être décidable ou non pour d\'autres raisons).'];
function qDec(lv) {
  if (lv === 1) { const [t, k] = R.pick(RICE); return { q: `<p>Le théorème de Rice s'applique-t-il à la propriété :</p><p class="mgq">${esc(t)}</p>`, opts: RICEO, ok: k, why: RICEW[k] }; }
  const pool = DEC.filter(d => lv === 0 ? d[1] <= 1 || d[1] === 2 && d[0] === 0 : true);
  const [c, , t, w] = R.pick(pool);
  return { q: `<p>Classe ce problème :</p><p class="mgq">${esc(t)}</p>`, opts: CL, ok: c, why: w };
}

/* ---------- monde 4 : réductions ---------- */
const PAIRS = [['3-SAT', 'Stable'], ['Stable', 'Clique'], ['Stable', 'Couverture de sommets'], ['SAT', '3-SAT'], ['3-SAT', '3-coloration'], ['3-SAT', 'Somme d\'un sous-ensemble'], ['Cycle hamiltonien', 'Voyageur de commerce (décision)']];
const UND = ['{ ⟨M⟩ | L(M) = ∅ }', '{ ⟨M⟩ | M accepte ε }', '{ ⟨M⟩ | M s\'arrête sur toute entrée }', 'Correspondance de Post'];
function qDir() { const q = qDir0(), g = q.opts[q.ok], o = R.shuffle(q.opts); return { ...q, opts: o, ok: o.indexOf(g) }; }
function qDir0() {
  const k = R.int(0, 7);
  if (k <= 2) { const [a, b] = R.pick(PAIRS); return { q: `<p>${esc(a)} est NP-complet. Pour montrer que ${esc(b)} est NP-difficile, il faut une réduction polynomiale…</p>`, opts: [`de ${esc(a)} vers ${esc(b)} : ${esc(a)} ≤p ${esc(b)}`, `de ${esc(b)} vers ${esc(a)} : ${esc(b)} ≤p ${esc(a)}`, 'dans les deux sens', 'aucune : il suffit de donner un certificat'], ok: 0, why: `On transforme toute instance du problème connu (${esc(a)}) en instance du nouveau (${esc(b)}) : si on savait résoudre ${esc(b)} vite, on résoudrait ${esc(a)} vite. Le certificat sert, lui, à montrer l'appartenance à NP.` }; }
  if (k === 3) { const l = R.pick(UND); return { q: `<p>Pour prouver que ${esc(l)} est indécidable à partir du problème de l'arrêt H, on construit une réduction…</p>`, opts: ['de H vers ce problème', 'de ce problème vers H', 'de ce problème vers SAT', 'aucune : on applique la diagonalisation directement'], ok: 0, why: 'On calcule, à partir de ⟨M, w⟩, une instance du nouveau problème : un algorithme pour lui donnerait un algorithme pour l\'arrêt, impossible.' }; }
  const C = [
    ['Si A ≤p B et B ∈ P, alors…', ['A ∈ P', 'B est NP-complet', 'A est NP-difficile', 'on ne peut rien dire de A'], 0, 'On compose la réduction polynomiale avec l\'algorithme polynomial de B.'],
    ['Si A ≤p B et A ∈ P, alors…', ['on ne peut rien dire de B', 'B ∈ P', 'B ∈ NP', 'B est NP-difficile'], 0, 'Une réduction depuis un problème facile n\'apprend rien : tout problème de P se réduit à n\'importe quel problème non trivial.'],
    ['Si A ≤p B, B ∈ NP et A est NP-complet, alors…', ['B est NP-complet', 'B ∈ P', 'A ∈ P', 'P = NP'], 0, 'B est dans NP et NP-difficile (tout problème de NP se réduit à A, donc à B par composition).'],
    ['Si A ≤m B et B est décidable, alors…', ['A est décidable', 'A est semi-décidable non décidable', 'B est indécidable', 'on ne peut rien dire de A'], 0, 'Pour décider A : calculer f(x) puis décider si f(x) ∈ B.'],
    ['Si A ≤m B et A n\'est pas semi-décidable, alors…', ['B n\'est pas semi-décidable', 'B est décidable', 'A est co-semi-décidable', 'on ne peut rien dire de B'], 0, 'Si B était semi-décidable, A le serait aussi (même composition).'],
    ['Un problème NP-complet est dans P. Alors…', ['P = NP', 'P ≠ NP', 'SAT est indécidable', 'seul ce problème est facile'], 0, 'Tout problème de NP s\'y réduit polynomialement, donc est dans P.'],
    ['Pour montrer qu\'un problème est dans NP, on donne…', ['un certificat de taille polynomiale vérifiable en temps polynomial', 'une réduction depuis SAT', 'un algorithme exponentiel', 'une réduction vers un problème de P'], 0, 'Définition de NP par certificat (ou vérificateur).'],
    ['Si A ≤p B et B ≤p C, alors…', ['A ≤p C', 'C ≤p A', 'A = C', 'rien'], 0, 'Les réductions polynomiales se composent : un polynôme d\'un polynôme reste un polynôme.'],
  ];
  const [q, o, ok, why] = R.pick(C);
  return { q: `<p>${esc(q)}</p>`, opts: o.map(esc), ok, why };
}
const CONS = [
  ['3-SAT ≤p Stable', 'un triangle par clause, une arête entre deux littéraux opposés, k = nombre de clauses'],
  ['Stable ≤p Clique', 'le graphe complémentaire, avec le même k'],
  ['Stable ≤p Couverture de sommets', 'le même graphe, avec k\' = n − k'],
  ['SAT ≤p 3-SAT', 'découper chaque longue clause en clauses de 3 littéraux reliées par des variables fraîches'],
  ['Cycle hamiltonien ≤p Voyageur de commerce', 'graphe complet, poids 1 sur les arêtes d\'origine et 2 ailleurs, borne n'],
  ['2-SAT ∈ P', 'graphe d\'implications ¬a → b et ¬b → a, puis composantes fortement connexes : insatisfiable ssi x et ¬x sont dans la même'],
  ['Théorème de Cook', 'une formule qui décrit le tableau des configurations d\'une machine non déterministe en temps polynomial'],
  ['Optimisation vers décision', 'ajouter un seuil : existe-t-il une solution de valeur au moins (ou au plus) k ?'],
  ['3-SAT ≤p 3-coloration', 'un triangle (vrai, faux, base), un gadget par variable et un gadget « ou » par clause'],
];
function qCons() {
  const i = R.int(0, CONS.length - 1), [t, good] = CONS[i];
  const wr = R.sample(CONS.filter((_, j) => j !== i), 3).map(c => c[1]), opts = R.shuffle([good, ...wr]);
  return { q: `<p>Quelle est la construction classique ?</p><p class="mgq">${esc(t)}</p>`, opts: opts.map(esc), ok: opts.indexOf(good), why: esc(t + ' : ' + good + '.') };
}

/* ---------- les mondes et leurs niveaux ---------- */
const WORLDS = [
  { id: 'prog', name: 'L\'atelier', icon: '⚙', d: 'Écris la table de transitions d\'une machine de Turing, regarde-la tourner sur le ruban et passe tous les tests.',
    lv: PROG.map(L => ({ id: 'p-' + L.id, name: L.name, play: () => progLevel(L) })) },
  { id: 'exec', name: 'Pas à pas', icon: '▸', d: 'Configurations u q v : trouve la suivante, prévois si la machine accepte.',
    lv: [['Premiers pas', 0], ['Aller-retour', 1], ['Machine à effacer', 2]].map(([n, k], i) => ({ id: 'e' + i, name: n, play: () => round('e' + i, n, () => qExec(k)) })) },
  { id: 'dec', name: 'Le tribunal', icon: '⚖', d: 'Décidable, semi-décidable, co-semi-décidable ou rien de tout ça ? Et quand Rice s\'applique-t-il ?',
    lv: [['Premières audiences', 0], ['Le théorème de Rice', 1], ['Grand procès', 2]].map(([n, k], i) => ({ id: 'd' + i, name: n, play: () => round('d' + i, n, () => qDec(k)) })) },
  { id: 'red', name: 'Réductions', icon: '≤', d: 'Le bon sens des réductions, les constructions classiques, 3-SAT vers Stable à la main, certificats NP.',
    lv: [{ id: 'r0', name: 'Dans quel sens ?', play: () => round('r0', 'Dans quel sens ?', qDir) }, { id: 'r1', name: 'Constructions', play: () => round('r1', 'Constructions', qCons) },
      { id: 'r2', name: '3-SAT vers Stable', play: satLevel }, { id: 'r3', name: 'Certificats NP', play: certLevel }] },
];
const ALL = WORLDS.flatMap(W => W.lv);
const total = () => ALL.reduce((s, l) => s + (P.st[l.id] || 0), 0);
const open = (W, i) => i === 0 || (P.st[W.lv[i - 1].id] || 0) > 0;
const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
// fin de niveau : enregistre les étoiles, récompense les nouvelles
function win(id, n) {
  const old = P.st[id] || 0, nw = Math.max(0, n - old);
  if (n > old) { P.st[id] = n; save(); }
  if (nw) AG.game.reward(15 * nw, 3 * nw, 'mini');
  if (n > 0) { AG.game.fx.confetti(n * 50); AG.game.fx.banner(n === 3 ? 'PARFAIT' : 'NIVEAU RÉUSSI', starTxt(n)); AG.game.beep([[523, .08], [659, .08], [784, .08], [1047, .2]]); }
  return nw;
}
function nextOf(id) { const i = ALL.findIndex(l => l.id === id); const W = WORLDS.find(w => w.lv.some(l => l.id === id)), j = W.lv.findIndex(l => l.id === id); return W.lv[j + 1] || null; }
const endBtns = (id, again) => { const nx = nextOf(id); return `<div class="row" style="margin-top:10px">${nx && (P.st[id] || 0) > 0 ? `<button class="btn" id="tmNext">Niveau suivant : ${esc(nx.name)}</button>` : ''}<button class="btn sec" id="tmAgain">${again}</button><button class="btn sec" id="tmBack">Carte des niveaux</button></div>`; };
function wireEnd(id, replay) {
  const nx = nextOf(id);
  if ($('tmNext')) $('tmNext').onclick = () => go(nx);
  $('tmAgain').onclick = replay; $('tmBack').onclick = menu;
}
function go(l) { stop(); if (AG.wipe) AG.wipe(); l.play(); scrollTop(); }
const scrollTop = () => { if (innerWidth < 700) box().scrollIntoView({ block: 'start' }); };

function menu() {
  stop();
  box().innerHTML = `<div class="qhead"><h2>Labo de Turing</h2><span class="tmtot">${total()} / ${ALL.length * 3} ★</span></div>
    <p class="mute" style="margin-top:0">Machines de Turing, décidabilité et réductions, en niveaux. Pas de chrono : prends le temps de réfléchir. Chaque nouvelle étoile rapporte 15 XP et 3 pièces. Finir un niveau ouvre le suivant.</p>
    ${WORLDS.map(W => `<div class="tmworld"><h3><i>${W.icon}</i> ${esc(W.name)}</h3><p class="mute">${esc(W.d)}</p><div class="tmlv">${W.lv.map((l, i) => {
      const o = open(W, i), s = P.st[l.id] || 0;
      return `<button class="${s ? 'done' : ''}" data-lv="${l.id}" ${o ? '' : 'disabled'}><small>${i + 1}</small><b>${esc(l.name)}</b><span>${o ? starTxt(s) : 'verrouillé'}</span></button>`;
    }).join('')}</div></div>`).join('')}
    <div class="row" style="margin-top:12px"><button class="btn sec" id="tmArc">Retour à l'Arcade</button></div>`;
  box().querySelectorAll('[data-lv]').forEach(b => b.onclick = () => go(ALL.find(l => l.id === b.dataset.lv)));
  $('tmArc').onclick = () => $('nav-arc').click();
}
const head = (name, extra) => `<div class="qhead"><b>${esc(name)}</b><span id="tmInfo">${extra || ''}</span><button class="btn sec" id="tmQuit">Niveaux</button></div>`;
const wireQuit = () => $('tmQuit').onclick = menu;

/* ---------- manche de questions (pas de chrono) ---------- */
function round(id, name, gen, n = 8) {
  let k = 0, good = 0;
  const seen = new Set();
  const next = () => {
    if (k >= n) return finish();
    let q; for (let t = 0; t < 20; t++) { q = gen(); if (!seen.has(q.q)) break; } seen.add(q.q);
    box().innerHTML = head(name, `Question ${k + 1} / ${n} · ${good} juste${good > 1 ? 's' : ''}`) + `<div class="mgp">${q.q}</div><div class="mgo">${q.opts.map((o, i) => `<button class="btn sec" data-o="${i}">${o}</button>`).join('')}</div><div id="tmWhy"></div>`;
    wireQuit();
    box().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const i = +b.dataset.o, okk = i === q.ok;
      box().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (+x.dataset.o === q.ok) x.classList.add('ok'); });
      if (!okk) b.classList.add('ko'); else good++;
      AG.game.beep(okk ? [[880, .05]] : [[180, .12]]);
      $('tmWhy').innerHTML = `<div class="expl ${okk ? 'ok' : 'ko'}" style="margin-top:10px"><b>${okk ? 'Juste.' : 'Faux.'}</b> ${q.why}</div><div class="row" style="margin-top:8px"><button class="btn" id="tmGo">${k + 1 < n ? 'Question suivante' : 'Voir le résultat'}</button></div>`;
      k++; $('tmGo').onclick = next; $('tmGo').focus({ preventScroll: true });
    });
  };
  const finish = () => {
    const s = good >= n ? 3 : good >= n - 1 ? 2 : good >= n - 2 ? 1 : 0, nw = win(id, s);
    box().innerHTML = head(name) + `<div class="big">${good} / ${n}</div><p class="tmstars">${starTxt(s)}</p>
      <p>${s ? `Niveau réussi${nw ? ` : +${15 * nw} XP, +${3 * nw} pièces.` : '.'}` : `Il faut au moins ${n - 2} bonnes réponses sur ${n} pour réussir le niveau.`} ${s < 3 ? `${n - 1} pour deux étoiles, ${n} pour trois.` : ''}</p>${endBtns(id, 'Rejouer')}`;
    wireQuit(); wireEnd(id, () => round(id, name, gen, n));
  };
  next();
}

/* ---------- l'atelier : éditeur de table et ruban ---------- */
function progLevel(L) {
  const id = 'p-' + L.id, G = gam(L);
  let M = mOf(L), ed = null, C = null, word = L.tests().map(t => t[0]).filter(w => w.length >= 2)[0] || '';
  const draw = () => {
    const sts = [...Array(M.n).keys()].map(i => 'q' + i);
    box().innerHTML = head(`Atelier · ${L.name}`, `${starTxt(P.st[id] || 0)}`) + `
      <p class="tmgoal">${esc(L.goal)}</p>
      <p class="mute tmrules">Alphabet : ${L.sig.map(esc).join(', ')}. Symboles de ruban : ${G.map(sh).map(esc).join(', ')}. La tête démarre sur la première lettre, le ruban est infini des deux côtés. Sans transition, la machine rejette. ★★ : au plus ${L.s2} état${L.s2 > 1 ? 's' : ''} (hors q<sub>acc</sub>, q<sub>rej</sub>). ★★★ : en plus, au plus ${L.t3} transitions.</p>
      <h3>Table de transitions <span class="mute">(${M.n} état${M.n > 1 ? 's' : ''}, ${nTr(M)} transition${nTr(M) > 1 ? 's' : ''})</span></h3>
      <div class="tmtbl" style="--k:${G.length}"><span></span>${G.map(a => `<span class="th">${esc(sh(a))}</span>`).join('')}${sts.map(q => `<span class="th">${qn(q)}</span>${G.map(a => { const t = M.T[q + '|' + a]; return `<button data-c="${q}|${a}" class="${ed && ed.k === q + '|' + a ? 'on' : ''}">${t ? `${esc(sh(t[0]))} ${t[1] === 'L' ? '←' : '→'} ${qn(t[2])}` : '·'}</button>`; }).join('')}`).join('')}</div>
      <div id="tmed"></div>
      <div class="row"><button class="btn sec" id="tmAdd" ${M.n >= 8 ? 'disabled' : ''}>+ État</button><button class="btn sec" id="tmDel" ${M.n <= 1 ? 'disabled' : ''}>− Dernier état</button><button class="btn ghost" id="tmClr">Tout effacer</button></div>
      <h3 style="margin-top:12px">Essai sur le ruban</h3>
      <div class="row"><input id="tmW" class="mono" value="${esc(word)}" aria-label="Mot d'entrée" autocomplete="off" spellcheck="false" style="max-width:220px"><button class="btn sec" id="tmRst">Charger</button><button class="btn sec" id="tmStep">Pas</button><button class="btn sec" id="tmPlay">${timer ? 'Pause' : 'Lecture'}</button></div>
      <div id="tmTape"></div>
      <div class="row" style="margin-top:10px"><button class="btn" id="tmTest">Tester sur toutes les entrées</button></div>
      <div id="tmRes"></div>`;
    wireQuit();
    box().querySelectorAll('[data-c]').forEach(b => b.onclick = () => { ed = { k: b.dataset.c, v: (M.T[b.dataset.c] || [b.dataset.c.split('|')[1], 'R', b.dataset.c.split('|')[0]]).slice() }; draw(); $('tmed').scrollIntoView({ block: 'nearest' }); });
    $('tmAdd').onclick = () => { M.n++; save(); draw(); };
    $('tmDel').onclick = () => { const q = 'q' + (M.n - 1); Object.keys(M.T).forEach(k => { if (k.startsWith(q + '|') || M.T[k][2] === q) delete M.T[k]; }); M.n--; ed = null; save(); draw(); };
    $('tmClr').onclick = () => { if ($('tmClr').dataset.sure) { M = P.m[L.id] = blank(); ed = null; save(); draw(); } else { $('tmClr').dataset.sure = 1; $('tmClr').textContent = 'Sûr ? Toucher encore'; } };
    $('tmW').onkeydown = e => { if (e.key === 'Enter') $('tmRst').click(); };
    $('tmRst').onclick = () => { stop(); word = $('tmW').value.trim(); if ([...word].some(c => !L.sig.includes(c))) { $('tmTape').innerHTML = `<p class="nderr">Le mot ne doit contenir que ${L.sig.join(', ')}.</p>`; return; } C = conf(word); tape(); syncPlay(); };
    $('tmStep').onclick = () => { stop(); if (!C) $('tmRst').click(); else { step(M, C); tape(); } syncPlay(); };
    $('tmPlay').onclick = () => {
      if (timer) { stop(); syncPlay(); return; }
      if (!C || C.end) { $('tmRst').click(); if (!C) return; }
      timer = setInterval(() => { step(M, C); tape(); if (C.end || C.n >= MAX) { if (!C.end) C.end = 'loop'; stop(); syncPlay(); tape(); } }, 220); syncPlay();
    };
    $('tmTest').onclick = test;
    if (ed) editor();
    tape();
  };
  const syncPlay = () => { if ($('tmPlay')) $('tmPlay').textContent = timer ? 'Pause' : 'Lecture'; };
  function editor() {
    const [q, a] = ed.k.split('|'), sts = [...Array(M.n).keys()].map(i => 'q' + i).concat(['A', 'R']);
    const seg = (name, vals, cur, lab) => `<div class="tmseg" data-g="${name}">${vals.map(v => `<button class="${v === cur ? 'on' : ''}" data-v="${v}">${lab(v)}</button>`).join('')}</div>`;
    $('tmed').innerHTML = `<div class="tmedit"><b>δ(${qn(q)}, ${esc(sh(a))}) =</b>
      <span class="mute">Écrire</span>${seg('w', G, ed.v[0], v => esc(sh(v)))}
      <span class="mute">Déplacer</span>${seg('m', ['L', 'R'], ed.v[1], v => v === 'L' ? '← gauche' : '→ droite')}
      <span class="mute">Aller dans</span>${seg('s', sts, ed.v[2], v => qn(v))}
      <div class="row"><button class="btn" id="tmOk">Enregistrer</button><button class="btn sec" id="tmRm" ${M.T[ed.k] ? '' : 'disabled'}>Supprimer</button><button class="btn ghost" id="tmEsc">Fermer</button></div></div>`;
    $('tmed').querySelectorAll('[data-g] button').forEach(b => b.onclick = () => { ed.v['wms'.indexOf(b.parentNode.dataset.g)] = b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    $('tmOk').onclick = () => { M.T[ed.k] = ed.v.slice(); ed = null; save(); C = null; draw(); };
    $('tmRm').onclick = () => { delete M.T[ed.k]; ed = null; save(); C = null; draw(); };
    $('tmEsc').onclick = () => { ed = null; draw(); };
  }
  function tape() {
    const el = $('tmTape'); if (!el) return;
    if (!C) { el.innerHTML = '<p class="mute">Écris un mot puis « Charger », « Pas » ou « Lecture » pour voir la machine travailler.</p>'; return; }
    let [lo, hi] = bounds(C); if (lo > hi) lo = hi = C.h;
    lo = Math.min(lo, C.h) - 2; hi = Math.max(hi, C.h) + 2;
    let cells = ''; for (let i = lo; i <= hi; i++) cells += `<span class="${i === C.h ? 'hd' : ''}">${esc(sh(C.t.get(i) || B))}</span>`;
    const st = C.end === 'A' ? '<b class="ok">Accepte</b>' : C.end === 'R' ? `<b class="ko">Rejette</b>${C.stuck ? ` (aucune transition pour ${qn(C.stuck[0])} et ${esc(sh(C.stuck[1]))})` : ''}` : C.end === 'loop' ? `<b class="ko">Toujours en marche après ${MAX} étapes</b>` : `État ${qn(C.q)}`;
    el.innerHTML = `<div class="tmtape">${cells}</div><p class="tminfo">${st} · étape ${C.n} · configuration ${cfgH(cfg(C))}</p>`;
    const h = el.querySelector('.hd'), tp = el.querySelector('.tmtape'); if (h && tp) tp.scrollLeft = h.offsetLeft - tp.clientWidth / 2;
  }
  function test() {
    stop(); syncPlay();
    const res = check(L, M), bad = res.filter(r => !r.ok);
    if (bad.length) {
      $('tmRes').innerHTML = `<div class="expl ko"><b>${res.length - bad.length} / ${res.length} entrées réussies.</b> Touche une entrée pour la rejouer sur le ruban.<ul class="tmbad">${bad.slice(0, 6).map(r => `<li><button class="btn ghost" data-w="${esc(r.w)}">${esc(r.w) || 'ε (mot vide)'}</button> attendu : ${esc(expT(L, r.exp))}, obtenu : ${esc(r.got)}</li>`).join('')}</ul>${bad.length > 6 ? `<p class="mute">… et ${bad.length - 6} autres.</p>` : ''}</div>`;
      $('tmRes').querySelectorAll('[data-w]').forEach(b => b.onclick = () => { $('tmW').value = b.dataset.w; $('tmRst').click(); $('tmTape').scrollIntoView({ block: 'center' }); });
      AG.game.beep([[220, .1], [160, .15]]);
      return;
    }
    const s = stars(L, M), nw = win(id, s);
    $('tmRes').innerHTML = `<div class="expl ok"><b>Les ${res.length} entrées passent !</b> <span class="tmstars">${starTxt(s)}</span> ${nw ? `+${15 * nw} XP, +${3 * nw} pièces.` : ''}
      <p>${M.n} état${M.n > 1 ? 's' : ''}, ${nTr(M)} transition${nTr(M) > 1 ? 's' : ''}. ${s < 3 ? (M.n > L.s2 ? `Pour ★★, descends à ${L.s2} état${L.s2 > 1 ? 's' : ''}.` : `Pour ★★★, descends à ${L.t3} transitions.`) : 'Machine optimale (ou presque).'}</p></div>${endBtns(id, 'Continuer à optimiser')}`;
    wireEnd(id, () => $('tmRes').scrollIntoView({ block: 'start' }));
    $('tmAgain').onclick = () => { $('tmRes').innerHTML = ''; };
    $('tmRes').scrollIntoView({ block: 'nearest' });
  }
  draw();
}

/* ---------- 3-SAT vers Stable, à construire à la main ---------- */
const lit = l => (l.n ? '¬' : '') + l.v;
function sat3() {
  const V = ['x', 'y', 'z', 't'];
  for (;;) {
    const F = [0, 1, 2].map(() => R.sample(V, 3).map(v => ({ v, n: Math.random() < .45 })));
    const vs = [...new Set(F.flat().map(l => l.v))];
    let sat = false;
    for (let m = 0; m < 1 << vs.length && !sat; m++) sat = F.every(c => c.some(l => !!(m >> vs.indexOf(l.v) & 1) !== l.n));
    const E = []; F.forEach((c, i) => c.forEach((l, a) => F.forEach((d, j) => { if (j > i) d.forEach((k, b) => { if (k.v === l.v && k.n !== l.n) E.push(`${i * 3 + a}-${j * 3 + b}`); }); })));
    if (sat && E.length >= 2 && E.length <= 5) return { F, E };
  }
}
function satLevel() {
  const { F, E } = sat3(), id = 'r2';
  const pos = []; F.forEach((c, i) => { const cx = 70 + i * 130; pos.push([cx, 34], [cx - 38, 104], [cx + 38, 104]); });
  let phase = 0, edges = new Set(), pick = null, sel = new Set(), err = 0, msg = '';
  const key = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
  const curve = (a, b) => { const [x1, y1] = pos[a], [x2, y2] = pos[b], my = Math.max(y1, y2) + 40 + Math.abs(x2 - x1) / 6; return `M${x1} ${y1}Q${(x1 + x2) / 2} ${my} ${x2} ${y2}`; };
  const draw = () => {
    const tri = F.map((c, i) => [0, 1, 2].map(a => [i * 3 + a, i * 3 + (a + 1) % 3]).map(([a, b]) => `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" class="tri"/>`).join('')).join('');
    const ed = [...edges].map(k => { const [a, b] = k.split('-').map(Number); return `<path d="${curve(a, b)}" class="cf"/>`; }).join('');
    const vs = pos.map(([x, y], i) => { const l = F[Math.floor(i / 3)][i % 3]; return `<g class="v ${pick === i ? 'pk' : ''} ${sel.has(i) ? 'sel' : ''}" data-v="${i}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y + 6}">${lit(l)}</text></g>`; }).join('');
    box().innerHTML = head('3-SAT vers Stable', `Erreurs : ${err}`) + `
      <p>Formule : <b class="mono">${F.map(c => '(' + c.map(lit).join(' ∨ ') + ')').join(' ∧ ')}</b></p>
      <p class="mute">${phase === 0 ? 'Étape 1 : chaque clause donne un triangle (déjà tracé). Ajoute les arêtes de conflit : touche deux sommets pour relier (ou délier) deux littéraux. Puis « Vérifier ».' : phase === 1 ? `Étape 2 : trouve un stable de taille k = ${F.length} (un sommet par triangle, aucune arête entre eux). Touche les sommets pour les choisir.` : 'Construction terminée.'}</p>
      <svg class="sat" viewBox="0 0 400 ${phase ? 200 : 200}" role="img" aria-label="Graphe de la réduction">${tri}${ed}${vs}</svg>
      <p id="tmMsg" class="${msg.startsWith('✓') ? 'ok' : 'nderr'}">${msg}</p>
      <div class="row">${phase < 2 ? `<button class="btn" id="tmChk">Vérifier</button>` : ''}</div><div id="tmEnd"></div>`;
    wireQuit();
    box().querySelectorAll('[data-v]').forEach(g => g.onclick = () => tap(+g.dataset.v));
    if ($('tmChk')) $('tmChk').onclick = chk;
    if (phase === 2) finish();
  };
  const tap = i => {
    msg = '';
    if (phase === 0) {
      if (pick === null) pick = i;
      else if (pick === i) pick = null;
      else if (Math.floor(pick / 3) === Math.floor(i / 3)) { msg = 'Ces deux littéraux sont dans la même clause : le triangle les relie déjà.'; pick = null; }
      else { const k = key(pick, i); edges.has(k) ? edges.delete(k) : edges.add(k); pick = null; AG.game.beep([[660, .03]]); }
    } else if (phase === 1) sel.has(i) ? sel.delete(i) : sel.add(i);
    draw();
  };
  const chk = () => {
    if (phase === 0) {
      const miss = E.filter(k => !edges.has(k)).length, extra = [...edges].filter(k => !E.includes(k)).length;
      if (!miss && !extra) { phase = 1; msg = '✓ Le graphe est construit : une arête entre chaque x et ¬x de clauses différentes.'; AG.game.beep([[880, .05], [1175, .08]]); }
      else { err++; msg = `${miss ? `${miss} arête${miss > 1 ? 's' : ''} de conflit manque${miss > 1 ? 'nt' : ''}` : ''}${miss && extra ? ', ' : ''}${extra ? `${extra} arête${extra > 1 ? 's' : ''} en trop (on ne relie que deux littéraux opposés, comme x et ¬x)` : ''}.`; AG.game.beep([[180, .12]]); }
    } else {
      const s = [...sel], bad = s.some(a => s.some(b => a < b && (Math.floor(a / 3) === Math.floor(b / 3) || E.includes(key(a, b)))));
      if (s.length !== F.length) { err++; msg = `Il faut exactement ${F.length} sommets (k = nombre de clauses).`; }
      else if (bad) { err++; msg = 'Deux sommets choisis sont reliés : ce n\'est pas un stable.'; }
      else { phase = 2; msg = '✓ Stable de taille k trouvé.'; }
      AG.game.beep(phase === 2 ? [[880, .05], [1175, .08]] : [[180, .12]]);
    }
    draw();
  };
  const finish = () => {
    const val = {}; [...sel].forEach(i => { const l = F[Math.floor(i / 3)][i % 3]; val[l.v] = !l.n; });
    const vs = [...new Set(F.flat().map(l => l.v))].sort();
    const s = err === 0 ? 3 : err <= 2 ? 2 : 1, nw = win(id, s);
    $('tmEnd').innerHTML = `<div class="expl ok"><b>Valuation lue sur le stable :</b> ${vs.map(v => `${v} = ${v in val ? (val[v] ? 'vrai' : 'faux') : 'au choix'}`).join(', ')}. Chaque clause a un littéral vrai : la formule est satisfaite. Inversement, une valuation qui satisfait la formule donne un stable (un littéral vrai par clause).
      <p class="tmstars">${starTxt(s)}</p>${nw ? `<p>+${15 * nw} XP, +${3 * nw} pièces.</p>` : ''}</div>${endBtns(id, 'Autre formule')}`;
    wireEnd(id, satLevel);
  };
  draw();
}

/* ---------- certificats NP : 3-coloration, somme d'un sous-ensemble, cycle hamiltonien ---------- */
function circ(n, r = 80, cx = 110, cy = 100) { return [...Array(n).keys()].map(i => [Math.round(cx + r * Math.sin(2 * Math.PI * i / n)), Math.round(cy - r * Math.cos(2 * Math.PI * i / n))]); }
function certLevel() {
  const id = 'r3'; let err = 0, k = 0;
  const puzzles = [color, subset, hamil];
  const nextP = () => { if (k >= puzzles.length) return finish(); puzzles[k++](); };
  const bar = t => head('Certificats NP', `Épreuve ${k} / 3 · erreurs : ${err}`) + `<p class="mute">Un problème est dans NP si une solution proposée (le certificat) se vérifie en temps polynomial. ${t}</p>`;
  const done = (txt) => { AG.game.beep([[880, .05], [1175, .08]]); $('tmMsg').className = 'ok'; $('tmMsg').textContent = '✓ ' + txt; $('tmChk').outerHTML = `<button class="btn" id="tmGo">${k < 3 ? 'Épreuve suivante' : 'Résultat'}</button>`; $('tmGo').onclick = nextP; };
  const bad = t => { err++; AG.game.beep([[180, .12]]); $('tmMsg').className = 'nderr'; $('tmMsg').textContent = t; $('tmInfo').textContent = `Épreuve ${k} / 3 · erreurs : ${err}`; };
  function color() {
    const n = 6, pos = circ(n), col = R.shuffle([0, 1, 2, 0, 1, 2]), E = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (col[a] !== col[b] && (b === a + 1 || Math.random() < .6)) E.push([a, b]);
    const c = Array(n).fill(-1), PAL = ['#ff4f6b', '#36c26a', '#3d8bff'];
    const draw = () => {
      box().innerHTML = bar('Colorie les sommets avec 3 couleurs, sans arête entre deux sommets de même couleur. Touche un sommet pour changer sa couleur.') +
        `<svg class="sat cert" viewBox="0 0 220 200">${E.map(([a, b]) => `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" class="${c[a] >= 0 && c[a] === c[b] ? 'clash' : 'tri'}"/>`).join('')}${pos.map(([x, y], i) => `<g class="v" data-v="${i}"><circle cx="${x}" cy="${y}" r="16" style="${c[i] >= 0 ? `fill:${PAL[c[i]]}` : ''}"/><text x="${x}" y="${y + 6}">${String.fromCharCode(65 + i)}</text></g>`).join('')}</svg>
        <p id="tmMsg"></p><div class="row"><button class="btn" id="tmChk">Vérifier le certificat</button></div>`;
      wireQuit();
      box().querySelectorAll('[data-v]').forEach(g => g.onclick = () => { const i = +g.dataset.v; c[i] = c[i] >= 2 ? -1 : c[i] + 1; draw(); });
      $('tmChk').onclick = () => { if (c.includes(-1)) bad('Tous les sommets doivent être coloriés.'); else if (E.some(([a, b]) => c[a] === c[b])) bad('Une arête relie deux sommets de même couleur (en rouge).'); else done(`Coloriage valide. Le vérifier coûte un passage sur les ${E.length} arêtes : temps polynomial.`); };
    };
    draw();
  }
  function subset() {
    let xs, sol; do { xs = [...Array(7)].map(() => R.int(2, 29)); sol = R.sample([...Array(7).keys()], R.int(3, 4)); } while (new Set(xs).size < 7);
    const T = sol.reduce((s, i) => s + xs[i], 0), on = new Set();
    const draw = () => {
      const sum = [...on].reduce((s, i) => s + xs[i], 0);
      box().innerHTML = bar(`Somme d'un sous-ensemble : choisis des nombres dont la somme vaut exactement ${T}.`) +
        `<div class="tmnums">${xs.map((x, i) => `<button class="btn ${on.has(i) ? '' : 'sec'}" data-v="${i}">${x}</button>`).join('')}</div><p class="mgq">Somme : ${sum} / ${T}</p>
        <p id="tmMsg"></p><div class="row"><button class="btn" id="tmChk">Vérifier le certificat</button></div>`;
      wireQuit();
      box().querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const i = +b.dataset.v; on.has(i) ? on.delete(i) : on.add(i); draw(); });
      $('tmChk').onclick = () => { if (sum !== T) bad(`La somme vaut ${sum}, pas ${T}.`); else done('Bonne somme. Vérifier = additionner les nombres choisis. (Attention : l\'algorithme de programmation dynamique en O(n·T) n\'est que pseudo-polynomial.)'); };
    };
    draw();
  }
  function hamil() {
    const n = 7, pos = circ(n), perm = R.shuffle([...Array(n).keys()]), E = new Set();
    const ek = (a, b) => a < b ? a + '-' + b : b + '-' + a;
    perm.forEach((a, i) => E.add(ek(a, perm[(i + 1) % n])));
    for (let t = 0; t < 3; t++) { const a = R.int(0, n - 1), b = R.int(0, n - 1); if (a !== b) E.add(ek(a, b)); }
    let path = [];
    const draw = (m) => {
      const pe = new Set(path.slice(1).map((v, i) => ek(path[i], v)));
      if (path.length === n && E.has(ek(path[n - 1], path[0]))) pe.add(ek(path[n - 1], path[0]));
      box().innerHTML = bar('Cycle hamiltonien : touche les sommets dans l\'ordre d\'un cycle qui passe une fois et une seule par chaque sommet, en suivant les arêtes.') +
        `<svg class="sat cert" viewBox="0 0 220 200">${[...E].map(k => { const [a, b] = k.split('-').map(Number); return `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" class="${pe.has(k) ? 'path' : 'tri'}"/>`; }).join('')}${pos.map(([x, y], i) => `<g class="v ${path.includes(i) ? 'sel' : ''}" data-v="${i}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 6}">${String.fromCharCode(65 + i)}</text></g>`).join('')}</svg>
        <p>Cycle : ${path.map(i => String.fromCharCode(65 + i)).join(' → ') || '…'}</p>
        <p id="tmMsg" class="nderr">${m || ''}</p><div class="row"><button class="btn sec" id="tmUndo">Effacer le cycle</button><button class="btn" id="tmChk">Vérifier le certificat</button></div>`;
      wireQuit();
      box().querySelectorAll('[data-v]').forEach(g => g.onclick = () => {
        const i = +g.dataset.v;
        if (path.includes(i)) return draw(i === path[path.length - 1] ? (path.pop(), '') : 'Sommet déjà visité.');
        if (path.length && !E.has(ek(path[path.length - 1], i))) return draw('Pas d\'arête entre ces deux sommets.');
        path.push(i); draw();
      });
      $('tmUndo').onclick = () => { path = []; draw(); };
      $('tmChk').onclick = () => { if (path.length < n) bad('Le cycle doit passer par tous les sommets.'); else if (!E.has(ek(path[n - 1], path[0]))) bad('Le dernier sommet doit être relié au premier pour fermer le cycle.'); else done('Cycle valide : on vérifie n arêtes et que chaque sommet apparaît une fois.'); };
    };
    draw();
  }
  function finish() {
    const s = err === 0 ? 3 : err <= 2 ? 2 : 1, nw = win(id, s);
    box().innerHTML = head('Certificats NP') + `<div class="big">${err} erreur${err > 1 ? 's' : ''}</div><p class="tmstars">${starTxt(s)}</p>
      <p>Trouver un certificat peut être difficile ; le vérifier est facile. C'est toute la différence entre NP (vérifier) et P (trouver). ${nw ? `+${15 * nw} XP, +${3 * nw} pièces.` : ''}</p>${endBtns(id, 'Rejouer')}`;
    wireQuit(); wireEnd(id, certLevel);
  }
  nextP();
}

AG.turing = { menu, stop, total, max: () => ALL.length * 3, PROG, EXM, DEC, run, check, stars, cfg, conf, step, out };
}
