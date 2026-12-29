/* Moteur : enregistrement des questions, tirage, statistiques. */
{
const AG = window.AG;
AG.THEMES = [
  { id: 'ocaml', name: 'OCaml', stars: 2 },
  { id: 'c', name: 'C', stars: 1 },
  { id: 'python', name: 'Python', stars: 1 },
  { id: 'algo', name: 'Algo & structures de données', stars: 1 },
  { id: 'reseau', name: 'Réseau', stars: 1 },
  { id: 'systeme', name: 'Système', stars: 1 },
  { id: 'ia', name: 'Intelligence artificielle', stars: 2 },
  { id: 'compil', name: 'Compilation', stars: 2 },
  { id: 'archi', name: 'Architecture', stars: 2 },
  { id: 'logique', name: 'Logique, sémantique, automates', stars: 3 },
  { id: 'calc', name: 'Calculabilité et complexité', stars: 3 },
  { id: 'bdd', name: 'Bases de données (SQL)', stars: 1 },
  { id: 'genie', name: 'Génie logiciel, société, sécurité', stars: 1 },
];
AG.thName = id => (AG.THEMES.find(t => t.id === id) || { name: id }).name;
AG.src = [];          // toutes les sources de questions
const srcIds = new Set();

/* ---------- Aléatoire ---------- */
const R = AG.R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  sample(a, k) { return R.shuffle(a).slice(0, k); },
  /* 5 distracteurs distincts de la bonne réponse, pris dans l'ordre de préférence puis au hasard */
  wrongs(good, cands, k = 5) {
    const g = String(good), seen = new Set([g]), out = [];
    for (const c of cands) { const s = String(c); if (!seen.has(s)) { seen.add(s); out.push(s); } if (out.length >= k) break; }
    return out;
  },
};
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function addSrc(o) { let id = o.id, n = 2; while (srcIds.has(id)) id = o.id + '~' + n++; o.id = id; srcIds.add(id); AG.src.push(o); }

/* Questions écrites à la main : {q, a, w:[5 mauvaises], e, s?, k?:'exo'} */
AG.hand = function (th, list) {
  for (const it of list) {
    const k = it.k || 'cours';
    addSrc({ id: th + ':h:' + hash(it.q + (it.s ? JSON.stringify(it.s) : '')), th, k, make: () => ({ q: it.q, a: it.a, w: it.w, e: it.e, s: it.s, h: it.h }) });
  }
};

/* Banque clé → valeur : question directe (q) et éventuellement inverse (rq). Les distracteurs viennent du même groupe. */
AG.pool = function (th, p) {
  const items = p.items.map(x => ({ k: x[0], v: x[1], e: x[2] }));
  const k = p.k || 'cours';
  const T = (t, x) => typeof t === 'function' ? t(x) : t.replace('{k}', x);
  for (const it of items) {
    addSrc({ id: `${th}:p:${p.id}:${hash(it.k)}`, th, k, make: () => {
      const isNum = x => /^-?[\d\s,.]+$/.test(String(x)), n0 = isNum(it.v);
      const vals = R.shuffle(items.filter(o => o.v !== it.v).map(o => o.v).concat(p.extra || [])).sort((x, y) => (isNum(x) !== n0) - (isNum(y) !== n0));
      return { q: T(p.q, it.k), a: it.v, w: R.wrongs(it.v, vals), e: it.e || (p.e ? T(p.e, it.k) : `${it.k} : ${it.v}.`), s: p.s ? p.s(it) : null };
    } });
    if (p.rq) addSrc({ id: `${th}:p:${p.id}:r:${hash(it.k)}`, th, k, make: () => {
      const keys = R.shuffle(items.filter(o => o.v !== it.v).map(o => o.k));
      return { q: T(p.rq, it.v), a: it.k, w: R.wrongs(it.k, keys), e: it.e || `${it.k} : ${it.v}.`, s: null };
    } });
  }
};

const FWHY = new Map();   // affirmation fausse → raison
/* Questions enregistrées avant le changement de format (série en cours, questions ratées) :
   on retire l'ancienne liste non numérotée et on rattache chaque raison à sa réponse. */
AG.upgrade = function (q) {
  if (!q || q.upg) return q;
  const k = (q.e || '').indexOf('\n\nPourquoi les autres sont fausses :');
  if (k >= 0) q.e = q.e.slice(0, k);
  if (!q.why && q.opts) { const w = q.opts.filter((o, i) => i !== q.ok && FWHY.has(o)).map(o => [o, FWHY.get(o)]); if (w.length) q.why = w; }
  q.upg = 1; return q;
};

AG.TF = [];   // affirmations pour le mode « vrai ou faux en rafale »
/* Affirmations vraies / fausses : « laquelle est exacte ? » ou « laquelle est fausse ? » */
AG.facts = function (th, f) {
  const V = f.vrai, F = f.faux.map(x => Array.isArray(x) ? x : [x, '']);
  F.forEach(([t, why]) => { if (why) FWHY.set(t, why); });
  V.forEach(v => AG.TF.push({ th, s: (f.ctx ? f.ctx + ' ' : '') + v, v: true }));
  F.forEach(([t, why]) => AG.TF.push({ th, s: (f.ctx ? f.ctx + ' ' : '') + t, v: false, why }));
  const k = f.k || 'cours';
  V.forEach((v, i) => addSrc({ id: `${th}:f:${hash(v)}`, th, k, make: () => {
    const fs = R.sample(F, 5);
    // les raisons sont rattachées au texte de chaque réponse : l'interface les affiche avec la lettre, dans l'ordre des réponses
    return { q: (f.ctx ? f.ctx + '\n' : '') + 'Laquelle de ces affirmations est **exacte** ?', a: v, w: fs.map(x => x[0]),
      e: 'Exact : ' + v, why: fs.filter(x => x[1]).map(x => [x[0], x[1]]) };
  } }));
  F.forEach(([s, why]) => addSrc({ id: `${th}:f:${hash(s)}`, th, k, make: () => {
    return { q: (f.ctx ? f.ctx + '\n' : '') + 'Laquelle de ces affirmations est **fausse** ?', a: s, w: R.sample(V, 5), e: 'Fausse : ' + s + (why ? '\n' + why : '') };
  } }));
};

/* Générateur d'exercices : fn() renvoie {q, a, w, e, s}. w peut contenir plus de 5 candidats. */
AG.gen = function (th, id, fn, opt = {}) {
  addSrc({ id: `${th}:g:${id}`, th, k: opt.k || 'exo', gen: true, make: fn, h: opt.h, nt: opt.n || 1 });
};

/* Fiches de cours pour le bouton « Indice / cours » */
AG.FI = {};
AG.fiches = function (th, list) { (AG.FI[th] = AG.FI[th] || []).push(...list); };
// parenthèses de cours : complète la fiche de même titre (champ x), ou en crée une si m et c sont donnés
AG.cours = function (th, list) { list.forEach(o => { const f = (AG.FI[th] || []).find(f => f.t === o.t); if (f) f.x = o.x; else if (o.c) AG.fiches(th, [o]); else console.warn('fiche introuvable', th, o.t); }); };
const RX = {};
// un mot-clé alphabétique doit commencer un mot (« pli » ne doit pas trouver « applique ») ; les symboles sont cherchés tels quels
function hit(txt, m) {
  if (!/^[a-zà-ÿœ' ]+$/i.test(m)) return txt.includes(m);
  const r = RX[m] || (RX[m] = new RegExp('(^|[^a-zà-ÿœ0-9_])' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  return r.test(txt);
}
function bestFiche(th, txt, min = 1) {
  const L = AG.FI[th] || []; txt = txt.toLowerCase(); let best = null, bs = 0;
  for (const f of L) { let sc = 0; for (const m of f.m) if (hit(txt, m)) sc += m.length >= 3 ? 2 : 1; if (sc > bs) { bs = sc; best = f; } }
  return bs >= min ? best : null;
}
function fiche(th, txt) { const f = bestFiche(th, txt); return f ? { t: f.t, c: f.c } : null; }
/* Fiches pour l'indice, choisies sans regarder quelle réponse est la bonne :
   celle de l'énoncé, plus celles qu'évoquent les réponses, toutes sans limite de nombre.
   Si une réponse est isolée (seule avec ou seule sans fiche), on se limite à la fiche de l'énoncé. */
function fichesNeutres(th, base, opts) {
  const cnt = new Map(), add = f => { if (f) cnt.set(f, (cnt.get(f) || 0) + 1); };
  add(bestFiche(th, base));
  const per = opts.map(o => bestFiche(th, String(o), 2)), k = per.filter(Boolean).length;
  // une réponse isolée (seule avec une fiche, ou seule sans fiche) serait désignée par élimination :
  // dans ce cas on ne garde que la fiche de l'énoncé
  if (k >= 2 && k !== opts.length - 1) per.forEach(add);
  // contrôle final : les fiches retenues doivent concerner les six réponses, ou aucune (fiche de l'énoncé seule) ;
  // sinon la répartition entre réponses couvertes et non couvertes orienterait vers la bonne :
  // on propose alors toutes les fiches du chapitre, repliées, ce qui ne favorise aucune réponse
  const c = per.filter(f => f && cnt.has(f)).length;
  if ((c > 0 && c < opts.length) || !cnt.size) { const all = (AG.FI[th] || []).map(f => ({ t: f.t, c: f.c })); all.chapitre = true; return all; }
  return [...cnt.entries()].sort((x, y) => y[1] - x[1] || x[0].t.localeCompare(y[0].t)).map(([f]) => ({ t: f.t, c: f.c }));
}

/* ---------- Exercices à trous ----------
   {t: 'code' | 'text' | 'diag', q: consigne, b: corps avec des trous ⟪réponse§leurre§leurre⟫ (code, texte),
    d: L => svg (schéma, L(i) place le trou i), blanks: [[réponse, [leurres]]] (schéma), e: explication}
   Chaque trou devient une liste déroulante : la réponse, ses leurres, les réponses des autres trous et la réserve commune. */
AG.fill = function (th, list) {
  for (const it of list) {
    const key = it.b || (it.blanks ? it.blanks.map(x => x[0]).join() : JSON.stringify([it.lines, it.rows, it.pairs, it.acc, it.hyps, it.goal]));
    addSrc({ id: th + ':t:' + hash(it.q + key), th, k: 'exo', gen: !!(it.pairs && it.pairs.length > (it.n || 5)), nt: 10, fill: it });
  }
};
// variante aléatoire : fn() renvoie un exercice à trous au même format
AG.fillGen = function (th, id, fn, opt = {}) { addSrc({ id: th + ':tg:' + id, th, k: 'exo', gen: true, nt: opt.n || 20, h: opt.h, fill: { gen: fn } }); };
const BL = /⟪([^⟫]*)⟫/g;
function buildFill(src) {
  let it = src.fill;
  if (src.fill.gen) { it = null; for (let k = 0; k < 30 && !it; k++) it = src.fill.gen(); if (!it) return null; }
  const blanks = [], T = it.t;
  const hole = txt => String(txt).replace(BL, (m, inner) => { const [a, ...w] = inner.split('§'); blanks.push({ a, w }); return '⟦' + (blanks.length - 1) + '⟧'; });
  let F = { t: T }, plain = '';
  if (T === 'diag') {
    F.body = it.d(i => '⟦' + i + '⟧');
    it.blanks.forEach(([a, w]) => blanks.push({ a: String(a), w: (w || []).map(String) }));
  } else if (T === 'code' || T === 'text') {
    F.body = hole(it.b); plain = it.b;
  } else if (T === 'trace' || T === 'proof') {
    // tableau : en-tête + lignes, trous ⟪…⟫ dans les cases
    F.head = it.head; F.rows = it.rows.map(r => r.map(c => hole(c))); plain = JSON.stringify(it.rows);
  } else if (T === 'match') {
    // appariement : 5 couples tirés, chaque liste propose exactement les 5 définitions
    const ps = R.sample(it.pairs, Math.min(it.n || 5, it.pairs.length));
    F.head = it.head || ['Terme', 'Correspond à']; F.rows = ps.map(([k, v]) => { blanks.push({ a: String(v), w: [], closed: true }); return [k, '⟦' + (blanks.length - 1) + '⟧']; });
    plain = ps.flat().join(' ');
  } else if (T === 'order') {
    // lignes à remettre dans l'ordre : on part d'un mélange différent de l'ordre juste
    F.lines = it.lines.slice(); F.code = it.code !== false;
    // lignes interchangeables : même groupe ; sinon une ligne est identifiée par son texte
    F.gid = F.lines.map((l, i) => { const g = (it.sw || []).findIndex(G => G.includes(i)); return g >= 0 ? 'g' + g : 'L' + l; });
    let p; do { p = R.shuffle(F.lines.map((_, i) => i)); } while (F.lines.length > 1 && p.every((x, i) => F.gid[x] === F.gid[i]));
    F.start = p; plain = it.lines.join(' ');
  } else if (T === 'bug') {
    // la ligne fautive s'écrit ⟪version fausse§version corrigée⟫ (sur une partie de la ligne)
    const L = it.b.split('\n'); F.bug = L.findIndex(l => BL.test(l)); BL.lastIndex = 0;
    F.lines = L.map(l => l.replace(BL, (m, x) => x.split('§')[0])); F.fix = L[F.bug].replace(BL, (m, x) => x.split('§')[1]);
    plain = F.lines.join(' ');
  } else if (T === 'tree') {
    // arbre de preuve en déduction naturelle (js/nd.js) : hypothèses, but, preuve modèle
    F.hyps = it.hyps.slice(); F.goal = it.goal; F.model = it.model; plain = it.hyps.join(' ') + ' ' + it.goal + ' déduction naturelle';
  } else if (T === 'short') {
    F.acc = it.acc.map(String); F.ph = it.ph || ''; F.num = !!it.num; plain = it.acc.join(' ');
  }
  const all = blanks.map(b => b.a);
  blanks.forEach(b => {
    const cand = b.closed ? [] : [...new Set([...b.w, ...R.shuffle(all.filter(x => x !== b.a)), ...R.shuffle(it.pool || [])])].filter(x => x !== b.a);
    b.opts = b.closed ? R.shuffle([...new Set(all)]) : R.shuffle([b.a, ...cand.slice(0, 5)]);
  });
  if (blanks.length) F.blanks = blanks;
  const base = src.id.replace(/[:~]/g, ' ') + ' ' + it.q + ' ' + plain.replace(BL, ' ');
  const f = fiche(src.th, base + ' ' + all.join(' '));
  return { id: src.id, th: src.th, k: 'exo', gen: !!src.gen, q: it.q, s: null, e: it.e || '', es: null, h: it.h || '', why: null,
    fi: f, fis: f ? [f] : [], fisChap: false, fill: F, opts: ['Réponse juste', 'Réponse fausse'], ok: 0 };
}
// normalisation des réponses tapées : casse, espaces, signes typographiques
AG.norm = s => String(s ?? '').toLowerCase().normalize('NFC').replace(/[−–]/g, '-').replace(/→/g, '->').replace(/×/g, '*').replace(/[’`]/g, "'").replace(/\s+/g, '').replace(/^(-?\d+),(\d+)$/, '$1.$2');
AG.fillOk = function (q, sel) {
  const F = q.fill;
  if (sel == null) return false;
  if (F.t === 'order') return sel.every((x, i) => F.gid[x] === F.gid[i]);
  if (F.t === 'bug') return sel === F.bug;
  if (F.t === 'tree') return !!AG.ND && AG.ND.done(sel) && sel.g === AG.ND.norm(F.goal);
  if (F.t === 'short') return F.acc.some(a => AG.norm(a) === AG.norm(sel));
  return F.blanks.every((b, i) => sel[i] === b.a);
};

/* ---------- Matérialisation d'une question ---------- */
AG.build = function (src) {
  if (src.fill) { try { return buildFill(src); } catch (e) { console.error(src.id, e); return null; } }
  for (let t = 0; t < 25; t++) {
    let r;
    try { r = src.make(); } catch (e) { console.error(src.id, e); continue; }
    if (!r) continue;
    const a = String(r.a);
    const w = R.wrongs(a, r.w || []);
    if (w.length < 5) continue;
    const opts = R.shuffle([a, ...w]), base = src.id.replace(/[:~]/g, ' ') + ' ' + r.q;
    const fn = fichesNeutres(src.th, base, opts);
    return { id: src.id, th: src.th, k: src.k, gen: !!src.gen, q: r.q, s: r.s || null, e: r.e || '', es: r.es || null, h: r.h || src.h || '', why: r.why && r.why.length ? r.why : null,
      fi: fiche(src.th, base + ' ' + a), fis: fn, fisChap: !!fn.chapitre, opts, ok: opts.indexOf(a) };
  }
  console.warn('source inutilisable', src.id);
  return null;
};

/* ---------- Stockage local ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('ag.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ag.' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('ag.' + k); } catch (e) {} },
};
AG.LS = LS;
AG.stats = LS.get('stats', {});      // id -> [bons, faux, dernier(1/0)]
AG.thStats = LS.get('th', {});       // thème -> [bons, total]
AG.missed = LS.get('missed', {});    // id -> question complète (dernière fois ratée)

AG.record = function (q, good) {
  const s = AG.stats[q.id] || [0, 0, 0];
  if (good) s[0]++; else s[1]++;
  s[2] = good ? (s[2] > 0 ? s[2] + 1 : 1) : 0;
  AG.stats[q.id] = s;
  const t = AG.thStats[q.th] || [0, 0]; t[1]++; if (good) t[0]++; AG.thStats[q.th] = t;
  const key = q.id + (q.gen ? '#' + hash(q.q + JSON.stringify(q.s)) : '');
  if (good) delete AG.missed[key]; else AG.missed[key] = q;
  const ks = Object.keys(AG.missed); if (ks.length > 400) delete AG.missed[ks[0]];
  LS.set('stats', AG.stats); LS.set('th', AG.thStats); LS.set('missed', AG.missed);
};

/* ---------- Tirage d'une série ---------- */
// réussite lissée d'un chapitre (un chapitre jamais travaillé compte pour 50 %)
AG.rate = th => { const t = AG.thStats[th] || [0, 0]; return (t[0] + 1) / (t[1] + 2); };
AG.draw = function ({ n, themes, kind, weightStars, favorWrong, weak }) {
  const pool = AG.src.filter(s => themes.includes(s.th) && (kind === 'mix' || (kind === 'trous' ? !!s.fill : s.k === kind)));
  if (!pool.length) return [];
  const byTh = {};
  for (const s of pool) (byTh[s.th] = byTh[s.th] || []).push(s);
  const ths = Object.keys(byTh);
  // poids d'un chapitre : ses étoiles, multipliées (option « points faibles ») par 1 + 3 × taux d'échec
  const wt = th => (weightStars ? [1, 1, 2, 5][AG.THEMES.find(t => t.id === th)?.stars || 1] : 1) * (weak ? 1 + 3 * (1 - AG.rate(th)) : 1);
  const tot = ths.reduce((a, t) => a + wt(t), 0);
  // quotas par chapitre (plus forts restes)
  const raw = ths.map(t => ({ t, x: n * wt(t) / tot }));
  raw.forEach(r => r.q = Math.floor(r.x));
  let rest = n - raw.reduce((a, r) => a + r.q, 0);
  R.shuffle(raw).sort((a, b) => (b.x - b.q) - (a.x - a.q)).forEach(r => { if (rest > 0) { r.q++; rest--; } });
  const w = s => {
    if (s.gen) return 2.5;
    if (s.fill && !favorWrong) return 1.6;
    if (!favorWrong) return 1;
    const st = AG.stats[s.id];
    if (!st) return 1.3;
    if (st[2] === 0) return 4;
    if (st[2] >= 2) return .3;
    return .8;
  };
  const out = [], seen = new Set();
  const take = (list, k) => {
    const cands = list.map(s => ({ s, w: w(s), used: 0 })), got = [];
    for (let i = 0; i < k; i++) {
      const tw = cands.reduce((a, c) => a + c.w, 0);
      if (tw <= 0) break;
      let x = Math.random() * tw, c = cands[0];
      for (const cc of cands) { x -= cc.w; if (x <= 0) { c = cc; break; } }
      const q = AG.build(c.s);
      const key = q && q.q + JSON.stringify(q.s) + q.opts[q.ok] + (q.fill ? q.fill.body : '');
      if (q && !seen.has(key)) { seen.add(key); got.push(q); } else if (c.s.gen && c.used < 6) i--;
      c.used++;
      if (!c.s.gen || c.used >= 3) c.w = 0; else c.w /= 2;
    }
    return got;
  };
  for (const r of raw) {
    const all = byTh[r.t];
    if (kind !== 'mix') { out.push(...take(all, r.q)); continue; }
    const ex = all.filter(s => s.k === 'exo'), co = all.filter(s => s.k !== 'exo');
    const ne = Math.min(Math.round(r.q * .4), ex.filter(s => !s.gen).length + 3 * ex.filter(s => s.gen).length);
    const a = take(ex, ne), b = take(co, r.q - a.length);
    out.push(...a, ...b);
    if (a.length + b.length < r.q) out.push(...take(ex, r.q - a.length - b.length));
  }
  if (out.length < n) { const used = new Set(out.map(q => q.id)); out.push(...take(pool.filter(s => s.gen || !used.has(s.id)), n - out.length)); }
  return R.shuffle(out);
};

AG.count = function () {
  const c = {};
  for (const s of AG.src) { const o = c[s.th] = c[s.th] || { cours: 0, exo: 0, gen: 0, tpl: 0, fill: 0 }; if (s.fill) o.fill++; if (s.gen) { o.gen++; o.tpl += s.nt; } else o[s.k]++; }
  return c;
};
}
