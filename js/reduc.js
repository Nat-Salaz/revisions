/* Atelier des réductions : construire les gadgets, remettre des preuves dans l'ordre,
   chasser l'erreur dans des réductions fausses. Réductions polynomiales et de décidabilité. */
{
const AG = window.AG, $ = id => document.getElementById(id), esc = AG.esc, LS = AG.LS, R = AG.R;
const box = () => $('redbox');
const P = Object.assign({ st: {} }, LS.get('red', {}));
const save = () => LS.set('red', P);
const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const lab = i => String.fromCharCode(65 + i);
const beepOk = () => AG.game.beep([[880, .05], [1175, .08]]), beepKo = () => AG.game.beep([[180, .12]]), beepTap = () => AG.game.beep([[660, .03]]);
const uniq = a => [...new Set(a)];

/* ---------- graphes : génération, résolution par force brute (n ≤ 6), dessin ---------- */
const ek = (a, b) => a < b ? a + '-' + b : b + '-' + a;
const ends = k => k.split('-').map(Number);
function rg(n, p) { const E = new Set(); for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < p) E.add(ek(a, b)); return E; }
function comp(n, E) { const C = new Set(); for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!E.has(ek(a, b))) C.add(ek(a, b)); return C; }
const bits = m => { let c = 0; for (; m; m >>= 1) c += m & 1; return c; };
function isStable(m, E) { for (const k of E) { const [a, b] = ends(k); if (m >> a & 1 && m >> b & 1) return false; } return true; }
function stables(n, E, k) { const out = []; for (let m = 0; m < 1 << n; m++) if (bits(m) === k && isStable(m, E)) out.push(m); return out; }
function alpha(n, E) { let best = 0; for (let m = 0; m < 1 << n; m++) if (isStable(m, E)) best = Math.max(best, bits(m)); return best; }
const omega = (n, E) => alpha(n, comp(n, E));
function perms(a) { if (a.length <= 1) return [a]; return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); }
function hamCycle(n, E) { return perms([...Array(n - 1).keys()].map(i => i + 1)).some(p => { const c = [0, ...p]; return c.every((v, i) => E.has(ek(v, c[(i + 1) % n]))); }); }
function hamPath(n, E) { return perms([...Array(n).keys()]).some(c => c.slice(1).every((v, i) => E.has(ek(c[i], v)))); }
const maskOf = s => [...s].reduce((m, i) => m | 1 << i, 0);
const setTxt = m => '{' + [...Array(8).keys()].filter(i => m >> i & 1).map(lab).join(', ') + '}';
function circ(n, r, cx, cy) { return [...Array(n).keys()].map(i => [Math.round(cx + r * Math.sin(2 * Math.PI * i / n)), Math.round(cy - r * Math.cos(2 * Math.PI * i / n))]); }
function gsvg(n, E, o = {}) {
  const W = o.small ? 130 : 220, H = o.small ? 120 : 196, vr = o.small ? 12 : 16, pos = circ(n, o.small ? 44 : 74, W / 2, H / 2);
  const ln = [...E].map(k => { const [a, b] = ends(k); return `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" class="${o.ecls ? o.ecls(k) : 'tri'}"/>`; }).join('');
  const vs = pos.map(([x, y], i) => `<g class="v ${o.vcls ? o.vcls(i) : ''}"${o.tap ? ` data-v="${i}"` : ''}><circle cx="${x}" cy="${y}" r="${vr}"/><text x="${x}" y="${y + (o.small ? 4 : 6)}">${lab(i)}</text></g>`).join('');
  return `<svg class="sat cert${o.tap ? '' : ' ro'}${o.small ? ' mini' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'Graphe'}">${ln}${vs}</svg>`;
}

/* ---------- progression ---------- */
function win(id, n) {
  const old = P.st[id] || 0, nw = Math.max(0, n - old);
  if (n > old) { P.st[id] = n; save(); }
  if (nw) AG.game.reward(15 * nw, 0, 'red');
  if (n > 0) { AG.game.fx.confetti(n * 50); AG.game.fx.banner(n === 3 ? 'PARFAIT' : 'ATELIER RÉUSSI', starTxt(n)); AG.game.beep([[523, .08], [659, .08], [784, .08], [1047, .2]]); }
  return nw;
}
const head = (name, extra) => `<div class="qhead"><b>${esc(name)}</b><span id="rdInfo">${extra || ''}</span><button class="btn sec" id="rdQuit">Ateliers</button></div>`;
const wireQuit = () => { $('rdQuit').onclick = menu; };
const toTop = () => { if (innerWidth < 700) box().scrollIntoView({ block: 'start' }); };
function go(l) { if (AG.wipe) AG.wipe(); l.play(); toTop(); }
const msgP = (m, ok) => `<p id="rdMsg" class="nderr${ok ? ' ok' : ''}" aria-live="polite">${m || ''}</p>`;
function endScreen(id, name, err, replay, txt, s) {
  if (s === undefined) s = err === 0 ? 3 : err <= 2 ? 2 : 1;
  const nw = win(id, s), nx = nextOf(id);
  box().innerHTML = head(name) + `<div class="big">${err} erreur${err > 1 ? 's' : ''}</div><p class="tmstars">${starTxt(s)}</p><p>${txt}${nw ? ` <b>+${15 * nw} XP.</b>` : ''}</p>
    ${s < 3 ? `<p class="mute">${s === 0 ? 'Une étoile demande au plus 4 erreurs. ' : ''}Trois étoiles sans aucune erreur, deux avec au plus deux.</p>` : ''}
    <div class="row" style="margin-top:10px">${nx ? `<button class="btn" id="rdNext">Suivant : ${esc(nx.name)}</button>` : ''}<button class="btn sec" id="rdAgain">Rejouer</button><button class="btn sec" id="rdBack">Tous les ateliers</button></div>`;
  wireQuit();
  if (nx) $('rdNext').onclick = () => go(nx);
  $('rdAgain').onclick = () => go({ play: replay }); $('rdBack').onclick = menu;
  toTop();
}
// boutons de choix (QCM intégré à une étape)
const optsH = opts => `<div class="mgo">${opts.map((o, i) => `<button class="btn sec" data-o="${i}">${o}</button>`).join('')}</div>`;
const onOpts = f => box().querySelectorAll('[data-o]').forEach(b => b.onclick = () => f(+b.dataset.o, b));

/* =====================================================================
   A. CONSTRUIRE LES GADGETS
   ===================================================================== */

/* ---------- A1 : Stable ≤p Clique (graphe complémentaire) ---------- */
function lvClique() {
  const id = 'a1', name = 'Stable vers Clique', N = 2; let err = 0, r = 0;
  const one = () => {
    const n = 5; let E, k; do { E = rg(n, .5); k = R.int(2, 3); } while (E.size < 3 || E.size > 7);
    const C = comp(n, E), al = alpha(n, E), yes = al >= k;
    const KO = R.shuffle(uniq([k, n - k, k + 1, n, k - 1]).slice(0, 4));
    let ph = 0, mine = new Set(), pick = null, sel = new Set(), msg = '', ok = false;
    const draw = () => {
      const step = ph === 0 ? `<b>Étape 1.</b> Trace le graphe complémentaire G' : touche deux sommets pour ajouter ou retirer l'arête qui les relie. Dans G', deux sommets sont reliés exactement quand ils ne le sont pas dans G.`
        : ph === 1 ? `<b>Étape 2.</b> Quelle taille de clique faut-il demander dans G' ?`
        : ph === 2 ? `<b>Étape 3.</b> G a-t-il un stable de taille ${k} ? Si oui, touche dans G' les sommets de la clique qui lui correspond. Sinon, réponds qu'il n'y en a pas.` : '';
      box().innerHTML = head(name, `Graphe ${r + 1} / ${N} · erreurs : ${err}`) + `<p>Instance de Stable : le graphe G et k = ${k}.</p>
        <div class="rdpair"><figure><figcaption>G</figcaption>${gsvg(n, E)}</figure><figure><figcaption>G'${ph === 0 ? ' (à tracer)' : ''}</figcaption><div id="rdG2">${gsvg(n, ph === 0 ? mine : C, { tap: ph === 0 || ph === 2, vcls: i => (pick === i ? 'pk' : '') + (sel.has(i) ? ' sel' : ''), ecls: () => ph === 0 ? 'path' : 'tri' })}</div></figure></div>
        <p class="rdstep">${step}</p>${ph === 1 ? optsH(KO.map(v => `k' = ${v}`)) : ''}${msgP(msg, ok)}
        <div class="row">${ph === 0 ? '<button class="btn" id="rdChk">Vérifier G\'</button>' : ph === 2 ? '<button class="btn" id="rdChk">Valider la clique</button><button class="btn sec" id="rdNone">Il n\'y en a pas</button>' : ph === 3 ? `<button class="btn" id="rdGo">${r + 1 < N ? 'Graphe suivant' : 'Résultat'}</button>` : ''}</div>`;
      wireQuit();
      box().querySelectorAll('#rdG2 [data-v]').forEach(g => g.onclick = () => tap(+g.dataset.v));
      if (ph === 1) onOpts(i => {
        if (KO[i] === k) { ph = 2; ok = true; msg = `✓ k' = k : les sommets d'un stable de G ne sont jamais reliés dans G, donc ils le sont tous dans G'. Un stable de G est une clique de G', de même taille.`; beepOk(); }
        else { err++; ok = false; msg = `Non : un stable de taille k de G devient une clique de taille k de G', donc k' = k. (n − k, c'est pour la couverture de sommets.)`; beepKo(); }
        draw();
      });
      if ($('rdChk')) $('rdChk').onclick = chk;
      if ($('rdNone')) $('rdNone').onclick = none;
      if ($('rdGo')) $('rdGo').onclick = () => { r++; r < N ? one() : endScreen(id, name, err, lvClique, 'Stable ≤p Clique : (G, k) ↦ (Ḡ, k). Le complémentaire se calcule en O(n²), et un stable de G est exactement une clique de Ḡ.'); };
    };
    const tap = i => {
      msg = ''; ok = false;
      if (ph === 0) { if (pick === null) pick = i; else if (pick === i) pick = null; else { const e = ek(pick, i); mine.has(e) ? mine.delete(e) : mine.add(e); pick = null; beepTap(); } }
      else sel.has(i) ? sel.delete(i) : sel.add(i);
      draw();
    };
    const chk = () => {
      if (ph === 0) {
        const miss = [...C].filter(e => !mine.has(e)).length, extra = [...mine].filter(e => !C.has(e)).length;
        if (!miss && !extra) { ph = 1; ok = true; msg = '✓ G\' est bien le complémentaire de G.'; beepOk(); }
        else { err++; ok = false; msg = [miss ? `${miss} arête${miss > 1 ? 's' : ''} manque${miss > 1 ? 'nt' : ''}` : '', extra ? `${extra} arête${extra > 1 ? 's' : ''} en trop (elle${extra > 1 ? 's' : ''} existe${extra > 1 ? 'nt' : ''} déjà dans G)` : ''].filter(Boolean).join(', ') + '.'; beepKo(); }
      } else {
        const s = [...sel], bad = s.some(a => s.some(b => a < b && !C.has(ek(a, b))));
        if (s.length !== k) { err++; ok = false; msg = `Il faut exactement ${k} sommets.`; beepKo(); }
        else if (bad) { err++; ok = false; msg = 'Deux des sommets choisis ne sont pas reliés dans G\' : ce n\'est pas une clique.'; beepKo(); }
        else { ph = 3; ok = true; msg = `✓ ${setTxt(maskOf(sel))} est une clique de G', donc un stable de G : la réponse est oui des deux côtés.`; beepOk(); }
      }
      draw();
    };
    const none = () => {
      if (yes) { err++; ok = false; msg = `G a bien un stable de taille ${k}, par exemple ${setTxt(stables(n, E, k)[0])}. Cherche la clique correspondante dans G'.`; beepKo(); }
      else { ph = 3; ok = true; sel.clear(); msg = `✓ Exact : le plus grand stable de G a ${al} sommet${al > 1 ? 's' : ''}, et G' n'a pas non plus de clique de taille ${k}. La réponse est non des deux côtés : c'est l'équivalence de la réduction.`; beepOk(); }
      draw();
    };
    draw();
  };
  one();
}

/* ---------- A2 : Stable ≤p Couverture de sommets (k' = n − k) ---------- */
function lvCover() {
  const id = 'a2', name = 'Stable vers Couverture', N = 2; let err = 0, r = 0;
  const one = () => {
    const n = 6; let E; do { E = rg(n, .45); } while (E.size < 5 || E.size > 8);
    const k = R.int(2, Math.min(3, alpha(n, E))), S = R.pick(stables(n, E, k));
    const KO = R.shuffle(uniq([n - k, k, n, n - k + 1, k + 1]).slice(0, 4));
    const CONV = R.shuffle(['Une arête entre deux sommets hors de C ne serait pas couverte', 'Parce que C est lui-même un stable', 'Parce que |V ∖ C| ≥ k suffit à en faire un stable', 'Parce que G est biparti']), CG = CONV.indexOf('Une arête entre deux sommets hors de C ne serait pas couverte');
    let ph = 0, sel = new Set(), bad = new Set(), msg = '', ok = false;
    const draw = () => {
      const step = ph === 0 ? '<b>Étape 1.</b> Quelle taille k\' de couverture faut-il demander dans le même graphe G ?'
        : ph === 1 ? `<b>Étape 2.</b> Le stable S = ${setTxt(S)} (en jaune) a ${k} sommets. Touche les sommets d'une couverture de taille n − k = ${n - k} : chaque arête doit avoir au moins une extrémité choisie.`
        : ph === 2 ? '<b>Étape 3.</b> Dans l\'autre sens : si C est une couverture de taille ≤ n − k, pourquoi V ∖ C est-il un stable ?' : '';
      box().innerHTML = head(name, `Graphe ${r + 1} / ${N} · erreurs : ${err}`) + `<p>Instance de Stable : le graphe G (n = ${n}) et k = ${k}. Instance de Couverture : (G, k').</p>
        <div id="rdG">${gsvg(n, E, { tap: ph === 1, vcls: i => (S >> i & 1 && ph >= 1 ? 'pk' : '') + (sel.has(i) ? ' sel' : ''), ecls: e => bad.has(e) ? 'clash' : 'tri' })}</div>
        <p class="rdstep">${step}</p>${ph === 0 ? optsH(KO.map(v => `k' = ${v}`)) : ph === 2 ? optsH(CONV) : ''}${msgP(msg, ok)}
        <div class="row">${ph === 1 ? '<button class="btn" id="rdChk">Valider la couverture</button>' : ph === 3 ? `<button class="btn" id="rdGo">${r + 1 < N ? 'Graphe suivant' : 'Résultat'}</button>` : ''}</div>`;
      wireQuit();
      box().querySelectorAll('#rdG [data-v]').forEach(g => g.onclick = () => { const i = +g.dataset.v; sel.has(i) ? sel.delete(i) : sel.add(i); bad.clear(); msg = ''; draw(); });
      if (ph === 0) onOpts(i => {
        if (KO[i] === n - k) { ph = 1; ok = true; msg = '✓ k\' = n − k : S est un stable exactement quand V ∖ S est une couverture.'; beepOk(); }
        else { err++; ok = false; msg = 'Non. Pense au complémentaire du stable : combien de sommets reste-t-il ?'; beepKo(); }
        draw();
      });
      if (ph === 2) onOpts(i => {
        if (i === CG) { ph = 3; ok = true; msg = '✓ Si deux sommets hors de C étaient reliés, cette arête n\'aurait aucune extrémité dans C. Donc V ∖ C est un stable de taille ≥ k : les deux sens sont prouvés.'; beepOk(); }
        else { err++; ok = false; msg = 'Non. Regarde une arête dont les deux extrémités seraient hors de C.'; beepKo(); }
        draw();
      });
      if ($('rdChk')) $('rdChk').onclick = () => {
        bad = new Set([...E].filter(e => { const [a, b] = ends(e); return !sel.has(a) && !sel.has(b); }));
        if (bad.size) { err++; ok = false; msg = `${bad.size} arête${bad.size > 1 ? 's' : ''} sans extrémité choisie (en rouge).`; beepKo(); }
        else if (sel.size !== n - k) { err++; ok = false; msg = `C'est bien une couverture, mais il faut exactement n − k = ${n - k} sommets.`; beepKo(); }
        else { ph = r === N - 1 ? 2 : 3; ok = true; const eq = maskOf(sel) === ((1 << n) - 1 ^ S); msg = `✓ Couverture de taille ${n - k}. ${eq ? 'C\'est exactement V ∖ S : une arête ne peut pas avoir ses deux extrémités dans le stable S, donc l\'une est dans V ∖ S.' : `Ce n'est pas V ∖ S, mais son complémentaire ${setTxt((1 << n) - 1 ^ maskOf(sel))} est un autre stable de taille ${k}.`}`; beepOk(); }
        draw();
      };
      if ($('rdGo')) $('rdGo').onclick = () => { r++; r < N ? one() : endScreen(id, name, err, lvCover, 'Stable ≤p Couverture : (G, k) ↦ (G, n − k), en temps linéaire. S est un stable ssi V ∖ S est une couverture.'); };
    };
    draw();
  };
  one();
}

/* ---------- A3 : SAT ≤p 3-SAT (découpage des longues clauses) ---------- */
function lvSat3() {
  const id = 'a3', name = 'SAT vers 3-SAT'; let err = 0;
  const parts = R.shuffle([4, 5]).slice(0, 1).concat(['pad', 6]); let pi = 0;
  const next = () => { if (pi >= parts.length) return endScreen(id, name, err, lvSat3, 'SAT ≤p 3-SAT : une clause de p > 3 littéraux devient p − 2 clauses chaînées par p − 3 variables fraîches ; les clauses courtes sont complétées avec des variables fraîches dans tous les signes. Taille linéaire.'); const p = parts[pi++]; p === 'pad' ? pad() : build(p); };
  const info = () => `Partie ${pi} / ${parts.length} · erreurs : ${err}`;
  function build(m) {
    const L = [...Array(m).keys()].map(i => ({ v: i + 1, n: Math.random() < .4 })), lt = l => (l.n ? '¬' : '') + 'x' + sub(l.v);
    const vals = [...L.map((l, i) => ['l' + i, lt(l)]), ...[...Array(m - 3).keys()].flatMap(j => [['y' + (j + 1), 'y' + sub(j + 1)], ['n' + (j + 1), '¬y' + sub(j + 1)]])];
        const slots = [...Array(m - 2)].map(() => ['', '', '']);
    let msg = '', ok = false, tries = 0, done = false;
    const val = (v, t, y) => v[0] === 'l' ? !!(t >> +v.slice(1) & 1) : v[0] === 'y' ? !!(y >> (+v.slice(1) - 1) & 1) : !(y >> (+v.slice(1) - 1) & 1);
    const verdict = () => {
      const ts = [...Array(1 << m).keys()].sort((a, b) => bits(a) - bits(b));
      for (const t of ts) {
        const orig = t !== 0;
        let some = false; for (let y = 0; y < 1 << (m - 3) && !some; y++) some = slots.every(c => c.some(v => val(v, t, y)));
        if (orig !== some) return { t, orig };
      }
      return null;
    };
    const draw = () => {
      box().innerHTML = head(name, info()) + `<p>Clause à transformer (${m} littéraux) :</p><p class="mgq math">(${L.map(lt).join(' ∨ ')})</p>
        <p class="rdstep">Écris ${m - 2} clauses de 3 littéraux, avec les variables fraîches ${[...Array(m - 3).keys()].map(j => 'y' + sub(j + 1)).join(', ')}. La formule obtenue doit être satisfiable (en choisissant bien les y) exactement quand la clause d'origine est vraie.</p>
        <div class="rdcls">${slots.map((c, ci) => `<div class="rdcl">${ci ? '<i>∧</i>' : '<i></i>'}(${c.map((v, si) => `<select data-c="${ci}" data-s="${si}" aria-label="Clause ${ci + 1}, littéral ${si + 1}" ${done ? 'disabled' : ''}><option value="">…</option>${vals.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`).join(' ∨ ')})</div>`).join('')}</div>
        ${tries >= 2 && !done ? `<p class="mute">Indice : (ℓ${sub(1)} ∨ ℓ${sub(2)} ∨ y${sub(1)}) ∧ (¬y${sub(1)} ∨ ℓ${sub(3)} ∨ y${sub(2)}) ∧ … ∧ (¬y${sub(m - 3)} ∨ ℓ${sub(m - 1)} ∨ ℓ${sub(m)}).</p>` : ''}
        ${msgP(msg, ok)}<div class="row">${done ? `<button class="btn" id="rdGo">Continuer</button>` : '<button class="btn" id="rdChk">Vérifier</button>'}</div>`;
      wireQuit();
      box().querySelectorAll('select[data-c]').forEach(s => s.onchange = () => { slots[+s.dataset.c][+s.dataset.s] = s.value; });
      if ($('rdChk')) $('rdChk').onclick = () => {
        if (slots.some(c => c.some(v => !v))) { ok = false; msg = 'Remplis toutes les cases.'; return draw(); }
        const v = verdict();
        if (!v) { done = true; ok = true; msg = '✓ Formule équisatisfiable. Si un ℓᵢ est vrai, on met à vrai les y avant lui et à faux ceux après ; si tous les ℓᵢ sont faux, la chaîne force y₁, y₂, … à vrai et la dernière clause tombe.'; beepOk(); }
        else {
          err++; tries++; ok = false; beepKo();
          const tl = L.filter((_, i) => v.t >> i & 1).map(lt);
          msg = v.orig ? `Si seul${tl.length > 1 ? 's' : ''} ${tl.join(', ')} ${tl.length > 1 ? 'sont vrais' : 'est vrai'}, la clause d'origine est vraie, mais aucun choix des y ne rend ta formule vraie : une instance positive devient négative.`
            : 'Si tous les littéraux de la clause sont faux, ta formule reste satisfiable avec un bon choix des y : une instance négative devient positive.';
        }
        draw();
      };
      if ($('rdGo')) $('rdGo').onclick = next;
    };
    draw();
  }
  function pad() {
    const two = Math.random() < .5;
    const Q = two ? { c: '(ℓ₁ ∨ ℓ₂)', good: '(ℓ₁ ∨ ℓ₂ ∨ z) ∧ (ℓ₁ ∨ ℓ₂ ∨ ¬z)', bad: ['(ℓ₁ ∨ ℓ₂ ∨ z)', '(ℓ₁ ∨ ℓ₂ ∨ ¬ℓ₁)', '(ℓ₁ ∨ z ∨ z′) ∧ (ℓ₂ ∨ ¬z ∨ ¬z′)'],
      why: 'Avec z et ¬z, l\'une des deux clauses a son z faux : il faut ℓ₁ ∨ ℓ₂. (ℓ₁ ∨ ℓ₂ ∨ z) seul est satisfait par z = vrai ; (ℓ₁ ∨ ℓ₂ ∨ ¬ℓ₁) est une tautologie ; la dernière se satisfait avec z ≠ z′ même si ℓ₁ et ℓ₂ sont faux.' }
      : { c: '(ℓ)', good: '(ℓ ∨ z ∨ z′) ∧ (ℓ ∨ z ∨ ¬z′) ∧ (ℓ ∨ ¬z ∨ z′) ∧ (ℓ ∨ ¬z ∨ ¬z′)', bad: ['(ℓ ∨ z ∨ z′)', '(ℓ ∨ z ∨ ¬z)', '(ℓ ∨ z ∨ z′) ∧ (ℓ ∨ ¬z ∨ ¬z′)'],
      why: 'Les quatre combinaisons de signes de z, z′ : pour toute valeur de z et z′, une des clauses a ses deux littéraux frais faux, et impose ℓ. Les autres propositions se satisfont sans ℓ (par exemple avec z ≠ z′ pour la dernière).' };
    const opts = R.shuffle([Q.good, ...Q.bad]); let msg = '', ok = false, done = false;
    const draw = () => {
      box().innerHTML = head(name, info()) + `<p>Les clauses trop courtes doivent aussi avoir exactement 3 littéraux, sans changer la satisfiabilité. Par quoi remplacer</p><p class="mgq math">${Q.c}</p><p class="mute">z et z′ sont des variables fraîches.</p>${optsH(opts)}${msgP(msg, ok)}${done ? '<div class="row"><button class="btn" id="rdGo">Continuer</button></div>' : ''}`;
      wireQuit();
      if (!done) onOpts(i => { if (opts[i] === Q.good) { done = true; ok = true; msg = '✓ ' + Q.why; beepOk(); } else { err++; ok = false; msg = 'Non : cherche une valeur des variables fraîches qui satisfait cette proposition alors que la clause d\'origine est fausse.'; beepKo(); } draw(); });
      else { box().querySelectorAll('[data-o]').forEach(b => { b.disabled = true; if (opts[+b.dataset.o] === Q.good) b.classList.add('ok'); }); $('rdGo').onclick = next; }
    };
    draw();
  }
  next();
}

/* ---------- A4 : Cycle hamiltonien ≤p Voyageur de commerce ---------- */
function lvTsp() {
  const id = 'a4', name = 'Cycle hamiltonien vers Voyageur', n = 5, wants = R.shuffle([true, false]); let err = 0, r = 0;
  const one = () => {
    let E; do { E = rg(n, R.pick([.4, .5, .6])); } while (E.size < 5 || E.size > 8 || [...Array(n).keys()].some(v => ![...E].some(e => ends(e).includes(v))) || hamCycle(n, E) !== wants[r]);
    const hc = wants[r], W = {}, BO = R.shuffle([n, n - 1, n + 1, 2 * n]);
    let ph = 0, wrong = new Set(), tour = [], msg = '', ok = false;
    const cost = t => t.reduce((s, v, i) => s + (E.has(ek(v, t[(i + 1) % t.length])) ? 1 : 2), 0);
    const draw = () => {
      const tE = tour.length > 1 ? tour.slice(1).map((v, i) => ek(tour[i], v)).concat(tour.length === n ? [ek(tour[n - 1], tour[0])] : []) : [];
      const all = new Set([...E, ...tE]);
      const step = ph === 0 ? '<b>Étape 1.</b> Remplis la matrice des poids du graphe complet : touche une case pour choisir 1 ou 2.'
        : ph === 1 ? '<b>Étape 2.</b> Quelle borne B donner au voyageur ?'
        : ph === 2 ? `<b>Étape 3.</b> Existe-t-il une tournée de coût ≤ ${n} ? Touche les ${n} villes dans l'ordre (toutes les paires sont reliées dans le graphe complet), ou réponds qu'il n'y en a pas.` : '';
      let mat = `<div class="rdmat" style="--k:${n}"><span></span>${[...Array(n).keys()].map(j => `<span class="th">${lab(j)}</span>`).join('')}`;
      for (let i = 0; i < n; i++) { mat += `<span class="th">${lab(i)}</span>`; for (let j = 0; j < n; j++) { const w = W[ek(i, j)]; mat += i === j ? '<span>—</span>' : i < j && ph === 0 ? `<button data-w="${ek(i, j)}" class="${wrong.has(ek(i, j)) ? 'ko' : ''}" aria-label="Poids ${lab(i)}${lab(j)}">${w || '·'}</button>` : `<span>${w || '·'}</span>`; } }
      mat += '</div>';
      box().innerHTML = head(name, `Graphe ${r + 1} / 2 · erreurs : ${err}`) + `<p>Instance de Cycle hamiltonien : le graphe G (n = ${n}). On construit une instance du Voyageur : poids sur toutes les paires de villes, et une borne B.</p>
        <div class="rdpair"><figure><figcaption>G${tour.length ? ' et ta tournée' : ''}</figcaption><div id="rdG">${gsvg(n, all, { tap: ph === 2, vcls: i => tour.includes(i) ? 'sel' : '', ecls: e => tE.includes(e) ? (E.has(e) ? 'path' : 'cf') : 'tri' })}</div></figure><figure><figcaption>Poids</figcaption>${mat}</figure></div>
        <p class="rdstep">${step}</p>${ph === 1 ? optsH(BO.map(b => `B = ${b}`)) : ''}
        ${ph >= 2 && tour.length ? `<p>Tournée : ${tour.map(lab).join(' → ')}${tour.length === n ? ' → ' + lab(tour[0]) + `, coût ${cost(tour)}` : ''}</p>` : ''}${msgP(msg, ok)}
        <div class="row">${ph === 0 ? '<button class="btn" id="rdChk">Vérifier les poids</button>' : ph === 2 ? '<button class="btn" id="rdChk">Valider la tournée</button><button class="btn sec" id="rdUndo">Effacer</button><button class="btn sec" id="rdNone">Aucune tournée ≤ B</button>' : ph === 3 ? `<button class="btn" id="rdGo">${r + 1 < 2 ? 'Graphe suivant' : 'Résultat'}</button>` : ''}</div>`;
      wireQuit();
      box().querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const k = b.dataset.w; W[k] = W[k] === 1 ? 2 : W[k] === 2 ? undefined : 1; wrong.delete(k); msg = ''; beepTap(); draw(); });
      box().querySelectorAll('#rdG [data-v]').forEach(g => g.onclick = () => { const i = +g.dataset.v; msg = ''; if (tour.includes(i)) { if (i === tour[tour.length - 1]) tour.pop(); } else if (tour.length < n) tour.push(i); draw(); });
      if (ph === 1) onOpts(i => {
        if (BO[i] === n) { ph = 2; ok = true; msg = `✓ B = n = ${n} : une tournée a ${n} arêtes, toutes de poids ≥ 1, donc coût ≤ ${n} ssi elle n'utilise que des arêtes de G.`; beepOk(); }
        else { err++; ok = false; msg = BO[i] > n ? 'Trop large : une tournée pourrait emprunter une paire absente de G (poids 2) et passer quand même.' : 'Trop petit : une tournée a n arêtes de poids au moins 1, aucune ne passerait.'; beepKo(); }
        draw();
      });
      if ($('rdChk')) $('rdChk').onclick = () => {
        if (ph === 0) {
          const ps = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) ps.push(ek(a, b));
          wrong = new Set(ps.filter(p => W[p] !== (E.has(p) ? 1 : 2)));
          if (!wrong.size) { ph = 1; ok = true; msg = '✓ Poids 1 sur les arêtes de G, 2 sur les paires absentes.'; beepOk(); }
          else { err++; ok = false; msg = `${wrong.size} case${wrong.size > 1 ? 's' : ''} à revoir (en rouge). Une arête de G vaut 1, une paire non reliée vaut 2.`; beepKo(); }
        } else {
          if (tour.length < n) { ok = false; msg = `La tournée doit passer par les ${n} villes.`; }
          else if (cost(tour) > n) { err++; ok = false; msg = `Coût ${cost(tour)} > ${n} : la tournée emprunte une paire absente de G (en pointillés).`; beepKo(); }
          else { ph = 3; ok = true; msg = '✓ Tournée de coût n : elle n\'utilise que des arêtes de G, c\'est un cycle hamiltonien.'; beepOk(); }
        }
        draw();
      };
      if ($('rdUndo')) $('rdUndo').onclick = () => { tour = []; msg = ''; draw(); };
      if ($('rdNone')) $('rdNone').onclick = () => {
        if (hc) { err++; ok = false; msg = 'Il y en a une : G a un cycle hamiltonien, cherche-le.'; beepKo(); }
        else { ph = 3; ok = true; tour = []; msg = `✓ Aucune : G n'a pas de cycle hamiltonien, donc toute tournée emprunte au moins une paire de poids 2 et coûte au moins ${n + 1}.`; beepOk(); }
        draw();
      };
      if ($('rdGo')) $('rdGo').onclick = () => { r++; r < 2 ? one() : endScreen(id, name, err, lvTsp, 'Cycle hamiltonien ≤p Voyageur : graphe complet, poids 1 sur les arêtes de G et 2 ailleurs, borne B = n. n(n − 1)/2 poids à écrire : polynomial.'); };
    };
    draw();
  };
  one();
}

/* ---------- A5 : 3-SAT ≤p Somme d'un sous-ensemble (chiffres en base 10) ---------- */
function lvSubset() {
  const id = 'a5', name = '3-SAT vers Somme'; let err = 0;
  let Cl; do { Cl = [0, 1, 2].map(() => [0, 1, 2].map(v => ({ v, n: Math.random() < .5 }))); } while (uniq(Cl.map(c => c.map(l => +l.n).join(''))).length < 3);
  const lt = l => (l.n ? '¬' : '') + 'x' + sub(l.v + 1);
  const rows = [0, 1, 2].flatMap(v => [{ t: 'x' + sub(v + 1), v, n: false }, { t: '¬x' + sub(v + 1), v, n: true }]).concat([0, 1, 2].flatMap(c => [{ t: 'g' + sub(c + 1), c }, { t: 'h' + sub(c + 1), c }]));
  const cols = ['x₁', 'x₂', 'x₃', 'C₁', 'C₂', 'C₃'];
  const exp = rows.map(rw => cols.map((_, j) => j < 3 ? +(rw.c === undefined && rw.v === j) : rw.c !== undefined ? +(rw.c === j - 3) : +Cl[j - 3].some(l => l.v === rw.v && l.n === rw.n)));
  const U = rows.map((rw, i) => exp[i].map((d, j) => j < 3 || rw.c !== undefined ? d : 0));
  const TG = [1, 1, 1, 3, 3, 3], TO = R.shuffle(['1 1 1 3 3 3', '1 1 1 1 1 1', '2 2 2 3 3 3', '1 1 1 5 5 5']);
  let ph = 0, wrong = new Set(), chosen = new Set(), msg = '', ok = false;
  const sums = () => cols.map((_, j) => [...chosen].reduce((s, i) => s + U[i][j], 0));
  const draw = () => {
    const step = ph === 0 ? '<b>Étape 1.</b> Les colonnes de variables et les nombres de remplissage g, h sont déjà écrits. Pour chaque littéral, mets un 1 dans la colonne de chaque clause qui le contient (touche une case).'
      : ph === 1 ? '<b>Étape 2.</b> Quelle cible T faut-il viser, chiffre par chiffre ?'
      : ph === 2 ? '<b>Étape 3.</b> Trouve un sous-ensemble de somme T : touche les noms des lignes à prendre. Il correspond à une valuation qui satisfait la formule.' : '';
    const S = sums();
    box().innerHTML = head(name, `Erreurs : ${err}`) + `<p>Formule : <b class="math">${Cl.map(c => '(' + c.map(lt).join(' ∨ ') + ')').join(' ∧ ')}</b> avec C₁, C₂, C₃ ses trois clauses.</p>
      <p class="mute">Chaque ligne est un nombre écrit en base 10. Une colonne ne dépasse jamais 5, donc pas de retenue : on additionne colonne par colonne.</p>
      <div class="rdtab" style="--k:${cols.length}"><span></span>${cols.map(c => `<span class="th">${c}</span>`).join('')}
      ${rows.map((rw, i) => `${ph === 2 || ph === 3 ? `<button class="rdrow${chosen.has(i) ? ' on' : ''}" data-r="${i}" ${ph === 3 ? 'disabled' : ''}>${rw.t}</button>` : `<span class="th">${rw.t}</span>`}${U[i].map((d, j) => j >= 3 && rw.c === undefined && ph === 0 ? `<button data-u="${i},${j}" class="${wrong.has(i + ',' + j) ? 'ko' : ''}">${d}</button>` : `<span class="${chosen.has(i) ? 'on' : ''}">${d}</span>`).join('')}`).join('')}
      ${ph >= 2 ? `<span class="th">Somme</span>${S.map((s, j) => `<span class="${s === TG[j] ? 'okc' : 'koc'}">${s}</span>`).join('')}<span class="th">T</span>${TG.map(t => `<span>${t}</span>`).join('')}` : ''}</div>
      <p class="rdstep">${step}</p>${ph === 1 ? optsH(TO.map(t => 'T = ' + t)) : ''}${msgP(msg, ok)}
      <div class="row">${ph === 0 ? '<button class="btn" id="rdChk">Vérifier le tableau</button>' : ph === 2 ? '<button class="btn" id="rdChk">Valider le sous-ensemble</button>' : ph === 3 ? '<button class="btn" id="rdGo">Résultat</button>' : ''}</div>`;
    wireQuit();
    box().querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.u.split(',').map(Number); U[i][j] ^= 1; wrong.delete(i + ',' + j); msg = ''; beepTap(); draw(); });
    box().querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const i = +b.dataset.r; chosen.has(i) ? chosen.delete(i) : chosen.add(i); msg = ''; draw(); });
    if (ph === 1) onOpts(i => {
      if (TO[i] === '1 1 1 3 3 3') { ph = 2; ok = true; msg = '✓ 1 par variable : on prend exactement un nombre parmi x et ¬x. 3 par clause : les remplissages g, h apportent au plus 2, il faut donc au moins un littéral vrai dans chaque clause.'; beepOk(); }
      else { err++; ok = false; msg = 'Non. Une colonne de variable doit forcer « x ou ¬x, pas les deux » ; une colonne de clause doit forcer au moins un littéral vrai, sachant que g et h apportent 2 au plus.'; beepKo(); }
      draw();
    });
    if ($('rdChk')) $('rdChk').onclick = () => {
      if (ph === 0) {
        wrong = new Set(); rows.forEach((rw, i) => { if (rw.c === undefined) for (let j = 3; j < 6; j++) if (U[i][j] !== exp[i][j]) wrong.add(i + ',' + j); });
        if (!wrong.size) { ph = 1; ok = true; msg = '✓ Tableau correct.'; beepOk(); }
        else { err++; ok = false; msg = `${wrong.size} case${wrong.size > 1 ? 's' : ''} à revoir (en rouge) : le chiffre vaut 1 quand le littéral de la ligne apparaît dans la clause de la colonne.`; beepKo(); }
      } else {
        const S2 = sums(), badV = [0, 1, 2].filter(j => S2[j] !== 1), badC = [3, 4, 5].filter(j => S2[j] !== 3);
        if (!badV.length && !badC.length) {
          ph = 3; ok = true; beepOk();
          const val = [0, 1, 2].map(v => [...chosen].some(i => rows[i].v === v && rows[i].c === undefined && !rows[i].n));
          msg = `✓ Somme atteinte. Valuation lue : ${val.map((b, v) => `x${sub(v + 1)} = ${b ? 'vrai' : 'faux'}`).join(', ')}. Chaque clause a au moins un littéral vrai, les g, h complètent jusqu'à 3.`;
        } else { err++; ok = false; beepKo(); msg = badV.length ? `Colonne ${cols[badV[0]]} : il faut exactement un nombre parmi ${cols[badV[0]]} et ¬${cols[badV[0]]}.` : `Colonne ${cols[badC[0]]} : la somme vaut ${S2[badC[0]]}, il faut 3. Ajuste les remplissages ou change de littéral.`; }
      }
      draw();
    };
    if ($('rdGo')) $('rdGo').onclick = () => endScreen(id, name, err, lvSubset, '3-SAT ≤p Somme d\'un sous-ensemble : 2n + 2m nombres de n + m chiffres. Leur valeur est exponentielle, mais leur écriture est polynomiale, et c\'est ce qui compte.');
  };
  draw();
}

/* ---------- A6 : l'arrêt H vers un problème P (fabrique de M') ---------- */
// L(M') et domaine d'arrêt selon le prélude p, la fin f et selon que M s'arrête (h) ou non sur w
const PRE = ['ignorer x', 'si x ≠ ε : rejeter', 'si x est de la forme aⁿbⁿ : accepter', 'si x = ε : boucler'];
const FIN = ['accepter', 'rejeter', 'boucler'];
const MT = [
  { h: [['all', 'all'], ['none', 'all'], ['none', 'none']], n: ['none', 'none'] },
  { h: [['eps', 'all'], ['none', 'all'], ['none', 'noneps']], n: ['none', 'noneps'] },
  { h: [['all', 'all'], ['anbn', 'all'], ['anbn', 'anbn']], n: ['anbn', 'anbn'] },
  { h: [['noneps', 'noneps'], ['none', 'noneps'], ['none', 'none']], n: ['none', 'none'] },
];
const LN = { all: 'Σ*', none: '∅', eps: '{ε}', anbn: '{aⁿbⁿ}', noneps: 'Σ* ∖ {ε}' };
const HN = { all: 'sur toute entrée', none: 'sur aucune entrée', noneps: 'sur toute entrée sauf ε', anbn: 'seulement sur les aⁿbⁿ' };
const TGT = [
  ['{ ⟨M⟩ | M accepte ε }', L => L === 'all' || L === 'eps'],
  ['{ ⟨M⟩ | L(M) = ∅ }', L => L === 'none'],
  ['{ ⟨M⟩ | L(M) = Σ* }', L => L === 'all'],
  ['{ ⟨M⟩ | L(M) est fini }', L => L === 'none' || L === 'eps'],
  ['{ ⟨M⟩ | L(M) est infini }', L => ['all', 'anbn', 'noneps'].includes(L)],
  ['{ ⟨M⟩ | L(M) est régulier }', L => L !== 'anbn'],
  ['{ ⟨M⟩ | L(M) n\'est pas régulier }', L => L === 'anbn'],
  ['{ ⟨M⟩ | L(M) = {ε} }', L => L === 'eps'],
  ['{ ⟨M⟩ | M s\'arrête sur toute entrée }', (L, H) => H === 'all'],
];
const CONC = ['P est indécidable, et même pas co-semi-décidable', 'P est indécidable, et même pas semi-décidable', 'P est semi-décidable mais pas décidable', 'Rien : la réduction va de P vers H'];
function lvHalt() {
  const id = 'a6', name = 'Arrêt vers P : fabrique M\'', list = R.sample(TGT, 3); let err = 0, k = 0;
  const one = () => {
    const [Pt, pred] = list[k]; let pre = '', fin = '', rel = '', ph = 0, msg = '', ok = false, cOpts = R.shuffle(CONC.map((t, i) => i)), want = 0;
    const sel = (key, vals, cur) => `<select id="rd${key}" ${ph ? 'disabled' : ''}><option value="">…</option>${vals.map((v, i) => `<option value="${i}" ${String(i) === cur ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
    const draw = () => {
      box().innerHTML = head(name, `Problème ${k + 1} / ${list.length} · erreurs : ${err}`) + `<p>Montre que <b class="math">P = ${esc(Pt)}</b> est indécidable par réduction depuis l'arrêt H = { ⟨M, w⟩ | M s'arrête sur w }.</p>
        <p class="rdstep">${ph === 0 ? 'À ⟨M, w⟩, on associe le code d\'une machine M\'. On ne lance pas M\' : on écrit son code. Choisis ses instructions pour que L(M\') change d\'appartenance à P selon que M s\'arrête ou non sur w.' : '<b>Dernière étape.</b> Qu\'est-ce que cette réduction prouve exactement ?'}</p>
        <div class="rdm"><b>M' sur l'entrée x :</b><div>1. ${sel('Pre', PRE, pre)}</div><div>2. simuler M sur w</div><div>3. si la simulation se termine : ${sel('Fin', FIN, fin)}</div><div><b>Alors</b> ⟨M, w⟩ ∈ H ⟺ ${sel('Rel', ['⟨M′⟩ ∈ P', '⟨M′⟩ ∉ P'], rel)}</div></div>
        ${ph === 1 ? optsH(cOpts.map(i => CONC[i])) : ''}${msgP(msg, ok)}
        <div class="row">${ph === 0 ? '<button class="btn" id="rdChk">Vérifier la machine</button>' : ph === 2 ? `<button class="btn" id="rdGo">${k + 1 < list.length ? 'Problème suivant' : 'Résultat'}</button>` : ''}</div>`;
      wireQuit();
      ['Pre', 'Fin', 'Rel'].forEach(x => { const s = $('rd' + x); if (s) s.onchange = () => { if (x === 'Pre') pre = s.value; else if (x === 'Fin') fin = s.value; else rel = s.value; }; });
      if ($('rdChk')) $('rdChk').onclick = () => {
        if (pre === '' || fin === '' || rel === '') { ok = false; msg = 'Choisis les trois éléments.'; return draw(); }
        const [Lh, Hh] = MT[+pre].h[+fin], [Ln, Hn] = MT[+pre].n, ph_ = pred(Lh, Hh), pn = pred(Ln, Hn);
        const desc = `Si M s'arrête sur w, L(M') = ${LN[Lh]} (M' s'arrête ${HN[Hh]}) ; sinon L(M') = ${LN[Ln]} (M' s'arrête ${HN[Hn]}).`;
        if (ph_ === pn) { err++; ok = false; beepKo(); msg = `${desc} Dans les deux cas ⟨M'⟩ ${ph_ ? '∈' : '∉'} P : cette machine ne distingue pas les deux cas.`; }
        else if ((rel === '0') !== ph_) { err++; ok = false; beepKo(); msg = `La machine est bonne, mais l'équivalence est à l'envers. ${desc}`; }
        else { ph = 1; ok = true; beepOk(); want = ph_ ? 0 : 1; msg = `✓ ${desc} Donc ⟨M, w⟩ ∈ H ⟺ ⟨M'⟩ ${ph_ ? '∈' : '∉'} P, et ⟨M, w⟩ ↦ ⟨M'⟩ est calculable.`; }
        draw();
      };
      if (ph === 1) onOpts(i => {
        const c = cOpts[i];
        if (c === want) { ph = 2; ok = true; beepOk(); msg = want === 0 ? '✓ H ≤ P : si P était décidable, H le serait. De plus co-H ≤ co-P, et co-H n\'est pas semi-décidable, donc co-P non plus : P n\'est pas co-semi-décidable.' : '✓ On a réduit H au complémentaire de P : H ≤ co-P, donc co-H ≤ P. Comme co-H n\'est pas semi-décidable, P ne l\'est pas non plus (et il est a fortiori indécidable).'; }
        else { err++; ok = false; beepKo(); msg = c === 3 ? 'Non : on a bien calculé une instance de P à partir d\'une instance de H, c\'est H ≤ P (ou H ≤ co-P), le bon sens.' : c === 2 ? 'Cette réduction ne montre aucune semi-décidabilité : pour ça, il faudrait réduire P vers un problème semi-décidable.' : `Regarde l'équivalence : ⟨M, w⟩ ∈ H ⟺ ⟨M'⟩ ${want === 0 ? '∈' : '∉'} P. ${want === 0 ? 'C\'est H ≤ P, donc co-H ≤ co-P.' : 'C\'est H ≤ co-P, donc co-H ≤ P.'} Et co-H n'est pas semi-décidable.`; }
        draw();
      });
      if ($('rdGo')) $('rdGo').onclick = () => { k++; k < list.length ? one() : endScreen(id, name, err, lvHalt, 'Le schéma est toujours le même : M\' ignore son entrée (ou presque), simule M sur w, puis fait quelque chose. L(M\') passe de « rien » à « tout » selon que M s\'arrête, et on regarde de quel côté de P tombe chaque cas.'); };
    };
    draw();
  };
  one();
}

/* =====================================================================
   B. REMETTRE LA PREUVE DANS L'ORDRE (et repérer l'étape fausse)
   ===================================================================== */
const NPORD = 'Ordre attendu : appartenance à NP, problème de départ, construction, taille de la construction, sens (⇒), sens (⇐), conclusion.';
const PROOFS = [
  { t: 'Stable est NP-complet', k: 'np', s: [
    'Stable ∈ NP : le certificat est un ensemble S de k sommets ; on vérifie en O(n²) qu\'aucune arête ne relie deux sommets de S.',
    'On part de 3-SAT, qui est NP-complet.',
    'À φ = C₁ ∧ … ∧ Cₘ, on associe G : un triangle par clause (un sommet par littéral) et une arête entre chaque x et ¬x de clauses différentes ; on pose k = m.',
    'G a 3m sommets et O(m²) arêtes : la construction est polynomiale.',
    '(⇒) Si une valuation satisfait φ, on choisit un littéral vrai par clause : ces m sommets ne contiennent jamais x et ¬x, donc ils forment un stable.',
    '(⇐) Un stable de taille m a exactement un sommet par triangle, et jamais x et ¬x : on rend vrais ces littéraux, ce qui satisfait chaque clause.',
    'Donc 3-SAT ≤p Stable, et Stable est NP-complet.'],
    bad: [['On réduit Stable à 3-SAT : à chaque graphe, on associe une formule satisfiable ssi le graphe a un stable de taille k.', 'Mauvais sens : Stable ≤p 3-SAT montrerait que Stable est « plus facile » que 3-SAT (donc dans NP), pas qu\'il est difficile.'],
      ['(⇐) Un stable de taille m peut contenir deux sommets d\'un même triangle : on n\'en garde qu\'un.', 'Impossible : les trois sommets d\'un triangle sont reliés, un stable en contient au plus un.'],
      ['Stable ∈ NP car on peut tester les C(n, k) ensembles de k sommets en temps polynomial.', 'C(n, k) n\'est pas polynomial quand k dépend de n. L\'appartenance à NP se montre par un certificat.']] },
  { t: 'Clique est NP-complet', k: 'np', s: [
    'Clique ∈ NP : le certificat est un ensemble de k sommets ; on vérifie les k(k − 1)/2 arêtes entre eux.',
    'On part de Stable, qui est NP-complet.',
    'À (G, k), on associe (Ḡ, k), où Ḡ est le graphe complémentaire de G.',
    'Ḡ se calcule en O(n²).',
    '(⇒) Les sommets d\'un stable S de G ne sont pas reliés dans G, donc ils le sont tous dans Ḡ : S est une clique de Ḡ.',
    '(⇐) Inversement, une clique de Ḡ est un stable de G, de même taille.',
    'Donc Stable ≤p Clique, et Clique est NP-complet.'],
    bad: [['À (G, k), on associe (Ḡ, n − k).', 'La taille est conservée : un stable de taille k devient une clique de taille k. Le n − k sert pour la couverture de sommets.'],
      ['Le sens (⇐) suffit : le sens (⇒) découle de l\'appartenance à NP.', 'Les deux sens de l\'équivalence sont nécessaires. L\'appartenance à NP est une question à part.']] },
  { t: 'Couverture de sommets est NP-complet', k: 'np', s: [
    'Couverture ∈ NP : le certificat est un ensemble C d\'au plus k\' sommets ; on vérifie que chaque arête a une extrémité dans C.',
    'On part de Stable, qui est NP-complet.',
    'À (G, k), on associe (G, n − k).',
    'La construction se fait en temps linéaire.',
    '(⇒) Si S est un stable de taille k, V ∖ S est une couverture de taille n − k : une arête ne peut pas avoir ses deux extrémités dans S.',
    '(⇐) Si C couvre G avec |C| ≤ n − k, V ∖ C est un stable de taille ≥ k : une arête entre deux sommets hors de C ne serait pas couverte.',
    'Donc Stable ≤p Couverture, et Couverture est NP-complet.'],
    bad: [['À (G, k), on associe (Ḡ, n − k).', 'Pas de complémentaire ici : on garde le même graphe. Le complémentaire sert pour Clique.'],
      ['(⇐) Une couverture C contient une extrémité de chaque arête, donc C est un stable.', 'C\'est V ∖ C qui est un stable, pas C.']] },
  { t: '3-SAT est NP-complet', k: 'np', s: [
    '3-SAT ∈ NP : le certificat est une valuation ; on évalue chaque clause.',
    'On part de SAT sous forme normale conjonctive, NP-complet par le théorème de Cook.',
    'Chaque clause (ℓ₁ ∨ … ∨ ℓₚ) avec p > 3 devient (ℓ₁ ∨ ℓ₂ ∨ y₁) ∧ (¬y₁ ∨ ℓ₃ ∨ y₂) ∧ … ∧ (¬yₚ₋₃ ∨ ℓₚ₋₁ ∨ ℓₚ), avec des variables y fraîches ; les clauses courtes sont complétées.',
    'Une clause de p littéraux donne p − 2 clauses : la taille reste linéaire.',
    '(⇒) Si un ℓᵢ est vrai, on met à vrai les y avant lui et à faux ceux après : toutes les petites clauses sont satisfaites.',
    '(⇐) Si tous les ℓᵢ étaient faux, la chaîne forcerait y₁, puis y₂, …, puis yₚ₋₃ à vrai, et la dernière clause serait fausse.',
    'Donc SAT ≤p 3-SAT, et 3-SAT est NP-complet.'],
    bad: [['On met d\'abord la formule sous forme normale conjonctive en développant avec la distributivité.', 'Le développement peut faire exploser la taille (exponentielle) : la réduction ne serait plus polynomiale.'],
      ['Chaque longue clause est coupée en morceaux de 3 littéraux consécutifs, sans variable fraîche.', '(a ∨ b ∨ c ∨ d) est satisfaite par a seul, mais (a ∨ b ∨ c) ∧ (d) ne l\'est pas : l\'équivalence casse.']] },
  { t: 'Voyageur de commerce (décision) est NP-complet', k: 'np', s: [
    'Voyageur ∈ NP : le certificat est une tournée ; on vérifie que c\'est une permutation des villes et que son coût est ≤ B.',
    'On part de Cycle hamiltonien, qui est NP-complet.',
    'À G, on associe le graphe complet sur les mêmes sommets, avec le poids 1 sur les arêtes de G et 2 ailleurs, et la borne B = n.',
    'Il y a n(n − 1)/2 poids à écrire : la construction est polynomiale.',
    '(⇒) Un cycle hamiltonien de G est une tournée de coût n.',
    '(⇐) Une tournée de coût ≤ n a n arêtes de poids ≥ 1, donc toutes de poids 1 : ce sont des arêtes de G, et elle forme un cycle hamiltonien.',
    'Donc Cycle hamiltonien ≤p Voyageur, qui est NP-complet.'],
    bad: [['On prend la borne B = n + 1, pour laisser une marge.', 'Avec n + 1, une tournée peut emprunter une paire absente de G : un graphe avec chemin hamiltonien mais sans cycle passerait.'],
      ['Poids 1 sur les arêtes de G, 0 ailleurs, borne B = n.', 'Avec des poids 0, une tournée qui évite G est encore moins chère : un graphe sans arête donnerait « oui ».']] },
  { t: '3-coloration est NP-complet', k: 'np', s: [
    '3-coloration ∈ NP : le certificat est une couleur par sommet ; on vérifie chaque arête.',
    'On part de 3-SAT, qui est NP-complet.',
    'On crée un triangle V, F, B (vrai, faux, base) ; pour chaque variable x, un triangle B, x, ¬x ; pour chaque clause, un gadget « ou » relié à ses trois littéraux, dont la sortie est reliée à F et à B.',
    'Le graphe a une taille linéaire en le nombre de variables et de clauses.',
    '(⇒) Une valuation satisfaisante colore les littéraux vrais comme V et les faux comme F ; chaque gadget se colore car une de ses entrées a la couleur de V.',
    '(⇐) Dans une 3-coloration, chaque littéral a la couleur de V ou de F, et chaque gadget force au moins un littéral de la couleur de V : on lit une valuation qui satisfait φ.',
    'Donc 3-SAT ≤p 3-coloration, qui est NP-complet.'],
    bad: [['Pour chaque variable x, on relie x et ¬x à V et à F.', 'x ne pourrait alors prendre que la couleur de B. On relie x et ¬x à B (et entre eux) pour qu\'ils prennent les couleurs de V et F.']] },
  { t: 'Somme d\'un sous-ensemble est NP-complet', k: 'np', s: [
    'Somme ∈ NP : le certificat est un sous-ensemble ; on additionne ses éléments.',
    'On part de 3-SAT, qui est NP-complet.',
    'On écrit des nombres en base 10 avec une colonne par variable et une par clause : pour chaque littéral, un 1 dans la colonne de sa variable et dans celles des clauses qui le contiennent ; deux nombres de remplissage par clause ; cible 1…1 3…3.',
    'Les nombres ont n + m chiffres : la taille de l\'instance est polynomiale, même si les valeurs sont exponentielles.',
    '(⇒) On prend les nombres des littéraux vrais (exactement un parmi x et ¬x), puis assez de remplissage pour que chaque colonne de clause atteigne 3.',
    '(⇐) Il n\'y a pas de retenue (au plus 5 par colonne) : chaque colonne de variable impose x ou ¬x, et chaque colonne de clause n\'atteint 3 qu\'avec au moins un littéral vrai.',
    'Donc 3-SAT ≤p Somme d\'un sous-ensemble, qui est NP-complet.'],
    bad: [['On écrit les nombres en unaire, pour éviter les retenues.', 'En unaire, la taille devient exponentielle : la réduction n\'est plus polynomiale (et Somme en unaire est dans P).']] },
  { t: '2-SAT est dans P', k: 'np', s: [
    'À chaque clause (a ∨ b), on associe les implications ¬a → b et ¬b → a.',
    'On construit le graphe d\'implications sur les 2n littéraux.',
    'On calcule ses composantes fortement connexes (Kosaraju), en temps linéaire.',
    'Si x et ¬x sont dans la même composante pour une variable x, φ est insatisfiable.',
    'Sinon, on obtient une valuation en parcourant les composantes dans l\'ordre topologique inverse.',
    'Donc 2-SAT se résout en temps polynomial : 2-SAT ∈ P.'],
    bad: [['On adapte SAT ≤p 3-SAT pour couper chaque clause en clauses de 2 littéraux.', 'Impossible sans perdre l\'équivalence : sinon 3-SAT ≤p 2-SAT ∈ P donnerait P = NP.']] },
  { t: 'Théorème de Cook', k: 'np', s: [
    'SAT ∈ NP : une valuation se vérifie en temps polynomial.',
    'Soit L ∈ NP, décidé par une machine non déterministe N en temps p(n).',
    'Pour une entrée w, des variables booléennes décrivent le tableau p(n) × p(n) des configurations de N : contenu de chaque case, position de la tête, état.',
    'Des clauses imposent : la première ligne est la configuration initiale sur w, chaque ligne suit la précédente par une transition (fenêtres 2 × 3), un état acceptant apparaît.',
    'La formule a O(p(n)²) variables et clauses : elle se construit en temps polynomial.',
    'Elle est satisfiable ⟺ N a une exécution acceptante sur w ⟺ w ∈ L. Donc L ≤p SAT pour tout L de NP : SAT est NP-complet.'],
    bad: [['On réduit SAT à L, pour chaque L de NP.', 'Mauvais sens : il faut L ≤p SAT pour tout L ∈ NP.'],
      ['On simule toutes les branches de N et on écrit le résultat dans la formule.', 'Il y a un nombre exponentiel de branches : la construction ne serait pas polynomiale. La formule décrit une exécution, c\'est la valuation qui la choisit.']] },
  { t: 'L\'arrêt est indécidable', k: 'dec', s: [
    'Supposons qu\'une machine D décide l\'arrêt : D(⟨M⟩, w) accepte si M s\'arrête sur w, rejette sinon.',
    'On construit Q qui, sur l\'entrée ⟨M⟩, lance D(⟨M⟩, ⟨M⟩).',
    'Si D accepte, Q boucle ; si D rejette, Q s\'arrête.',
    'On exécute Q sur sa propre description ⟨Q⟩.',
    'Q s\'arrête sur ⟨Q⟩ ⟺ D rejette (⟨Q⟩, ⟨Q⟩) ⟺ Q ne s\'arrête pas sur ⟨Q⟩ : contradiction.',
    'Donc l\'arrêt est indécidable (il reste semi-décidable : il suffit de simuler).'],
    bad: [['Q simule M sur ⟨M⟩ et fait le contraire de ce qu\'elle fait.', 'Si M boucle, Q ne peut pas « faire le contraire » : elle boucle aussi. C\'est D, qui s\'arrête toujours, qu\'il faut interroger.'],
      ['Si D accepte, Q accepte ; si D rejette, Q rejette.', 'Sans inversion, il n\'y a pas de contradiction : Q doit faire le contraire de la prédiction de D.']] },
  { t: 'Le vide est indécidable', k: 'dec', s: [
    'Supposons que VIDE = { ⟨M⟩ | L(M) = ∅ } soit décidé par une machine V.',
    'À ⟨M, w⟩, on associe M\' : sur l\'entrée x, ignorer x, simuler M sur w, puis accepter.',
    'Le code de M\' se calcule à partir de ⟨M, w⟩, sans l\'exécuter.',
    'Si M s\'arrête sur w, L(M\') = Σ* ; sinon L(M\') = ∅.',
    'Donc M s\'arrête sur w ⟺ V rejette ⟨M\'⟩ : on déciderait l\'arrêt.',
    'Contradiction : VIDE est indécidable (et même pas semi-décidable, puisque son complémentaire l\'est).'],
    bad: [['Pour construire M\', on simule d\'abord M sur w pour voir si elle s\'arrête.', 'La réduction doit être calculable : on écrit le code de M\' sans rien exécuter, sinon on boucle quand M boucle.'],
      ['À ⟨M⟩, on associe ⟨M, ε⟩ et on interroge une machine qui décide l\'arrêt.', 'C\'est VIDE ≤ H, le mauvais sens, et en plus la machine qui décide l\'arrêt n\'existe pas.']] },
  { t: 'L\'arrêt sur toute entrée est indécidable', k: 'dec', s: [
    'Supposons que TOTAL = { ⟨M⟩ | M s\'arrête sur toute entrée } soit décidé par une machine T.',
    'À ⟨M, w⟩, on associe M\' : sur l\'entrée x, effacer x, simuler M sur w, puis accepter.',
    'La transformation ⟨M, w⟩ ↦ ⟨M\'⟩ est calculable.',
    'Si M s\'arrête sur w, M\' s\'arrête sur toute entrée ; sinon M\' ne s\'arrête sur aucune.',
    'Donc T déciderait l\'arrêt.',
    'Contradiction : TOTAL est indécidable.'],
    bad: [['TOTAL est indécidable parce qu\'on ne peut pas tester une infinité d\'entrées.', 'Ce n\'est pas une preuve : « L(A) = Σ* » pour un automate porte aussi sur une infinité de mots et c\'est décidable.']] },
  { t: 'Théorème de Rice', k: 'dec', s: [
    'Soit 𝒫 une propriété non triviale des langages semi-décidables ; quitte à passer au complémentaire, ∅ ∉ 𝒫.',
    'Comme 𝒫 n\'est pas triviale, il existe une machine M₀ dont le langage L₀ est dans 𝒫.',
    'À ⟨M, w⟩, on associe M\' : sur x, simuler M sur w, puis simuler M₀ sur x et répondre comme elle.',
    'Si M s\'arrête sur w, L(M\') = L₀ ∈ 𝒫 ; sinon L(M\') = ∅ ∉ 𝒫.',
    'Donc l\'arrêt se réduit à { ⟨M⟩ | L(M) ∈ 𝒫 }, qui est indécidable.'],
    bad: [['Soit 𝒫 une propriété des machines, par exemple « avoir au plus 10 états ».', 'Rice ne parle que des propriétés du langage reconnu. « Au plus 10 états » se lit sur le code : c\'est décidable.']] },
  { t: 'Le complémentaire de l\'arrêt n\'est pas semi-décidable', k: 'dec', s: [
    'L\'arrêt H est semi-décidable : on simule M sur w et on accepte si elle s\'arrête.',
    'Supposons que son complémentaire co-H soit aussi semi-décidable.',
    'On lance alors les deux semi-algorithmes sur ⟨M, w⟩ en parallèle, en alternant leurs pas.',
    'L\'un des deux finit forcément par accepter, puisque ⟨M, w⟩ est dans H ou dans co-H.',
    'On obtient une machine qui décide H : contradiction, donc co-H n\'est pas semi-décidable.'],
    bad: [['On lance le premier semi-algorithme, puis le second quand le premier a fini.', 'Le premier peut ne jamais finir : il faut alterner les pas des deux.']] },
  { t: 'L\'équivalence de machines est indécidable', k: 'dec', s: [
    'Supposons que EQ = { ⟨M₁, M₂⟩ | L(M₁) = L(M₂) } soit décidable.',
    'On fixe une machine R qui rejette tout : L(R) = ∅.',
    'À ⟨M⟩, on associe ⟨M, R⟩, ce qui est calculable.',
    'L(M) = ∅ ⟺ ⟨M, R⟩ ∈ EQ.',
    'Donc VIDE ≤ EQ ; VIDE étant indécidable, EQ l\'est aussi.'],
    bad: [['On réduit EQ à VIDE en associant M₁ à ⟨M₁, M₂⟩.', 'Mauvais sens, et l\'équivalence serait fausse : L(M₁) = ∅ ne dit rien de L(M₂).']] },
];
function lvOrder(id, name, pool, N) {
  return function play() {
    const list = R.sample(pool, Math.min(N, pool.length)); let k = 0, err = 0;
    const one = () => {
      const Pf = list[k], [bt, bw] = R.pick(Pf.bad), n = Pf.s.length;
      let items = R.shuffle([...Pf.s.map((t, i) => ({ t, i })), { t: bt, i: -1 }]);
      let ph = 0, placed = [], lock = 0, tried = new Set(), msg = '', ok = false;
      const draw = () => {
        const rest = items.filter(x => x.i !== -1 && !placed.includes(x));
        box().innerHTML = head(name, `Preuve ${k + 1} / ${list.length} · erreurs : ${err}`) + `<h3 class="rdt">${esc(Pf.t)}</h3>
          ${ph === 0 ? `<p class="rdstep"><b>Étape 1.</b> Une de ces ${n + 1} étapes est fausse. Touche-la.</p>
            <div class="rdsteps">${items.map((x, j) => `<button data-j="${j}" class="${tried.has(j) ? 'ok' : ''}" ${tried.has(j) ? 'disabled' : ''}><b>•</b><span>${esc(x.t)}</span></button>`).join('')}</div>`
          : `<p class="rdstep">${ph === 1 ? `<b>Étape 2.</b> Remets les ${n} étapes justes dans l'ordre : touche-les une par une. Touche une étape de ta preuve pour la retirer.` : '<b>Preuve complète.</b>'} ${Pf.k === 'np' && ph === 1 ? `<span class="mute">${NPORD}</span>` : ''}</p>
            <div class="rdsteps rdmine">${placed.map((x, j) => `<button data-p="${j}" class="${j < lock || ph === 2 ? 'lock' : ''}" ${j < lock || ph === 2 ? 'disabled' : ''}><b>${j + 1}</b><span>${esc(x.t)}</span></button>`).join('') || '<p class="mute">Ta preuve est vide.</p>'}</div>
            ${rest.length ? `<p class="mute" style="margin-bottom:0">Étapes restantes</p><div class="rdsteps">${rest.map(x => `<button data-r="${x.i}"><b>+</b><span>${esc(x.t)}</span></button>`).join('')}</div>` : ''}`}
          ${msgP(msg, ok)}<div class="row">${ph === 1 && placed.length === n ? '<button class="btn" id="rdChk">Vérifier l\'ordre</button>' : ph === 2 ? `<button class="btn" id="rdGo">${k + 1 < list.length ? 'Preuve suivante' : 'Résultat'}</button>` : ''}</div>`;
        wireQuit();
        box().querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
          const j = +b.dataset.j;
          if (items[j].i === -1) { ph = 1; ok = true; msg = '✓ Étape fausse trouvée. ' + bw; beepOk(); }
          else { err++; tried.add(j); ok = false; msg = 'Cette étape est juste. Cherche une erreur de sens, de taille ou de logique.'; beepKo(); }
          draw();
        });
        box().querySelectorAll('[data-r]').forEach(b => b.onclick = () => { placed.push(items.find(x => x.i === +b.dataset.r)); msg = ''; beepTap(); draw(); });
        box().querySelectorAll('[data-p]').forEach(b => b.onclick = () => { placed.splice(+b.dataset.p, 1); msg = ''; draw(); });
        if ($('rdChk')) $('rdChk').onclick = () => {
          let f = 0; while (f < n && placed[f].i === f) f++;
          if (f === n) { ph = 2; ok = true; msg = '✓ Preuve dans le bon ordre.'; beepOk(); }
          else { err++; ok = false; lock = f; placed = placed.slice(0, f); beepKo(); msg = f ? `Les ${f} première${f > 1 ? 's' : ''} étape${f > 1 ? 's sont' : ' est'} bien placée${f > 1 ? 's' : ''} (je les garde), la suivante non.` : 'La première étape n\'est pas la bonne. Par quoi commence ce genre de preuve ?'; }
          draw();
        };
        if ($('rdGo')) $('rdGo').onclick = () => { k++; k < list.length ? one() : endScreen(id, name, err, play, 'Rédige toujours dans le même ordre : c\'est ce que le jury cherche, et ça évite d\'oublier un sens de l\'équivalence.'); };
      };
      draw();
    };
    one();
  };
}

/* =====================================================================
   C. CHASSE À L'ERREUR
   ===================================================================== */
// C1 : réductions de graphes truquées, contre-exemple trouvé par force brute
const GT = [
  { d: 'Stable ≤p Clique : (G, k) ↦ (G, k). On garde le même graphe.', src: 'Stable', A: (n, E, k) => alpha(n, E) >= k, B: (n, E, k) => omega(n, E) >= k,
    v: (n, E, k) => `plus grand stable : ${alpha(n, E)}, plus grande clique : ${omega(n, E)}`, fix: 'Il fallait le graphe complémentaire : (G, k) ↦ (Ḡ, k).' },
  { d: 'Stable ≤p Couverture : (G, k) ↦ (G, k). Même graphe, même k.', src: 'Stable', A: (n, E, k) => alpha(n, E) >= k, B: (n, E, k) => n - alpha(n, E) <= k,
    v: (n, E, k) => `plus grand stable : ${alpha(n, E)}, plus petite couverture : ${n - alpha(n, E)}`, fix: 'Il fallait k\' = n − k : S est un stable ssi V ∖ S est une couverture.' },
  { d: 'Stable ≤p Couverture : (G, k) ↦ (Ḡ, n − k). Complémentaire et k\' = n − k.', src: 'Stable', A: (n, E, k) => alpha(n, E) >= k, B: (n, E, k) => omega(n, E) >= k,
    v: (n, E, k) => `plus grand stable de G : ${alpha(n, E)}, plus petite couverture de Ḡ : ${n - omega(n, E)}`, fix: 'Le complémentaire est de trop : c\'est (G, n − k).' },
  { d: 'Cycle hamiltonien ≤p Voyageur : graphe complet, poids 1 sur les arêtes de G et 2 ailleurs, borne B = n + 1.', src: 'Cycle hamiltonien', noK: true, A: (n, E) => hamCycle(n, E), B: (n, E) => hamCycle(n, E) || hamPath(n, E),
    v: (n, E) => hamCycle(n, E) ? 'cycle hamiltonien : oui' : hamPath(n, E) ? 'pas de cycle hamiltonien, mais un chemin hamiltonien (tournée de coût n + 1)' : 'ni cycle ni chemin hamiltonien', fix: 'Avec B = n + 1, une tournée peut emprunter une paire absente de G : il faut B = n.' },
];
function lvTrap() {
  const id = 'c1', name = 'Graphes truqués', types = R.shuffle(GT); let k = 0, err = 0;
  const one = () => {
    const T = types[k], n = 5, diff = [], same = [], seen = new Set();
    for (let t = 0; t < 4000 && (diff.length < 1 || same.length < 6); t++) {
      const E = rg(n, R.pick([.3, .4, .5, .6, .7])), kk = T.noK ? 0 : R.int(2, 3), key = [...E].sort().join() + '|' + kk;
      if (seen.has(key) || E.size < 3) continue; seen.add(key);
      const a = T.A(n, E, kk), b = T.B(n, E, kk), x = { E, k: kk, a, b };
      (a !== b ? diff : same).push(x);
    }
    const yy = same.filter(x => x.a), nn = same.filter(x => !x.a);
    const pickS = R.shuffle([...R.sample(yy, Math.min(2, yy.length)), ...R.sample(nn, Math.min(2, nn.length))]).slice(0, 3);
    const C = R.shuffle([diff[0], ...pickS]), good = C.indexOf(diff[0]);
    const DG = [`Oui pour ${T.src}, non après transformation : le sens (⇒) est faux`, `Non pour ${T.src}, oui après transformation : le sens (⇐) est faux`], dOk = diff[0].a ? 0 : 1;
    let ph = 0, bad = new Set(), msg = '', ok = false;
    const draw = () => {
      box().innerHTML = head(name, `Réduction ${k + 1} / ${types.length} · erreurs : ${err}`) + `<p class="rdclaim"><b>Réduction proposée.</b> ${esc(T.d)}</p>
        <p class="rdstep">${ph === 0 ? 'Elle est fausse. Une seule de ces instances le montre : la réponse n\'y est pas la même avant et après la transformation. Touche-la.' : ph === 1 ? 'Sur cette instance, que se passe-t-il ?' : ''}</p>
        <div class="rdgrid">${C.map((c, i) => `<button class="rdinst${ph > 0 && i === good ? ' ok' : bad.has(i) ? ' ko' : ''}" data-c="${i}" ${ph > 0 || bad.has(i) ? 'disabled' : ''}>${gsvg(n, c.E, { small: true })}<span>${T.noK ? 'n = 5' : 'k = ' + c.k}</span>${bad.has(i) || (ph > 0 && i === good) ? `<small>${T.v(n, c.E, c.k)}</small>` : ''}</button>`).join('')}</div>
        ${ph === 1 ? optsH(DG) : ''}${msgP(msg, ok)}
        ${ph === 2 ? `<div class="row"><button class="btn" id="rdGo">${k + 1 < types.length ? 'Réduction suivante' : 'Résultat'}</button></div>` : ''}`;
      wireQuit();
      box().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
        const i = +b.dataset.c;
        if (i === good) { ph = 1; ok = true; msg = `✓ Contre-exemple trouvé : ${T.v(n, C[i].E, C[i].k)}.`; beepOk(); }
        else { err++; bad.add(i); ok = false; msg = `Ici la réponse est ${C[i].a ? 'oui' : 'non'} des deux côtés : la réduction ne se trompe pas sur cette instance.`; beepKo(); }
        draw();
      });
      if (ph === 1) onOpts(i => {
        if (i === dOk) { ph = 2; ok = true; msg = `✓ ${T.fix}`; beepOk(); }
        else { err++; ok = false; msg = `Non : relis le contre-exemple. ${T.v(n, diff[0].E, diff[0].k)}.`; beepKo(); }
        draw();
      });
      if ($('rdGo')) $('rdGo').onclick = () => { k++; k < types.length ? one() : endScreen(id, name, err, lvTrap, 'Pour tester une réduction, essaie-la sur de toutes petites instances : une seule instance où la réponse change suffit à la faire tomber.', err === 0 ? 3 : err <= 2 ? 2 : err <= 4 ? 1 : 0); };
    };
    draw();
  };
  one();
}
// C2, C3 : raisonnements faux classiques ; on trouve ce qui les fait tomber, puis on nomme le défaut
const DIAG = ['La réduction va dans le mauvais sens', 'L\'algorithme ou la construction n\'est pas polynomial(e), ou pas calculable', 'Une instance positive donne une réponse négative : le sens (⇒) est faux', 'Une instance négative donne une réponse positive : le sens (⇐) est faux', 'Le théorème invoqué ne s\'applique pas, ou la conclusion dit plus que la preuve'];
const DIAGW = ['Pour montrer que B est difficile, on réduit un problème difficile connu A à B (A ≤ B). Réduire B à A montre seulement que B n\'est pas plus dur que A.',
  'Une réduction doit être calculable, et polynomiale pour la NP-complétude : on écrit l\'instance image sans résoudre le problème au passage. La taille se mesure en bits.',
  'Une instance positive est envoyée sur une instance négative (ou une réponse « non ») : c\'est le sens (⇒) de l\'équivalence qui ne tient pas.',
  'Une instance négative est envoyée sur une instance positive : c\'est le sens (⇐) qui ne tient pas.',
  'Le théorème ou la définition invoqué ne s\'applique pas ici, ou la conclusion va plus loin que ce qui est prouvé.'];
const TRAPS = {
  np: [
    { c: 'Pour SAT ≤p 3-SAT, on remplace (a ∨ b ∨ c ∨ d) par (a ∨ b ∨ c) ∧ (b ∨ c ∨ d).', q: 'Quelle formule montre que c\'est faux ?', o: ['(a ∨ b ∨ c ∨ d) ∧ ¬b ∧ ¬c ∧ ¬d', '(a ∨ b ∨ c ∨ d) ∧ ¬a', '(a ∨ b ∨ c ∨ d) ∧ b', '(a ∨ b ∨ c ∨ d) ∧ ¬a ∧ ¬b ∧ ¬c ∧ ¬d'], w: 'Elle est satisfaite par a = vrai, mais après transformation (b ∨ c ∨ d) ∧ ¬b ∧ ¬c ∧ ¬d est insatisfiable.', d: 2 },
    { c: 'Pour 3-SAT ≤p Stable, on fait un triangle par clause avec k = nombre de clauses, mais sans arêtes entre x et ¬x.', q: 'Quelle formule montre que c\'est faux ?', o: ['(x ∨ x ∨ x) ∧ (¬x ∨ ¬x ∨ ¬x)', '(x ∨ y ∨ z)', '(x ∨ y ∨ z) ∧ (¬x ∨ ¬y ∨ ¬z)', '(x ∨ ¬x ∨ y)'], w: 'Elle est insatisfiable, mais sans arête de conflit on prend un sommet par triangle : un stable de taille 2 existe toujours.', d: 3 },
    { c: 'Somme d\'un sous-ensemble est dans P : la programmation dynamique répond en O(n · T).', q: 'Pourquoi n\'est-ce pas un algorithme polynomial ?', o: ['T s\'écrit avec log T bits : O(n · T) est exponentiel en la taille de l\'entrée', 'La programmation dynamique se trompe sur certaines instances', 'n · T n\'est pas un polynôme en n et T', 'Il faudrait O(n² · T)'], w: 'L\'algorithme est pseudo-polynomial : polynomial en la valeur de T, pas en sa taille.', d: 1 },
    { c: 'Pour montrer que Clique est NP-difficile, on réduit Clique à SAT.', q: 'Que montre vraiment cette réduction ?', o: ['Que Clique est dans NP (pas plus dur que SAT)', 'Que Clique est NP-difficile', 'Que SAT est dans P', 'Que Clique est dans P'], w: 'Clique ≤p SAT dit que Clique n\'est pas plus dur que SAT : c\'est une borne supérieure.', d: 0 },
    { c: 'Cycle hamiltonien ≤p Voyageur : poids 1 sur les arêtes de G, 0 ailleurs, borne B = n.', q: 'Quel graphe montre que c\'est faux ?', o: ['Le graphe à 4 sommets sans aucune arête', 'Le cycle C₄', 'Le graphe complet K₄', 'Le cycle C₄ avec une diagonale'], w: 'Il n\'a pas de cycle hamiltonien, mais toute tournée coûte 0 ≤ 4.', d: 3 },
    { c: 'Pour 3-SAT ≤p Somme, on écrit les nombres en unaire pour éviter les retenues.', q: 'Qu\'est-ce qui cloche ?', o: ['Les nombres deviennent exponentiellement longs', 'Les retenues réapparaissent', 'La cible n\'est plus atteignable', 'Rien, c\'est la construction classique'], w: 'Un nombre à n + m chiffres décimaux vaut jusqu\'à 10ⁿ⁺ᵐ : en unaire il faut autant de symboles.', d: 1 },
    { c: 'Un problème NP-complet n\'a pas d\'algorithme polynomial : on l\'a prouvé par la réduction depuis SAT.', q: 'Que faut-il corriger ?', o: ['On ne le sait pas : ce serait vrai si P ≠ NP, question ouverte', 'Il en a un, mais il n\'est pas connu', 'Il faut aussi une réduction depuis 3-SAT', 'Rien, c\'est la définition'], w: 'NP-complet veut dire « aussi dur que tout NP ». Qu\'il n\'y ait pas d\'algorithme polynomial, c\'est P ≠ NP, non démontré.', d: 4 },
    { c: 'Pour montrer qu\'un problème B est dans NP, on montre que SAT ≤p B.', q: 'Que montre vraiment cette réduction ?', o: ['Que B est NP-difficile', 'Que B est dans NP', 'Que B est dans P', 'Que SAT est dans NP'], w: 'SAT ≤p B montre la difficulté de B. Pour l\'appartenance à NP, on donne un certificat (ou on réduit B à SAT).', d: 0 },
    { c: '2-SAT est NP-complet : on réduit 3-SAT à 2-SAT en coupant (a ∨ b ∨ c) en (a ∨ b) ∧ (b ∨ c).', q: 'Quelle formule montre que c\'est faux ?', o: ['(a ∨ b ∨ c) ∧ ¬b ∧ ¬c', '(a ∨ b ∨ c) ∧ ¬a ∧ ¬c', '(a ∨ b ∨ c) ∧ b', '(a ∨ b ∨ c) ∧ ¬a ∧ ¬b ∧ ¬c'], w: 'Elle est satisfaite par a, mais (b ∨ c) ∧ ¬b ∧ ¬c ne l\'est pas.', d: 2 },
    { c: 'Clique est dans P : on teste les C(n, k) ≤ nᵏ ensembles de k sommets, un polynôme.', q: 'Où est l\'erreur ?', o: ['k fait partie de l\'entrée : nᵏ n\'est pas un polynôme fixe (k peut valoir n/2)', 'C(n, k) est plus grand que nᵏ', 'Vérifier qu\'un ensemble est une clique n\'est pas polynomial', 'Il n\'y en a pas : Clique est dans P'], w: 'Pour k fixé (k = 3, par exemple), c\'est bien polynomial. Mais quand k est donné en entrée, nᵏ est exponentiel.', d: 1 },
  ],
  dec: [
    { c: 'Pour montrer que VIDE est indécidable, on construit une machine qui décide VIDE à l\'aide d\'une machine qui décide l\'arrêt.', q: 'Que montre ce raisonnement ?', o: ['Rien sur VIDE : c\'est VIDE ≤ H, il faut H ≤ VIDE (ou H ≤ co-VIDE)', 'Que VIDE est indécidable', 'Que H est décidable', 'Que VIDE est semi-décidable'], w: 'Réduire VIDE à H dit seulement que VIDE n\'est pas plus dur que H.', d: 0 },
    { c: 'Réduction de H vers { ⟨M⟩ | M accepte ε } : à ⟨M, w⟩ on associe M\' qui, sur x, simule M sur w et accepte si M accepte w (et rejette si M rejette).', q: 'Quelle instance montre que c\'est faux ?', o: ['Une machine M qui s\'arrête sur w en rejetant', 'Une machine M qui boucle sur w', 'Une machine M qui accepte w', 'Une machine M qui accepte tout'], w: '⟨M, w⟩ ∈ H, mais M\' rejette tout, donc n\'accepte pas ε. Il faut accepter dès que la simulation se termine.', d: 2 },
    { c: 'On décide l\'arrêt : on simule M sur w pendant 2^|⟨M, w⟩| étapes, et si elle ne s\'est pas arrêtée, on répond non.', q: 'Quelle machine met cet algorithme en défaut ?', o: ['Une machine qui compte jusqu\'à 2^(2^|w|) avant de s\'arrêter', 'Une machine qui boucle immédiatement', 'Une machine qui s\'arrête tout de suite', 'Une machine qui accepte w en |w| étapes'], w: 'Elle s\'arrête, mais après la borne : l\'algorithme répond non à tort. Aucune borne calculable ne marche pour toutes les machines.', d: 2 },
    { c: 'Par le théorème de Rice, { ⟨M⟩ | M a au plus 10 états } est indécidable.', q: 'Qu\'est-ce qui montre que Rice ne s\'applique pas ?', o: ['Deux machines de même langage, l\'une à 3 états, l\'autre à 50', 'Une machine à 10 états qui boucle', 'Deux machines à 5 états de langages différents', 'Une machine qui n\'a aucun état acceptant'], w: 'La propriété ne dépend pas que du langage : Rice ne dit rien. Elle se décide en lisant le code.', d: 4 },
    { c: 'co-H est semi-décidable : on simule M sur w et on accepte si elle ne s\'arrête pas.', q: 'Où est le problème ?', o: ['« Accepter si elle ne s\'arrête pas » n\'est pas une instruction exécutable : on attendrait sans fin', 'Il faudrait simuler M sur toutes les entrées', 'co-H est décidable', 'Il n\'y en a pas'], w: 'Sur une machine qui boucle, la simulation ne rend jamais la main : on n\'accepte jamais. co-H n\'est pas semi-décidable.', d: 1 },
    { c: 'H ≤ VIDE : à ⟨M, w⟩ on associe M\' (sur x : simuler M sur w, accepter). Donc M s\'arrête sur w ⟺ ⟨M\'⟩ ∈ VIDE.', q: 'Quelle instance contredit l\'équivalence écrite ?', o: ['M qui s\'arrête sur w : L(M\') = Σ*, donc ⟨M\'⟩ ∉ VIDE', 'M qui boucle sur w : L(M\') = Σ*', 'M qui boucle sur w : L(M\') = {w}', 'Aucune, l\'équivalence est juste'], w: 'La bonne équivalence est M s\'arrête sur w ⟺ ⟨M\'⟩ ∉ VIDE : une réduction vers le complémentaire, qui suffit (et montre même que VIDE n\'est pas semi-décidable).', d: 2 },
    { c: 'Pour calculer f(⟨M, w⟩), on lance M sur w ; si elle s\'arrête, on renvoie une machine qui accepte tout, sinon une machine qui rejette tout.', q: 'Pourquoi f n\'est-elle pas une réduction ?', o: ['f n\'est pas calculable : elle boucle quand M boucle sur w', 'f renvoie deux machines au lieu d\'une', 'L\'équivalence est à l\'envers', 'Rien, c\'est correct'], w: 'Une réduction doit toujours s\'arrêter. On met la simulation dans le code de M\' au lieu de l\'exécuter.', d: 1 },
    { c: 'L\'union de deux langages semi-décidables est semi-décidable : on lance M₁ sur w, et si M₁ rejette, on lance M₂.', q: 'Quel mot met cette procédure en défaut ?', o: ['Un w de L(M₂) sur lequel M₁ boucle', 'Un w de L(M₁)', 'Un w qui n\'est dans aucun des deux', 'Un w accepté par les deux'], w: 'M₁ ne rend jamais la main, M₂ n\'est jamais lancée. Il faut alterner les pas de M₁ et M₂ (le résultat reste vrai).', d: 2 },
    { c: 'Par Rice, { ⟨M⟩ | L(M) est semi-décidable } est indécidable.', q: 'Pourquoi Rice ne donne-t-il pas ce résultat ?', o: ['La propriété est triviale : tout L(M) est semi-décidable, la réponse est toujours oui', 'Ce n\'est pas une propriété du langage', 'Rice ne parle que des langages réguliers', 'Aucune machine n\'a cette propriété'], w: 'Rice exige une propriété non triviale. Celle-ci est vraie pour toutes les machines : le problème est décidable (on répond oui).', d: 4 },
    { c: 'Comme H ≤ L et que H est semi-décidable, L est semi-décidable.', q: 'Que faudrait-il pour conclure que L est semi-décidable ?', o: ['Une réduction de L vers un problème semi-décidable, par exemple L ≤ H', 'Une réduction de H vers L, comme ici', 'Que L soit décidable', 'Rien de plus'], w: 'Une réduction transfère la facilité de l\'arrivée vers le départ, et la difficulté du départ vers l\'arrivée. H ≤ L dit seulement que L est au moins aussi dur que H.', d: 0 },
  ],
};
function lvPit(id, name, pool) {
  return function play() {
    const cases = R.sample(pool, 4), qs = [];
    cases.forEach(c => { const o = R.shuffle(c.o); qs.push({ c: c.c, q: c.q, o, ok: o.indexOf(c.o[0]), w: c.w }, { c: c.c, q: 'Quel est le défaut de ce raisonnement ?', o: DIAG, ok: c.d, w: DIAGW[c.d] }); });
    let k = 0, err = 0;
    const next = () => {
      if (k >= qs.length) return endScreen(id, name, err, play, 'Devant une réduction, vérifie trois choses : le sens (du problème connu vers le nouveau), le calcul (s\'arrête-t-il, en temps polynomial ?) et les deux sens de l\'équivalence sur de petites instances.', err === 0 ? 3 : err <= 2 ? 2 : err <= 4 ? 1 : 0);
      const q = qs[k];
      box().innerHTML = head(name, `Question ${k + 1} / ${qs.length} · erreurs : ${err}`) + `<p class="rdclaim"><b>Raisonnement proposé.</b> ${esc(q.c)}</p><p class="rdstep"><b>${esc(q.q)}</b></p>${optsH(q.o.map(esc))}<div id="rdWhy"></div>`;
      wireQuit();
      onOpts((i, b) => {
        const okk = i === q.ok;
        box().querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (+x.dataset.o === q.ok) x.classList.add('ok'); });
        if (!okk) { b.classList.add('ko'); err++; }
        okk ? beepOk() : beepKo();
        $('rdWhy').innerHTML = `<div class="expl ${okk ? 'ok' : 'ko'}" style="margin-top:10px"><b>${okk ? 'Juste.' : 'Faux.'}</b> ${esc(q.w)}</div><div class="row" style="margin-top:8px"><button class="btn" id="rdGo">${k + 1 < qs.length ? 'Question suivante' : 'Résultat'}</button></div>`;
        k++; $('rdGo').onclick = next; $('rdGo').focus({ preventScroll: true });
      });
    };
    next();
  };
}

/* =====================================================================
   MENU
   ===================================================================== */
const SECS = [
  { name: 'Construire', icon: '⚒', d: 'Fabrique toi-même l\'instance image sur de petits exemples, puis vérifie l\'équivalence dans les deux sens.',
    lv: [{ id: 'a1', name: 'Stable vers Clique', k: 'NP', play: lvClique }, { id: 'a2', name: 'Stable vers Couverture', k: 'NP', play: lvCover }, { id: 'a3', name: 'SAT vers 3-SAT', k: 'NP', play: lvSat3 },
      { id: 'a4', name: 'Cycle hamiltonien vers Voyageur', k: 'NP', play: lvTsp }, { id: 'a5', name: '3-SAT vers Somme', k: 'NP', play: lvSubset }, { id: 'a6', name: 'Arrêt vers P : fabrique M\'', k: 'Décidabilité', play: lvHalt }] },
  { name: 'Remettre en ordre', icon: '⇅', d: 'Une preuve complète en désordre, avec une étape fausse cachée dedans. Trouve l\'intruse, puis remets le reste dans l\'ordre de rédaction.',
    lv: [{ id: 'b1', name: 'NP-complétude', k: 'NP', play: lvOrder('b1', 'NP-complétude', PROOFS.filter(p => p.k === 'np' && !/Cook|2-SAT|3-coloration|Somme/.test(p.t)), 3) },
      { id: 'b2', name: 'Indécidabilité', k: 'Décidabilité', play: lvOrder('b2', 'Indécidabilité', PROOFS.filter(p => p.k === 'dec' && !/Rice|complémentaire/.test(p.t)), 3) },
      { id: 'b3', name: 'Grand oral', k: 'Les deux', play: lvOrder('b3', 'Grand oral', PROOFS.filter(p => /Cook|2-SAT|3-coloration|Somme|Rice|complémentaire|équivalence/.test(p.t)), 4) }] },
  { name: 'Chasse à l\'erreur', icon: '✗', d: 'Des réductions et des raisonnements faux, comme on en écrit sous le stress. Trouve l\'instance qui les fait tomber, puis nomme le défaut.',
    lv: [{ id: 'c1', name: 'Graphes truqués', k: 'NP', play: lvTrap }, { id: 'c2', name: 'Pièges NP', k: 'NP', play: lvPit('c2', 'Pièges NP', TRAPS.np) }, { id: 'c3', name: 'Pièges de décidabilité', k: 'Décidabilité', play: lvPit('c3', 'Pièges de décidabilité', TRAPS.dec) }] },
];
const ALL = SECS.flatMap(S => S.lv);
const total = () => ALL.reduce((s, l) => s + (P.st[l.id] || 0), 0);
function nextOf(id) { const S = SECS.find(s => s.lv.some(l => l.id === id)); const j = S.lv.findIndex(l => l.id === id); return S.lv[j + 1] || null; }
function menu() {
  box().innerHTML = `<div class="qhead"><h2>Atelier des réductions</h2><span class="tmtot">${total()} / ${ALL.length * 3} ★</span></div>
    <p class="mute" style="margin-top:0">Réductions polynomiales (NP-complétude) et réductions de décidabilité, en trois ateliers. Pas de chrono. Chaque nouvelle étoile rapporte 15 XP.</p>
    <details class="rdmeth"><summary>La méthode, à garder sous les yeux</summary>
      <p><b>Le sens.</b> On part du problème connu A pour aller vers le nouveau B : A ≤ B. Si on savait résoudre B, on résoudrait A ; donc B est au moins aussi dur que A.</p>
      <p><b>NP-complétude de B, en quatre temps.</b></p>
      <ol><li>B ∈ NP : le certificat, et comment le vérifier en temps polynomial.</li><li>Un problème A connu NP-complet, et la construction f qui transforme une instance x de A en instance f(x) de B.</li><li>f se calcule en temps polynomial (taille de f(x) en bits).</li><li>x ∈ A ⟺ f(x) ∈ B, prouvé dans les deux sens. Le sens (⇐) est souvent le plus délicat.</li></ol>
      <p><b>Indécidabilité de P.</b> Depuis l'arrêt H : à ⟨M, w⟩, on associe le code d'une machine M' qui simule M sur w, puis fait quelque chose. On ne lance jamais M' : on écrit son code. Si ⟨M, w⟩ ∈ H ⟺ ⟨M'⟩ ∈ P, alors P n'est pas co-semi-décidable ; si c'est ⟺ ⟨M'⟩ ∉ P, P n'est pas semi-décidable.</p>
      <p><b>La carte à connaître.</b> SAT → 3-SAT → Stable → Clique et Couverture ; 3-SAT → 3-coloration ; 3-SAT → Somme d'un sous-ensemble ; Cycle hamiltonien → Voyageur. Arrêt → Vide, Arrêt → Total, Vide → Équivalence, et Rice.</p>
    </details>
    ${SECS.map(S => `<div class="tmworld"><h3><i>${S.icon}</i> ${esc(S.name)}</h3><p class="mute">${esc(S.d)}</p><div class="tmlv">${S.lv.map((l, i) => {
      const s = P.st[l.id] || 0;
      return `<button class="${s ? 'done' : ''}" data-lv="${l.id}"><small>${i + 1} · ${l.k}</small><b>${esc(l.name)}</b><span>${starTxt(s)}</span></button>`;
    }).join('')}</div></div>`).join('')}
    <p class="mute">3-SAT vers Stable se construit dans le Labo de Turing, monde « Réductions ».</p>
    <div class="row" style="margin-top:12px"><button class="btn sec" id="rdTM">Labo de Turing</button><button class="btn sec" id="rdArc">Retour à l'Arcade</button></div>`;
  box().querySelectorAll('[data-lv]').forEach(b => b.onclick = () => go(ALL.find(l => l.id === b.dataset.lv)));
  $('rdArc').onclick = () => $('nav-arc').click();
  $('rdTM').onclick = () => { if (AG.show) { AG.show('tm'); AG.turing.menu(); } };
}

AG.reduc = { menu, total, max: () => ALL.length * 3, levels: ALL, PROOFS, TRAPS, GT, TGT, MT, alpha, omega, hamCycle, hamPath };
}
