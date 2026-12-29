/* Mini-jeux d'action : pluie de lexèmes, parcours éclair, tri express. */
{
const AG = window.AG, $ = id => document.getElementById(id), esc = AG.esc;
let cur = null;                       // partie en cours : { id, stop() }
const stop = () => { if (cur && cur.stop) cur.stop(); cur = null; };
const box = () => $('minibox');
const GAMES = {
  rain: { name: 'Pluie de lexèmes', d: 'Des lexèmes tombent : classe le plus bas avant qu\'il touche le sol (mot-clé, identifiant, littéral ou opérateur). 3 vies, une erreur ou un lexème au sol en coûte une, et la pluie accélère.' },
  graph: { name: 'Parcours éclair', d: 'Sept algorithmes de graphes tirés au hasard : largeur, profondeur (préfixe et postfixe), Dijkstra, Prim, tri topologique, Kruskal. Touche les sommets (ou les arêtes) dans l\'ordre. 90 secondes.' },
  sort: { name: 'Tri express', d: 'Touche les éléments dans le bon ordre : complexités, couches réseau, hiérarchie mémoire, classes de langages… 60 secondes, autant de séries que possible.' },
  dfa: { name: 'Déterminisation express', d: 'L\'automate est dessiné, avec des ε-transitions. Construis le déterminisé en touchant sur le schéma les états atteints, puis désigne ses états finaux. 3 minutes.' },
  stack: { name: 'Machine à pile', d: 'Exécute pas à pas le code compilé d\'une expression (push, add, sub, mul, dup) : choisis la pile après chaque instruction.' },
  gates: { name: 'Portes logiques', d: 'Reconnais une porte à sa table de vérité, évalue un petit circuit, calcule la somme et la retenue d\'un additionneur complet.' },
  shell: { name: 'Terminal', d: 'Une tâche, quatre commandes : trouve celle qui la fait (fichiers, droits, processus, redirections, compilation).' },
  cidr: { name: 'Sous-réseaux express', d: 'Adresse de réseau, de diffusion, nombre de machines, masque : enchaîne les calculs CIDR.' },
  proof: { name: 'Course de preuves', d: 'Trois minutes pour construire le plus d\'arbres de preuve en déduction naturelle, propositionnelle ou du premier ordre. Chaque preuve finie rapporte un point par règle, plus 2 ; une règle refusée coûte 1 point.' },
  bases: { name: 'Bases et complément à 2', d: 'Binaire, hexadécimal et complément à 2 sur 8 bits, le plus vite possible.' },
};
function menu() {
  stop();
  const G = AG.game;
  box().innerHTML = `<h2>Mini-jeux</h2><p class="mute">Des parties courtes et nerveuses sur des notions du programme. Chaque point rapporte 2 XP.</p>
    <div class="minis">${Object.entries(GAMES).map(([id, g]) => `<div class="mg"><b>${esc(g.name)}</b><span>${esc(g.d)}</span><small>Record : ${G.best(id)}</small><button class="btn" data-mg="${id}">Jouer</button></div>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn sec" id="miniHome">Retour à l'accueil</button></div>`;
  box().querySelectorAll('[data-mg]').forEach(b => b.onclick = () => start(b.dataset.mg));
  $('miniHome').onclick = () => $('nav-arc').click();
}
function start(id) { stop(); ({ rain, graph, sort, dfa: dfaGame, stack: stackGame, gates: gateGame, shell: shellGame, cidr: cidrGame, bases: baseGame, proof: proofMenu })[id](); if (innerWidth < 700) box().scrollIntoView({ block: 'start' }); }
function end(id, score, lines) {
  stop();
  const r = AG.game.arcade(id, score, { xp: 2 });
  box().innerHTML = `<h2>${esc(GAMES[id].name)}</h2><div class="big">${score} point${score > 1 ? 's' : ''}</div>
    <p>${r.rec && score > 0 ? '<b>Nouveau record !</b>' : `Record : ${r.best}.`} ${r.gain ? `<span class="xpgain">+${r.gain} XP</span>` : ''}</p>${lines || ''}
    <div class="row" style="margin-top:12px"><button class="btn" id="mgAgain">Rejouer</button><button class="btn sec" id="mgMenu">Autres mini-jeux</button><button class="btn sec" id="mgArc">Retour à l'Arcade</button></div>`;
  $('mgAgain').onclick = () => start(id); $('mgMenu').onclick = menu; $('mgArc').onclick = () => $('nav-arc').click();
}
const head = (id, extra) => `<div class="qhead"><b>${esc(GAMES[id].name)}</b><span id="mgInfo"></span><button class="btn sec" id="mgQuit">Arrêter</button></div>${extra || ''}`;
const shuffle = a => AG.R.shuffle(a);

/* ---------- pluie de lexèmes ---------- */
const LEX = [
  ['Mot-clé', ['let', 'rec', 'match', 'with', 'if', 'then', 'else', 'while', 'for', 'return', 'struct', 'fun', 'def', 'class', 'in', 'done', 'typedef', 'void', 'lambda', 'try', 'function', 'mutable', 'break', 'sizeof', 'import', 'begin']],
  ['Identifiant', ['x', 'acc', 'tete', 'queue', 'compteur', 'n_max', 'liste', 'arbre', '_tmp', 'f2', 'somme', 'gauche', 'fils', 'pile', 'tab', 'aux', 'resultat', 'nb_elts', 'suivant', 'graphe']],
  ['Littéral', ['42', '3.14', '"abc"', "'a'", 'true', 'false', '0x1F', '1e-3', '"\\n"', '0', '-7', '"agreg"', '2.0', "'\\0'", '0b101']],
  ['Opérateur', ['+', '->', '::', ':=', '<=', '==', '&&', '||', '!=', '*', '@', '^', '<-', '>>', '%', '+.', '<>', '!', '&', '-']],
];
function rain() {
  box().innerHTML = head('rain', `<div class="rain" id="rain"></div><div class="rbtns">${LEX.map(([c], i) => `<button class="btn sec" data-c="${i}"><small>${i + 1}</small> ${c}</button>`).join('')}</div><span class="kbd">Touches 1 à 4. Le lexème entouré est le prochain à classer.</span>`);
  const area = $('rain'), toks = [];
  let lives = 3, score = 0, t0 = performance.now(), last = t0, nextSpawn = 0, raf = 0, over = false, err = [];
  const info = () => $('mgInfo').innerHTML = `<span class="hearts">${'♥'.repeat(lives)}<s>${'♥'.repeat(3 - lives)}</s></span> Score : ${score}`;
  const spawn = () => {
    const c = Math.floor(Math.random() * LEX.length), w = AG.R.pick(LEX[c][1]), el = document.createElement('span');
    el.className = 'tok'; el.textContent = w; area.appendChild(el);
    const W = area.clientWidth; el.style.left = Math.round(Math.random() * Math.max(10, W - el.offsetWidth - 10)) + 'px';
    toks.push({ el, y: -30, c, w });
  };
  const hurt = (t, why) => {
    lives--; err.push([t.w, t.c, why]); info();
    area.classList.remove('shake'); void area.offsetWidth; area.classList.add('shake');
    AG.game.beep([[180, .12], [120, .15]]);
    if (lives <= 0) finish();
  };
  const pop = t => { t.el.remove(); toks.splice(toks.indexOf(t), 1); };
  const mark = () => toks.forEach((t, i) => t.el.classList.toggle('on', i === 0));
  function frame(now) {
    if (over) return;
    const dt = Math.min(50, now - last); last = now;
    const el = (now - t0) / 1000, H = area.clientHeight;
    const speed = 28 + el * 1.1, every = Math.max(650, 2100 - el * 25);   // pixels par seconde, délai entre deux lexèmes
    if (now >= nextSpawn) { spawn(); nextSpawn = now + every; }
    for (const t of toks.slice()) { t.y += speed * dt / 1000; t.el.style.top = Math.round(t.y) + 'px'; if (t.y > H - 34) { pop(t); hurt(t, 'au sol'); if (over) return; } }
    mark();
    raf = requestAnimationFrame(frame);
  }
  const answer = c => {
    if (over || !toks.length) return;
    const t = toks[0];
    if (t.c === c) { score++; info(); AG.game.beep([[880, .04]]); t.el.classList.add('ok'); toks.shift(); setTimeout(() => t.el.remove(), 150); mark(); }
    else { pop(t); hurt(t, `classé ${LEX[c][0].toLowerCase()}`); }
  };
  function finish() {
    over = true; cancelAnimationFrame(raf);
    end('rain', score, err.length ? `<h3>Tes erreurs</h3><ul>${err.map(([w, c, why]) => `<li><code>${esc(w)}</code> est un ${LEX[c][0].toLowerCase()} (${esc(why)})</li>`).join('')}</ul>` : '');
  }
  box().querySelectorAll('[data-c]').forEach(b => b.onclick = () => answer(+b.dataset.c));
  const key = e => { if (/^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { answer(+e.key - 1); e.preventDefault(); } };
  document.addEventListener('keydown', key);
  $('mgQuit').onclick = finish;
  cur = { stop() { over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); } };
  info(); raf = requestAnimationFrame(t => { last = t; t0 = t; frame(t); });
}

/* ---------- parcours éclair : 7 algorithmes de graphes ---------- */
const GMODES = {
  bfs: ['Parcours en largeur depuis A', 'ordre de visite, voisins par ordre alphabétique'],
  dfs: ['Parcours en profondeur depuis A', 'ordre de première visite (préfixe), voisins par ordre alphabétique'],
  post: ['Parcours en profondeur depuis A', 'ordre de fin de traitement (postfixe), voisins par ordre alphabétique'],
  dij: ['Dijkstra depuis A', 'ordre dans lequel les sommets sont fixés (à distance égale, ordre alphabétique)'],
  prim: ['Prim depuis A', 'ordre d\'ajout des sommets à l\'arbre couvrant'],
  topo: ['Tri topologique (Kahn)', 'à chaque étape, le premier sommet sans prédécesseur restant, par ordre alphabétique'],
  krus: ['Kruskal', 'touche les arêtes retenues dans l\'ordre (sur les poids), en sautant celles qui fermeraient un cycle'],
};
function graphOrder(mode, g) {
  const G = AG.G, dir = mode === 'topo', A = G.adj(g.ids, g.E, dir);
  if (mode === 'bfs') return G.bfs(A, 'A');
  if (mode === 'dfs') return G.dfs(A, 'A');
  if (mode === 'post') { const seen = new Set(), o = []; const go = x => { seen.add(x); for (const [y] of A[x]) if (!seen.has(y)) go(y); o.push(x); }; go('A'); return o; }
  if (mode === 'dij') return G.dijkstra(A, 'A').order;
  if (mode === 'prim') { const inT = new Set(['A']), o = ['A']; while (inT.size < g.ids.length) { let best = null; g.E.forEach(e => { const [a, b, w] = e; if (inT.has(a) !== inT.has(b) && (!best || w < best[2])) best = e; }); if (!best) break; const v = inT.has(best[0]) ? best[1] : best[0]; inT.add(v); o.push(v); } return o; }
  if (mode === 'topo') { const deg = {}; g.ids.forEach(i => deg[i] = 0); g.E.forEach(([, b]) => deg[b]++); const o = [], left = new Set(g.ids); while (left.size) { const v = [...left].filter(x => deg[x] === 0).sort()[0]; o.push(v); left.delete(v); A[v].forEach(([y]) => deg[y]--); } return o; }
  // Kruskal : indices des arêtes retenues
  const comp = {}; g.ids.forEach(i => comp[i] = i); const find = x => comp[x] === x ? x : (comp[x] = find(comp[x])), o = [];
  g.E.map((e, i) => [e, i]).sort((x, y) => x[0][2] - y[0][2]).forEach(([[a, b], i]) => { if (find(a) !== find(b)) { comp[find(a)] = find(b); o.push(String(i)); } });
  return o;
}
function graph() {
  box().innerHTML = head('graph', `<div class="tfbar"><i id="mgT"></i></div><p id="mgQ" style="margin:8px 0"></p><div class="mgraph" id="mgG"></div><p id="mgSeq" class="mute"></p>`);
  const G = AG.G, DUR = 90000, t0 = Date.now();
  let score = 0, done = 0, over = false, tm = 0, R = null, wrong = 0, last = null;
  const info = () => $('mgInfo').textContent = `Score : ${score}`;
  function round() {
    const modes = Object.keys(GMODES).filter(m => m !== last), mode = AG.R.pick(modes); last = mode;
    const n = 6 + Math.floor(Math.random() * 2), wt = ['dij', 'prim', 'krus'].includes(mode);
    const g = mode === 'topo' ? G.randDAG(n) : G.randGraph(n, 2 + Math.floor(Math.random() * 3), wt);
    if (mode === 'dij') g.E.forEach(e => e[2] = 1 + Math.floor(Math.random() * 9));
    const order = graphOrder(mode, g);
    R = { g, order, k: 0, mode };
    $('mgQ').innerHTML = `<b>${GMODES[mode][0]}</b> : ${GMODES[mode][1]}.`;
    const X = v => 40 + v.x * 100, Y = v => 36 + v.y * 76, pos = {}; g.nodes.forEach(v => pos[v.id] = v);
    const W = Math.max(...g.nodes.map(X)) + 40, H = Math.max(...g.nodes.map(Y)) + 36;
    const edge = ([a, b, w], i) => {
      let x1 = X(pos[a]), y1 = Y(pos[a]), x2 = X(pos[b]), y2 = Y(pos[b]);
      if (mode === 'topo') { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; x1 += ux * 23; y1 += uy * 23; x2 -= ux * 25; y2 -= uy * 25; }
      const mx = (X(pos[a]) + X(pos[b])) / 2, my = (Y(pos[a]) + Y(pos[b])) / 2;
      return `<line data-l="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${mode === 'topo' ? 'marker-end="url(#mgArr)"' : ''}/>` +
        (w != null ? `<g class="gw ${mode === 'krus' ? 'tap' : ''}" ${mode === 'krus' ? `data-e="${i}" tabindex="0" role="button" aria-label="Arête ${a}${b} de poids ${w}"` : ''}><rect x="${mx - 14}" y="${my - 12}" width="28" height="24" rx="3"/><text x="${mx}" y="${my + 5}" text-anchor="middle">${w}</text></g>` : '');
    };
    $('mgG').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${Math.round(W * 1.5)}px;height:auto;display:block;margin:auto"><defs><marker id="mgArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arr"/></marker></defs>${g.E.map(edge).join('')}${g.nodes.map(v => `<g class="gv ${mode === 'krus' ? 'no' : ''}" data-v="${v.id}" ${mode === 'krus' ? '' : 'tabindex="0" role="button"'} aria-label="Sommet ${v.id}"><circle cx="${X(v)}" cy="${Y(v)}" r="22"/><text x="${X(v)}" y="${Y(v) + 6}" text-anchor="middle">${v.id}</text></g>`).join('')}</svg>`;
    $('mgSeq').textContent = mode === 'krus' ? 'Arêtes retenues : ' : 'Ordre : ';
    const sel = mode === 'krus' ? '[data-e]' : '[data-v]';
    $('mgG').querySelectorAll(sel).forEach(el => { const f = () => tap(el); el.onclick = f; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
  }
  function tap(el) {
    if (over || el.classList.contains('ok')) return;
    const v = R.mode === 'krus' ? el.dataset.e : el.dataset.v;
    if (v === R.order[R.k]) {
      R.k++; score++; el.classList.add('ok'); AG.game.beep([[660 + R.k * 40, .04]]);
      if (R.mode === 'krus') { const l = $('mgG').querySelector(`[data-l="${v}"]`); if (l) l.classList.add('ok'); }
      $('mgSeq').textContent = R.mode === 'krus' ? 'Arêtes retenues : ' + R.order.slice(0, R.k).map(i => { const e = R.g.E[+i]; return `${e[0]}${e[1]} (${e[2]})`; }).join(', ') : 'Ordre : ' + R.order.slice(0, R.k).join(', ');
      if (R.k === R.order.length) { score += 3; done++; AG.game.fx.burst($('mgG'), 20); setTimeout(() => { if (!over) round(); }, 450); }
    } else { score = Math.max(0, score - 1); wrong++; el.classList.remove('ko'); void el.getBBox; el.classList.add('ko'); setTimeout(() => el.classList.remove('ko'), 300); AG.game.beep([[160, .1]]); }
    info();
  }
  const tick = () => { const left = DUR - (Date.now() - t0); $('mgT').style.width = Math.max(0, 100 * left / DUR) + '%'; $('mgT').parentNode.classList.toggle('low', left < 10000); if (left <= 0) finish(); else tm = setTimeout(tick, 100); };
  function finish() { over = true; clearTimeout(tm); end('graph', score, `<p>${done} graphe${done > 1 ? 's' : ''} terminé${done > 1 ? 's' : ''}, ${wrong} erreur${wrong > 1 ? 's' : ''}.</p>`); }
  $('mgQuit').onclick = finish;
  cur = { stop() { over = true; clearTimeout(tm); } };
  info(); round(); tick();
}
AG.graphOrder = graphOrder;

/* ---------- tri express ---------- */
const SETS = [
  ['Range ces complexités de la plus petite à la plus grande (n grand).', ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)', 'O(nⁿ)']],
  ['Range du temps d\'accès le plus court au plus long.', ['registre', 'cache L1', 'cache L2', 'cache L3', 'RAM', 'SSD', 'disque dur', 'aller-retour réseau intercontinental']],
  ['Range les couches du modèle OSI, de la plus basse à la plus haute.', ['physique', 'liaison de données', 'réseau', 'transport', 'session', 'présentation', 'application']],
  ['Range ces classes de langages, de la plus petite à la plus grande (inclusion).', ['langages finis', 'langages réguliers', 'langages algébriques', 'langages décidables', 'langages semi-décidables', 'tous les langages']],
  ['Range les étapes de la chaîne de compilation d\'un programme C.', ['préprocesseur', 'compilation en assembleur', 'assemblage en fichier objet', 'édition de liens', 'chargement en mémoire']],
  ['Range les étapes du démarrage d\'une machine.', ['firmware (BIOS ou UEFI)', 'chargeur d\'amorçage', 'noyau', 'processus init', 'processus utilisateurs']],
  ['Range les phases d\'un compilateur dans l\'ordre.', ['analyse lexicale', 'analyse syntaxique', 'analyse sémantique', 'génération de code intermédiaire', 'génération de code machine']],
  ['Range ces tailles de la plus petite à la plus grande.', ['bit', 'octet', 'Kio', 'Mio', 'Gio', 'Tio']],
  ['Range dans l\'ordre l\'ouverture puis la fermeture d\'une connexion TCP.', ['SYN', 'SYN-ACK', 'ACK', 'FIN', 'ACK du FIN']],
  ['Range ces valeurs de la plus petite à la plus grande.', ['log₂ 1024', '2⁴', '5²', '2⁵', '10²', '2⁸', '2¹⁰']],
  ['Range ces versions IEEE 754 de la moins précise à la plus précise.', ['demi-précision (16 bits)', 'simple précision (32 bits)', 'double précision (64 bits)', 'quadruple précision (128 bits)']],
  ['Range ces classes de Flynn de la plus simple à la plus générale.', ['SISD', 'SIMD', 'MIMD']],
];
function sort() {
  box().innerHTML = head('sort', `<div class="tfbar"><i id="mgT"></i></div><p id="mgQ" style="margin:8px 0"></p><div class="sortb" id="mgS"></div><p id="mgSeq" class="mute"></p>`);
  const DUR = 60000, t0 = Date.now();
  let score = 0, done = 0, over = false, tm = 0, R = null, err = [];
  const info = () => $('mgInfo').textContent = `Score : ${score}`;
  function round() {
    const [q, all] = AG.R.pick(SETS), k = Math.min(all.length, 4 + Math.floor(Math.random() * 2));
    const idx = shuffle(all.map((_, i) => i)).slice(0, k).sort((a, b) => a - b), items = idx.map(i => all[i]);
    R = { items, k: 0, q };
    $('mgQ').textContent = q;
    $('mgS').innerHTML = shuffle(items.map((t, i) => [t, i])).map(([t, i]) => `<button class="btn sec" data-i="${i}">${esc(t)}</button>`).join('');
    $('mgSeq').textContent = '';
    $('mgS').querySelectorAll('[data-i]').forEach(b => b.onclick = () => tap(b));
  }
  function tap(b) {
    if (over || b.disabled) return;
    const i = +b.dataset.i;
    if (i === R.k) {
      R.k++; score++; b.disabled = true; b.classList.add('ok'); b.insertAdjacentHTML('afterbegin', `<small>${R.k}.</small> `); AG.game.beep([[600 + R.k * 60, .04]]);
      if (R.k === R.items.length) { score += 3; done++; AG.game.fx.burst($('mgS'), 18); setTimeout(() => { if (!over) round(); }, 350); }
    } else {
      score = Math.max(0, score - 1); err.push([R.q, R.items]);
      b.classList.remove('ko'); void b.offsetWidth; b.classList.add('ko'); setTimeout(() => b.classList.remove('ko'), 300); AG.game.beep([[160, .1]]);
      $('mgSeq').textContent = `Pas encore : il faut d'abord « ${R.items[R.k]} ».`;
    }
    info();
  }
  const tick = () => { const left = DUR - (Date.now() - t0); $('mgT').style.width = Math.max(0, 100 * left / DUR) + '%'; $('mgT').parentNode.classList.toggle('low', left < 10000); if (left <= 0) finish(); else tm = setTimeout(tick, 100); };
  function finish() {
    over = true; clearTimeout(tm);
    const seen = new Set(), list = err.filter(([q]) => !seen.has(q) && seen.add(q));
    end('sort', score, `<p>${done} série${done > 1 ? 's' : ''} rangée${done > 1 ? 's' : ''} en entier.</p>${list.length ? `<h3>Les ordres où tu as hésité</h3><ul>${list.map(([q, it]) => `<li>${esc(q)}<br><b>${it.map(esc).join(' < ')}</b></li>`).join('')}</ul>` : ''}`);
  }
  $('mgQuit').onclick = finish;
  cur = { stop() { over = true; clearTimeout(tm); } };
  info(); round(); tick();
}


/* ---------- moteur commun : manches à choix rapide pendant 60 secondes ----------
   gen() renvoie { html, opts, ok, why, pts, txt } ; une erreur affiche la bonne réponse un court instant */
function quick(id, gen, hint) {
  box().innerHTML = head(id, `<div class="tfbar"><i id="mgT"></i></div><div id="mgP" class="mgp"></div><div class="mgo" id="mgO"></div><p id="mgSeq" class="mgwhy"></p><span class="kbd">Touches 1 à ${'4'}. ${esc(hint || '')}</span>`);
  const DUR = 60000, t0 = Date.now();
  let score = 0, over = false, tm = 0, R = null, err = [], good = 0, nx = 0;
  const info = () => $('mgInfo').textContent = `Score : ${score}`;
  function round() {
    R = gen(); R.lock = false;
    $('mgP').innerHTML = R.html;
    $('mgO').innerHTML = R.opts.map((x, i) => `<button class="btn sec" data-o="${i}"><small>${i + 1}</small> <span>${esc(x)}</span></button>`).join('');
    $('mgO').querySelectorAll('[data-o]').forEach(b => b.onclick = () => pick(+b.dataset.o));
    $('mgSeq').textContent = '';
  }
  function pick(i) {
    if (over || !R || R.lock) return;
    R.lock = true;
    const bs = $('mgO').querySelectorAll('[data-o]');
    bs[R.ok].classList.add('ok');
    if (i === R.ok) { score += R.pts || 1; good++; AG.game.beep([[700 + Math.min(good, 12) * 30, .04]]); nx = setTimeout(() => { if (!over) round(); }, 280); }
    else {
      score = Math.max(0, score - 1); bs[i].classList.add('ko'); err.push(R); AG.game.beep([[160, .1]]);
      $('mgSeq').innerHTML = `Réponse : <b>${esc(R.opts[R.ok])}</b>${R.why ? ' · ' + R.why : ''}`;
      nx = setTimeout(() => { if (!over) round(); }, 2200);
    }
    info();
  }
  const key = e => { if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && R && +e.key <= R.opts.length) { pick(+e.key - 1); e.preventDefault(); } };
  document.addEventListener('keydown', key);
  const tick = () => { const left = DUR - (Date.now() - t0); $('mgT').style.width = Math.max(0, 100 * left / DUR) + '%'; $('mgT').parentNode.classList.toggle('low', left < 10000); if (left <= 0) finish(); else tm = setTimeout(tick, 100); };
  function finish() {
    over = true; clearTimeout(tm); clearTimeout(nx); document.removeEventListener('keydown', key);
    const seen = new Set(), list = err.filter(r => { const k = r.txt || r.html; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 10);
    end(id, score, `<p>${good} bonne${good > 1 ? 's' : ''} réponse${good > 1 ? 's' : ''}, ${err.length} erreur${err.length > 1 ? 's' : ''}.</p>${list.length ? `<h3>À revoir</h3><ul class="mgerr">${list.map(r => `<li>${r.txt ? esc(r.txt) : ''}<br><b>${esc(r.opts[r.ok])}</b>${r.why ? '<br>' + r.why : ''}</li>`).join('')}</ul>` : ''}`);
  }
  $('mgQuit').onclick = finish;
  cur = { stop() { over = true; clearTimeout(tm); clearTimeout(nx); document.removeEventListener('keydown', key); } };
  info(); round(); tick();
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// 4 options distinctes, la bonne comprise, dans un ordre aléatoire
function four(ans, cands) {
  const o = [String(ans)];
  for (const c of shuffle(cands.map(String))) { if (o.length >= 4) break; if (!o.includes(c)) o.push(c); }
  let k = 1; while (o.length < 4) { const c = String(ans) + "'".repeat(k++); if (!o.includes(c)) o.push(c); }
  const s = shuffle(o); return { opts: s, ok: s.indexOf(String(ans)) };
}

/* ---------- déterminisation express ---------- */
const setTxt = s => s.length ? '{' + s.join(', ') + '}' : '∅';
/* Déterminisation : l'automate est dessiné (avec ε-transitions), on touche sur le schéma les états
   atteints ; le déterminisé se construit au fur et à mesure, puis on désigne ses états finaux. */
function nfaGen() {
  for (let t = 0; t < 400; t++) {
    const n = rnd(4, 5), d = {}, eps = {};
    for (let q = 0; q < n; q++) { eps[q] = []; for (const x of 'ab') d[q + x] = []; }
    const near = q => [...Array(n).keys()].filter(r => Math.abs(r - q) <= 2);
    for (let q = 0; q < n; q++) for (const x of 'ab') { const k = Math.random() < .3 ? 0 : Math.random() < .75 ? 1 : 2; d[q + x] = shuffle(near(q)).slice(0, k).sort((u, v) => u - v); }
    const ne = rnd(1, 3);
    for (let i = 0; i < ne; i++) { const q = rnd(0, n - 1), r = AG.R.pick(near(q).filter(r => r !== q)); if (!eps[q].includes(r)) eps[q].push(r); }
    const F = shuffle([...Array(n).keys()].slice(1)).slice(0, rnd(1, 2)).sort();
    const A = { n, d, eps, F };
    const D = dfaOf(A);
    const epsUsed = D.tr.some(([S, x, T]) => setTxt(T) !== setTxt(mv(A, S, x))) || eclo(A, [0]).length > 1;
    if (D.st.length >= 3 && D.st.length <= 6 && epsUsed && D.st.some(S => S.length >= 2)) return { A, D };
  }
}
function eclo(A, S) { const o = new Set(S), st = [...S]; while (st.length) { const q = st.pop(); for (const r of A.eps[q]) if (!o.has(r)) { o.add(r); st.push(r); } } return [...o].sort((u, v) => u - v); }
const mv = (A, S, x) => [...new Set(S.flatMap(q => A.d[q + x]))].sort((u, v) => u - v);
function dfaOf(A) {
  const s0 = eclo(A, [0]), st = [s0], tr = [];
  for (let i = 0; i < st.length; i++) for (const x of 'ab') { const T = eclo(A, mv(A, st[i], x)); tr.push([st[i], x, T]); if (!st.some(S => setTxt(S) === setTxt(T))) st.push(T); }
  return { st, tr };
}
function nfaSVG(A, cur, pick) {
  const n = A.n, R = 19, gap = 84, X = q => 44 + q * gap, cy = 118, W = 88 + (n - 1) * gap, H = 236;
  const lab = new Map();
  const add = (a, b, l) => { const k = a + '>' + b; lab.set(k, lab.has(k) ? lab.get(k) + ',' + l : l); };
  for (let q = 0; q < n; q++) { for (const x of 'ab') A.d[q + x].forEach(r => add(q, r, x)); A.eps[q].forEach(r => add(q, r, 'ε')); }
  let e = '';
  for (const [k, l] of lab) {
    const [a, b] = k.split('>').map(Number), x1 = X(a), x2 = X(b);
    let path, lx, ly;
    if (a === b) { path = `M${x1 - 9} ${cy - R + 3}C${x1 - 30} ${cy - 66} ${x1 + 30} ${cy - 66} ${x1 + 9} ${cy - R + 3}`; lx = x1; ly = cy - 62; }
    else if (b === a + 1 && !lab.has(b + '>' + a)) { path = `M${x1 + R} ${cy}L${x2 - R - 2} ${cy}`; lx = (x1 + x2) / 2; ly = cy - 9; }
    else { const up = b > a, dd = Math.abs(b - a), h = 30 + 26 * dd, y0 = up ? cy - R + 4 : cy + R - 4, yc = up ? cy - h - 20 : cy + h + 20;
      path = `M${x1 + (up ? 6 : -6)} ${y0}Q${(x1 + x2) / 2} ${yc} ${x2 + (up ? -6 : 6)} ${y0}`; lx = (x1 + x2) / 2; ly = up ? cy - h / 2 - 22 - (dd > 1 ? 8 : 0) : cy + h / 2 + 30 + (dd > 1 ? 8 : 0); }
    e += `<path d="${path}" class="ed ${l.includes('ε') ? 'eps' : ''}" marker-end="url(#nfaA)"/><text x="${lx}" y="${ly}" class="el">${l}</text>`;
  }
  const v = [...Array(n).keys()].map(q => `<g class="nq ${cur.includes(q) ? 'cur' : ''} ${pick.has(q) ? 'pk' : ''}" data-q="${q}" tabindex="0" role="button" aria-label="État ${q}"><circle cx="${X(q)}" cy="${cy}" r="${R}"/>${A.F.includes(q) ? `<circle cx="${X(q)}" cy="${cy}" r="${R - 5}" class="fin"/>` : ''}<text x="${X(q)}" y="${cy + 6}">${q}</text></g>`).join('');
  return `<svg class="nfa" viewBox="0 0 ${W} ${H}" role="img" aria-label="Automate non déterministe"><defs><marker id="nfaA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><path d="M${X(0) - R - 26} ${cy}L${X(0) - R - 3} ${cy}" class="ed" marker-end="url(#nfaA)"/>${e}${v}</svg>`;
}
function dfaGame() {
  box().innerHTML = head('dfa', `<div class="tfbar"><i id="mgT"></i></div><p class="mgq" id="mgQ"></p><div id="mgNfa" class="nfabox"></div><div class="row"><button class="btn" id="mgOk">Valider</button><button class="btn ghost" id="mgClr">Tout désélectionner</button></div><p class="nderr" id="mgSeq" aria-live="polite"></p><div id="mgDfa"></div>`);
  const DUR = 180000, t0 = Date.now();
  let score = 0, good = 0, bad = 0, autos = 0, over = false, tm = 0, M = null, step = null, pick = new Set(), known = [], rows = [], qi = 0, finals = false;
  const info = () => $('mgInfo').textContent = `Score : ${score} · ${autos} automate${autos > 1 ? 's' : ''}`;
  const name = S => { const i = known.findIndex(K => setTxt(K) === setTxt(S)); return i < 0 ? '?' : String.fromCharCode(65 + i); };
  const msg = (t, ok) => { $('mgSeq').innerHTML = t; $('mgSeq').classList.toggle('ok', !!ok); };
  function fresh() { M = nfaGen(); known = []; rows = []; qi = 0; finals = false; step = { kind: 'init' }; pick = new Set(); msg(''); draw(); }
  function draw() {
    const cur = step.kind === 'tr' ? step.S : [];
    $('mgQ').innerHTML = step.kind === 'init' ? 'Touche les états de l\'ε-fermeture de l\'état initial 0 (l\'état A du déterminisé).'
      : step.kind === 'tr' ? `État ${name(step.S)} = ${setTxt(step.S)} (cerclé en pointillés). Touche les états de δ(${name(step.S)}, <b>${step.x}</b>), ε-fermeture comprise. Rien de sélectionné = ∅.`
      : 'Dernière étape : touche, dans le tableau, les états finaux du déterminisé.';
    $('mgNfa').innerHTML = nfaSVG(M.A, cur, pick);
    $('mgNfa').querySelectorAll('[data-q]').forEach(g => { const f = () => { if (over || step.kind === 'fin') return; const q = +g.dataset.q; pick.has(q) ? pick.delete(q) : pick.add(q); draw(); }; g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    const fin = step.kind === 'fin';
    $('mgDfa').innerHTML = known.length ? `<h3>Déterminisé construit</h3><table class="mgtab dfa"><thead><tr><th>état</th><th>ensemble</th><th>a</th><th>b</th></tr></thead><tbody>${known.map((K, i) => {
      const ta = rows.find(r => setTxt(r[0]) === setTxt(K) && r[1] === 'a'), tb = rows.find(r => setTxt(r[0]) === setTxt(K) && r[1] === 'b');
      return `<tr ${fin ? `data-f="${i}" class="tap ${pick.has(i) ? 'pk' : ''}"` : ''}><td>${i === 0 ? '→ ' : ''}${String.fromCharCode(65 + i)}</td><td>${setTxt(K)}</td><td>${ta ? name(ta[2]) : '·'}</td><td>${tb ? name(tb[2]) : '·'}</td></tr>`; }).join('')}</tbody></table>` : '';
    if (fin) $('mgDfa').querySelectorAll('[data-f]').forEach(r => r.onclick = () => { const i = +r.dataset.f; pick.has(i) ? pick.delete(i) : pick.add(i); draw(); });
  }
  function nextStep() {
    pick = new Set();
    const todo = [];
    known.forEach(K => 'ab'.split('').forEach(x => { if (!rows.some(r => setTxt(r[0]) === setTxt(K) && r[1] === x)) todo.push([K, x]); }));
    if (todo.length) step = { kind: 'tr', S: todo[0][0], x: todo[0][1] };
    else step = { kind: 'fin' };
    draw();
  }
  function ok() {
    if (over) return;
    if (step.kind === 'fin') {
      const want = known.map((K, i) => K.some(q => M.A.F.includes(q)) ? i : -1).filter(i => i >= 0), got = [...pick].sort();
      if (setTxt(want) === setTxt(got)) { score += 2 + 5; good++; autos++; AG.game.fx.burst($('mgNfa'), 24); AG.game.beep([[660, .06], [880, .06], [1175, .12]]); msg(`Juste : un ensemble est final dès qu'il contient un état final (${M.A.F.join(', ')}). Automate suivant !`, true); info(); setTimeout(() => { if (!over) fresh(); }, 1400); }
      else { score = Math.max(0, score - 1); bad++; AG.game.beep([[160, .1]]); msg(`Pas tout à fait : les finaux sont ${want.map(i => String.fromCharCode(65 + i)).join(', ')} (ceux qui contiennent ${M.A.F.join(' ou ')}).`); info(); setTimeout(() => { if (!over) fresh(); }, 2600); }
      return;
    }
    const want = step.kind === 'init' ? eclo(M.A, [0]) : eclo(M.A, mv(M.A, step.S, step.x)), got = [...pick].sort((u, v) => u - v), right = setTxt(want) === setTxt(got);
    if (right) { score += 2; good++; AG.game.beep([[700 + Math.min(good, 12) * 30, .05]]); msg(`Juste : ${setTxt(want)}.`, true); }
    else { score = Math.max(0, score - 1); bad++; AG.game.beep([[160, .1]]);
      const m0 = step.kind === 'init' ? [0] : mv(M.A, step.S, step.x);
      msg(`La bonne réponse était ${setTxt(want)} : ${step.kind === 'init' ? '' : `les transitions par ${step.x} mènent à ${setTxt(m0)}, `}puis on ajoute tout ce qu'on atteint par ε.`); }
    if (step.kind === 'init') known.push(want); else { rows.push([step.S, step.x, want]); if (!known.some(K => setTxt(K) === setTxt(want))) known.push(want); }
    info(); nextStep();
  }
  $('mgOk').onclick = ok;
  $('mgClr').onclick = () => { pick = new Set(); draw(); };
  const tick = () => { const left = DUR - (Date.now() - t0); $('mgT').style.width = Math.max(0, 100 * left / DUR) + '%'; $('mgT').parentNode.classList.toggle('low', left < 15000); if (left <= 0) finish(); else tm = setTimeout(tick, 100); };
  function finish() { over = true; clearTimeout(tm); end('dfa', score, `<p>${autos} automate${autos > 1 ? 's' : ''} déterminisé${autos > 1 ? 's' : ''} en entier, ${good} bonne${good > 1 ? 's' : ''} réponse${good > 1 ? 's' : ''}, ${bad} erreur${bad > 1 ? 's' : ''}.</p>`); }
  $('mgQuit').onclick = finish;
  cur = { stop() { over = true; clearTimeout(tm); }, state: () => ({ M, step, known }) };
  info(); fresh(); tick();
}
AG.nfa = { nfaGen, dfaOf, eclo };

/* ---------- machine à pile ---------- */
function stackGame() {
  let prog = null, pc = 0, st = [];
  const expr = d => { if (d === 0 || Math.random() < .25) return { n: rnd(1, 9) }; return { op: AG.R.pick(['+', '-', '*']), a: expr(d - 1), b: expr(d - 1) }; };
  const code = e => e.dup ? ['push ' + e.a.n, 'dup', 'add'] : e.n != null ? ['push ' + e.n] : [...code(e.a), ...code(e.b), { '+': 'add', '-': 'sub', '*': 'mul' }[e.op]];
  const show = e => e.n != null ? String(e.n) : `(${show(e.a)} ${e.op === '*' ? '×' : e.op === '-' ? '−' : '+'} ${show(e.b)})`;
  const sT = s => '[' + s.join(', ') + ']';
  let src = '';
  const fresh = () => { let e; do { e = expr(Math.random() < .25 ? 3 : 2); } while (e.n != null || code(e).length > 9); if (Math.random() < .3) { let l = e; while (l.a.n == null) l = l.a; l.a = { op: '+', a: { n: l.a.n }, b: { n: l.a.n }, dup: true }; }   // n + n se compile avec dup
    prog = code(e); src = show(e); pc = 0; st = []; };
  quick('stack', () => {
    if (!prog || pc >= prog.length) fresh();
    const ins = prog[pc], s = st.slice(); let ans, c = [];
    if (ins.startsWith('push')) { const n = +ins.split(' ')[1]; ans = [...s, n]; c = [[n, ...s], s, [...s.slice(0, -1), n], [...s, n, n]]; }
    else if (ins === 'dup') { const t = s[s.length - 1]; ans = [...s, t]; c = [s, [...s, t, t], [...s.slice(0, -1), t * 2]]; }
    else {
      const b = s[s.length - 1], a = s[s.length - 2], rest = s.slice(0, -2), f = { add: (x, y) => x + y, sub: (x, y) => x - y, mul: (x, y) => x * y }[ins];
      ans = [...rest, f(a, b)]; c = [[...rest, f(b, a)], [...rest, a + b === f(a, b) ? a * b : a + b], [...s, f(a, b)], [...rest, a - b === f(a, b) ? b - a : a - b]];
    }
    const lines = prog.map((l, i) => `<div class="${i === pc ? 'cur' : i < pc ? 'done' : ''}"><span>${i + 1}</span><code>${esc(l)}</code></div>`).join('');
    const r = { html: `<p>Code compilé pour <code>${esc(src)}</code>. La pile s'écrit du fond vers le sommet.</p><div class="mgstack"><div class="mgcode">${lines}</div><div><p>Pile avant la ligne ${pc + 1} :</p><p class="mgq">${sT(s)}</p><p>Que vaut la pile après <code>${esc(ins)}</code> ?</p></div></div>`, ...four(sT(ans), c.map(sT)), txt: `${sT(s)} puis ${ins}`, why: ins === 'sub' ? 'sub dépile b (sommet) puis a et empile a − b.' : ins.startsWith('push') ? 'push empile au sommet.' : ins === 'dup' ? 'dup recopie le sommet.' : `${ins} dépile les deux valeurs du sommet et empile le résultat.` };
    st = ans; pc++;
    if (pc >= prog.length) r.pts = 3;
    return r;
  }, 'Chaque programme terminé rapporte 3 points sur la dernière instruction.');
}

/* ---------- portes logiques et additionneur ---------- */
const GATES = { ET: (a, b) => a & b, OU: (a, b) => a | b, OUX: (a, b) => a ^ b, 'NON-ET': (a, b) => 1 - (a & b), 'NON-OU': (a, b) => 1 - (a | b), 'NON-OUX': (a, b) => 1 - (a ^ b) };
function gateGame() {
  quick('gates', () => {
    const k = Math.random();
    if (k < .4) {
      const g = AG.R.pick(Object.keys(GATES)), rows = [[0, 0], [0, 1], [1, 0], [1, 1]];
      return { html: `<p>Quelle porte a cette table de vérité ?</p><table class="mgtab"><thead><tr><th>A</th><th>B</th><th>S</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td><td><b>${GATES[g](a, b)}</b></td></tr>`).join('')}</tbody></table>`, ...four(g, Object.keys(GATES)), txt: `table S = ${rows.map(([a, b]) => GATES[g](a, b)).join('')}`, why: '' };
    }
    if (k < .7) {
      const A = rnd(0, 1), B = rnd(0, 1), Ci = rnd(0, 1), s = A ^ B ^ Ci, co = (A & B) | (Ci & (A ^ B)), f = (x, y) => `S = ${x}, Cout = ${y}`;
      return { html: `<p>Additionneur complet : entrées A = <b>${A}</b>, B = <b>${B}</b>, retenue Cin = <b>${Ci}</b>.</p><p class="mgq">S et Cout ?</p><p class="mute">S = A ⊕ B ⊕ Cin, Cout = A·B + Cin·(A ⊕ B)</p>`, ...four(f(s, co), [f(1 - s, co), f(s, 1 - co), f(1 - s, 1 - co)]), txt: `A=${A}, B=${B}, Cin=${Ci}`, why: `A + B + Cin = ${A + B + Ci} = ${co}${s} en binaire.` };
    }
    // circuit à évaluer : deux portes en cascade
    const g1 = AG.R.pick(Object.keys(GATES)), g2 = AG.R.pick(Object.keys(GATES)), A = rnd(0, 1), B = rnd(0, 1), C = rnd(0, 1), m = GATES[g1](A, B), out = GATES[g2](m, C);
    const svg = `<svg viewBox="0 0 340 120" class="mgcirc" role="img" aria-label="Circuit : ${g1} de A et B, puis ${g2} avec C"><g class="w"><path d="M10 30H80M10 60H80M136 45H180M10 100H180M236 72H320"/></g><rect x="80" y="22" width="56" height="46"/><rect x="180" y="50" width="56" height="58"/><text x="108" y="50" class="gt">${g1}</text><text x="208" y="83" class="gt">${g2}</text><text x="4" y="25">A = ${A}</text><text x="4" y="55">B = ${B}</text><text x="4" y="95">C = ${C}</text><text x="250" y="64">S = ?</text></svg>`;
    return { html: `<p>Que vaut la sortie S ?</p>${svg}`, opts: ['0', '1', 'indéterminé', 'court-circuit'].slice(0, 2), ok: out, txt: `${g2}(${g1}(${A}, ${B}), ${C})`, why: `${g1}(${A}, ${B}) = ${m}, puis ${g2}(${m}, ${C}) = ${out}.` };
  }, 'Les portes : ET, OU, OUX (ou exclusif) et leurs négations.');
}

/* ---------- terminal ---------- */
const SHELL = [
  ['Afficher le répertoire courant', 'pwd', ['cd', 'ls', 'echo $HOME']],
  ['Lister tous les fichiers, cachés compris, en format long', 'ls -la', ['ls', 'ls -R', 'cat .']],
  ['Remonter au répertoire parent', 'cd ..', ['cd .', 'cd ~', 'cd /']],
  ['Créer a/b/projet en créant aussi a et b', 'mkdir -p a/b/projet', ['mkdir a/b/projet', 'touch a/b/projet', 'mkdir -r a/b/projet']],
  ['Afficher le contenu de notes.txt', 'cat notes.txt', ['ls notes.txt', 'cd notes.txt', 'echo notes.txt']],
  ['Afficher les 10 dernières lignes de log.txt', 'tail log.txt', ['head log.txt', 'cut log.txt', 'wc log.txt']],
  ['Suivre log.txt en continu', 'tail -f log.txt', ['cat -f log.txt', 'head -f log.txt', 'less log.txt &']],
  ['Compter les lignes de data.csv', 'wc -l data.csv', ['wc -c data.csv', 'cat -n data.csv', 'grep -l data.csv']],
  ['Chercher « main » dans tous les fichiers .c', 'grep main *.c', ['find main *.c', 'cat *.c main', 'ls *.c | main']],
  ['Trouver les fichiers .h sous src', "find src -name '*.h'", ["grep src '*.h'", 'ls -h src', "cd src '*.h'"]],
  ['Copier a.txt vers b.txt', 'cp a.txt b.txt', ['mv a.txt b.txt', 'ln a.txt b.txt', 'cat a.txt b.txt']],
  ['Renommer a.txt en b.txt', 'mv a.txt b.txt', ['cp a.txt b.txt', 'ln -s a.txt b.txt', 'cat a.txt > b.txt']],
  ['Supprimer le dossier tmp et tout son contenu', 'rm -r tmp', ['rmdir tmp', 'rm tmp', 'unlink tmp']],
  ['Rendre script.sh exécutable par son propriétaire', 'chmod u+x script.sh', ['chown u+x script.sh', 'chmod 644 script.sh', 'chmod o+x script.sh']],
  ['Donner les droits rwxr-xr-x à prog', 'chmod 755 prog', ['chmod 644 prog', 'chmod 777 prog', 'chmod 557 prog']],
  ['Donner les droits rw-r--r-- à f', 'chmod 644 f', ['chmod 755 f', 'chmod 466 f', 'chmod 622 f']],
  ['Créer un lien symbolique raccourci vers /data/f', 'ln -s /data/f raccourci', ['ln /data/f raccourci', 'cp /data/f raccourci', 'ln -s raccourci /data/f']],
  ['Créer un lien physique g vers le fichier f', 'ln f g', ['ln -s f g', 'cp f g', 'ln g f']],
  ['Lister tous les processus du système', 'ps aux', ['ls -p', 'df', 'jobs']],
  ['Envoyer SIGKILL au processus 1234', 'kill -9 1234', ['kill -15 1234', 'rm 1234', 'stop 1234']],
  ['Lancer ./serveur en arrière-plan', './serveur &', ['./serveur |', './serveur ;', 'fg ./serveur']],
  ['Écrire la sortie de ls dans liste.txt, en écrasant', 'ls > liste.txt', ['ls >> liste.txt', 'ls < liste.txt', 'ls | liste.txt']],
  ['Ajouter la ligne « fin » à la fin de log.txt', 'echo fin >> log.txt', ['echo fin > log.txt', 'echo fin < log.txt', 'cat fin >> log.txt']],
  ['Envoyer les erreurs de prog dans err.txt', 'prog 2> err.txt', ['prog > err.txt', 'prog 1> err.txt', 'prog | err.txt']],
  ['Envoyer sortie et erreurs de prog dans out.txt', 'prog > out.txt 2>&1', ['prog 2>&1 out.txt', 'prog | out.txt', 'prog >> 2 out.txt']],
  ['Donner le fichier in.txt comme entrée standard à prog', 'prog < in.txt', ['prog > in.txt', 'prog | in.txt', 'in.txt > prog']],
  ['Compter les fichiers du dossier courant', 'ls | wc -l', ['ls > wc -l', 'wc -l ls', 'ls & wc -l']],
  ['Afficher le code de retour de la dernière commande', 'echo $?', ['echo $$', 'echo $!', 'echo $0']],
  ['Afficher le PID du shell courant', 'echo $$', ['echo $?', 'echo $!', 'echo $#']],
  ['Afficher l\'espace disque libre', 'df -h', ['du -h', 'ls -h /', 'free -h']],
  ['Afficher la taille totale du dossier photos', 'du -sh photos', ['df -h photos', 'ls -s photos', 'wc -c photos']],
  ['Lire la page de manuel de l\'appel système fork', 'man 2 fork', ['fork --help', 'cat fork', 'man 1 fork']],
  ['Changer le propriétaire de f en alice', 'chown alice f', ['chmod alice f', 'su alice f', 'chgrp f alice']],
  ['Archiver et compresser src en src.tar.gz', 'tar czf src.tar.gz src', ['tar xzf src.tar.gz src', 'gzip src', 'tar tf src.tar.gz']],
  ['Extraire l\'archive src.tar.gz', 'tar xzf src.tar.gz', ['tar czf src.tar.gz', 'tar tf src.tar.gz', 'gzip src.tar.gz']],
  ['Trier un fichier et retirer les doublons', 'sort f | uniq', ['uniq f | sort', 'sort -r f', 'cat f | uniq']],
  ['Afficher la 2e colonne d\'un fichier CSV séparé par des virgules', 'cut -d, -f2 f.csv', ['cut -f2 f.csv', 'head -2 f.csv', 'sort -k2 f.csv']],
  ['Rendre la variable X visible des processus fils', 'export X', ['set X', 'local X', 'echo X']],
  ['Compiler main.c en un exécutable nommé prog', 'gcc -o prog main.c', ['gcc -c main.c', 'gcc main.c > prog', 'gcc -o main.c prog']],
  ['Compiler main.c en fichier objet sans édition de liens', 'gcc -c main.c', ['gcc -o main.c', 'gcc -E main.c', 'ld main.c']],
  ['Afficher les numéros d\'inode des fichiers', 'ls -i', ['ls -n', 'ls -h', 'du -i']],
  ['Savoir quel exécutable est lancé par python3', 'which python3', ['find python3', 'ls python3', 'cat python3']],
  ['Suspendre le travail en cours puis le reprendre en arrière-plan', 'Ctrl+Z puis bg', ['Ctrl+C puis fg', 'Ctrl+D puis bg', 'Ctrl+Z puis kill']],
  ['Voir les appels système faits par ./prog', 'strace ./prog', ['gdb -s ./prog', 'ps ./prog', 'nm ./prog']],
];
function shellGame() {
  let bag = [];
  quick('shell', () => {
    if (!bag.length) bag = shuffle(SHELL.slice());
    const [t, a, w] = bag.pop();
    return { html: `<div class="term"><p>$ <span class="mute"># ${esc(t)}</span></p><p>$ <span class="cur">▮</span></p></div>`, ...four(a, w), txt: t, why: '' };
  }, 'Choisis la commande qui fait exactement ce qui est demandé.');
}

/* ---------- sous-réseaux express ---------- */
const ip2s = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
const maskN = p => p ? (0xffffffff << (32 - p)) >>> 0 : 0;
function cidrGame() {
  quick('cidr', () => {
    const p = rnd(20, 30), ip = ((rnd(1, 223) << 24) | (rnd(0, 255) << 16) | (rnd(0, 255) << 8) | rnd(1, 254)) >>> 0;
    const net = (ip & maskN(p)) >>> 0, bc = (net | (~maskN(p) >>> 0)) >>> 0, k = rnd(0, 3), lab = `${ip2s(ip)}/${p}`;
    const near = f => [p - 1, p + 1, p - 2, p + 2].filter(x => x >= 8 && x <= 32).map(f);
    if (k === 0) return { html: `<p class="mgq">${lab}</p><p>Adresse du réseau ?</p>`, ...four(ip2s(net), [...near(q => ip2s((ip & maskN(q)) >>> 0)), ip2s(ip)]), txt: lab + ' : réseau', why: `on garde les ${p} premiers bits et on met les autres à 0.` };
    if (k === 1) return { html: `<p class="mgq">${lab}</p><p>Adresse de diffusion (broadcast) ?</p>`, ...four(ip2s(bc), [...near(q => ip2s((((ip & maskN(q)) >>> 0) | (~maskN(q) >>> 0)) >>> 0)), ip2s(net)]), txt: lab + ' : diffusion', why: `on met à 1 les ${32 - p} bits machine.` };
    if (k === 2) { const h = 2 ** (32 - p) - 2; return { html: `<p class="mgq">/${p}</p><p>Combien d'adresses de machines utilisables ?</p>`, ...four(h, [h + 2, 2 ** (32 - p + 1) - 2, 2 ** (32 - p - 1) - 2, h + 1]), txt: `/${p} : machines`, why: `2^${32 - p} − 2 (on retire le réseau et la diffusion).` }; }
    return { html: `<p class="mgq">/${p}</p><p>Masque en notation décimale pointée ?</p>`, ...four(ip2s(maskN(p)), near(q => ip2s(maskN(q)))), txt: `/${p} : masque`, why: `${p} bits à 1 puis ${32 - p} bits à 0.` };
  }, 'CIDR : /p signifie que les p premiers bits désignent le réseau.');
}

/* ---------- bases et complément à 2 ---------- */
const bin8 = v => (v & 255).toString(2).padStart(8, '0');
function baseGame() {
  quick('bases', () => {
    const k = rnd(0, 3);
    if (k === 0) { const v = rnd(-128, 127), u = v & 255; return { html: `<p class="mgq">${bin8(v)}</p><p>Valeur en complément à 2 sur 8 bits ?</p>`, ...four(v, [u, -v, v - 1, v + 1, -(u & 127)]), txt: bin8(v) + ' en complément à 2', why: v < 0 ? `bit de poids fort à 1 : ${u} − 256 = ${v}.` : 'bit de poids fort à 0 : valeur positive.' }; }
    if (k === 1) { const v = rnd(-128, -1); return { html: `<p class="mgq">${v}</p><p>Écriture en complément à 2 sur 8 bits ?</p>`, ...four(bin8(v), [bin8(-v), bin8(v - 1), bin8(~(-v)) === bin8(v) ? bin8(v + 1) : bin8(~(-v)), '1' + bin8(-v).slice(1)]), txt: v + ' sur 8 bits', why: `on inverse les bits de ${-v} puis on ajoute 1.` }; }
    if (k === 2) { const v = rnd(16, 255), h = v.toString(16).toUpperCase(); return { html: `<p class="mgq">0x${h}</p><p>Valeur décimale ?</p>`, ...four(v, [v + 16, v - 16, parseInt(h.split('').reverse().join(''), 16), v + 1, v - 1]), txt: '0x' + h, why: `${parseInt(h[0], 16)} × 16 + ${parseInt(h[1] || '0', 16)} = ${v}.` }; }
    const v = rnd(5, 255); return { html: `<p class="mgq">${v}</p><p>Écriture binaire non signée sur 8 bits ?</p>`, ...four(bin8(v), [bin8(v + 1), bin8(v - 1), bin8(v ^ 16), bin8(v).split('').reverse().join('')]), txt: v + ' en binaire', why: 'somme des puissances de 2 : ' + bin8(v).split('').map((c, i) => c === '1' ? 2 ** (7 - i) : 0).filter(Boolean).join(' + ') + '.' };
  }, 'Complément à 2 sur 8 bits : de −128 à 127.');
}

/* ---------- course de preuves : arbres de déduction naturelle contre la montre ---------- */
function proofMenu() {
  box().innerHTML = head('proof', `<p>${esc(GAMES.proof.d)}</p><p>Quelles preuves ?</p><div class="row"><button class="btn" data-pk="prop">Propositionnelles</button><button class="btn" data-pk="fo">Premier ordre</button><button class="btn sec" data-pk="all">Tout mélanger</button></div>`);
  $('mgInfo').textContent = '';
  box().querySelectorAll('[data-pk]').forEach(b => b.onclick = () => proofGame(b.dataset.pk));
  $('mgQuit').onclick = menu;
}
function proofGame(kind) {
  const N = AG.ND, pool = N.EX.filter(e => kind === 'all' || (kind === 'fo') === e.fo);
  box().innerHTML = head('proof', `<div class="tfbar"><i id="mgT"></i></div><p class="mgq" id="mgQ"></p><div id="mgPT" class="ndbox"></div><p class="nderr" id="mgSeq" aria-live="polite"></p><div class="row"><button class="btn sec" id="pSkip">Passer cette preuve (−2)</button></div><span class="kbd">Choisis une règle sous chaque but ouvert ; × annule une étape.</span>`);
  const DUR = 180000, t0 = Date.now();
  let score = 0, done = 0, errs = 0, over = false, tm = 0, nx = 0, bag = [], ex = null, skipped = [];
  const info = () => $('mgInfo').textContent = `Score : ${score} · ${done} preuve${done > 1 ? 's' : ''}`;
  const msg = (t, ok) => { $('mgSeq').textContent = t; $('mgSeq').classList.toggle('ok', !!ok); };
  function next() {
    if (!bag.length) bag = shuffle(pool.slice());
    ex = bag.pop(); const root = N.node(ex.goal, ex.hyps);
    $('mgQ').textContent = `${ex.hyps.join(', ')} ⊢ ${ex.goal}`; msg('');
    N.mount($('mgPT'), root, (err, fin, undo) => {
      if (over) return;
      if (undo) { msg(''); return; }
      if (err) { score = Math.max(0, score - 1); errs++; msg(err); AG.game.beep([[160, .1]]); }
      else if (fin) { const pts = N.count(root, n => !!n.r) + 2; score += pts; done++; msg(`Preuve terminée : +${pts} points.`, true); AG.game.beep([[660, .06], [880, .06], [1175, .12]]); AG.game.fx.burst($('mgPT'), 24); nx = setTimeout(() => { if (!over) next(); }, 900); }
      else { msg(''); AG.game.beep([[740, .03]]); }
      info();
    });
  }
  $('pSkip').onclick = () => { if (over) return; score = Math.max(0, score - 2); skipped.push(ex); info(); next(); };
  const tick = () => { const left = DUR - (Date.now() - t0); $('mgT').style.width = Math.max(0, 100 * left / DUR) + '%'; $('mgT').parentNode.classList.toggle('low', left < 20000); if (left <= 0) finish(); else tm = setTimeout(tick, 200); };
  function finish() {
    over = true; clearTimeout(tm); clearTimeout(nx);
    const seen = new Set(), list = skipped.filter(e => !seen.has(e.goal) && seen.add(e.goal));
    end('proof', score, `<p>${done} preuve${done > 1 ? 's' : ''} terminée${done > 1 ? 's' : ''}, ${errs} règle${errs > 1 ? 's' : ''} refusée${errs > 1 ? 's' : ''}.</p>${list.length ? `<h3>Preuves passées, avec une solution</h3>${list.map(e => `<div class="ndbox"><b>${esc(e.hyps.join(', '))} ⊢ ${esc(e.goal)}</b>${N.html(N.replay(e.hyps, e.goal, e.model))}<p class="mute">${esc(e.e)}</p></div>`).join('')}` : ''}`);
  }
  $('mgQuit').onclick = finish;
  cur = { stop() { over = true; clearTimeout(tm); clearTimeout(nx); } };
  info(); next(); tick();
}

AG.mini = { peek: () => cur, menu, stop, start };
// quitter l'écran des mini-jeux arrête la partie en cours
if (window.MutationObserver) new MutationObserver(() => { if (document.body.dataset.view !== 'mini') stop(); }).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
}
