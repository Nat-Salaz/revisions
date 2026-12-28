/* Atelier : dessiner ses propres schémas à partir d'une description textuelle. */
{
const AG = window.AG, G = AG.G, $ = id => document.getElementById(id), esc = AG.esc;
const EX = {
  'Arbre (parenthèses)': 'arbre\n(8 (3 (1) (6 (4) (7))) (10 _ (14 (13) _)))',
  'Arbre binaire de recherche': 'abr\n8 3 10 1 6 14 4 7 13',
  'Tas min': 'tas\n5 3 8 1 9 2 7',
  'Graphe pondéré': 'graphe\nA-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3',
  'Graphe orienté': 'graphe orienté\nA->B, B->C, C->A, C->D, D->E, E->F, F->D',
  'Automate': 'automate\ninit q0\nfinal q2\nq0 -a-> q1\nq0 -b-> q0\nq1 -a-> q1\nq1 -b-> q2\nq2 -a-> q1\nq2 -b-> q0\nmots: ab, aab, abb, b, abab',
  'Formule logique': 'formule\n(p -> q) & (q -> r) -> (p -> r)',
  'Expression arithmétique': 'expression\n(2 + 3) * 4 - 6 / 2',
};
const HELP = 'Première ligne : arbre, abr, tas, graphe, graphe orienté, automate, formule ou expression. ' +
  'Arbre : (racine (enfant) (enfant)), _ pour un sous-arbre vide. Graphe : A-B:poids séparés par des virgules (A->B si orienté). ' +
  'Automate : lignes « init q0 », « final q1 q2 », « q0 -a-> q1 », et « mots: … » pour tester des mots. Formule : ¬ ou !, ∧ ou &, ∨ ou |, → ou ->, ↔ ou <->, ⊕ ou ^.';

function parseTree(s) {
  const t = s.match(/\(|\)|[^\s()]+/g) || []; let i = 0;
  const node = () => { if (t[i] === '_') { i++; return null; } if (t[i] !== '(') { const v = t[i++]; return { v, c: [] }; } i++; const v = t[i++]; const c = []; while (i < t.length && t[i] !== ')') c.push(node()); i++; return { v, c: c.every(x => x == null) ? [] : c }; };
  return node();
}
function parseF(s) {
  const t = s.replace(/<->/g, '↔').replace(/->/g, '→').replace(/[!~]/g, '¬').replace(/&/g, '∧').replace(/\|/g, '∨').replace(/\^/g, '⊕').match(/[A-Za-z_][\w']*|[¬∧∨→↔⊕()]/g) || [];
  let i = 0; const peek = () => t[i], eat = x => { if (t[i] !== x) throw new Error('attendu ' + x); i++; };
  const lv = [['↔', 'eq'], ['→', 'imp'], ['⊕', 'xor'], ['∨', 'or'], ['∧', 'and']];
  const bin = k => { if (k === lv.length) return un(); const a = bin(k + 1); if (peek() === lv[k][0]) { i++; const b = lv[k][1] === 'imp' ? bin(k) : bin(k + 1); let r = { op: lv[k][1], a, b }; while (lv[k][1] !== 'imp' && peek() === lv[k][0]) { i++; r = { op: lv[k][1], a: r, b: bin(k + 1) }; } return r; } return a; };
  const un = () => { if (peek() === '¬') { i++; return { op: 'not', a: un() }; } if (peek() === '(') { i++; const f = bin(0); eat(')'); return f; } const v = t[i++]; if (!v) throw new Error('formule incomplète'); return { op: 'var', v }; };
  const f = bin(0); if (i < t.length) throw new Error('symbole inattendu : ' + t[i]); return f;
}
function parseE(s) {
  const t = s.match(/\d+(\.\d+)?|[a-z]\w*|[-+*/()]/gi) || []; let i = 0;
  const add = () => { let a = mul(); while (t[i] === '+' || t[i] === '-') { const op = t[i++]; a = { v: op, c: [a, mul()] }; } return a; };
  const mul = () => { let a = at(); while (t[i] === '*' || t[i] === '/') { const op = t[i++]; a = { v: op, c: [a, at()] }; } return a; };
  const at = () => { if (t[i] === '(') { i++; const a = add(); i++; return a; } return { v: t[i++], c: [] }; };
  return add();
}
const post = n => n.c.length ? [...n.c.flatMap(post), n.v] : [n.v], pre = n => n.c.length ? [n.v, ...n.c.flatMap(pre)] : [n.v];

function render() {
  const src = $('dsrc').value, lines = src.split('\n'), kind = (lines[0] || '').trim().toLowerCase(), body = lines.slice(1).join('\n');
  let s = null, info = '';
  try {
    if (kind === 'arbre') {
      const r = parseTree(body); s = { type: 'tree', root: r };
      info = `Préfixe : ${pre(r).join(', ')}<br>Postfixe : ${post(r).join(', ')}`;
    } else if (kind === 'abr') {
      const ks = body.split(/[\s,;]+/).filter(Boolean).map(x => isNaN(+x) ? x : +x); let t = null; ks.forEach(k => t = G.bstIns(t, k));
      s = { type: 'tree', root: G.toTree(t) };
      info = `Hauteur : ${G.height(t)} · ${G.size(t)} nœuds · ${G.leaves(t)} feuilles<br>Préfixe : ${G.pre(t).join(', ')}<br>Infixe : ${G.inf(t).join(', ')}<br>Postfixe : ${G.post(t).join(', ')}`;
    } else if (kind === 'tas') {
      const ks = body.split(/[\s,;]+/).filter(Boolean).map(Number), h = [];
      ks.forEach(x => { h.push(x); let i = h.length - 1; while (i > 0 && h[(i - 1) >> 1] > h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; i = p; } });
      const at = (i) => i < h.length ? { v: h[i], l: at(2 * i + 1), r: at(2 * i + 2) } : null;
      s = [{ type: 'tree', root: G.toTree(at(0)) }, { type: 'arr', v: h, cap: 'Tableau du tas (indices à partir de 0)' }];
      info = 'Tas min obtenu par insertions successives (percolation vers le haut).';
    } else if (kind.startsWith('graphe')) {
      const dir = kind.includes('orient'), E = [], ids = [];
      body.split(/[,\n]+/).map(x => x.trim()).filter(Boolean).forEach(x => { const m = x.match(/^(\w+)\s*(->|-)\s*(\w+)\s*(?::\s*(-?\d+))?$/); if (!m) throw new Error('arête illisible : ' + x); E.push([m[1], m[3], m[4] != null ? +m[4] : null]); [m[1], m[3]].forEach(v => ids.includes(v) || ids.push(v)); });
      s = { type: 'graph', dir, nodes: ids.map(id => ({ id })), edges: E };
      const A = G.adj(ids, E, dir), st = ids[0];
      info = `Depuis ${esc(st)}, voisins par ordre alphabétique.<br>Largeur : ${G.bfs(A, st).join(', ')}<br>Profondeur : ${G.dfs(A, st).join(', ')}`;
      if (E.every(e => e[2] != null && e[2] >= 0)) { const { d } = G.dijkstra(A, st); info += `<br>Distances (Dijkstra) : ${ids.map(k => k + ' = ' + (d[k] === Infinity ? '∞' : d[k])).join(', ')}`; }
    } else if (kind === 'automate') {
      const tr = [], ini = [], fin = [], st = [], words = [];
      body.split('\n').map(x => x.trim()).filter(Boolean).forEach(l => {
        let m;
        if ((m = l.match(/^init\s+(.+)$/))) m[1].split(/\s+/).forEach(x => ini.push(x));
        else if ((m = l.match(/^finale?s?\s+(.+)$/))) m[1].split(/\s+/).forEach(x => fin.push(x));
        else if ((m = l.match(/^mots?\s*:\s*(.*)$/))) m[1].split(/[,\s]+/).filter(Boolean).forEach(x => words.push(x === 'ε' ? '' : x));
        else if ((m = l.match(/^(\S+)\s*-(\S*)->\s*(\S+)$/))) tr.push([m[1], m[3], m[2] || 'ε']);
        else throw new Error('ligne illisible : ' + l);
      });
      [...ini, ...fin, ...tr.flatMap(t => [t[0], t[1]])].forEach(x => st.includes(x) || st.push(x));
      s = { type: 'auto', states: st.map(id => ({ id, i: ini.includes(id), f: fin.includes(id) })), tr };
      const det = ini.length === 1 && !tr.some(t => t[2] === 'ε') && tr.every((t, i) => !tr.some((u, j) => j !== i && u[0] === t[0] && u[2] === t[2]));
      const clo = S => { const r = new Set(S), q = [...S]; while (q.length) { const x = q.pop(); tr.filter(t => t[0] === x && t[2] === 'ε').forEach(t => { if (!r.has(t[1])) { r.add(t[1]); q.push(t[1]); } }); } return r; };
      const run = w => { let S = clo(ini); for (const c of w) S = clo([...S].flatMap(x => tr.filter(t => t[0] === x && t[2] === c).map(t => t[1]))); return [...S].some(x => fin.includes(x)); };
      info = `${st.length} états, ${tr.length} transitions. Automate ${det ? 'déterministe' : 'non déterministe'}.`;
      if (words.length) info += '<br>' + words.map(w => `${esc(w || 'ε')} : <b style="color:${run(w) ? 'var(--ok)' : 'var(--ko)'}">${run(w) ? 'accepté' : 'refusé'}</b>`).join(' · ');
    } else if (kind === 'formule') {
      const f = parseF(body), vs = []; const walk = x => { if (x.op === 'var') { if (!vs.includes(x.v)) vs.push(x.v); } else { walk(x.a); if (x.b) walk(x.b); } }; walk(f); vs.sort();
      s = { type: 'tree', root: G.treeF(f) };
      const V = G.vals(vs), m = V.filter(v => G.evalF(f, v)).length;
      info = `${m} modèle${m > 1 ? 's' : ''} sur ${V.length} : ${m === V.length ? 'tautologie' : m === 0 ? 'insatisfiable' : 'satisfiable, pas une tautologie'}.`;
      if (vs.length <= 5) s = [s, { type: 'table', head: [...vs, 'φ'], rows: V.map(v => [...vs.map(x => v[x] ? 1 : 0), G.evalF(f, v) ? 1 : 0]) }];
    } else if (kind === 'expression') {
      const e = parseE(body); s = { type: 'tree', root: e };
      info = `Préfixe : ${pre(e).join(' ')}<br>Postfixe : ${post(e).join(' ')}<br>Code machine à pile : ${post(e).map(x => ({ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[x] || 'push ' + x)).join(' ; ')}`;
    } else info = 'Première ligne inconnue. ' + HELP;
    $('dout').innerHTML = AG.schema(s); $('dinfo').innerHTML = info;
  } catch (e) { $('dinfo').innerHTML = '<span style="color:var(--ko)">' + esc(e.message) + '</span>'; }
}
let init = false;
AG.drawInit = () => {
  if (init) return; init = true;
  $('dex').innerHTML = Object.keys(EX).map(k => `<option>${esc(k)}</option>`).join('');
  $('dhelp').textContent = HELP;
  let saved = null; try { saved = localStorage.getItem('ag.draw'); } catch (e) {}
  $('dsrc').value = saved || EX['Arbre binaire de recherche'];
  if (!saved) $('dex').value = 'Arbre binaire de recherche';
  $('dex').onchange = () => { $('dsrc').value = EX[$('dex').value]; save(); render(); };
  const save = () => { try { localStorage.setItem('ag.draw', $('dsrc').value); } catch (e) {} };
  $('dsrc').addEventListener('input', () => { save(); render(); });
  render();
};
}
