/* Gamification : XP et niveaux, combo de bonnes réponses, succès et jours de révision consécutifs. */
{
const AG = window.AG, LS = AG.LS, esc = AG.esc, $ = id => document.getElementById(id);
const G0 = { xp: 0, n: 0, ok: 0, okExo: 0, combo: 0, best: 0, clean: 0, days: [], badges: {}, chap: {}, series: 0, sound: false, boss: {}, outfit: null, coins: 0, inv: {}, cards: {}, quests: null, survBest: 0, rogueBest: 0, mini: {} };
const st = Object.assign(JSON.parse(JSON.stringify(G0)), LS.get('game', {}));
st.boss = st.boss || {}; st.inv = st.inv || {}; st.cards = st.cards || {}; st.mini = st.mini || {}; st.coins = st.coins || 0;
const save = () => LS.set('game', st);
const nBoss = () => Object.values(st.boss).filter(b => b.won).length;
if (AG.avatar) AG.avatar.outfit = st.outfit;

/* ---------- niveaux ---------- */
const need = L => 75 * (L - 1) * L;                        // XP totale pour atteindre le niveau L
const level = (xp = st.xp) => { let L = 1; while (need(L + 1) <= xp) L++; return L; };
const RANKS = [[1, 'Stagiaire du λ-calcul'], [3, 'Apprenti récursif'], [5, 'Chasseur de pointeurs'], [8, 'Dompteur d\'automates'], [11, 'Architecte de tas'], [15, 'Maître des réductions'], [20, 'Voyant de Turing'], [26, 'Agrégé légendaire']];
const rank = L => RANKS.filter(r => r[0] <= L).pop()[1];
// passage à une nouvelle forme d'avatar : flash, gros plan animé, tremblement
function transform(fi) {
  const A = AG.avatar, box = document.createElement('div');
  box.className = 'tfo';
  box.innerHTML = `${A.tag(fi, { scale: 6 }, 1)}<b>TRANSFORMATION !</b><span>${esc(A.FORMS[fi].name)}</span>`;
  document.body.appendChild(box); A.paint(box);
  FX.confetti(140); document.body.classList.add('shake', 'hard');
  beep([[196, .1], [262, .1], [330, .1], [392, .1], [523, .1], [659, .1], [784, .3]]);
  setTimeout(() => document.body.classList.remove('shake', 'hard'), 600);
  setTimeout(() => box.remove(), 3200);
  toast(`Nouvelle forme : <b>${esc(A.FORMS[fi].name)}</b>`, 'badge');
}
// combo : ×1,5 dès 3, ×2 dès 5 ; à partir de 10 c'est la fièvre, qui double encore (×4)
const FEVER = 10;
const mult = c => c >= FEVER ? 4 : c >= 5 ? 2 : c >= 3 ? 1.5 : 1;
const fever = () => st.combo >= FEVER;
function feverFx(on, silent) {
  const h = document.documentElement, was = h.classList.contains('fever');
  h.classList.toggle('fever', on);
  if (silent || on === was) return;
  if (on) { FX.banner('FIÈVRE !', 'XP ×4 jusqu\'à la prochaine erreur'); beep([[392, .06], [523, .06], [659, .06], [784, .06], [1047, .06], [1319, .2]]); FX.fireworks(5); }
  else toast('Fièvre terminée. Un combo de 10 la relance.', '');
}

/* ---------- jours consécutifs (date locale) ---------- */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function streak() {
  const set = new Set(st.days), d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);    // la série tient encore si on a révisé hier
  let n = 0; while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- succès ---------- */
const BADGES = [
  ['premiere', 'Insérer une pièce', 'Terminer une première série', () => st.series >= 1],
  ['combo10', 'Combo ×10', '10 bonnes réponses d\'affilée', () => st.best >= 10],
  ['combo25', 'Combo infernal', '25 bonnes réponses d\'affilée', () => st.best >= 25],
  ['sans-indice', 'Sans filet', '15 bonnes réponses d\'affilée sans ouvrir l\'indice', () => st.clean >= 15],
  ['parfait', 'Score parfait', '100 % sur une série d\'au moins 20 questions', s => s && s.n >= 20 && s.ok === s.n],
  ['examen', 'Admissible', 'Au moins 80 % en mode examen sur 100 questions', s => s && s.mode === 'exam' && s.n >= 100 && s.ok >= .8 * s.n],
  ['jours3', 'Trois jours de suite', 'Réviser 3 jours consécutifs', () => streak() >= 3],
  ['jours7', 'Semaine complète', 'Réviser 7 jours consécutifs', () => streak() >= 7],
  ['cent', 'Cent', '100 bonnes réponses', () => st.ok >= 100],
  ['mille', 'Mille', '1 000 bonnes réponses', () => st.ok >= 1000],
  ['exos', 'Mains dans le cambouis', '200 exercices réussis', () => st.okExo >= 200],
  ['tour', 'Tour du programme', 'Au moins une bonne réponse dans chacun des 13 chapitres', () => AG.THEMES.every(t => st.chap[t.id])],
  ['niv10', 'Niveau 10', 'Atteindre le niveau 10', () => level() >= 10],
  ['niv20', 'Grand voyant', 'Atteindre le niveau 20', () => level() >= 20],
  ['boss1', 'Exorciste', 'Vaincre un premier boss de chapitre', () => nBoss() >= 1],
  ['boss5', 'Chasseur de démons', 'Vaincre 5 boss de chapitre', () => nBoss() >= 5],
  ['boss13', 'Panthéon', 'Vaincre les 13 boss de chapitre', () => nBoss() >= 13],
];
function unlock(s) {
  const got = [];
  for (const [id, name, , test] of BADGES) if (!st.badges[id] && test(s)) { st.badges[id] = Date.now(); got.push(name); }
  return got;
}

/* ---------- son 8 bits (désactivé par défaut) ---------- */
let ac = null;
function beep(notes) {
  if (!st.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    let t = ac.currentTime;
    for (const [f, d] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .8; }
  } catch (e) { /* pas de son disponible */ }
}

/* ---------- messages éphémères ---------- */
function toast(html, kind = '') {
  const box = $('toasts'); if (!box) return;
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = html; box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3200);
}


/* ---------- effets : confettis et feux d'artifice en pixels, tremblement, bannière ---------- */
const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAL = ['#f254ab', '#39d5ef', '#efc63e', '#46e4b1', '#f08946', '#b387f6', '#ffffff'];
const PX = 3;                               // un pixel du canvas = 3 pixels d'écran
let parts = [], raf = 0;
function canvas() {
  const c = $('fx'); if (!c) return null;
  const w = Math.ceil(innerWidth / PX), h = Math.ceil(innerHeight / PX);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return c;
}
function loop() {
  const c = canvas(); if (!c) return;
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    if (p.rocket) { p.y += p.vy; p.vy += .04; if (p.vy >= -.3) { p.life = 0; burstAt(p.x, p.y, 34, 2.4); continue; } }
    else { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .985; if (p.sway) p.x += Math.sin((p.t += .15)) * .35; }
    p.life--;
    g.globalAlpha = Math.min(1, p.life / 20); g.fillStyle = p.c;
    g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
  }
  g.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(loop) : 0;
  if (!parts.length) g.clearRect(0, 0, c.width, c.height);
}
const run = () => { if (!raf) raf = requestAnimationFrame(loop); };
function burstAt(x, y, n, sp) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 2 * Math.PI, v = sp * (.4 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .4, g: .05, life: 45 + Math.random() * 30, c: PAL[i % PAL.length], s: Math.random() < .3 ? 2 : 1 }); }
}
const FX = {
  burst(el, n = 18) {
    if (calm() || !canvas()) return;
    const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    burstAt((r.left + r.width / 2) / PX, (r.top + r.height / 2) / PX, n, 1.6); run();
  },
  confetti(n = 90) {
    const c = canvas(); if (calm() || !c) return;
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * c.width, y: -Math.random() * 40, vx: (Math.random() - .5) * .6, vy: .3 + Math.random() * .6, g: .008, sway: true, t: Math.random() * 6, life: 160 + Math.random() * 80, c: PAL[i % PAL.length], s: Math.random() < .5 ? 2 : 1 });
    run();
  },
  fireworks(n = 4) {
    const c = canvas(); if (calm() || !c) return;
    for (let i = 0; i < n; i++) setTimeout(() => { parts.push({ rocket: true, x: c.width * (.15 + .7 * Math.random()), y: c.height, vy: -(c.height / 55) - Math.random() * 1.2, life: 400, c: '#fff', s: 1 }); run(); }, i * 260);
  },
  shake(big) {
    if (calm()) return;
    const el = document.querySelector('#v-quiz .card') || document.body;
    el.classList.remove('shake', 'hard'); void el.offsetWidth; el.classList.add('shake'); if (big) el.classList.add('hard');
    setTimeout(() => el.classList.remove('shake', 'hard'), 700);
  },
  banner(txt, sub) {
    const b = $('banner'); if (!b) return;
    b.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : '');
    b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
    // sans animation, la bannière resterait affichée : on la retire après un court instant
    clearTimeout(b._t); if (calm()) b._t = setTimeout(() => b.classList.remove('go'), 1600);
  },
};
// paliers de combo : 3, 5, 10, puis tous les 5
const milestone = c => c === 3 || c === 5 || (c >= 10 && c % 5 === 0);
function celebrate(c, mul) {
  if (c >= 10) { FX.fireworks(c >= 20 ? 7 : 4); FX.confetti(140); FX.shake(true); }
  else if (c >= 5) { FX.confetti(110); FX.shake(true); }
  else { FX.confetti(60); FX.shake(false); }
  FX.banner(`COMBO ×${c}`, mul > 1 ? `XP ×${String(mul).replace('.', ',')}` : '');
}

/* ---------- mode jour / nuit ---------- */
function themeNow() { return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
const ICON = {
  dark: '<svg viewBox="0 0 8 8" width="14" height="14" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0h3v1h1v1h-2v1h-1v2h1v1h2v1h-1v1h-3v-1h-1v-1h-1v-4h1v-1h1z" fill="#efc63e"/></svg>',
  light: '<svg viewBox="0 0 8 8" width="14" height="14" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h2v1h-2zM3 7h2v1h-2zM0 3h1v2h-1zM7 3h1v2h-1zM2 2h4v4h-4z" fill="#efc63e"/></svg>',
};
function themeBtn() {
  const b = $('themeBtn'); if (!b) return;
  const t = themeNow();
  b.innerHTML = t === 'dark' ? `${ICON.light}Mode jour` : `${ICON.dark}Mode nuit`;
  b.onclick = () => { const n = themeNow() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; LS.set('theme', n); themeBtn(); };
}
themeBtn();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', themeBtn);

/* ---------- quêtes du jour ---------- */
// tirage déterministe à partir de la date : les trois quêtes sont les mêmes toute la journée
function seeded(seed) { let x = seed >>> 0 || 1; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; }
const QPOOL = [
  ['th', 8, th => `Réponds juste à 8 questions de ${AG.thName(th)}`],
  ['combo', 8, () => 'Atteins un combo de 8'],
  ['fill', 4, () => 'Réussis 4 exercices interactifs'],
  ['perfect', 5, () => 'Décroche 5 bonus « Parfait » de vitesse'],
  ['exo', 10, () => 'Réussis 10 exercices'],
  ['series', 1, () => 'Termine une série d\'au moins 20 questions avec 75 % ou plus'],
  ['tf', 15, () => 'Marque au moins 15 points en vrai ou faux'],
  ['mini', 2, () => 'Joue à 2 mini-jeux'],
  ['tm', 1, () => 'Gagne une étoile au Labo de Turing'],
  ['red', 1, () => 'Gagne une étoile à l\'Atelier des réductions'],
  ['star3', 10, () => 'Réponds juste à 10 questions de chapitres ★★★'],
  ['bossdmg', 100, () => 'Inflige 100 points de dégâts à des boss'],
];
function quests() {
  const day = dayKey();
  if (!st.quests || st.quests.day !== day || st.quests.list.some(x => !QPOOL.find(p => p[0] === x.id))) {
    const rnd = seeded(+day.replace(/-/g, '')), pool = QPOOL.slice(), list = [];
    while (list.length < 3) { const [id, goal] = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; list.push({ id, goal, n: 0, th: id === 'th' ? AG.THEMES[Math.floor(rnd() * AG.THEMES.length)].id : null, done: false }); }
    st.quests = { day, list, bonus: false }; save();
  }
  return st.quests;
}
const qText = x => QPOOL.find(p => p[0] === x.id)[2](x.th);
// progression : 'max' garde la meilleure valeur (combo, score), sinon on additionne
function quest(id, v = 1, o = {}) {
  const Q = quests(); let changed = false;
  for (const x of Q.list) {
    if (x.done || x.id !== id || (x.th && o.th !== x.th)) continue;
    x.n = o.max ? Math.max(x.n, v) : x.n + v; changed = true;
    if (x.n >= x.goal) { x.n = x.goal; x.done = true; st.xp += 60; st.coins += 15; toast(`Quête accomplie : <b>${esc(qText(x))}</b> · +60 XP`, 'badge'); beep([[784, .08], [988, .08], [1175, .15]]); }
  }
  if (!Q.bonus && Q.list.every(x => x.done)) { Q.bonus = true; st.xp += 100; st.coins += 40; FX.banner('QUÊTES DU JOUR', 'toutes accomplies · +100 XP'); FX.confetti(120); }
  if (changed) save();
}

/* ---------- collection de cartes : une par fiche de cours ---------- */
// une carte se débloque après 3 bonnes réponses à des questions liées à sa fiche, puis passe argent (10) et or (25)
const CARD_TIERS = [[3, 'bronze'], [10, 'argent'], [25, 'or']];
const RARITY = ['', 'Commune', 'Rare', 'Épique'];
const cardKey = (th, t) => th + '|' + t;
const cardTier = n => CARD_TIERS.filter(t => n >= t[0]).length;   // 0 = verrouillée
function cardHit(q) {
  if (!q.fi || !q.fi.t) return;
  const k = cardKey(q.th, q.fi.t), n0 = st.cards[k] || 0, n1 = n0 + 1;
  st.cards[k] = n1;
  const t0 = cardTier(n0), t1 = cardTier(n1);
  if (t1 > t0) {
    const stars = (AG.THEMES.find(x => x.id === q.th) || { stars: 1 }).stars;
    toast(t0 === 0 ? `Nouvelle carte (${RARITY[stars]}) : <b>${esc(q.fi.t)}</b>` : `Carte <b>${esc(q.fi.t)}</b> passée en ${CARD_TIERS[t1 - 1][1]}`, 'badge');
    beep([[523, .06], [784, .06], [1047, .12]]);
  }
}
// emblème pixel art : motif symétrique 7 × 9 tiré à partir du titre, aux couleurs du chapitre
const CHAPCOL = { ocaml: '#f08946', c: '#39d5ef', python: '#efc63e', algo: '#46e4b1', reseau: '#799df4', systeme: '#b387f6', ia: '#f254ab', compil: '#f37070', archi: '#98d562', logique: '#f795da', calc: '#f4ca79', bdd: '#70d9f3', genie: '#beaaf9' };
function emblem(th, t, locked) {
  let h = 2166136261; for (const ch of th + t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = seeded(h), col = locked ? '#4c3e66' : (CHAPCOL[th] || '#f254ab'), col2 = locked ? '#392d54' : '#ffffff';
  let r = '';
  for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) {
    const v = rnd(); if (v < .45) continue;
    const c = v > .9 ? col2 : col;
    r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`; if (x < 3) r += `<rect x="${6 - x}" y="${y}" width="1" height="1" fill="${c}"/>`;
  }
  return `<svg viewBox="-1 -1 9 11" width="63" height="77" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function cardsHTML() {
  const all = []; AG.THEMES.forEach(T => (AG.FI[T.id] || []).forEach(f => all.push({ th: T.id, t: f.t, c: f.c, stars: T.stars })));
  const got = all.filter(x => cardTier(st.cards[cardKey(x.th, x.t)] || 0) > 0).length;
  return `<p class="mute">${got} carte${got > 1 ? 's' : ''} sur ${all.length}. Une carte se débloque après 3 bonnes réponses sur sa notion, passe en argent à 10 et en or à 25. Sa rareté suit les étoiles du chapitre. Touche une carte débloquée pour relire sa fiche.</p>
    ${AG.THEMES.map(T => { const L = all.filter(x => x.th === T.id); if (!L.length) return ''; const g = L.filter(x => cardTier(st.cards[cardKey(x.th, x.t)] || 0) > 0).length;
      return `<details class="cchap"><summary><b>${esc(T.name)}</b> <span class="mute">${g} / ${L.length} · ${RARITY[T.stars]}</span></summary><div class="cards">${L.map(x => {
      const n = st.cards[cardKey(x.th, x.t)] || 0, tier = cardTier(n), nx = CARD_TIERS[tier];
      return `<details class="pcard r${x.stars} t${tier} ${tier ? '' : 'lock'}"><summary>${emblem(x.th, x.t, !tier)}<b>${tier ? esc(x.t) : '???'}</b><small>${esc(AG.thName(x.th))} · ${RARITY[x.stars]}</small><small>${tier ? CARD_TIERS[tier - 1][1] : 'verrouillée'}${nx ? ` · ${n} / ${nx[0]}` : ''}</small></summary>${tier ? `<div class="pcbody"><b>${esc(x.t)}</b><div>${AG.fmt(x.c)}</div></div>` : ''}</details>`;
    }).join('')}</div></details>`; }).join('')}`;
}

/* ---------- objets du mode Survie (achetés avec les pièces) ---------- */
const ITEMS = {
  bouclier: { name: 'Bouclier', price: 40, desc: 'Absorbe la prochaine vie perdue.' },
  sablier: { name: 'Sablier', price: 25, desc: 'Ajoute 45 secondes au chrono de la question en cours.' },
  coeur: { name: 'Cœur', price: 60, desc: 'Rend une vie (5 au maximum).' },
};

/* ---------- API utilisée par l'interface ---------- */
AG.game = {
  // une réponse donnée ; silent en mode examen : rien n'est montré avant la fin
  answer(q, good, hint, silent, spd = 1) {
    const L0 = level(), t = AG.THEMES.find(x => x.id === q.th), today = dayKey();
    if (!st.days.includes(today)) { st.days.push(today); st.days = st.days.slice(-400); }
    st.n++;
    let gain = 0;
    if (good) {
      st.ok++; st.combo++; st.best = Math.max(st.best, st.combo); st.chap[q.th] = 1;
      st.clean = hint ? 0 : st.clean + 1;
      if (q.k === 'exo') st.okExo++;
      gain = Math.round((10 * (t ? t.stars : 1) + (q.k === 'exo' ? 5 : 0)) * mult(st.combo) * (hint ? .5 : 1) * spd);
      st.xp += gain; st.coins++;
      cardHit(q);
      quest('th', 1, { th: q.th }); if (t && t.stars === 3) quest('star3'); quest('combo', st.combo, { max: true });
      if (q.k === 'exo') quest('exo'); if (q.fill) quest('fill'); if (spd >= 1.5) quest('perfect');
    } else { st.combo = 0; st.clean = 0; }
    feverFx(fever(), silent);
    const L1 = level(), badges = unlock(null);
    save();
    if (!silent) {
      if (good) beep(st.combo >= 5 ? [[660, .07], [880, .07], [1320, .12]] : [[660, .07], [990, .1]]); else beep([[220, .12], [160, .18]]);
      if (good) { FX.burst(document.querySelector('.opt.sel'), 14 + Math.min(st.combo, 10) * 3); if (milestone(st.combo) && !(AG.avatar && AG.avatar.formOf(L1) > AG.avatar.formOf(L0))) celebrate(st.combo, mult(st.combo)); }
      if (L1 > L0) {
        const A = AG.avatar, f0 = A ? A.formOf(L0) : 0, f1 = A ? A.formOf(L1) : 0;
        toast(`<b>Niveau ${L1}</b> · ${esc(rank(L1))}`, 'lvl'); beep([[523, .08], [659, .08], [784, .08], [1047, .2]]); FX.fireworks(5);
        if (f1 > f0) transform(f1);
        else if (!milestone(st.combo)) FX.banner(`NIVEAU ${L1}`, rank(L1));
      }
      badges.forEach(b => toast(`Succès débloqué : <b>${esc(b)}</b>`, 'badge'));
      this.hud();
    }
    return { gain, combo: st.combo, mult: mult(st.combo) };
  },
  startSeries() { st.combo = 0; save(); feverFx(false, true); this.hud(); },
  // vrai ou faux en rafale : 3 XP par point, record conservé
  rush(score) {
    const L0 = level(), gain = Math.max(0, score) * 3, prev = st.tfBest || 0;
    quest('tf', score, { max: true }); st.coins += Math.max(0, score >> 1);
    st.xp += gain; st.tfBest = Math.max(prev, score);
    const today = dayKey(); if (!st.days.includes(today)) { st.days.push(today); st.days = st.days.slice(-400); }
    const L1 = level(); save();
    if (score > prev && score > 0) { FX.fireworks(3); beep([[660, .07], [880, .07], [1320, .12]]); }
    if (L1 > L0) {
      const A = AG.avatar, f0 = A ? A.formOf(L0) : 0, f1 = A ? A.formOf(L1) : 0;
      toast(`<b>Niveau ${L1}</b> · ${esc(rank(L1))}`, 'lvl'); FX.fireworks(5);
      if (f1 > f0) transform(f1); else FX.banner(`NIVEAU ${L1}`, rank(L1));
    }
    this.hud();
    return { gain, best: st.tfBest, record: score > prev && score > 0 };
  },
  tfBest: () => st.tfBest || 0,
  sound(on) { if (on !== undefined) { st.sound = !!on; save(); this.hud(); } return st.sound; },
  // fin de série : résumé pour l'écran de résultats
  endSeries(s) {
    st.series++;
    if (s && !s.boss && s.n >= 20 && s.ok / s.n >= .75) quest('series');
    const badges = unlock(s); save();
    if (s && !s.boss && s.n >= 10 && s.ok / s.n >= .8) { FX.fireworks(6); FX.confetti(120); FX.banner(s.ok === s.n ? 'SCORE PARFAIT' : 'BIEN JOUÉ', `${s.ok} / ${s.n}`); }
    badges.forEach(b => toast(`Succès débloqué : <b>${esc(b)}</b>`, 'badge'));
    this.hud();
    return badges;
  },
  combo: () => st.combo, mult: () => mult(st.combo), fx: FX, fever, beep, toast,
  /* ---------- pièces, objets, quêtes, cartes, records des modes arcade ---------- */
  coins: () => st.coins,
  addCoins(n) { st.coins += n; save(); this.hud(); },
  ITEMS, inv: id => st.inv[id] || 0,
  buy(id) { const it = ITEMS[id]; if (!it || st.coins < it.price) return false; st.coins -= it.price; st.inv[id] = (st.inv[id] || 0) + 1; save(); this.hud(); beep([[988, .05], [1319, .1]]); return true; },
  use(id) { if (!st.inv[id]) return false; st.inv[id]--; save(); return true; },
  quest, quests: () => quests().list.map(x => ({ ...x, text: qText(x) })), questsBonus: () => quests().bonus,
  cardsHTML, cardCount() { let n = 0; AG.THEMES.forEach(T => (AG.FI[T.id] || []).forEach(f => { if (cardTier(st.cards[cardKey(T.id, f.t)] || 0)) n++; })); return n; },
  // fin d'une partie arcade : XP, pièces, record, quête
  arcade(kind, score, o = {}) {
    const L0 = level(); let rec = false, gain = 0;
    if (kind === 'surv') { rec = score > st.survBest; st.survBest = Math.max(st.survBest, score); quest('surv', score, { max: true }); }
    else if (kind === 'rogue') { rec = score > st.rogueBest; st.rogueBest = Math.max(st.rogueBest, score); quest('rogue', score, { max: true }); }
    else { const m = st.mini[kind] = st.mini[kind] || { best: 0, n: 0 }; m.n++; rec = score > m.best; m.best = Math.max(m.best, score); gain = Math.max(0, Math.round(score * (o.xp || 2))); st.xp += gain; st.coins += Math.max(0, Math.round(score / 4)); quest('mini'); }
    const L1 = level(); save();
    if (rec && score > 0) { FX.fireworks(4); FX.banner('NOUVEAU RECORD', String(score)); beep([[660, .07], [880, .07], [1320, .12]]); }
    if (L1 > L0) { toast(`<b>Niveau ${L1}</b> · ${esc(rank(L1))}`, 'lvl'); const A = AG.avatar; if (A && A.formOf(L1) > A.formOf(L0)) transform(A.formOf(L1)); }
    this.hud();
    return { rec, gain, best: kind === 'surv' ? st.survBest : kind === 'rogue' ? st.rogueBest : st.mini[kind].best };
  },
  // récompense hors partie (Labo de Turing) : XP et pièces, avec passage de niveau éventuel
  reward(xp, coins, q) {
    const L0 = level(); st.xp += xp; st.coins += coins; if (q) quest(q);
    const L1 = level(); save();
    if (L1 > L0) { toast(`<b>Niveau ${L1}</b> · ${esc(rank(L1))}`, 'lvl'); const A = AG.avatar; if (A && A.formOf(L1) > A.formOf(L0)) transform(A.formOf(L1)); }
    this.hud();
  },
  summary() { let all = 0; AG.THEMES.forEach(T => all += (AG.FI[T.id] || []).length); return { L: level(), xp: st.xp, streak: streak(), coins: st.coins, best: st.best, cards: this.cardCount(), cardsAll: all }; },
  best: kind => kind === 'surv' ? st.survBest : kind === 'rogue' ? st.rogueBest : (st.mini[kind] || { best: 0 }).best,
  /* ---------- boss de chapitre ---------- */
  level: () => level(),
  boss: th => st.boss[th] || null,
  bossCount: nBoss,
  bossDmg(n) { quest('bossdmg', n); },
  bossHit(good) { if (good) beep([[880, .05], [440, .08]]); else beep([[140, .15], [90, .2]]); },
  // fin d'un combat : enregistre le résultat, débloque la tenue du chapitre (et la couronne quand les 13 sont battus)
  bossEnd(th, won, pct) {
    const b = st.boss[th] = st.boss[th] || { won: false, tries: 0, best: 0 };
    const first = won && !b.won;
    b.tries++; b.bp = Math.max(b.bp || 0, pct); if (won) b.won = true;
    const out = [];
    if (first) { out.push(th); if (nBoss() === AG.THEMES.length) out.push('couronne'); }
    const badges = unlock(null); save();
    const A = AG.avatar, name = A && A.DEMONS[th] ? A.DEMONS[th][0] : 'le boss';
    if (won) { FX.fireworks(8); FX.confetti(160); FX.banner('BOSS VAINCU', name); beep([[523, .1], [659, .1], [784, .1], [1047, .1], [1319, .3]]); }
    else { document.body.classList.add('shake', 'hard'); setTimeout(() => document.body.classList.remove('shake', 'hard'), 600); FX.banner('DÉFAITE', `${name} t'attend pour la revanche`); beep([[330, .15], [262, .15], [196, .3]]); }
    out.forEach(o => toast(`Nouvelle tenue : <b>${esc(A.OUTFITS[o].name)}</b>`, 'badge'));
    badges.forEach(b2 => toast(`Succès débloqué : <b>${esc(b2)}</b>`, 'badge'));
    this.hud();
    return { first, outfits: out };
  },
  outfits() { const A = AG.avatar; return A ? Object.keys(A.OUTFITS).filter(o => o === 'couronne' ? nBoss() === AG.THEMES.length : st.boss[o] && st.boss[o].won) : []; },
  setOutfit(o) { st.outfit = o; if (AG.avatar) { AG.avatar.outfit = o; document.querySelectorAll('canvas.ava').forEach(c => c.removeAttribute('data-done')); } save(); },
  outfit: () => st.outfit,
  hud() {
    const L = level(), lo = need(L), hi = need(L + 1), p = Math.round(100 * (st.xp - lo) / (hi - lo)), s = streak();
    const h = $('hud'); if (!h) return;
    const A = AG.avatar, f0 = A ? A.formOf(L) : 0, fv = fever() && document.body.dataset.view === 'quiz' && !document.documentElement.classList.contains('calm'), fi = A && fv ? Math.min(f0 + 1, A.FORMS.length - 1) : f0, pw = fv ? 2 : st.combo >= 3 ? 1 : undefined;
    h.innerHTML = `${A ? A.tag(fi, { crop: A.HUD, scale: 2, power: pw }, 1) : ''}<span class="lv">NIV ${L}</span><span class="rk">${esc(rank(L))}</span>
      <span class="xpb" title="${st.xp - lo} / ${hi - lo} XP"><i style="width:${p}%"></i></span><span class="xpn">${st.xp} XP</span>
      <span class="streak" title="Jours de révision consécutifs"><svg viewBox="0 0 16 20" width="13" height="16" aria-hidden="true"><path d="M8 0C9 5 14 7 14 13a6 6 0 0 1-12 0c0-3 2-5 3-6 0 3 1 4 2 4C7 7 6 4 8 0z" fill="currentColor"/></svg>${s} j</span>
      <button id="snd" class="snd" aria-pressed="${st.sound}" title="Sons 8 bits">${st.sound ? 'Son : oui' : 'Son : non'}</button>`;
    const ha = $('homeava');
    if (A && ha) {
      const nx = A.FORMS[f0 + 1];
      ha.innerHTML = `${A.tag(f0, { scale: 4 }, 1)}<div><p class="rank">${esc(rank(L))}</p><p class="fname">Niveau ${L} · <b>${esc(A.FORMS[f0].name)}</b></p>
        <p class="mute">${nx ? `Prochaine transformation au niveau ${nx.L}, encore ${need(nx.L) - st.xp} XP.` : 'Forme ultime atteinte.'}</p></div>`;
      A.paint(ha);
    }
    if (A) A.paint(h);
    $('snd').onclick = () => { st.sound = !st.sound; save(); this.hud(); beep([[880, .08]]); };
  },
  profile() {
    const L = level(), s = streak();
    const cells = [[L, 'niveau'], [st.xp, 'XP au total'], [s, s > 1 ? 'jours de suite' : 'jour de suite'], [st.best, 'meilleur combo'], [st.ok, 'bonnes réponses'], [Object.keys(st.badges).length + ' / ' + BADGES.length, 'succès']];
    const A = AG.avatar, fi = A ? A.formOf(L) : 0, nx = A && A.FORMS[fi + 1];
    const ava = A ? `<div class="avabox">${A.tag(fi, { scale: 5 }, 1)}<div><p class="rank">${esc(rank(L))}</p>
        <p class="fname">Forme ${fi + 1} / ${A.FORMS.length} : <b>${esc(A.FORMS[fi].name)}</b></p>
        <p class="mute">${nx ? `Prochaine transformation au niveau ${nx.L} (encore ${need(nx.L) - st.xp} XP).` : 'Toutes les formes sont débloquées.'}</p></div></div>
      <div class="forms">${A.FORMS.map((f, j) => `<div class="${j <= fi ? 'on' : ''}">${A.tag(j, { scale: 2, power: 0, locked: j > fi }, 0, j > fi ? 'Forme verrouillée' : f.name)}<span>${j <= fi ? esc(f.name) : '???'}</span><small>niv. ${f.L}</small></div>`).join('')}</div>` : '';
    const have = this.outfits();
    const ward = A ? `<h3 style="margin-top:16px">Garde-robe</h3><p class="mute">Chaque boss de chapitre vaincu débloque une tenue. Clique sur une tenue débloquée pour la porter.</p>
      <div class="forms wardrobe">${[null, ...Object.keys(A.OUTFITS)].map(o => {
        const ok = o === null || have.includes(o), on = (st.outfit || null) === o;
        const lab = o === null ? 'Tenue de base' : A.OUTFITS[o].name, how = o === null ? '' : o === 'couronne' ? 'les 13 boss' : 'boss ' + AG.thName(o);
        return `<button class="${ok ? 'on' : ''} ${on ? 'worn' : ''}" data-outfit="${o || ''}" ${ok ? '' : 'disabled'}>${A.tag(fi, { scale: 2, power: 0, outfit: o, locked: !ok }, 0, ok ? lab : 'Tenue verrouillée')}<span>${ok ? esc(lab) : '???'}</span><small>${on ? 'portée' : ok ? 'porter' : esc(how)}</small></button>`;
      }).join('')}</div>` : '';
    return `${ava}${ward}<div class="kpis">${cells.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      <div class="badges">${BADGES.map(([id, name, desc]) => `<div class="bd ${st.badges[id] ? 'on' : ''}"><b>${esc(name)}</b><span>${esc(desc)}</span></div>`).join('')}</div>
      <p class="mute" style="font-size:16.5px;margin-top:10px">XP par bonne réponse : 10 par étoile du chapitre, +5 pour un exercice, multipliée par le combo (×1,5 dès 3 d'affilée, ×2 dès 5, ×4 en fièvre dès 10), par le bonus de vitesse (×1,5 « Parfait », ×1,2 « Rapide ») et divisée par 2 si l'indice a été ouvert. Chaque bonne réponse rapporte aussi une pièce.</p>`;
  },
  reset() { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, JSON.parse(JSON.stringify(G0))); save(); this.hud(); },
};
}
