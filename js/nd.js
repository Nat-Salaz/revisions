/* Déduction naturelle en arbre : on part du séquent à prouver, en bas, et on choisit une règle pour chaque but ouvert.
   La règle n'est appliquée que si elle convient ; ses prémisses deviennent de nouveaux buts, dessinés au-dessus. */
{
const AG = window.AG, esc = AG.esc;

/* ---------- formules : ¬ lie plus fort que ∧, puis ∨, puis → (associatif à droite) ---------- */
function parse(src) {
  const t = String(src).replace(/\s+/g, '').match(/[A-Z][0-9']*|[a-z][0-9']*|⊥|¬|∧|∨|→|∀|∃|\(|\)|,/g) || [];
  let i = 0;
  const peek = () => t[i], eat = x => { if (t[i] !== x) throw new Error('formule : ' + src); i++; };
  const imp = () => { const a = or(); if (peek() === '→') { i++; return { t: 'imp', a, b: imp() }; } return a; };
  const or = () => { let a = and(); while (peek() === '∨') { i++; a = { t: 'or', a, b: and() }; } return a; };
  const and = () => { let a = un(); while (peek() === '∧') { i++; a = { t: 'and', a, b: un() }; } return a; };
  const un = () => {
    const x = peek();
    if (x === '¬') { i++; return { t: 'not', a: un() }; }
    // un quantificateur lie comme ¬ : ∀x P(x) → Q se lit (∀x P(x)) → Q
    if (x === '∀' || x === '∃') { i++; const v = t[i++]; if (!/^[a-z]/.test(v || '')) throw new Error('formule : ' + src); return { t: x === '∀' ? 'all' : 'ex', v, a: un() }; }
    if (x === '(') { i++; const f = imp(); eat(')'); return f; }
    if (x === '⊥') { i++; return { t: 'bot' }; }
    if (/^[A-Z]/.test(x || '')) {
      i++;
      if (peek() !== '(') return { t: 'v', n: x };
      i++; const args = []; while (true) { const a = t[i++]; if (!/^[a-z]/.test(a || '')) throw new Error('formule : ' + src); args.push(a); if (peek() === ',') { i++; continue; } eat(')'); break; }
      return { t: 'p', n: x, args };
    }
    throw new Error('formule : ' + src);
  };
  const f = imp(); if (i !== t.length) throw new Error('formule : ' + src); return f;
}
const PREC = { imp: 1, or: 2, and: 3, not: 4, all: 4, ex: 4, v: 5, bot: 5, p: 5 };
const SYM = { imp: ' → ', or: ' ∨ ', and: ' ∧ ' };
function show(f) {
  if (f.t === 'v') return f.n;
  if (f.t === 'p') return f.n + '(' + f.args.join(', ') + ')';
  if (f.t === 'bot') return '⊥';
  const par = (g, need) => need ? '(' + show(g) + ')' : show(g);
  if (f.t === 'not') return '¬' + par(f.a, PREC[f.a.t] < 4);
  if (f.t === 'all' || f.t === 'ex') return (f.t === 'all' ? '∀' : '∃') + f.v + ' ' + par(f.a, PREC[f.a.t] < 4);
  const p = PREC[f.t];
  // → associatif à droite : parenthèses à gauche dès que la priorité est inférieure ou égale ; ∧ et ∨ associatifs à gauche
  return f.t === 'imp' ? par(f.a, PREC[f.a.t] <= p) + SYM[f.t] + par(f.b, PREC[f.b.t] < p)
                       : par(f.a, PREC[f.a.t] < p) + SYM[f.t] + par(f.b, PREC[f.b.t] <= p);
}
const C = {};                                  // cache texte → formule
const P = s => C[s] || (C[s] = parse(s));
const norm = s => show(P(s));                  // écriture canonique, sert de clé d'égalité
function subs(list) {
  const out = new Map();
  const go = f => { const k = show(f); if (out.has(k)) return; out.set(k, f); if (f.a) go(f.a); if (f.b) go(f.b); };
  list.forEach(s => go(P(s)));
  return out;
}

/* ---------- premier ordre : les termes sont des variables (x, y, z…) ou des constantes (a, b, c, d) ---------- */
const isConst = s => /^[a-d]/.test(s);
function fv(f, b = new Set(), out = new Set()) {
  if (f.t === 'p') f.args.forEach(a => { if (!isConst(a) && !b.has(a)) out.add(a); });
  else if (f.t === 'all' || f.t === 'ex') fv(f.a, new Set([...b, f.v]), out);
  else { if (f.a) fv(f.a, b, out); if (f.b) fv(f.b, b, out); }
  return out;
}
// φ[t/x] : remplace les occurrences libres de x par t
function sub(f, x, t) {
  if (f.t === 'p') return { ...f, args: f.args.map(a => a === x ? t : a) };
  if (f.t === 'all' || f.t === 'ex') return f.v === x ? f : { ...f, a: sub(f.a, x, t) };
  if (f.t === 'v' || f.t === 'bot') return f;
  return f.b ? { ...f, a: sub(f.a, x, t), b: sub(f.b, x, t) } : { ...f, a: sub(f.a, x, t) };
}
// cherche t tel que φ[t/x] = ψ ; renvoie t, x si x n'apparaît pas, ou null
function match(f, g, x) {
  let T = null;
  const m = (f, g, b) => {
    if (f.t !== g.t) return false;
    if (f.t === 'p') return f.n === g.n && f.args.length === g.args.length && f.args.every((a, i) => { if (a === x && !b.has(x)) { if (T === null) T = g.args[i]; return T === g.args[i]; } return a === g.args[i]; });
    if (f.t === 'all' || f.t === 'ex') return f.v === g.v && m(f.a, g.a, new Set([...b, f.v]));
    if (f.t === 'v') return f.n === g.n;
    if (f.t === 'bot') return true;
    return m(f.a, g.a, b) && (!f.b || m(f.b, g.b, b));
  };
  return m(f, g, new Set()) ? (T === null ? x : T) : null;
}
function terms(fs) { const out = new Set(); const go = f => { if (f.t === 'p') f.args.forEach(a => out.add(a)); if (f.v && /^[a-z]/.test(f.v)) out.add(f.v); if (f.a) go(f.a); if (f.b) go(f.b); }; fs.forEach(go); return [...out].sort(); }
const FRESH = ['x', 'y', 'z', 'u', 'v', 'w'];

/* ---------- règles ---------- */
const RULES = [['ax', 'ax (hypothèse)'], ['∧i', '∧i'], ['∧e', '∧e'], ['∨ig', '∨i gauche'], ['∨id', '∨i droite'], ['∨e', '∨e'], ['→i', '→i'], ['→e', '→e'], ['¬i', '¬i'], ['¬e', '¬e'], ['⊥e', '⊥e'], ['absurde', 'raisonnement par l\'absurde'], ['∀i', '∀i'], ['∀e', '∀e'], ['∃i', '∃i'], ['∃e', '∃e']];
const FO = new Set(['∀i', '∀e', '∃i', '∃e']);
const LABEL = Object.fromEntries(RULES);
const SHORT = { ...LABEL, ax: 'ax', '∨ig': '∨i', '∨id': '∨i', absurde: 'abs' };
const ASK = { '∧e': 'depuis la conjonction', '∨e': 'sur la disjonction', '→e': 'avec l\'implication', '¬e': 'entre ¬A et A, avec A =', '∀i': 'avec la variable', '∀e': 'en instanciant', '∃i': 'avec le témoin', '∃e': 'sur l\'existence' };
const node = (g, c) => ({ g: norm(g), c: c.map(norm) });
const add = (c, f) => { const k = norm(f); return c.includes(k) ? c.slice() : [...c, k]; };
const at = (root, path) => path.reduce((n, i) => n.k[i], root);
// formules candidates pour le paramètre d'une règle : prises parmi les sous-formules des hypothèses et des buts
function cands(root, path, rule) {
  const n = at(root, path), base = [...n.c, n.g, ...root.c, root.g], g = n.g, out = [], gf = P(g);
  const pool = subs(base), ts = terms(base.map(P));
  // instances φ[t/x] des formules quantifiées, pour →e, ∧e, ∨e… sur des formules comme P(a) → Q(a)
  for (let k = 0; k < 2; k++) for (const f of [...pool.values()]) if (f.t === 'all' || f.t === 'ex') ts.forEach(t => { const h = sub(f.a, f.v, t), key = show(h); if (!pool.has(key)) for (const [kk, ff] of subs([key])) if (!pool.has(kk)) pool.set(kk, ff); });
  if (rule === '∀i') { if (gf.t !== 'all') return []; const fr = FRESH.filter(v => !ts.includes(v)); return [...new Set([gf.v, ...ts.filter(t => !isConst(t)), ...fr.slice(0, 1)])]; }
  if (rule === '∃i') { if (gf.t !== 'ex') return []; return [...new Set([gf.v, ...ts])]; }
  for (const [k, f] of pool) {
    if (rule === '∧e' && f.t === 'and' && (show(f.a) === g || show(f.b) === g)) out.push(k);
    if (rule === '∨e' && f.t === 'or') out.push(k);
    if (rule === '→e' && f.t === 'imp' && show(f.b) === g) out.push(k);
    if (rule === '¬e' && f.t === 'not') out.push(show(f.a));
    if (rule === '∀e' && f.t === 'all' && match(f.a, gf, f.v) !== null) out.push(k);
    if (rule === '∃e' && f.t === 'ex') out.push(k);
  }
  return [...new Set(out)];
}
const needsParam = r => !!ASK[r];
// applique la règle au but désigné ; renvoie un message d'erreur si elle ne convient pas
function apply(root, path, rule, prm) {
  const n = at(root, path), f = P(n.g), c = n.c;
  const set = (...k) => { n.r = rule; if (prm != null) n.p = prm; n.k = k; return null; };
  switch (rule) {
    case 'ax': return c.includes(n.g) ? set() : `ax : « ${n.g} » doit figurer parmi les hypothèses, à gauche de ⊢.`;
    case '∧i': return f.t === 'and' ? set(node(show(f.a), c), node(show(f.b), c)) : '∧i ne prouve qu\'une conjonction A ∧ B.';
    case '∨ig': return f.t === 'or' ? set(node(show(f.a), c)) : '∨i ne prouve qu\'une disjonction A ∨ B.';
    case '∨id': return f.t === 'or' ? set(node(show(f.b), c)) : '∨i ne prouve qu\'une disjonction A ∨ B.';
    case '→i': return f.t === 'imp' ? set(node(show(f.b), add(c, show(f.a)))) : '→i ne prouve qu\'une implication A → B : on suppose A, on prouve B.';
    case '¬i': return f.t === 'not' ? set(node('⊥', add(c, show(f.a)))) : '¬i ne prouve qu\'une négation ¬A : on suppose A, on arrive à ⊥.';
    case '⊥e': return set(node('⊥', c));
    case 'absurde': return set(node('⊥', add(c, '¬' + (PREC[f.t] < 4 ? '(' + n.g + ')' : n.g))));
    case '∧e': { if (prm == null) return 'Choisis la conjonction.'; const h = P(prm); if (h.t !== 'and' || (show(h.a) !== n.g && show(h.b) !== n.g)) return `∧e : « ${prm} » n'a pas « ${n.g} » comme membre.`; return set(node(prm, c)); }
    case '∨e': { if (prm == null) return 'Choisis la disjonction.'; const h = P(prm); if (h.t !== 'or') return '∨e demande une disjonction A ∨ B.'; return set(node(prm, c), node(n.g, add(c, show(h.a))), node(n.g, add(c, show(h.b)))); }
    case '→e': { if (prm == null) return 'Choisis l\'implication.'; const h = P(prm); if (h.t !== 'imp' || show(h.b) !== n.g) return `→e : il faut une implication qui conclut « ${n.g} ».`; return set(node(prm, c), node(show(h.a), c)); }
    case '¬e': { if (n.g !== '⊥') return '¬e conclut ⊥ : elle sert quand le but est ⊥.'; if (prm == null) return 'Choisis A.'; const a = norm(prm); return set(node('¬' + (PREC[P(a).t] < 4 ? '(' + a + ')' : a), c), node(a, c)); }
    case '∀i': {
      if (f.t !== 'all') return '∀i ne prouve qu\'une formule ∀x φ.';
      if (prm == null) return 'Choisis la variable.';
      const libres = new Set(c.flatMap(h => [...fv(P(h))]));
      if (libres.has(prm)) return `∀i interdite avec ${prm} : ${prm} est libre dans une hypothèse, on ne peut pas généraliser.`;
      if (prm !== f.v && fv(f).has(prm)) return `∀i interdite avec ${prm} : ${prm} est déjà libre dans la conclusion.`;
      if (isConst(prm)) return `${prm} est une constante : ∀i demande une variable.`;
      return set(node(show(sub(f.a, f.v, prm)), c));
    }
    case '∀e': {
      if (prm == null) return 'Choisis la formule universelle.';
      const h = P(prm); if (h.t !== 'all' || match(h.a, f, h.v) === null) return `∀e : « ${n.g} » n'est pas une instance de « ${prm} ».`;
      return set(node(prm, c));
    }
    case '∃i': {
      if (f.t !== 'ex') return '∃i ne prouve qu\'une formule ∃x φ.';
      if (prm == null) return 'Choisis le témoin.';
      return set(node(show(sub(f.a, f.v, prm)), c));
    }
    case '∃e': {
      if (prm == null) return 'Choisis la formule existentielle.';
      const h = P(prm); if (h.t !== 'ex') return '∃e demande une formule ∃x φ.';
      // variable fraîche : ni libre dans les hypothèses, ni dans la conclusion
      const busy = new Set([...c.flatMap(k => [...fv(P(k))]), ...fv(f), ...fv(h)]), y = [h.v, ...FRESH].find(v => !busy.has(v));
      return set(node(prm, c), node(n.g, add(c, show(sub(h.a, h.v, y)))));
    }
  }
  return 'Règle inconnue.';
}
function open(root, path = [], out = []) { const n = at(root, path); if (!n.r) out.push(path); else n.k.forEach((_, i) => open(root, [...path, i], out)); return out; }
const done = root => !!root && open(root).length === 0;
const reset = (root, path) => { const n = at(root, path); delete n.r; delete n.p; delete n.k; };
const count = (n, f) => (f(n) ? 1 : 0) + (n.k || []).reduce((a, k) => a + count(k, f), 0);
// preuve modèle : liste de règles appliquées dans l'ordre au premier but ouvert
function replay(hyps, goal, model) {
  const root = node(goal, hyps);
  for (const st of model) {
    const [r, p] = Array.isArray(st) ? st : [st], o = open(root);
    if (!o.length) throw new Error('modèle trop long');
    const err = apply(root, o[0], r, p == null ? null : r === '∀i' || r === '∃i' ? p : norm(p));   // ∀i et ∃i prennent un terme, pas une formule
    if (err) throw new Error(err + ' (' + goal + ')');
  }
  return root;
}

/* ---------- rendu : arbre de bas en haut, barre horizontale et nom de la règle à droite ---------- */
// le contexte initial est abrégé en Γ quand il est long
function ctxText(root, c) {
  const base = root.c, long = base.join(', ').length > 2;
  if (!long) return c.join(', ');
  const extra = c.slice(base.length);
  return ['Γ', ...extra].join(', ');
}
function html(root, o = {}) {
  const pend = o.pend;
  const nodeH = (n, path) => {
    const id = path.join('.'), seq = `<span class="nds">${esc(ctxText(root, n.c))} ⊢ ${esc(n.g)}</span>`;
    if (!n.r) {
      if (!o.edit) return `<div class="ndn open"><div class="ndp"><span class="ndq">?</span></div><div class="ndl"></div>${seq}</div>`;
      const isP = pend && pend.path === id, cs = isP ? pend.cands : null;
      return `<div class="ndn open"><div class="ndp"><span class="ndsel"><select data-nd="${id}" aria-label="Règle pour ${esc(n.g)}"><option value="">règle…</option>${RULES.map(([v, l]) => `<option value="${v}"${isP && pend.rule === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${isP ? `<select data-ndp="${id}" aria-label="${esc(ASK[pend.rule])}"><option value="">${esc(ASK[pend.rule])}…</option>${cs.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}</span></div><div class="ndl"></div>${seq}</div>`;
    }
    return `<div class="ndn"><div class="ndp">${n.k.map((k, i) => nodeH(k, [...path, i])).join('')}</div><div class="ndl"></div><span class="ndr">${esc(SHORT[n.r])}${o.edit ? `<button data-ndu="${id}" title="Annuler cette étape et tout ce qui est au-dessus" aria-label="Annuler ${esc(SHORT[n.r])}">×</button>` : ''}</span>${seq}</div>`;
  };
  const legend = root.c.join(', ').length > 2 ? `<p class="ndleg">Γ = ${esc(root.c.join(', '))}</p>` : '';
  return `${legend}<div class="ndwrap"><div class="ndtree">${nodeH(root, [])}</div></div>`;
}

/* arbre interactif autonome (mini-jeu) : rend l'arbre dans el et appelle on(err, fini) après chaque règle */
function mount(el, root, on) {
  let pend = null;
  const P = s => s ? s.split('.').map(Number) : [];
  const draw = () => {
    el.innerHTML = html(root, { edit: true, pend });
    const go = (path, rule, prm) => { const err = apply(root, path, rule, prm); pend = null; draw(); on(err, !err && done(root)); };
    el.querySelectorAll('select[data-nd]').forEach(s => s.onchange = () => {
      const id = s.dataset.nd, r = s.value; if (!r) { pend = null; draw(); return; }
      if (!needsParam(r)) return go(P(id), r, null);
      const cs = cands(root, P(id), r);
      if (!cs.length) return go(P(id), r, null);
      if (cs.length === 1 && r !== '¬e') return go(P(id), r, cs[0]);
      pend = { path: id, rule: r, cands: cs }; draw();
      const ps = el.querySelector(`select[data-ndp="${id}"]`); if (ps) ps.focus();
    });
    el.querySelectorAll('select[data-ndp]').forEach(s => s.onchange = () => { if (s.value) go(P(s.dataset.ndp), pend.rule, s.value); });
    el.querySelectorAll('[data-ndu]').forEach(b => b.onclick = () => { reset(root, P(b.dataset.ndu)); pend = null; draw(); on('', false, true); });
    const wr = el.querySelector('.ndwrap'), tg = el.querySelector('select[data-ndp]') || el.querySelector('select[data-nd]');
    if (wr && tg && wr.scrollWidth > wr.clientWidth + 4) { const a = wr.getBoundingClientRect(), b = tg.getBoundingClientRect(); wr.scrollLeft += (b.left + b.width / 2) - (a.left + a.width / 2); }
  };
  draw();
}
AG.ND = { mount, parse, show, norm, fv, sub, match, FO, RULES, LABEL, ASK, needsParam, cands, apply, open, done, reset, replay, html, node, count };

/* ---------- exercices ---------- */
const T = (q, hyps, goal, model, e) => ({ t: 'tree', q: q + ' Construis l\'arbre de bas en haut : choisis une règle pour chaque but ouvert.', hyps, goal, model, e });
const ex = (h, g) => `Prouve ${h.length ? h.join(', ') + ' ' : ''}⊢ ${g}.`;
const L = [
  [[], 'A → A', ['→i', 'ax'], '→i suppose A, et A est alors une hypothèse (ax).'],
  [['A ∧ B'], 'B ∧ A', ['∧i', ['∧e', 'A ∧ B'], 'ax', ['∧e', 'A ∧ B'], 'ax'], 'On reconstruit la conjonction (∧i) à partir des deux membres de l\'hypothèse (∧e).'],
  [['A → B', 'B → C'], 'A → C', ['→i', ['→e', 'B → C'], 'ax', ['→e', 'A → B'], 'ax', 'ax'], 'On suppose A (→i), puis deux modus ponens (→e) : c\'est la transitivité de l\'implication.'],
  [['A'], '¬¬A', ['¬i', ['¬e', 'A'], 'ax', 'ax'], 'Supposer ¬A contredit A (¬e), donc ¬¬A (¬i). Ce sens est intuitionniste.'],
  [['A ∨ B'], 'B ∨ A', [['∨e', 'A ∨ B'], 'ax', '∨id', 'ax', '∨ig', 'ax'], 'Raisonnement par cas (∨e) : dans chaque cas, on introduit la disjonction du bon côté.'],
  [['A → B'], '¬B → ¬A', ['→i', '¬i', ['¬e', 'B'], 'ax', ['→e', 'A → B'], 'ax', 'ax'], 'Contraposée : sous ¬B et A, on obtient B, qui contredit ¬B.'],
  [[], '¬(A ∧ ¬A)', ['¬i', ['¬e', 'A'], ['∧e', 'A ∧ ¬A'], 'ax', ['∧e', 'A ∧ ¬A'], 'ax'], 'Non-contradiction : supposer A ∧ ¬A donne ¬A et A, donc ⊥.'],
  [['¬¬A'], 'A', ['absurde', ['¬e', '¬A'], 'ax', 'ax'], 'Il faut le raisonnement par l\'absurde (logique classique) : ¬A contredit ¬¬A.'],
  [['A → (B → C)'], 'A ∧ B → C', ['→i', ['→e', 'B → C'], ['→e', 'A → (B → C)'], 'ax', ['∧e', 'A ∧ B'], 'ax', ['∧e', 'A ∧ B'], 'ax'], 'Décurryfication : on sépare A ∧ B et on applique deux modus ponens.'],
  [['⊥'], 'A', ['⊥e', 'ax'], 'Ex falso quodlibet : de ⊥ on déduit tout (⊥e).'],
  [['A ∧ B → C'], 'A → B → C', ['→i', '→i', ['→e', 'A ∧ B → C'], 'ax', '∧i', 'ax', 'ax'], 'Curryfication : on suppose A puis B, on forme A ∧ B et on applique l\'hypothèse.'],
  [['A'], 'B → A', ['→i', 'ax'], 'L\'hypothèse B déchargée par →i n\'a pas besoin d\'être utilisée.'],
  [['A', 'A → B'], 'B', [['→e', 'A → B'], 'ax', 'ax'], 'Le modus ponens (→e) en une étape.'],
  [['A ∧ B'], 'A ∨ B', ['∨ig', ['∧e', 'A ∧ B'], 'ax'], 'On choisit le membre gauche (∨i), obtenu par ∧e.'],
  [[], '(A → B) → (B → C) → A → C', ['→i', '→i', '→i', ['→e', 'B → C'], 'ax', ['→e', 'A → B'], 'ax', 'ax'], 'Trois →i pour supposer les trois prémisses, puis deux →e.'],
  [['A ∨ B', '¬A'], 'B', [['∨e', 'A ∨ B'], 'ax', '⊥e', ['¬e', 'A'], 'ax', 'ax', 'ax'], 'Syllogisme disjonctif : le cas A est contradictoire (⊥e après ¬e), le cas B est immédiat.'],
  [['¬A ∨ B'], 'A → B', ['→i', ['∨e', '¬A ∨ B'], 'ax', '⊥e', ['¬e', 'A'], 'ax', 'ax', 'ax'], 'Sous A, le cas ¬A est contradictoire et le cas B donne directement B.'],
  [['A → B', 'A → C'], 'A → B ∧ C', ['→i', '∧i', ['→e', 'A → B'], 'ax', 'ax', ['→e', 'A → C'], 'ax', 'ax'], 'Sous A, deux modus ponens donnent B et C, puis ∧i.'],
  [['A ∨ B → C'], 'A → C', ['→i', ['→e', 'A ∨ B → C'], 'ax', '∨ig', 'ax'], 'Sous A, on forme A ∨ B (∨i) pour appliquer l\'hypothèse.'],
  [['¬(A ∨ B)'], '¬A ∧ ¬B', ['∧i', '¬i', ['¬e', 'A ∨ B'], 'ax', '∨ig', 'ax', '¬i', ['¬e', 'A ∨ B'], 'ax', '∨id', 'ax'], 'Loi de De Morgan (sens intuitionniste) : A, comme B, donnerait A ∨ B, contredisant l\'hypothèse.'],
  [['¬A ∧ ¬B'], '¬(A ∨ B)', ['¬i', ['∨e', 'A ∨ B'], 'ax', ['¬e', 'A'], ['∧e', '¬A ∧ ¬B'], 'ax', 'ax', ['¬e', 'B'], ['∧e', '¬A ∧ ¬B'], 'ax', 'ax'], 'Réciproque de De Morgan : chaque cas de A ∨ B contredit un membre de l\'hypothèse.'],
  [['A ∧ (B ∨ C)'], 'A ∧ B ∨ A ∧ C', [['∨e', 'B ∨ C'], ['∧e', 'A ∧ (B ∨ C)'], 'ax', '∨ig', '∧i', ['∧e', 'A ∧ (B ∨ C)'], 'ax', 'ax', '∨id', '∧i', ['∧e', 'A ∧ (B ∨ C)'], 'ax', 'ax'], 'Distributivité : raisonnement par cas sur B ∨ C, en gardant A.'],
  [[], 'A ∨ ¬A', ['absurde', ['¬e', 'A ∨ ¬A'], 'ax', '∨id', '¬i', ['¬e', 'A ∨ ¬A'], 'ax', '∨ig', 'ax'], 'Tiers exclu (classique) : en supposant ¬(A ∨ ¬A), A donnerait A ∨ ¬A, donc ¬A, qui donne encore A ∨ ¬A.'],
  [['(A → B) → A'], 'A', ['absurde', ['¬e', 'A'], 'ax', ['→e', '(A → B) → A'], 'ax', '→i', '⊥e', ['¬e', 'A'], 'ax', 'ax'], 'Loi de Peirce (classique) : sous ¬A, A → B est vraie (A est contradictoire), donc A, contradiction.'],
];
const L1 = [
  [['∀x (P(x) ∧ Q(x))'], '∀x P(x)', [['∀i', 'x'], ['∧e', 'P(x) ∧ Q(x)'], ['∀e', '∀x (P(x) ∧ Q(x))'], 'ax'], 'On généralise sur x (permis : x n\'est pas libre dans l\'hypothèse), puis on instancie l\'hypothèse en x et on garde P(x).'],
  [['∀x P(x)'], '∃x P(x)', [['∃i', 'x'], ['∀e', '∀x P(x)'], 'ax'], 'On prend x comme témoin (∃i) et P(x) s\'obtient en instanciant l\'hypothèse (∀e). Le domaine est supposé non vide.'],
  [['∀x P(x)', '∀x (P(x) → Q(x))'], '∀x Q(x)', [['∀i', 'x'], ['→e', 'P(x) → Q(x)'], ['∀e', '∀x (P(x) → Q(x))'], 'ax', ['∀e', '∀x P(x)'], 'ax'], 'Pour x quelconque, on instancie les deux hypothèses et on applique le modus ponens.'],
  [['∃x (P(x) ∧ Q(x))'], '∃x P(x)', [['∃e', '∃x (P(x) ∧ Q(x))'], 'ax', ['∃i', 'x'], ['∧e', 'P(x) ∧ Q(x)'], 'ax'], '∃e : on se donne un x tel que P(x) ∧ Q(x) (x frais), puis x sert de témoin pour ∃x P(x).'],
  [['¬∃x P(x)'], '∀x ¬P(x)', [['∀i', 'x'], '¬i', ['¬e', '∃x P(x)'], 'ax', ['∃i', 'x'], 'ax'], 'Pour x quelconque, supposer P(x) donnerait ∃x P(x), contredisant l\'hypothèse.'],
  [['∃x ¬P(x)'], '¬∀x P(x)', ['¬i', ['∃e', '∃x ¬P(x)'], 'ax', ['¬e', 'P(x)'], 'ax', ['∀e', '∀x P(x)'], 'ax'], 'Sous ∀x P(x), le témoin x de ¬P(x) vérifie aussi P(x) : contradiction.'],
  [['∀x ∀y R(x, y)'], '∀y ∀x R(x, y)', [['∀i', 'y'], ['∀i', 'x'], ['∀e', '∀y R(x, y)'], ['∀e', '∀x ∀y R(x, y)'], 'ax'], 'Deux ∀i (x et y ne sont pas libres dans l\'hypothèse), puis deux ∀e : les ∀ commutent.'],
  [['∃x ∀y R(x, y)'], '∀y ∃x R(x, y)', [['∀i', 'y'], ['∃e', '∃x ∀y R(x, y)'], 'ax', ['∃i', 'x'], ['∀e', '∀y R(x, y)'], 'ax'], '∃∀ entraîne ∀∃ (la réciproque est fausse) : le x qui marche pour tous les y marche pour chacun.'],
  [['∀x (P(x) → Q(x))', '∃x P(x)'], '∃x Q(x)', [['∃e', '∃x P(x)'], 'ax', ['∃i', 'x'], ['→e', 'P(x) → Q(x)'], ['∀e', '∀x (P(x) → Q(x))'], 'ax', 'ax'], 'On prend le témoin x de P(x), on applique l\'hypothèse universelle en x, et x est témoin de Q.'],
  [['∀x P(x) ∧ ∀x Q(x)'], '∀x (P(x) ∧ Q(x))', [['∀i', 'x'], '∧i', ['∀e', '∀x P(x)'], ['∧e', '∀x P(x) ∧ ∀x Q(x)'], 'ax', ['∀e', '∀x Q(x)'], ['∧e', '∀x P(x) ∧ ∀x Q(x)'], 'ax'], '∀ se distribue sur ∧ : on sépare la conjonction et on instancie chaque membre.'],
  [['∃x P(x) ∨ ∃x Q(x)'], '∃x (P(x) ∨ Q(x))', [['∨e', '∃x P(x) ∨ ∃x Q(x)'], 'ax', ['∃e', '∃x P(x)'], 'ax', ['∃i', 'x'], '∨ig', 'ax', ['∃e', '∃x Q(x)'], 'ax', ['∃i', 'x'], '∨id', 'ax'], '∃ se distribue sur ∨ : raisonnement par cas, puis dans chaque cas le témoin convient.'],
  [['P(a)', '∀x (P(x) → Q(x))'], 'Q(a)', [['→e', 'P(a) → Q(a)'], ['∀e', '∀x (P(x) → Q(x))'], 'ax', 'ax'], 'Le syllogisme : on instancie l\'hypothèse universelle en la constante a.'],
  [['¬∀x P(x)'], '∃x ¬P(x)', ['absurde', ['¬e', '∀x P(x)'], 'ax', ['∀i', 'x'], 'absurde', ['¬e', '∃x ¬P(x)'], 'ax', ['∃i', 'x'], 'ax'], 'Sens classique de la négation de ∀ : deux raisonnements par l\'absurde.'],
  [['∀x (P(x) → Q)'], '∃x P(x) → Q', ['→i', ['∃e', '∃x P(x)'], 'ax', ['→e', 'P(x) → Q'], ['∀e', '∀x (P(x) → Q)'], 'ax', 'ax'], 'Q ne dépend pas de x : on prend le témoin de ∃x P(x) et on applique l\'hypothèse.'],
];
AG.ND.EX = [...L.map(([h, g, m, e]) => ({ hyps: h, goal: g, model: m, e, fo: false })), ...L1.map(([h, g, m, e]) => ({ hyps: h, goal: g, model: m, e, fo: true }))];
AG.fill('logique', [...L.map(([h, g, m, e]) => T(ex(h, g), h, g, m, e)), ...L1.map(([h, g, m, e]) => T(ex(h, g) + ' (premier ordre)', h, g, m, e))]);
}
