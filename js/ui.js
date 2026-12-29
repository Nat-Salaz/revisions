/* Interface : écrans accueil, série, résultats, statistiques. */
{
const AG = window.AG, $ = id => document.getElementById(id), LS = AG.LS, esc = AG.esc;
const CFG = Object.assign({ fs: 1, calm: false, dl: 1 }, LS.get('cfg', {}));
const L = 'ABCDEF';
let S = null;          // série en cours : {qs, i, ans, mode, picked, shown}
let sel = LS.get('sel', AG.THEMES.map(t => t.id));

/* ---------- navigation ---------- */
const views = ['home', 'quiz', 'res', 'stats', 'draw', 'tf', 'lib', 'run', 'mini', 'arc', 'corr', 'hub', 'title', 'tm', 'red'];
/* transition en volets de pixels, pour l'écran titre et l'entrée dans une partie */
function wipe() {
  const w = $('wipe'); if (!w || document.documentElement.classList.contains('calm')) return;
  w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
  clearTimeout(wipe.t); wipe.t = setTimeout(() => w.classList.remove('go'), 650);
}
AG.wipe = wipe;
AG.show = v => show(v);
const PLAY = ['quiz', 'run', 'mini', 'tm', 'red'];
function show(v) {
  const pv = document.body.dataset.view;
  if (pv !== v && (v === 'title' || pv === 'title' || PLAY.includes(v) && !PLAY.includes(pv))) wipe();
  if (pv === 'title' && v !== 'title') titleClose();
  if (pv === 'tm' && v !== 'tm' && AG.turing) AG.turing.stop();
  document.body.dataset.view = v;
  AG.game.hud();
  views.forEach(x => $('v-' + x).classList.toggle('hidden', x !== v));
  $('nav-hub').classList.toggle('on', v === 'hub');
  $('nav-home').classList.toggle('on', ['home', 'quiz', 'res'].includes(v));
  if (v === 'hub') hub();
  $('nav-arc').classList.toggle('on', ['arc', 'tf', 'run', 'mini', 'tm', 'red'].includes(v));
  if (v === 'title') title();
  if (v === 'arc') arc();
  $('nav-corr').classList.toggle('on', v === 'corr');
  if (v === 'corr') corr();
  $('nav-stats').classList.toggle('on', v === 'stats');
  $('nav-draw').classList.toggle('on', v === 'draw');
  $('nav-lib').classList.toggle('on', v === 'lib');
  if (v === 'stats') stats();
  if (v === 'home') home();
  window.scrollTo(0, 0);
}
const where = () => S && !S.done ? (S.run && S.run.atMap ? 'run' : 'quiz') : 'home';
$('nav-home').onclick = () => { const w = where(); show(w); if (w === 'run') runMap(); };
$('nav-stats').onclick = () => show('stats');
$('nav-arc').onclick = () => show('arc');
$('nav-hub').onclick = () => show('hub');
$('toTitle').onclick = () => show('title');
/* ---------- écran titre : Jouer, Options, Quitter ---------- */
const cfgHome = { p: null, n: null };
function titlePanel(id) {
  ['tmenu', 'tpress', 'topt', 'tquit'].forEach(x => $(x).classList.toggle('hidden', id ? x !== id : x === 'topt' || x === 'tquit'));
  const c = $('cfgcard');
  if (id === 'topt') { if (!cfgHome.p) { cfgHome.p = c.parentNode; cfgHome.n = c.nextSibling; } $('toptslot').appendChild(c); cfgSync(); tTheme(); }
  else if (cfgHome.p && c.parentNode !== cfgHome.p) cfgHome.p.insertBefore(c, cfgHome.n);
  const f = id ? $(id).querySelector('button') : $('tmenu').querySelector('button');
  if (f) f.focus({ preventScroll: true });
}
function titleClose() { titlePanel(null); }
const tTheme = () => { const d = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); $('tTheme').textContent = d === 'dark' ? 'Mode nuit (passer en jour)' : 'Mode jour (passer en nuit)'; };
function title() {
  const sc = document.querySelector('header .scene');
  if (sc && !$('v-title').querySelector('.scene')) $('v-title').prepend(sc.cloneNode(true));
  const A = AG.avatar, sm = AG.game.summary();
  $('tava').innerHTML = A ? A.tag(A.formOf(sm.L), { scale: 3 }, 1) : '';
  if (A) A.paint($('tava'));
  const cont = S && !S.done && S.ans && (S.run || S.ans.some(a => a !== null));
  $('tmenu').innerHTML = (cont ? '<button data-t="cont">Continuer<small>Reprendre la partie en cours</small></button>' : '') +
    `<button data-t="play">Jouer<small>Niveau ${sm.L} · ${sm.xp} XP</small></button><button data-t="opt">Options<small>Texte, sons, animations, thème</small></button><button data-t="quit">Quitter</button>`;
  $('tmenu').querySelectorAll('button').forEach(b => {
    b.onclick = () => { AG.game.beep([[660, .05], [990, .08]]); ({ cont: () => { show('hub'); $('resume').click(); }, play: () => show('hub'), opt: () => titlePanel('topt'), quit: titleQuit })[b.dataset.t](); };
    b.onfocus = b.onmouseenter = () => AG.game.beep([[440, .03]]);
  });
  titlePanel(null);
}
function titleQuit() {
  try { window.close(); } catch (e) { /* la page n'a pas le droit de se fermer */ }
  titlePanel('tquit');
}
$('toptBack').onclick = $('tquitBack').onclick = () => titlePanel(null);
$('toptSave').onclick = () => { show('stats'); $('savecard').scrollIntoView({ block: 'start' }); };
$('tTheme').onclick = () => { $('themeBtn').click(); tTheme(); };
document.addEventListener('keydown', e => {
  if (document.body.dataset.view !== 'title' || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const bs = [...$('v-title').querySelectorAll('.tin > div:not(.hidden) button')], i = bs.indexOf(document.activeElement);
  if (!bs.length) return;
  e.preventDefault();
  bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
});
$('nav-corr').onclick = () => show('corr');
$('nav-lib').onclick = () => { show('lib'); lib(); };
$('nav-draw').onclick = () => { show('draw'); AG.drawInit && AG.drawInit(); };

/* ---------- accueil ---------- */
const cnt = AG.count();
function home() {
  const tot = Object.values(cnt).reduce((a, c) => a + c.cours + c.exo, 0);
  const gens = Object.values(cnt).reduce((a, c) => a + c.gen, 0), tpl = Object.values(cnt).reduce((a, c) => a + c.tpl, 0);
  const cours = Object.values(cnt).reduce((a, c) => a + c.cours, 0), exo = Object.values(cnt).reduce((a, c) => a + c.exo, 0);
  const fills = Object.values(cnt).reduce((a, c) => a + (c.fill || 0), 0);
  $('bankinfo').textContent = `${cours} questions de cours et ${exo + tpl} modèles d'exercices : ${exo} exercices fixes et ${tpl} modèles produits par ${gens} générateurs, qui tirent de nouvelles valeurs à chaque fois. ${fills} d'entre eux sont interactifs : trous à remplir, traces d'exécution, remises en ordre, appariements, bugs à trouver, réponses à taper et preuves guidées (choix « Interactifs »). Le bouton « Vrai ou faux en rafale » lance un défi de 60 secondes. Chaque série est tirée au hasard dans les chapitres cochés.`;
  const ord = AG.THEMES.slice().sort((a, b) => (b.stars === 3) - (a.stars === 3));
  $('themes').innerHTML = '<p class="s3head">Chapitres ★★★, prioritaires</p>' + ord.map((t, i) => {
    const c = cnt[t.id] || { cours: 0, exo: 0, gen: 0, tpl: 0 };
    const st = AG.thStats[t.id];
    return (i === 2 ? '<p class="s3head" style="color:var(--mute)">Autres chapitres</p>' : '') + `<label class="th${t.stars === 3 ? ' s3' : ''}"><input type="checkbox" value="${t.id}" ${sel.includes(t.id) ? 'checked' : ''}><span>${esc(t.name)}<br><small>${c.cours} de cours · ${c.exo + c.tpl} exercices${st ? ` · réussite ${Math.round(100 * st[0] / st[1])} %` : ''}${st && st[1] >= 10 && st[0] / st[1] < .6 ? ' · <span class="weak">point faible</span>' : ''}</small></span><span class="stars">${'★'.repeat(t.stars)}</span></label>`;
  }).join('');
  $('themes').querySelectorAll('input').forEach(i => i.onchange = saveSel);
  $('resume').classList.toggle('hidden', !(S && !S.done));
  $('startWrong').textContent = `Revoir mes erreurs (${Object.keys(AG.missed).length})`;
  $('startWrong').disabled = !Object.keys(AG.missed).length;
  $('startTF').textContent = 'Vrai ou faux en rafale' + (AG.game.tfBest() ? ` (record ${AG.game.tfBest()})` : '');
}
function arc() {
  const A = AG.avatar;
  if (A) {
    $('bosses').innerHTML = AG.THEMES.map(t => {
      const b = AG.game.boss(t.id), [name] = A.DEMONS[t.id];
      return `<button class="${b && b.won ? 'won' : ''}" data-boss="${t.id}">${A.tag(0, { demon: t.id, scale: 2, crop: [2, 2, 36, 54] })}<b>${esc(name)}</b><span>${esc(t.name)}</span><small>${b ? (b.won ? 'Vaincu' : 'Pas encore vaincu') + (b.bp != null ? ` · record ${b.bp} %` : '') : 'Jamais affronté'}</small></button>`;
    }).join('');
    $('bosses').querySelectorAll('[data-boss]').forEach(b => b.onclick = () => bossStart(b.dataset.boss));
    A.paint($('bosses'));
  }
  arcadeHome();
}
/* ---------- page d'accueil : profil, reprise, lancement rapide ---------- */
function hub() {
  const G = AG.game, sm = G.summary(), nw = Object.keys(AG.missed).length;
  $('hubkpi').innerHTML = [[sm.xp, 'XP'], [sm.streak, sm.streak > 1 ? 'jours de suite' : 'jour de suite'], [`${AG.turing ? AG.turing.total() : 0}`, 'étoiles Turing'], [sm.best, 'meilleur combo'], [`${sm.cards} / ${sm.cardsAll}`, 'cartes'], [`${G.bossCount()} / ${AG.THEMES.length}`, 'boss vaincus']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  $('hubinfo').textContent = `Chapitres cochés : ${sel.length === AG.THEMES.length ? 'tous' : sel.length ? sel.map(AG.thName).join(', ') : 'aucun (va dans Séries pour en cocher)'}.`;
  $('hubWrongN').textContent = nw ? `${nw} en attente` : 'Aucune pour l\'instant';
  $('hubWrong').disabled = !nw;
  hub3();
  const R = $('hubresume');
  if (S && !S.done) R.innerHTML = `<h2>Partie en cours</h2><p class="mute">${S.run ? (S.run.type === 'surv' ? 'Survie' : 'Expédition, étage ' + S.run.floor) : S.boss ? 'Boss de chapitre' : S.blanc ? 'Examen blanc' : S.prob ? 'Problème' : 'Série'} · ${S.ans.filter(a => a !== null).length} réponse(s) données.</p><div class="row"><button class="btn" id="hubGo">Reprendre</button></div>`;
  else if (S && S.done && S.ans.some(a => a !== null)) { const ans = S.qs.map((q, i) => [q, S.ans[i]]).filter(x => x[1] !== null), ok = ans.filter(([q, a]) => a === q.ok).length;
    R.innerHTML = `<h2>Dernière partie</h2><p class="mute">${S.blanc ? `Examen blanc : ${String(S.note).replace('.', ',')} / 20` : `${ok} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''} sur ${ans.length}`}.</p><div class="row"><button class="btn sec" id="hubCorr">Voir la correction</button>${ok < ans.length ? '<button class="btn sec" id="hubRedo">Refaire les ratées</button>' : ''}</div>`; }
  else R.innerHTML = '';
  if ($('hubGo')) $('hubGo').onclick = () => $('resume').click();
  if ($('hubCorr')) $('hubCorr').onclick = () => show('corr');
  if ($('hubRedo')) $('hubRedo').onclick = () => $('againWrong').click();
  arcadeHome();
}
/* les chapitres ★★★ (Logique, Calculabilité) mis en avant sur l'accueil */
const S3 = () => AG.THEMES.filter(t => t.stars === 3);
function hub3() {
  const box = $('hub3'); if (!box) return;
  const ch = S3().map(t => {
    const st = AG.thStats[t.id], pc = st ? Math.round(100 * st[0] / st[1]) : null;
    const extra = t.id === 'logique' ? [['proof', 'Course de preuves'], ['dfa', 'Déterminisation']] : [['tm', 'Labo de Turing'], ['red', 'Atelier des réductions']];
    return `<div class="s3ch"><h3>${esc(t.name)}</h3><div class="bar"><i style="width:${pc || 0}%"></i></div>
      <p class="mute">${st ? `${pc} % de réussite sur ${st[1]} réponses` : 'Pas encore de réponse'}${AG.game.boss(t.id) && AG.game.boss(t.id).won ? ' · boss vaincu' : ''}</p>
      <div class="row"><button class="btn" data-s3="${t.id}">Série de 20</button>${extra.map(([k, n]) => `<button class="btn sec" data-s3x="${k}">${n}</button>`).join('')}</div></div>`;
  }).join('');
  box.innerHTML = `<h2>Priorité <span>★★★</span></h2><p class="mute" style="margin:4px 0 0">Les deux chapitres qui pèsent le plus. Les séries rapides leur donnent déjà environ 5 fois plus de questions qu'à un chapitre ★.</p>
    <div class="s3grid">${ch}</div><div class="row" style="margin-top:10px"><button class="btn" id="hub3mix">Série ★★★ mêlée (20 questions)</button></div>`;
  box.querySelectorAll('[data-s3]').forEach(b => b.onclick = () => begin(AG.draw({ n: 20, themes: [b.dataset.s3], kind: 'mix', weightStars: false, favorWrong: true, weak: false }), { mode: 'train' }));
  box.querySelectorAll('[data-s3x]').forEach(b => b.onclick = () => { const k = b.dataset.s3x; if (k === 'tm') { show('tm'); AG.turing.menu(); } else if (k === 'red') redGo(); else { show('mini'); AG.mini.start(k); } });
  $('hub3mix').onclick = () => begin(AG.draw({ n: 20, themes: S3().map(t => t.id), kind: 'mix', weightStars: false, favorWrong: true, weak: true }), { mode: 'train' });
}
function quickSeries(n, kind) {
  saveSel();
  if (!sel.length) { show('home'); $('bankinfo').textContent = 'Coche au moins un chapitre.'; return; }
  begin(AG.draw({ n, themes: sel, kind, weightStars: $('weightStars').checked, favorWrong: $('favorWrong').checked, weak: $('weak').checked }), { mode: 'train' });
}
$('hubQuick').onclick = () => quickSeries(20, val('kind') === 'trous' ? 'mix' : val('kind'));
$('hubInter').onclick = () => quickSeries(20, 'trous');
$('hubSeries').onclick = () => show('home');
$('hubWrong').onclick = () => $('startWrong').click();
$('hubBlanc').onclick = () => { $('blancF').value = '45,50'; $('startBlanc').click(); };
$('hubProb').onclick = () => $('startProb').click();
$('hubArc').onclick = () => show('arc');
const tmGo = () => { show('tm'); AG.turing.menu(); };
$('hubTM').onclick = tmGo;
$('arcTM').onclick = tmGo;
const redGo = () => { show('red'); AG.reduc.menu(); };
$('hubRed').onclick = redGo;
$('arcRed').onclick = redGo;
$('hubLib').onclick = () => $('nav-lib').click();
$('hubProfile').onclick = () => show('stats');
function arcadeHome() {
  const G = AG.game, Q = G.quests();
  const qh = Q.map(x => `<div class="quest ${x.done ? 'done' : ''}"><span>${esc(x.text)}</span><div class="bar"><i style="width:${Math.round(100 * x.n / x.goal)}%"></i></div><small>${x.done ? 'Accomplie' : `${x.n} / ${x.goal}`}</small></div>`).join('') +
    `<p class="mute" style="margin:6px 0 0">Chaque quête rapporte 60 XP, les trois ensemble 100 XP de plus. Nouvelles quêtes chaque jour.</p>`;
  $('quests').innerHTML = qh; if ($('hubquests')) $('hubquests').innerHTML = qh;
  $('recBoss').textContent = `${G.bossCount()} / ${AG.THEMES.length} démons vaincus`;
  const T = AG.turing, tmS = T ? `${T.total()} / ${T.max()} étoiles` : '';
  $('recTM').textContent = tmS; $('hubTMn').textContent = tmS;
  const RD = AG.reduc, rdS = RD ? `${RD.total()} / ${RD.max()} étoiles` : '';
  $('recRed').textContent = rdS; $('hubRedn').textContent = rdS;
  $('recTF').textContent = G.tfBest() ? `Record : ${G.tfBest()}` : 'Pas encore joué';
  document.querySelectorAll('[data-rec]').forEach(e => e.textContent = G.best(e.dataset.rec) ? `Record : ${G.best(e.dataset.rec)}` : 'Pas encore joué');
}
/* ---------- boss de chapitre en temps réel ----------
   Le démon a 150 PV. Une bonne réponse lui inflige 10 dégâts, multipliés par le combo et le bonus de vitesse.
   Une erreur coûte un cœur ; s'il reste sans réponse trop longtemps, il attaque aussi (jauge en haut). */
const BOSS_MAX = 150, LIVES = 5;
function bossStart(th) {
  const qs = AG.draw({ n: 40, themes: [th], kind: 'exo', weightStars: false, favorWrong: true, weak: false });
  if (!qs.length) return;
  begin(qs, { boss: th, mode: 'train' });
}
const bossFix = () => { if (S && S.boss && !S.bs) S.bs = { hp: BOSS_MAX, hearts: LIVES, dealt: 0, g0: Date.now() }; };
function duel() {
  const d = $('duel'), A = AG.avatar;
  if (!S || !S.boss || !A) { d.classList.add('hidden'); d.innerHTML = ''; return; }
  bossFix();
  const hp = Math.max(0, S.bs.hp), lives = Math.max(0, S.bs.hearts);
  if (!d.dataset.boss || d.dataset.boss !== S.boss + S.t) {
    d.dataset.boss = S.boss + S.t;
    d.innerHTML = `<div class="ds">${A.tag(A.formOf(AG.game.level()), { scale: 3, crop: [4, 6, 32, 50], power: 0 }, 1, 'Toi')}</div>
      <div class="side l"><span class="nm">Toi</span><span class="hearts" id="dlives"></span></div>
      <span class="vs">VS</span>
      <div class="side r"><span class="nm">${esc(A.DEMONS[S.boss][0])}</span><div class="hp"><i id="dhp"></i></div><span class="ct" id="dct"></span></div>
      <div class="ds" id="dboss">${A.tag(0, { demon: S.boss, scale: 3, crop: [4, 6, 32, 50] }, 1)}</div>
      <div class="dgauge"><span id="dgt">Attaque du démon</span><div class="tfbar"><i id="dg"></i></div></div>`;
    A.paint(d);
  }
  d.classList.remove('hidden');
  $('dlives').innerHTML = '♥'.repeat(lives) + '<s>' + '♥'.repeat(Math.max(0, LIVES - lives)) + '</s>';
  $('dhp').style.width = (100 * hp / BOSS_MAX) + '%';
  $('dct').textContent = `PV ${hp} / ${BOSS_MAX}`;
}
function bossAnim(good, dmg = 1, crit) {
  const d = $('duel'); if (!d) return;
  const boss = d.querySelector('#dboss canvas'), me = d.querySelector('.ds canvas');
  const fx = (el, c) => { if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  if (good) {
    fx(boss, 'hit');
    const n = document.createElement('span'); n.className = 'dmg' + (crit ? ' crit' : ''); n.textContent = (crit ? 'CRITIQUE ' : '') + '-' + dmg; n.style.left = '30%'; n.style.top = '0'; $('dboss').appendChild(n); setTimeout(() => n.remove(), 900);
  } else { fx(boss, 'atk'); setTimeout(() => fx(me, 'hurt'), 200); }
  AG.game.bossHit(good);
}
const bossOver = () => { if (!S || !S.boss) return false; bossFix(); return S.bs.hp <= 0 || S.bs.hearts <= 0; };
// le démon attaque quand la jauge est pleine : la question reste à traiter
function bossAttack() {
  S.bs.hearts--; S.bs.g0 = Date.now(); save();
  bossAnim(false); duel(); AG.game.fx.shake(true);
  AG.game.toast('Le démon attaque pendant que tu réfléchis : un cœur en moins.', '');
  if (S.bs.hearts <= 0) { closeFb(); finish(); }
}
function saveSel() { if (!$('themes').querySelector('input')) return; sel = [...$('themes').querySelectorAll('input:checked')].map(i => i.value); LS.set('sel', sel); }
$('allOn').onclick = () => { $('themes').querySelectorAll('input').forEach(i => i.checked = true); saveSel(); };
$('allOff').onclick = () => { $('themes').querySelectorAll('input').forEach(i => i.checked = false); saveSel(); };
const val = n => document.querySelector(`input[name=${n}]:checked`).value;
const opts = LS.get('opts', null);
if (opts) {
  for (const k of ['n', 'mode', 'kind']) { const e = document.querySelector(`input[name=${k}][value="${opts[k]}"]`); if (e) e.checked = true; }
  $('weightStars').checked = opts.ws !== false; $('favorWrong').checked = opts.fw !== false; $('weak').checked = opts.wk !== false;
}
function saveOpts() { LS.set('opts', { n: val('n'), mode: val('mode'), kind: val('kind'), ws: $('weightStars').checked, fw: $('favorWrong').checked, wk: $('weak').checked }); }
document.querySelectorAll('#v-home input[type=radio], #weightStars, #favorWrong, #weak').forEach(i => i.addEventListener('change', saveOpts));

$('start').onclick = () => {
  saveSel();
  if (!sel.length) { $('bankinfo').textContent = 'Coche au moins un chapitre.'; return; }
  const qs = AG.draw({ n: +val('n'), themes: sel, kind: val('kind'), weightStars: $('weightStars').checked, favorWrong: $('favorWrong').checked, weak: $('weak').checked });
  begin(qs);
};
$('startWrong').onclick = () => begin(AG.R.shuffle(Object.values(AG.missed)).slice(0, +val('n')).map(q => ({ ...q, ...reshuffle(q) })));
$('resume').onclick = () => { const w = where(); show(w); if (w === 'run') runMap(); };
function reshuffle(q) { if (q.fill) return {}; const a = q.opts[q.ok]; const o = AG.R.shuffle(q.opts); return { opts: o, ok: o.indexOf(a) }; }

function begin(qs, o = {}) {
  if (!qs.length && !o.run) return;
  S = { qs, i: 0, ans: qs.map(() => null), fsel: {}, mode: o.mode || val('mode'), boss: o.boss || null, blanc: o.blanc || null, prob: o.prob || null, run: o.run || null, picked: null, shown: false, done: false, t: Date.now(), gain: [], spd: [], cmax: 0 };
  bossFix();
  AG.game.startSeries();
  save();
  if (o.run && o.run.atMap) { show('run'); runMap(); } else { show('quiz'); quiz(); }
}
function save() { LS.set('cur', S); }

/* ---------- série ---------- */
function quiz() {
  const q = AG.upgrade(S.qs[S.i]), n = S.qs.length;
  const okSoFar = S.ans.filter((a, i) => a !== null && a === S.qs[i].ok).length;
  const done = S.ans.filter(a => a !== null).length;
  if (S.qtI !== S.i && !S.shown) { S.qtI = S.i; ndPend = null; ndErr = ''; S.qt = Date.now(); if (S.bs) S.bs.g0 = Date.now(); if (S.run) S.run.lim = runLimit(q); }
  $('qpos').textContent = S.run ? runPos() : S.prob ? `Problème · partie ${S.i + 1} / ${n}` : S.boss ? `Combat · question ${S.i + 1} / ${n}` : S.blanc ? `Examen blanc · question ${S.i + 1} / ${n}` : `Question ${S.i + 1} / ${n}`;
  duel(); runBar();
  $('qscore').textContent = S.mode === 'train' ? `Score : ${okSoFar} / ${done}` : `${done} réponse${done > 1 ? 's' : ''}`;
  if (S.blanc) blancTick();
  $('qprog').style.width = (S.run ? runProg() : 100 * S.i / n) + '%';
  timerUI();
  const c = AG.game.combo(), m = AG.game.mult();
  $('qcombo').classList.toggle('hidden', S.mode === 'exam' || c < 2);
  $('qcombo').innerHTML = `COMBO <b>${c}</b>${m > 1 ? ` <span>×${String(m).replace('.', ',')} XP</span>` : ''}`;
  $('qtag').textContent = AG.thName(q.th);
  $('qkind').textContent = q.k === 'exo' ? 'Exercice' : 'Cours';
  $('qctx').classList.toggle('hidden', !q.ctx);
  $('qctx').innerHTML = q.ctx ? `<details open><summary><b>Problème : ${esc(q.ctx.t)}</b> <span class="mute">· partie ${q.part[0]} / ${q.part[1]} (touche pour replier)</span></summary><div style="margin-top:4px">${AG.fmt(q.ctx.txt)}</div>${q.ctx.s ? `<div class="schema">${AG.schema(q.ctx.s)}</div>` : ''}</details>` : '';
  $('qtext').innerHTML = AG.fmt(q.q);
  $('qschema').innerHTML = AG.schema(q.s);
  const a = S.ans[S.i], reveal = S.shown;
  $('qkbd').textContent = q.fill ? (FILLKBD[q.fill.t] || 'Choisis une réponse dans chaque liste (Tab pour passer à la suivante), puis Entrée pour valider') : 'Touches : A à F ou 1 à 6 pour choisir, Entrée pour valider puis continuer, I pour l\'indice';
  if (q.fill) { $('qkind').textContent = FILLK[q.fill.t]; fillQuiz(q, reveal); }
  else $('qopts').innerHTML = q.opts.map((o, i) => {
    let c = '';
    if (reveal) { if (i === q.ok) c = 'good'; else if (i === a) c = 'bad'; }
    else if (S.picked === i) c = 'sel';
    return `<button class="opt ${c}" data-i="${i}" ${reveal ? 'disabled' : ''}><b>${L[i]}</b><span>${AG.fmt(o)}</span></button>`;
  }).join('');
  if (!q.fill) $('qopts').querySelectorAll('.opt').forEach(b => b.onclick = () => pick(+b.dataset.i));
  S.hints = S.hints || [];
  const hb = $('qhintbox');
  hb.classList.toggle('hidden', !S.hintOpen);
  hb.innerHTML = hintHTML(q, reveal);
  $('qhint').textContent = S.hintOpen ? 'Masquer l\'indice' : 'Indice / cours';
  $('qhint').classList.toggle('hidden', !!S.blanc || (!q.h && !hintFiches(q, reveal).length));
  if (reveal) {
    const good = a === q.ok;
    $('qexpl').innerHTML = `<div class="expl ${good ? 'ok' : 'ko'}"><b>${q.fill ? fillScore(q, S.fsel[S.i]) : good ? 'Bonne réponse.' : 'Mauvaise réponse. La bonne réponse était ' + `<span class="lt">${L[q.ok]}</span>` + '.'}</b>${good && S.gain && S.gain[S.i] ? ` <span class="xpgain">+${S.gain[S.i]} XP${S.spd && S.spd[S.i] ? ' · ' + S.spd[S.i] : ''}</span>` : ''}${q.e ? '<div style="margin-top:6px">' + AG.fmt(q.e) + '</div>' : ''}${whyHTML(q)}${q.es ? '<div class="schema">' + AG.schema(q.es) + '</div>' : ''}</div>`;
    $('qgo').textContent = S.run ? (runOver() ? 'Voir le résultat' : 'Continuer') : S.i + 1 < n ? 'Question suivante' : 'Voir le résultat';
    $('qgo').disabled = false;
    if (S.mode === 'train') {
      if (fbWait) { const k = S.i; setTimeout(() => { fbWait = false; if (S && S.i === k && S.shown) openFb(q, a, n); }, 800); }
      else openFb(q, a, n);
    }
  } else {
    $('qexpl').innerHTML = ''; closeFb();
    $('qgo').textContent = S.mode === 'exam' ? (S.i + 1 < n ? 'Valider et continuer' : 'Valider et terminer') : 'Valider';
    $('qgo').disabled = q.fill ? !fillDone(q) : S.picked === null;
  }
}
/* ---------- exercices interactifs : trous, tableaux, remise en ordre, bug, réponse courte ---------- */
const FILLK = { code: 'Code à trous', text: 'Texte à trous', diag: 'Schéma à trous', trace: 'Trace d\'exécution', match: 'Appariement', proof: 'Preuve guidée', order: 'Remise en ordre', bug: 'Trouver le bug', short: 'Réponse courte', tree: 'Arbre de preuve' };
const FILLKBD = { order: 'Monte ou descends les lignes avec ▲ et ▼, puis Entrée ou Valider', bug: 'Touche la ligne fautive, puis Entrée ou Valider', short: 'Tape ta réponse, puis Entrée pour valider', tree: 'Choisis une règle sous chaque but ouvert (?) ; × annule une étape. Valide quand l\'arbre est fini' };
const hasBlanks = F => !!F.blanks;
let ndPend = null, ndErr = '';   // arbre de preuve : règle en attente de sa formule, dernier message
function fillCur(q) { const F = q.fill; if (!S.fsel[S.i] && (F.t === 'order' || F.t === 'tree')) { S.fsel[S.i] = F.t === 'order' ? F.start.slice() : AG.ND.node(F.goal, F.hyps); save(); } return S.fsel[S.i]; }
const fillDone = q => {
  const F = q.fill, s = S.fsel[S.i];
  if (F.t === 'order' || F.t === 'tree') return true;
  if (F.t === 'bug') return s != null;
  if (F.t === 'short') return !!(s && String(s).trim());
  const t = s || []; return F.blanks.every((b, i) => t[i] != null && t[i] !== '');
};
function fillScore(q, sel) {
  const F = q.fill, ok = AG.fillOk(q, sel);
  if (F.t === 'order') { const n = F.lines.length, k = (sel || []).filter((x, i) => F.lines[x] === F.lines[i]).length; return ok ? `Tout est dans l'ordre : ${n} lignes sur ${n}.` : `${k} ligne${k > 1 ? 's' : ''} sur ${n} à la bonne place. Voici l'ordre juste, à droite.`; }
  if (F.t === 'bug') return ok ? `Bien vu : l'erreur est à la ligne ${F.bug + 1}.` : `L'erreur était à la ligne ${F.bug + 1}${sel != null ? `, pas à la ligne ${sel + 1}` : ''}.`;
  if (F.t === 'tree') { const N = AG.ND, nr = sel ? N.count(sel, n => !!n.r) : 0, no = sel ? N.open(sel).length : 1; return ok ? `Preuve complète : ${nr} règle${nr > 1 ? 's' : ''} appliquée${nr > 1 ? 's' : ''}.` : `La preuve n'est pas finie : ${no} but${no > 1 ? 's' : ''} encore ouvert${no > 1 ? 's' : ''}. Voici une preuve possible sous la tienne.`; }
  if (F.t === 'short') return ok ? 'Réponse juste.' : `Réponse attendue : ${esc(F.acc[0])}${F.acc.length > 1 ? ` (aussi accepté : ${F.acc.slice(1).map(esc).join(', ')})` : ''}.`;
  const n = F.blanks.length, k = F.blanks.filter((b, i) => sel && sel[i] === b.a).length;
  return k === n ? `Tout est juste : ${n} case${n > 1 ? 's' : ''} sur ${n}.` : `${k} case${k > 1 ? 's' : ''} juste${k > 1 ? 's' : ''} sur ${n}. Il faut toutes les cases justes pour valider l'exercice.`;
}
// rendu : avant correction, contrôles (listes, boutons) ; après, chaque élément en vert ou en rouge
function fillHTML(q, sel, reveal) {
  const F = q.fill;
  const num = i => `<span class="bn">${i + 1}</span>`;
  const shown = i => {
    const b = F.blanks[i], v = sel && sel[i];
    if (!reveal) return `${F.t === 'match' ? '' : num(i)}<select data-b="${i}" aria-label="Case ${i + 1}"><option value="">…</option>${b.opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    return v === b.a ? `<span class="blank ok">${esc(b.a)}</span>` : `<span class="blank ko"><s>${esc(v || '…')}</s> ${esc(b.a)}</span>`;
  };
  const holes = h => h.replace(/⟦(\d+)⟧/g, (m, i) => `<span class="fb">${shown(+i)}</span>`);
  if (F.t === 'diag') {
    const svgS = F.body.replace(/⟦(\d+)⟧/g, (m, i) => { const b = F.blanks[i], v = sel && sel[i];
      const c = reveal ? (v === b.a ? 'ok' : 'ko') : (v ? 'set' : 'emp');
      return `<tspan class="slot ${c}">${reveal ? esc(b.a) : v ? esc(v) : '(' + (+i + 1) + ')'}</tspan>`; });
    return `<div class="fdiag">${svgS}</div><div class="flist">${F.blanks.map((b, i) => `<div class="fl">${shown(i)}</div>`).join('')}</div>`;
  }
  if (F.t === 'code') return holes('<pre class="fcode"><code>' + esc(F.body) + '</code></pre>');
  if (F.t === 'text') return holes('<div class="ftext">' + AG.fmt(F.body) + '</div>');
  if (F.head) {
    const cell = c => holes(AG.fmt(c));
    return `<div class="ftabw"><table class="ftab ${F.t}"><thead><tr>${F.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${F.rows.map(r => `<tr>${r.map((c, k) => `<td data-h="${esc(F.head[k] || '')}">${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (F.t === 'order') {
    const cur = sel || F.start, li = t => F.code ? `<code>${esc(t)}</code>` : AG.fmt(t);
    if (!reveal) return `<ol class="ford">${cur.map((x, i) => `<li><span class="bn">${i + 1}</span><span class="ol">${li(F.lines[x])}</span><span class="mv"><button data-up="${i}" ${i ? '' : 'disabled'} aria-label="Monter">▲</button><button data-dn="${i}" ${i < cur.length - 1 ? '' : 'disabled'} aria-label="Descendre">▼</button></span></li>`).join('')}</ol>`;
    return `<div class="ford2"><div><b>Ton ordre</b><ol class="ford">${cur.map((x, i) => `<li class="${F.gid[x] === F.gid[i] ? 'ok' : 'ko'}"><span class="bn">${i + 1}</span><span class="ol">${li(F.lines[x])}</span></li>`).join('')}</ol></div><div><b>Ordre juste</b><ol class="ford">${F.lines.map((t, i) => `<li class="ok"><span class="bn">${i + 1}</span><span class="ol">${li(t)}</span></li>`).join('')}</ol></div></div>`;
  }
  if (F.t === 'bug') {
    return `<div class="fbug">${F.lines.map((l, i) => {
      const c = reveal ? (i === F.bug ? 'ko' : i === sel ? 'pick' : '') : (i === sel ? 'sel' : '');
      return `<button class="bl ${c}" data-l="${i}" ${reveal ? 'disabled' : ''}><span class="ln">${i + 1}</span><code>${esc(l) || ' '}</code></button>`;
    }).join('')}</div>${reveal ? `<div class="ffix"><b>Correction de la ligne ${F.bug + 1} :</b><pre class="fcode"><code>${esc(F.fix.trim())}</code></pre></div>` : ''}`;
  }
  if (F.t === 'tree') {
    const N = AG.ND, root = sel || N.node(F.goal, F.hyps);
    if (!reveal) return `<div class="ndbox">${N.html(root, { edit: true, pend: ndPend })}<p class="nderr" id="nderr" aria-live="polite">${esc(ndErr)}</p></div>`;
    const ok = AG.fillOk(q, sel);
    return `<div class="ndbox"><b>Ta preuve</b>${N.html(root)}</div>${ok ? '' : `<div class="ndbox"><b>Une preuve possible</b>${N.html(N.replay(F.hyps, F.goal, F.model))}</div>`}`;
  }
  if (F.t === 'short') {
    if (!reveal) return `<div class="fshort"><input id="fshort" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${F.num ? 'inputmode="decimal"' : ''} placeholder="${esc(F.ph || 'Ta réponse')}" value="${esc(sel || '')}"></div>`;
    const ok = AG.fillOk(q, sel);
    return `<div class="fshort"><span class="blank ${ok ? 'ok' : 'ko'}">${ok ? esc(sel) : `<s>${esc(sel || '…')}</s> ${esc(F.acc[0])}`}</span></div>`;
  }
  return '';
}
function fillQuiz(q, reveal) {
  const box = $('qopts'), F = q.fill;
  fillCur(q);
  box.innerHTML = `<div class="fill">${fillHTML(q, S.fsel[S.i], reveal)}</div>`;
  if (reveal) return;
  const upd = () => { $('qgo').disabled = !fillDone(q); save(); };
  box.querySelectorAll('select[data-b]').forEach(s => s.onchange = () => {
    const sel = S.fsel[S.i] = S.fsel[S.i] || [];
    sel[+s.dataset.b] = s.value || null;
    if (F.t === 'diag') { const k = +s.dataset.b; fillQuiz(q, false); const n = box.querySelector(`select[data-b="${k}"]`); n && n.focus(); }
    upd();
  });
  box.querySelectorAll('[data-up],[data-dn]').forEach(b => b.onclick = () => {
    const c = S.fsel[S.i], i = +(b.dataset.up ?? b.dataset.dn), j = b.dataset.up != null ? i - 1 : i + 1;
    [c[i], c[j]] = [c[j], c[i]]; fillQuiz(q, false); upd();
    const n = box.querySelector(`[data-${b.dataset.up != null ? 'up' : 'dn'}="${j}"]`); if (n && !n.disabled) n.focus();
  });
  box.querySelectorAll('.bl').forEach(b => b.onclick = () => { S.fsel[S.i] = +b.dataset.l; fillQuiz(q, false); upd(); });
  // arbre de preuve : menu de règle sous chaque but ouvert ; certaines règles demandent une formule en plus
  if (F.t === 'tree') {
    const N = AG.ND, root = S.fsel[S.i], P = s => s ? s.split('.').map(Number) : [];
    const go = (path, rule, prm, focus) => {
      ndErr = N.apply(root, path, rule, prm) || ''; ndPend = null;
      fillQuiz(q, false); upd();
      if (!ndErr && N.done(root)) { ndErr = ''; $('nderr').textContent = 'Arbre terminé : toutes les feuilles sont des hypothèses. Tu peux valider.'; $('nderr').classList.add('ok'); $('qgo').focus(); }
      else { const nx = box.querySelector(ndErr && focus ? `select[data-nd="${focus}"]` : 'select[data-nd]'); if (nx && matchMedia('(pointer:fine)').matches) nx.focus(); }
    };
    box.querySelectorAll('select[data-nd]').forEach(s => s.onchange = () => {
      const id = s.dataset.nd, r = s.value; if (!r) { ndPend = null; fillQuiz(q, false); return; }
      if (!N.needsParam(r)) return go(P(id), r, null, id);
      if (r === '¬e' && root && N.open(root).length && (id ? id.split('.').reduce((n, i) => n.k[+i], root) : root).g !== '⊥') return go(P(id), r, null, id);
      const cs = N.cands(root, P(id), r);
      if (!cs.length) { ndErr = r === '→e' ? 'Aucune implication disponible ne conclut ce but.' : r === '∧e' ? 'Aucune conjonction disponible ne contient ce but comme membre.' : r === '∨e' ? 'Aucune disjonction disponible.' : 'Aucune négation disponible.'; ndPend = null; fillQuiz(q, false); return; }
      if (cs.length === 1 && r !== '¬e') return go(P(id), r, cs[0], id);
      ndPend = { path: id, rule: r, cands: cs }; ndErr = ''; fillQuiz(q, false);
      const ps = box.querySelector(`select[data-ndp="${id}"]`); if (ps) ps.focus();
    });
    // arbre plus large que l'écran : on fait défiler jusqu'au but à traiter (ou au centre), et on le signale
    const wr = box.querySelector('.ndwrap'), tg = box.querySelector('select[data-ndp]') || box.querySelector('select[data-nd]');
    if (wr && wr.scrollWidth > wr.clientWidth + 4) {
      if (tg) { const a = wr.getBoundingClientRect(), b = tg.getBoundingClientRect(); wr.scrollLeft += (b.left + b.width / 2) - (a.left + a.width / 2); }
      else wr.scrollLeft = (wr.scrollWidth - wr.clientWidth) / 2;
      wr.insertAdjacentHTML('afterend', '<p class="ndleg">L\'arbre dépasse : fais-le glisser de côté pour voir le reste.</p>');
    }
    box.querySelectorAll('select[data-ndp]').forEach(s => s.onchange = () => { if (s.value) go(P(s.dataset.ndp), ndPend.rule, s.value, s.dataset.ndp); });
    box.querySelectorAll('[data-ndu]').forEach(b => b.onclick = () => { N.reset(root, P(b.dataset.ndu)); ndErr = ''; ndPend = null; fillQuiz(q, false); upd(); });
  }
  const inp = $('fshort'); if (inp) { inp.oninput = () => { S.fsel[S.i] = inp.value; upd(); }; if (matchMedia('(pointer:fine)').matches) inp.focus(); }
}
/* fenêtre de correction : il faut cliquer sur « Continuer » (actif après un court délai) pour passer à la suite */
let fbTimer = null, fbWait = false;
function openFb(q, a, n) {
  const good = a === q.ok, m = new Map(q.why || []), mine = m.get(q.opts[a]), F = q.fill;
  const fi = (hintFiches(q, true) || [])[0];
  const sec = (t, h) => h ? `<div class="fbsec"><b>${t}</b><div>${h}</div></div>` : '';
  const others = q.why ? q.opts.map((o, i) => m.has(o) && i !== q.ok && (good || i !== a) ? `<li><span class="lt">${L[i]}</span> « ${AG.fmt(o)} »<br>→ ${AG.fmt(m.get(o))}</li>` : '').join('') : '';
  const gain = good && S.gain && S.gain[S.i] ? ` <span class="xpgain">+${S.gain[S.i]} XP${S.spd && S.spd[S.i] ? ' · ' + S.spd[S.i] : ''}</span>` : '';
  $('fbt').innerHTML = good ? `Bonne réponse !${gain}` : a === -1 ? 'Temps écoulé' : 'Mauvaise réponse';
  $('fbwin').className = 'win ' + (good ? 'ok' : 'ko');
  $('fbb').innerHTML = [
    q.ctx ? `<details class="fbsec"><summary><b>Énoncé du problème</b></summary><div class="qctx" style="margin:6px 0 0">${ctxHTML(q)}</div></details>` : '',
    `<div class="fbsec"><b>${q.part ? `Partie ${q.part[0]} / ${q.part[1]}` : 'Question'}</b><div>${AG.fmt(q.q)}</div></div>`,
    F ? `<div class="fbpick ${good ? 'ok' : 'ko'}">${a === -1 ? 'Le temps est écoulé. ' : ''}${fillScore(q, S.fsel[S.i])}</div><div class="fill">${fillHTML(q, S.fsel[S.i], true)}</div>` :
    good ? `<div class="fbpick ok"><span class="lt">${L[a]}</span> « ${AG.fmt(q.opts[a])} » est bien la bonne réponse.</div>`
         : a === -1 ? `<div class="fbpick ko">Le temps est écoulé avant ta réponse.</div><div class="fbpick ok">La bonne réponse était <span class="lt">${L[q.ok]}</span> « ${AG.fmt(q.opts[q.ok])} ».</div>`
         : `<div class="fbpick ko">Tu as répondu <span class="lt">${L[a]}</span> « ${AG.fmt(q.opts[a])} »${mine ? `<br>→ Faux : ${AG.fmt(mine)}` : '.'}</div>
            <div class="fbpick ok">La bonne réponse était <span class="lt">${L[q.ok]}</span> « ${AG.fmt(q.opts[q.ok])} ».</div>`,
    sec(good ? 'Explication détaillée' : 'Explication', (q.e ? AG.fmt(q.e) : '') + (q.es ? '<div class="schema">' + AG.schema(q.es) + '</div>' : '')),
    AG.illusHTML ? AG.illusHTML(q) : '',
    others ? sec(good ? 'Pourquoi les autres réponses sont fausses' : 'Et les autres réponses', `<ul style="margin:0;padding-left:20px;display:grid;gap:6px">${others}</ul>`) : '',
    fi ? (good ? sec('Pour aller plus loin : ' + esc(fi.t), AG.fmt(fi.c))
               : `<details class="fbsec"><summary><b>Revoir le cours : ${esc(fi.t)}</b></summary><div style="margin-top:4px">${AG.fmt(fi.c)}</div></details>`) : '',
  ].join('');
  const btn = $('fbgo'), d = Math.round((good ? 1000 : 2000) * CFG.dl);
  btn.disabled = true; btn.style.setProperty('--rd', d + 'ms');
  btn.innerHTML = `${S.run ? (runOver() ? 'Voir le résultat' : 'Continuer') : S.i + 1 < n && !bossOver() ? 'Continuer' : 'Voir le résultat'}<i></i>`;
  fbMini(false);
  $('fb').classList.remove('hidden'); document.documentElement.classList.add('lock');
  $('fbb').scrollTop = 0;
  clearTimeout(fbTimer); fbTimer = setTimeout(() => { btn.disabled = false; btn.focus(); }, d);
}
function closeFb() { clearTimeout(fbTimer); $('fb').classList.add('hidden'); document.documentElement.classList.remove('lock'); }
// réduire la fenêtre en barre en bas d'écran pour relire l'énoncé ; « Continuer » reste accessible
function fbMini(on) {
  $('fb').classList.toggle('mini', on);
  document.documentElement.classList.toggle('lock', !on && !$('fb').classList.contains('hidden'));
  $('fbmin').textContent = on ? '▢ Agrandir' : '▁ Réduire';
  $('fbmin').setAttribute('aria-expanded', String(!on));
  if (on) { const t = $('qtext'); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
}
$('fbmin').onclick = () => fbMini(!$('fb').classList.contains('mini'));
const fbOpen = () => !$('fb').classList.contains('hidden');
$('fbgo').onclick = () => { if ($('fbgo').disabled) return; closeFb(); go(); };
function pick(i) { if (S.shown) return; S.picked = i; quiz(); }
// fiches de l'indice : neutres (énoncé + toutes les réponses) avant la réponse ; après coup on peut montrer celle de la bonne réponse
function hintFiches(q, after) {
  const list = q.fis || (q.fi ? [q.fi] : []);
  if (after && q.fisChap) return q.fi ? [q.fi] : [];
  if (!after || !q.fi || list.some(f => f.t === q.fi.t)) return list;
  return [q.fi, ...list];
}
function hintHTML(q, after) {
  const sep = '<hr style="border:0;border-top:1px solid var(--line);margin:10px 0">';
  const parts = [];
  if (q.h) parts.push(`<b>Indice.</b> ${AG.fmt(q.h)}`);
  const fs = hintFiches(q, after);
  // jusqu'à 3 fiches : affichées en entier ; au-delà, toutes repliées, titres visibles, pour n'en mettre aucune en avant
  if (q.fisChap && !after) parts.push(`<b>Cours</b> : les fiches du chapitre, à ouvrir selon les réponses qui te font hésiter :` + fs.map(f => `<details style="margin-top:6px"><summary><b>${esc(f.t)}</b></summary><div style="margin-top:4px">${AG.fmt(f.c)}</div></details>`).join(''));
  else if (fs.length <= 3) fs.forEach(f => parts.push(`<b>Cours : ${esc(f.t)}</b><div style="margin-top:4px">${AG.fmt(f.c)}</div>${after && f.x ? `<details style="margin-top:6px"><summary><b>Parenthèse de cours</b> (le cours en détail)</summary><div style="margin-top:4px">${AG.fmt(f.x)}</div></details>` : ''}`));
  else parts.push(`<b>Cours</b> (${fs.length} fiches liées à l'énoncé et aux réponses) :` + fs.map(f => `<details style="margin-top:6px"><summary><b>${esc(f.t)}</b></summary><div style="margin-top:4px">${AG.fmt(f.c)}</div></details>`).join(''));
  return parts.join(sep);
}
// « pourquoi les autres sont fausses » : une ligne par réponse, avec sa lettre et son texte, dans l'ordre affiché
function whyHTML(q) {
  if (!q.why) return '';
  const m = new Map(q.why);
  const rows = q.opts.map((o, i) => m.has(o) && i !== q.ok ? `<li><span class="lt">${L[i]}</span> « ${AG.fmt(o)} »<br>→ ${AG.fmt(m.get(o))}</li>` : '').join('');
  return rows ? `<div style="margin-top:8px"><b>Pourquoi les autres réponses sont fausses :</b><ul style="margin:4px 0 0;padding-left:20px;display:grid;gap:6px">${rows}</ul></div>` : '';
}
function toggleHint() { if (!S || S.done || S.blanc) return; S.hintOpen = !S.hintOpen; if (S.hintOpen && !S.shown) S.hints[S.i] = true; save(); quiz(); }
$('qhint').onclick = toggleHint;
function go(timeout) {
  if (!S || S.done || fbWait) return;
  const q = S.qs[S.i];
  if (!S.shown) {
    if (timeout === true) { S.picked = -1; if (q.fill && S.fsel[S.i] == null && q.fill.t === 'order') S.fsel[S.i] = q.fill.start.slice(); }
    else {
      if (q.fill) { if (!fillDone(q)) return; S.picked = AG.fillOk(q, S.fsel[S.i]) ? 0 : 1; }
      if (S.picked === null) return;
    }
    S.ans[S.i] = S.picked;
    const good = S.picked === q.ok, exam = S.mode === 'exam' || !!S.blanc;
    const [spd, lab] = exam || !good ? [1, ''] : speedOf(q);
    AG.record(q, good);
    const g = AG.game.answer(q, good, !!(S.hints && S.hints[S.i]), S.mode === 'exam', spd * (S.run && runHas('grimoire') ? 1.5 : 1));
    S.gain = S.gain || []; S.gain[S.i] = g.gain; S.spd = S.spd || []; S.spd[S.i] = lab; S.cmax = Math.max(S.cmax || 0, g.combo);
    if (S.boss) {
      if (good) { const dmg = Math.round(10 * g.mult * spd); S.bs.hp -= dmg; S.bs.dealt += dmg; AG.game.bossDmg(dmg); S.bs.last = [dmg, spd >= 1.5]; }
      else S.bs.hearts--;
    }
    if (S.run) runAfter(q, good, g);
    if (S.mode === 'train') { S.shown = true; save(); if (S.boss) { fbWait = true; bossAnim(good, S.bs.last && good ? S.bs.last[0] : 1, good && S.bs.last && S.bs.last[1]); } quiz(); return; }
  }
  if (bossOver()) { S.picked = null; S.shown = false; S.hintOpen = false; finish(); return; }
  S.picked = null; S.shown = false; S.hintOpen = false;
  if (S.run) { runNext(); return; }
  if (S.i + 1 < S.qs.length) { S.i++; save(); quiz(); window.scrollTo(0, 0); }
  else finish();
}
$('qgo').onclick = go;
$('quit').onclick = () => finish(true);
document.addEventListener('keydown', e => {
  if ($('v-quiz').classList.contains('hidden') || e.target.tagName === 'TEXTAREA' || ((e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') && e.key !== 'Enter') || (e.target.closest && e.target.closest('#qopts button')) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (fbOpen()) { if (e.key === 'Enter') { e.preventDefault(); $('fbgo').click(); } return; }
  const k = e.key.toUpperCase();
  let i = L.indexOf(k); if (i < 0 && /^[1-6]$/.test(k)) i = +k - 1;
  if (k === 'I') { toggleHint(); e.preventDefault(); }
  else if (i >= 0 && k.length === 1) { if (!S.qs[S.i].fill) { pick(i); e.preventDefault(); } }
  else if (e.key === 'Enter' && document.activeElement?.id !== 'quit') { go(); e.preventDefault(); }
});

/* ---------- vrai ou faux en rafale : 60 secondes ---------- */
let TF = null;
const TF_DUR = 60000;
$('startTF').onclick = () => {
  saveSel();
  const pool = AG.TF.filter(x => !sel.length || sel.includes(x.th));
  if (!pool.length) return;
  TF = { list: AG.R.shuffle(pool), i: 0, ok: 0, ko: 0, err: [], t0: Date.now(), done: false };
  $('tfplay').classList.remove('hidden'); $('tfend').classList.add('hidden'); $('tflast').textContent = '';
  show('tf'); tfShow(); tfTick();
  if (innerWidth < 700) $('tfplay').scrollIntoView({ block: 'start' });
};
function tfShow() {
  if (TF.i >= TF.list.length) { TF.list = AG.R.shuffle(TF.list); TF.i = 0; }
  const x = TF.list[TF.i];
  $('tftag').textContent = AG.thName(x.th);
  $('tfs').innerHTML = AG.fmt(x.s); $('tfs').className = 'tfs';
  $('tfscore').textContent = `Score : ${TF.ok - TF.ko}`;
}
function tfTick() {
  if (!TF || TF.done) return;
  const left = Math.max(0, TF_DUR - (Date.now() - TF.t0));
  $('tftime').style.width = (100 * left / TF_DUR) + '%';
  $('tftime').parentNode.classList.toggle('low', left < 10000);
  $('tfinfo').textContent = `Vrai ou faux · ${Math.ceil(left / 1000)} s`;
  if (left <= 0) tfEnd(); else setTimeout(tfTick, 100);
}
function tfAnswer(v) {
  if (!TF || TF.done) return;
  const x = TF.list[TF.i], good = v === x.v;
  if (good) TF.ok++; else { TF.ko++; TF.err.push(x); }
  $('tflast').innerHTML = good ? '<span style="color:var(--ok)">Juste</span>' : `<span style="color:var(--ko)">Faux : c'était ${x.v ? 'vrai' : 'faux'}.</span>`;
  $('tfs').classList.add(good ? 'good' : 'bad');
  if (!good) { const c = $('tfplay'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  TF.i++; setTimeout(() => { if (TF && !TF.done) tfShow(); }, 180);
}
function tfEnd() {
  TF.done = true;
  const score = TF.ok - TF.ko, r = AG.game.rush(score);
  $('tfplay').classList.add('hidden');
  const E = $('tfend'); E.classList.remove('hidden');
  E.innerHTML = `<h2 style="margin:0">Score : ${score}</h2>
    <p>${TF.ok} bonne${TF.ok > 1 ? 's' : ''} réponse${TF.ok > 1 ? 's' : ''}, ${TF.ko} erreur${TF.ko > 1 ? 's' : ''}. ${r.record ? '<b>Nouveau record !</b>' : `Record : ${r.best}.`} ${r.gain ? `<span class="xpgain">+${r.gain} XP</span>` : ''}</p>
    ${TF.err.length ? `<h3>Tes erreurs</h3><ul class="tferr">${TF.err.map(x => `<li>${AG.fmt(x.s)}<br><b>${x.v ? 'Vrai' : 'Faux'}</b>${x.why ? ' : ' + AG.fmt(x.why) : ''}</li>`).join('')}</ul>` : ''}
    <div class="row" style="margin-top:12px"><button class="btn" id="tfagain">Rejouer</button><button class="btn sec" id="tfhome">Retour à l'Arcade</button></div>`;
  $('tfagain').onclick = () => $('startTF').click();
  $('tfhome').onclick = () => { TF = null; show('arc'); };
}
$('tfV').onclick = () => tfAnswer(true);
$('tfF').onclick = () => tfAnswer(false);
$('tfquit').onclick = () => { if (TF && !TF.done) tfEnd(); };
document.addEventListener('keydown', e => {
  if ($('v-tf').classList.contains('hidden') || !TF || TF.done || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'v' || e.key === 'ArrowLeft') { tfAnswer(true); e.preventDefault(); }
  else if (k === 'f' || e.key === 'ArrowRight') { tfAnswer(false); e.preventDefault(); }
});

/* ---------- examen blanc : chronométré, sans indice, correction à la fin, note sur 20 ---------- */
$('startBlanc').onclick = () => {
  saveSel();
  if (!sel.length) { $('bankinfo').textContent = 'Coche au moins un chapitre.'; return; }
  const [min, n] = $('blancF').value.split(',').map(Number);
  const qs = AG.draw({ n, themes: sel, kind: 'mix', weightStars: true, favorWrong: false, weak: false });
  begin(qs, { mode: 'exam', blanc: { dur: min * 60000, t0: Date.now() } });
};
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function blancTick() {
  if (!S || !S.blanc || S.done) return;
  const left = S.blanc.dur - (Date.now() - S.blanc.t0), done = S.ans.filter(a => a !== null).length;
  $('qscore').textContent = `Temps restant ${mmss(left)} · ${done} réponse${done > 1 ? 's' : ''}`;
  $('qscore').classList.toggle('low', left < 5 * 60000);
  if (left <= 0) { closeFb(); finish(); }
}
setInterval(() => { if (S && S.blanc && !S.done) blancTick(); else if ($('qscore')) $('qscore').classList.remove('low'); }, 1000);

/* ---------- problèmes en plusieurs parties ---------- */
const ctxHTML = q => `<b>Problème : ${esc(q.ctx.t)}</b>${q.part ? ` <span class="mute">· partie ${q.part[0]} / ${q.part[1]}</span>` : ''}<div style="margin-top:4px">${AG.fmt(q.ctx.txt)}</div>${q.ctx.s ? `<div class="schema">${AG.schema(q.ctx.s)}</div>` : ''}`;
$('startProb').onclick = () => {
  saveSel();
  const L = AG.PROBS.filter(p => !sel.length || sel.includes(p.th)), list = L.length ? L : AG.PROBS;
  const p = AG.R.pick(list), qs = AG.buildProblem(p);
  if (qs.length) begin(qs, { mode: 'train', prob: p.id });
};

/* ---------- bibliothèque de cours ---------- */
let libTh = AG.THEMES[0].id;
const fold = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function lib() {
  const q = fold($('libq').value.trim());
  $('libchips').innerHTML = AG.THEMES.map(t => `<button class="${!q && t.id === libTh ? 'on' : ''}" data-th="${t.id}">${esc(t.name)} <small>(${(AG.FI[t.id] || []).length})</small></button>`).join('');
  $('libchips').querySelectorAll('button').forEach(b => b.onclick = () => { libTh = b.dataset.th; $('libq').value = ''; lib(); });
  const mark = h => { if (!q) return h; const words = q.split(/\s+/).filter(w => w.length > 1); return h.replace(/>([^<]+)</g, (m, txt) => '>' + txt.replace(/[^\s]+/g, w => words.some(x => fold(w).includes(x)) ? `<mark>${w}</mark>` : w) + '<'); };
  const ficheHTML = (f, th, open) => `<details class="libf" ${open ? 'open' : ''}><summary>${q ? esc(AG.thName(th)) + ' · ' : ''}${mark('<span>' + esc(f.t) + '</span>')}${f.x ? '<span class="plus">+ cours détaillé</span>' : ''}</summary><div>${f.x ? '<b class="ess">L\'essentiel</b>' : ''}${mark('<span>' + AG.fmt(f.c) + '</span>')}${f.x ? `<div class="paren"><b class="parh">Parenthèse de cours</b>${mark('<span>' + AG.fmt(f.x) + '</span>')}</div>` : ''}</div></details>`;
  const illHTML = i => { let d = ''; try { d = i.d(); } catch (e) {} return `<figure class="illus"><figcaption><b>${esc(i.t)}</b></figcaption>${d}<p>${esc(i.cap)}</p></figure>`; };
  let out = '';
  if (q) {
    const words = q.split(/\s+/).filter(Boolean);
    const hit = txt => words.every(w => fold(txt).includes(w));
    const fs = AG.THEMES.flatMap(t => (AG.FI[t.id] || []).filter(f => hit(f.t + ' ' + f.c + ' ' + (f.x || '') + ' ' + f.m.join(' '))).map(f => ficheHTML(f, t.id, true)));
    const il = AG.ILLUS.filter(i => hit(i.t + ' ' + i.cap));
    out = `<div class="card"><h3 style="margin-top:0">${fs.length} fiche${fs.length > 1 ? 's' : ''} trouvée${fs.length > 1 ? 's' : ''}</h3><div class="libgrid">${fs.join('') || '<p class="mute">Aucune fiche ne contient ces mots.</p>'}</div></div>`
      + (il.length ? `<div class="card"><h3 style="margin-top:0">Illustrations</h3><div class="libill">${il.map(illHTML).join('')}</div></div>` : '');
  } else {
    const fs = AG.FI[libTh] || [], il = AG.ILLUS.filter(i => i.th.includes(libTh));
    out = `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(AG.thName(libTh))} : ${fs.length} fiches</h3><button class="btn sec" id="libgo">S'entraîner : 20 questions</button></div>
      <div class="libgrid" style="margin-top:10px">${fs.map(f => ficheHTML(f, libTh, false)).join('')}</div></div>`
      + (il.length ? `<div class="card"><h3 style="margin-top:0">Illustrations (${il.length})</h3><div class="libill">${il.map(illHTML).join('')}</div></div>` : '');
  }
  $('libout').innerHTML = out;
  const g = $('libgo'); if (g) g.onclick = () => begin(AG.draw({ n: 20, themes: [libTh], kind: 'mix', weightStars: false, favorWrong: true, weak: false }), { mode: 'train' });
}
let libT = null;
$('libq').oninput = () => { clearTimeout(libT); libT = setTimeout(lib, 200); };

/* ---------- réglages ---------- */
function cfgApply() {
  document.documentElement.classList.toggle('calm', !!CFG.calm);
  document.querySelectorAll('main, #fb .win').forEach(el => el.style.zoom = CFG.fs === 1 ? '' : CFG.fs);
}
function cfgSync() {
  document.querySelectorAll('input[name=fs]').forEach(i => i.checked = +i.value === CFG.fs);
  document.querySelectorAll('input[name=dl]').forEach(i => i.checked = +i.value === CFG.dl);
  $('cfgcalm').checked = !!CFG.calm; $('cfgsnd').checked = AG.game.sound();
}
const cfgSave = () => { LS.set('cfg', CFG); cfgApply(); };
document.querySelectorAll('input[name=fs]').forEach(i => i.onchange = () => { CFG.fs = +i.value; cfgSave(); });
document.querySelectorAll('input[name=dl]').forEach(i => i.onchange = () => { CFG.dl = +i.value; cfgSave(); });
$('cfgcalm').onchange = () => { CFG.calm = $('cfgcalm').checked; cfgSave(); };
$('cfgsnd').onchange = () => AG.game.sound($('cfgsnd').checked);
cfgApply();

/* ---------- sauvegarde : export et import de tout l'état « ag.* » ---------- */
function saveDump() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('ag.')) data[k] = localStorage.getItem(k); }
  return JSON.stringify({ app: 'agreg-arcade', v: 1, date: new Date().toISOString(), data });
}
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function pipe(u8, Stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new Stream('gzip'))).arrayBuffer()); }
async function encodeSave(json) {
  const u8 = new TextEncoder().encode(json);
  if (window.CompressionStream) try { return 'AG1:' + b64(await pipe(u8, CompressionStream)); } catch (e) {}
  return 'AG0:' + b64(u8);
}
async function decodeSave(txt) {
  txt = txt.trim();
  if (txt.startsWith('{')) return JSON.parse(txt);
  const m = /^AG([01]):([A-Za-z0-9+/=\s]+)$/.exec(txt); if (!m) throw new Error('format');
  let u8 = unb64(m[2].replace(/\s+/g, ''));
  if (m[1] === '1') u8 = await pipe(u8, DecompressionStream);
  return JSON.parse(new TextDecoder().decode(u8));
}
const smsg = t => $('savemsg').textContent = t;
$('expCode').onclick = async () => { const c = await encodeSave(saveDump()); $('savetxt').value = c; smsg(`Code créé (${Math.ceil(c.length / 1024)} Ko). Copie-le, puis colle-le sur l'autre appareil et touche « Charger ce code ».`); };
$('cpCode').onclick = async () => {
  const t = $('savetxt'); if (!t.value) await $('expCode').onclick();
  try { await navigator.clipboard.writeText(t.value); smsg('Code copié.'); } catch (e) { t.focus(); t.select(); smsg('Copie automatique impossible ici : le code est sélectionné, copie-le à la main.'); }
};
$('expFile').onclick = () => {
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([saveDump()], { type: 'application/json' }));
    a.download = 'infojeu-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove();
    smsg('Fichier téléchargé. Si rien ne se passe, utilise plutôt « Créer un code ».');
  } catch (e) { smsg('Téléchargement impossible ici : utilise « Créer un code ».'); }
};
let pending = null;
async function prepareImport(txt) {
  try {
    const o = await decodeSave(txt);
    if (!o || o.app !== 'agreg-arcade' || !o.data) throw new Error('app');
    pending = o; $('impConfirm').classList.remove('hidden');
    const g = o.data['ag.game'] ? JSON.parse(o.data['ag.game']) : null;
    smsg(`Sauvegarde du ${new Date(o.date).toLocaleString('fr-FR')}${g ? ` : ${g.xp} XP, ${g.n} réponses` : ''}.`);
  } catch (e) { pending = null; $('impConfirm').classList.add('hidden'); smsg('Ce code ou ce fichier n\'est pas une sauvegarde valide.'); }
}
$('impCode').onclick = () => prepareImport($('savetxt').value);
$('impFile').onchange = async () => { const f = $('impFile').files[0]; if (f) prepareImport(await f.text()); $('impFile').value = ''; };
$('impNo').onclick = () => { pending = null; $('impConfirm').classList.add('hidden'); smsg('Import annulé.'); };
$('impYes').onclick = () => {
  if (!pending) return;
  const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('ag.')) ks.push(k); }
  ks.forEach(k => localStorage.removeItem(k));
  Object.entries(pending.data).forEach(([k, v]) => { if (k.startsWith('ag.')) localStorage.setItem(k, v); });
  smsg('Progression chargée. Rechargement…'); setTimeout(() => location.reload(), 400);
};

/* ---------- chrono de la question : bonus de vitesse, attaques du boss, temps limite des modes arcade ---------- */
const starsOf = q => (AG.THEMES.find(t => t.id === q.th) || { stars: 1 }).stars;
// seuil « Parfait » en secondes, volontairement large pour laisser le temps de réfléchir ; « Rapide » = le double
const qBase = q => Math.round((q.fill ? 90 : q.k === 'exo' ? 60 : 30) * (1 + .25 * (starsOf(q) - 1)));
const elapsed = () => S && S.qt ? Date.now() - S.qt : 0;
function speedOf(q) { const t = elapsed() / 1000, b = qBase(q); return t < b ? [1.5, 'Parfait ×1,5'] : t < 2 * b ? [1.2, 'Rapide ×1,2'] : [1, '']; }
function timerUI() {
  const chip = $('qspeed');
  if (!S || S.done || S.shown || S.mode === 'exam' || S.blanc || !S.qt || !S.qs[S.i]) { chip.classList.add('hidden'); return; }
  const q = S.qs[S.i], t = elapsed() / 1000, b = qBase(q);
  chip.classList.toggle('hidden', t >= 2 * b);
  chip.classList.toggle('r', t >= b);
  chip.textContent = t < b ? `Parfait : ${Math.ceil(b - t)} s` : `Rapide : ${Math.ceil(2 * b - t)} s`;
  if (S.bs && $('dg')) {
    const lim = 2 * b * 1000, g = Date.now() - S.bs.g0;
    $('dg').style.width = Math.min(100, 100 * g / lim) + '%';
    $('dgt').textContent = `Attaque du démon dans ${Math.max(0, Math.ceil((lim - g) / 1000))} s`;
    if (g >= lim) bossAttack();
  }
  if (S.run && S.run.lim && $('rtb')) {
    const left = S.run.lim - elapsed();
    $('rtb').style.width = Math.max(0, 100 * left / S.run.lim) + '%';
    $('rtb').parentNode.classList.toggle('low', left < 15000);
    $('rtt').textContent = mmss(left);
    if (left <= 0) go(true);
  }
}
// le chrono ne tourne que si la question est à l'écran : il s'arrête pendant la correction, sur un autre onglet ou une autre page
let lastTick = Date.now();
setInterval(() => {
  const now = Date.now(), dt = now - lastTick; lastTick = now;
  if (!S || S.done || S.shown || !S.qt) return;
  if (document.hidden || document.body.dataset.view !== 'quiz' || fbOpen()) { S.qt += dt; if (S.bs) S.bs.g0 += dt; return; }
  timerUI();
}, 250);

/* ---------- modes arcade : Survie et Expédition ---------- */
const hearts = (n, max) => `<span class="hearts">${'♥'.repeat(Math.max(0, n))}<s>${'♥'.repeat(Math.max(0, max - n))}</s></span>`;
const runHas = id => !!(S && S.run && S.run.relics && S.run.relics.some(r => r.id === id));
function runLimit(q) {
  const R = S.run, b = 2 * qBase(q) * 1000;
  if (R.type === 'surv') return Math.round(b * Math.max(.5, 1 - S.i / 40));   // le temps diminue jusqu'à la moitié
  return Math.round(b * (runHas('sablier') ? 1.5 : 1));
}
const ROOM = { combat: ['⚔', 'Combat'], elite: ['☠', 'Élite'], repos: ['✚', 'Repos'], coffre: ['◆', 'Coffre'], boss: ['♛', 'Boss'] };
const survStage = i => i < 8 ? 1 : i < 18 ? 2 : 3;
function runPos() {
  const R = S.run;
  if (R.type === 'surv') return `Survie · question ${S.i + 1} · palier ${'★'.repeat(survStage(S.i))}`;
  const r = R.room || { t: 'combat' };
  return `Expédition · étage ${R.floor} / 10 · ${ROOM[r.t][1]}${r.t === 'boss' && AG.avatar ? ' : ' + AG.avatar.DEMONS[r.th][0] : ''} · ${S.i - R.roomStart + 1} / ${R.roomEnd - R.roomStart}`;
}
const runProg = () => S.run.type === 'surv' ? 100 * Math.min(1, S.i / 40) : 100 * (S.run.floor - 1) / 10;
function runBar() {
  const box = $('qrun');
  if (!S || !S.run) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const R = S.run, G = AG.game;
  box.classList.remove('hidden');
  const items = R.type === 'surv' ? `<span class="items">${Object.entries(G.ITEMS).map(([id, it]) => `<button class="btn sec" data-item="${id}" ${G.inv(id) && !S.shown && !(id === 'bouclier' && R.shield) && !(id === 'coeur' && R.lives >= R.max) ? '' : 'disabled'} title="${esc(it.desc)}">${esc(it.name)} ×${G.inv(id)}</button>`).join('')}</span>` : '';
  const rel = R.type === 'rogue' && R.relics.length ? `<span class="relics">${R.relics.map(r => `<span class="tag" title="${esc(relicDesc(r))}">${esc(RELICS[r.id].name)}${r.used ? ' (utilisé)' : ''}</span>`).join('')}</span>` : '';
  box.innerHTML = `<div class="rtop">${hearts(R.lives, R.type === 'surv' ? Math.max(3, R.lives) : R.max)}${R.shield ? '<span class="shield">Bouclier actif</span>' : ''}<span class="rtt" id="rtt"></span>${items}</div>
    <div class="tfbar"><i id="rtb"></i></div>${rel}`;
  box.querySelectorAll('[data-item]').forEach(b => b.onclick = () => useItem(b.dataset.item));
}
function useItem(id) {
  const R = S.run; if (S.shown || !AG.game.use(id)) return;
  if (id === 'bouclier') R.shield = 1;
  if (id === 'sablier') R.lim += 45000;
  if (id === 'coeur') R.lives = Math.min(R.max, R.lives + 1);
  AG.game.toast(`${esc(AG.game.ITEMS[id].name)} utilisé.`, ''); save(); runBar(); timerUI();
}
function loseLife() {
  const R = S.run;
  if (R.shield) { R.shield = 0; AG.game.toast('Le bouclier a absorbé le coup.', ''); return; }
  R.lives--; AG.game.fx.shake(true);
}
function runAfter(q, good, g) {
  const R = S.run;
  if (good) {
    R.score++;
    if (runHas('bourse')) AG.game.addCoins(1);
    if (runHas('amulette') && g.combo > 0 && g.combo % 5 === 0 && R.lives < R.max) { R.lives++; AG.game.toast('L\'amulette du combo te rend une vie.', 'badge'); }
  } else {
    const tal = R.relics && R.relics.find(r => r.id === 'talisman' && r.th === q.th);
    if (tal) AG.game.toast(`Le talisman ${esc(AG.thName(q.th))} te protège : pas de vie perdue.`, '');
    else loseLife();
  }
}
const phoenix = () => S.run.type === 'rogue' && S.run.relics.find(r => r.id === 'phenix' && !r.used);
const runOver = () => { const R = S.run; return (R.lives <= 0 && !phoenix()) || (R.type === 'surv' && S.i + 1 >= S.qs.length) || (R.type === 'rogue' && S.i + 1 >= R.roomEnd && R.room && R.room.t === 'boss' && R.floor >= 10); };
function nextQ() { S.i++; save(); quiz(); window.scrollTo(0, 0); }
function runNext() {
  const R = S.run;
  if (R.lives <= 0) {
    const ph = phoenix();
    if (!ph) { finish(); return; }
    ph.used = true; R.lives = 1; AG.game.fx.banner('RÉSURRECTION', 'le phénix te rend une vie'); AG.game.fx.fireworks(3);
  }
  if (R.type === 'surv') { if (S.i + 1 < S.qs.length) nextQ(); else finish(); return; }
  if (S.i + 1 < R.roomEnd) { nextQ(); return; }
  roomCleared();
}
function runEnd() {
  const R = S.run;
  R.final = R.type === 'surv' ? R.score : Math.min(R.floor, 10);
  R.end = AG.game.arcade(R.type, R.final);
}
function runResHTML() {
  const R = S.run, e = R.end || { best: 0 };
  const head = R.type === 'surv' ? `Survie : ${R.score} bonne${R.score > 1 ? 's' : ''} réponse${R.score > 1 ? 's' : ''}` : `Expédition : ${R.won ? 'victoire, les 10 étages franchis' : 'étage ' + R.final + ' atteint'}`;
  return `<div class="wide"><span>${e.rec ? 'Nouveau record' : 'Record : ' + (R.type === 'surv' ? e.best : 'étage ' + e.best)}</span><b class="sm">${head}</b>${R.type === 'rogue' && R.relics.length ? `<span>Reliques : ${R.relics.map(r => esc(RELICS[r.id].name)).join(', ')}</span>` : ''}<button class="btn" id="runagain" style="margin-top:8px">Rejouer</button></div>`;
}

/* Survie : 3 vies, les questions montent de ★ à ★★★, le temps par question diminue ; boutique d'objets réservés à ce mode */
function survShop(msg) {
  const G = AG.game;
  $('runbox').innerHTML = `<h2>Mode Survie</h2>
    <p>Tu as 3 vies. Une erreur ou un temps écoulé en coûte une. Les questions commencent par du cours facile (★), puis passent aux chapitres ★★ et finissent sur des exercices ★★★. Le temps par question démarre large et diminue jusqu'à la moitié. La correction s'affiche après chaque réponse, chrono arrêté.</p>
    <p class="mute">Record : ${G.best('surv')} bonne${G.best('surv') > 1 ? 's' : ''} réponse${G.best('surv') > 1 ? 's' : ''} · Chapitres : ceux cochés à l'accueil.</p>
    <h3>Boutique</h3>
    <p class="mute">Les objets ne servent qu'en Survie et n'aident jamais à répondre : ils jouent seulement sur les vies et le chrono. Tu gagnes une pièce par bonne réponse, et d'autres avec les quêtes et les mini-jeux.</p>
    <p class="coins">◆ ${G.coins()} pièces</p>
    <div class="shop">${Object.entries(G.ITEMS).map(([id, it]) => `<div class="item"><b>${esc(it.name)}</b><span>${esc(it.desc)}</span><small>Tu en as ${G.inv(id)}</small><button class="btn sec" data-buy="${id}" ${G.coins() < it.price ? 'disabled' : ''}>Acheter · ${it.price} ◆</button></div>`).join('')}</div>
    ${msg ? `<p class="mute">${msg}</p>` : ''}
    <div class="row" style="margin-top:12px"><button class="btn" id="survGo">Lancer la survie</button><button class="btn sec" id="runHome">Retour à l'Arcade</button></div>`;
  $('runbox').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const ok = G.buy(b.dataset.buy); survShop(ok ? `${G.ITEMS[b.dataset.buy].name} acheté.` : 'Pas assez de pièces.'); });
  $('survGo').onclick = survStart;
  $('runHome').onclick = () => show('arc');
}
function survStart() {
  saveSel();
  const th = sel.length ? sel : AG.THEMES.map(t => t.id);
  const tier = (st, kind, n) => { const t = th.filter(x => st.includes(starsOf({ th: x }))); return AG.draw({ n, themes: t.length ? t : th, kind, weightStars: false, favorWrong: false, weak: false }); };
  const qs = [...tier([1], 'cours', 8), ...tier([1, 2], 'mix', 10), ...tier([2, 3], 'mix', 12), ...tier([3], 'exo', 70)];
  begin(qs, { mode: 'train', run: { type: 'surv', lives: 3, max: 5, shield: 0, score: 0 } });
}

/* Expédition : 10 étages, on choisit sa porte à chaque étage ; les reliques changent les règles, jamais les questions */
const RELICS = {
  sablier: { name: 'Sablier runique', d: '+50 % de temps à chaque question' },
  coeur: { name: 'Cœur de pierre', d: '+1 vie maximale, et une vie rendue' },
  talisman: { name: 'Talisman', d: '' },
  phenix: { name: 'Plume de phénix', d: 'À 0 vie, tu reviens une fois avec une vie' },
  bourse: { name: 'Bourse percée', d: 'Une pièce de plus par bonne réponse' },
  amulette: { name: 'Amulette du combo', d: 'Chaque combo multiple de 5 rend une vie' },
  lanterne: { name: 'Lanterne', d: 'Les salles de repos rendent 2 vies' },
  carte: { name: 'Carte au trésor', d: 'Une porte de plus à chaque étage' },
  grimoire: { name: 'Grimoire', d: 'XP ×1,5 pendant l\'expédition' },
  loupe: { name: 'Loupe d\'élite', d: 'Une salle Élite franchie rend une vie' },
};
const relicDesc = r => r.id === 'talisman' ? `Les erreurs en ${AG.thName(r.th)} ne coûtent pas de vie` : RELICS[r.id].d;
const rogueThemes = () => sel.length ? sel : AG.THEMES.map(t => t.id);
function rogueStart() {
  saveSel();
  begin([], { mode: 'train', run: { type: 'rogue', lives: 3, max: 3, shield: 0, score: 0, floor: 1, relics: [], doors: rogueDoors(1, []), atMap: true, roomStart: 0, roomEnd: 0, msg: 'Choisis ta première porte. Une erreur ou un temps écoulé coûte une vie, et tu en as 3.' } });
}
function rogueDoors(f, relics) {
  const th = rogueThemes();
  if (f % 5 === 0) return [{ t: 'boss', th: AG.R.pick(th) }];
  const n = 2 + (relics.some(r => r.id === 'carte') ? 1 : 0), W = [['combat', 45], ['elite', 20], ['repos', 15], ['coffre', 20]], out = [];
  while (out.length < n) {
    let x = Math.random() * 100, t = W[0][0]; for (const [k, w] of W) { if ((x -= w) < 0) { t = k; break; } }
    if (out.some(d => d.t === t) && out.length < 3 && Math.random() < .7) continue;
    out.push({ t });
  }
  if (!out.some(d => d.t === 'combat' || d.t === 'elite')) out[0] = { t: 'combat' };
  return out;
}
const DOORTXT = { combat: '3 questions des chapitres cochés · 5 pièces', elite: '2 exercices des chapitres les plus durs · une relique', repos: 'Une vie rendue et une fiche de ton point faible à relire', coffre: 'Une relique à choisir parmi deux', boss: '5 exercices du chapitre contre son démon · une relique et 30 pièces' };
function relicChoice() {
  const R = S.run, have = new Set(R.relics.map(r => r.id)), ids = AG.R.shuffle(Object.keys(RELICS).filter(k => !have.has(k))).slice(0, 2);
  return ids.map(id => id === 'talisman' ? { id, th: AG.R.pick(rogueThemes()) } : { id });
}
function nextFloor() {
  const R = S.run; R.floor++;
  if (R.floor > 10) { R.won = true; R.floor = 10; finish(); return false; }
  R.doors = rogueDoors(R.floor, R.relics); return true;
}
function roomCleared() {
  const R = S.run, t = R.room.t; R.atMap = true;
  if (t === 'combat') { AG.game.addCoins(5); R.msg = 'Salle franchie : +5 pièces.'; }
  if (t === 'elite') { R.pick = relicChoice(); R.msg = 'Élite vaincue : choisis une relique.'; if (runHas('loupe') && R.lives < R.max) { R.lives++; R.msg += ' La loupe te rend une vie.'; } }
  if (t === 'boss') { AG.game.addCoins(30); R.pick = relicChoice(); R.msg = `${AG.avatar ? AG.avatar.DEMONS[R.room.th][0] : 'Le boss'} est vaincu : +30 pièces, et choisis une relique.`; AG.game.fx.fireworks(4); }
  R.room = null;
  if (!R.pick || !R.pick.length) { R.pick = null; if (!nextFloor()) return; }
  save(); show('run'); runMap();
}
function enterDoor(d) {
  const R = S.run, th = rogueThemes();
  if (d.t === 'repos') {
    const gain = runHas('lanterne') ? 2 : 1; R.lives = Math.min(R.max, R.lives + gain);
    const weak = th.slice().sort((a, b) => AG.rate(a) - AG.rate(b))[0], fi = AG.R.pick(AG.FI[weak] || [{ t: 'Pause', c: 'Respire un coup.' }]);
    R.rest = { th: weak, t: fi.t, c: fi.c }; R.msg = `Repos : ${gain > 1 ? 'deux vies rendues' : 'une vie rendue'}. Une fiche de ${AG.thName(weak)}, ton point le plus faible parmi les chapitres cochés :`;
    save(); runMap(); return;
  }
  if (d.t === 'coffre') { R.pick = relicChoice(); R.msg = 'Un coffre : choisis une relique.'; R.after = true; save(); runMap(); return; }
  const hard = th.filter(x => starsOf({ th: x }) === 3), mid = th.filter(x => starsOf({ th: x }) >= 2);
  const qs = d.t === 'combat' ? AG.draw({ n: 3, themes: th, kind: R.floor > 5 ? 'exo' : 'mix', weightStars: true, favorWrong: true, weak: true })
    : d.t === 'elite' ? AG.draw({ n: 2, themes: hard.length ? hard : mid.length ? mid : th, kind: 'exo', weightStars: false, favorWrong: false, weak: false })
    : AG.draw({ n: 5, themes: [d.th], kind: 'exo', weightStars: false, favorWrong: false, weak: false });
  if (!qs.length) return;
  R.room = d; R.roomStart = S.qs.length; S.qs.push(...qs); qs.forEach(() => S.ans.push(null)); R.roomEnd = S.qs.length;
  S.i = R.roomStart; S.picked = null; S.shown = false; S.hintOpen = false; R.atMap = false; R.msg = '';
  save(); show('quiz'); quiz();
}
function runMap() {
  if (!S || !S.run || S.run.type !== 'rogue') return;
  const R = S.run, A = AG.avatar;
  let body = '';
  if (R.pick) body = `<div class="doors">${R.pick.map((r, i) => `<button class="door relic" data-pick="${i}"><b>${esc(RELICS[r.id].name)}</b><span>${esc(relicDesc(r))}</span></button>`).join('')}</div>`;
  else if (R.rest) body = `<div class="expl" style="background:var(--hintbg)"><b>${esc(R.rest.t)}</b><div style="margin-top:4px">${AG.fmt(R.rest.c)}</div></div><div class="row" style="margin-top:10px"><button class="btn" id="restGo">Repartir</button></div>`;
  else body = `<div class="doors">${R.doors.map((d, i) => `<button class="door ${d.t}" data-door="${i}">${d.t === 'boss' && A ? A.tag(0, { demon: d.th, scale: 2, crop: [2, 2, 36, 54] }, 1) : `<i>${ROOM[d.t][0]}</i>`}<b>${ROOM[d.t][1]}${d.t === 'boss' && A ? ' : ' + esc(A.DEMONS[d.th][0]) : ''}</b><span>${esc(DOORTXT[d.t])}${d.t === 'boss' ? ' (' + esc(AG.thName(d.th)) + ')' : ''}</span></button>`).join('')}</div>`;
  $('runbox').innerHTML = `<div class="qhead"><h2>Expédition · étage ${R.floor} / 10</h2>${hearts(R.lives, R.max)}</div>
    <div class="floors">${Array.from({ length: 10 }, (_, i) => `<i class="${i + 1 < R.floor ? 'done' : i + 1 === R.floor ? 'cur' : ''} ${(i + 1) % 5 ? '' : 'b'}"></i>`).join('')}</div>
    ${R.relics.length ? `<div class="relics">${R.relics.map(r => `<span class="tag" title="${esc(relicDesc(r))}">${esc(RELICS[r.id].name)}${r.used ? ' (utilisé)' : ''}</span>`).join('')}</div>` : ''}
    ${R.msg ? `<p>${esc(R.msg)}</p>` : ''}${body}
    <div class="row" style="margin-top:14px"><button class="btn ghost" id="rogueQuit">Abandonner l'expédition</button></div>`;
  $('runbox').querySelectorAll('[data-door]').forEach(b => b.onclick = () => enterDoor(R.doors[+b.dataset.door]));
  $('runbox').querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
    const r = R.pick[+b.dataset.pick]; R.relics.push(r); R.pick = null;
    if (r.id === 'coeur') { R.max++; R.lives++; }
    R.msg = `${RELICS[r.id].name} : ${relicDesc(r)}.`;
    AG.game.toast(`Relique : <b>${esc(RELICS[r.id].name)}</b>`, 'badge');
    if (nextFloor()) { save(); runMap(); }
  });
  if ($('restGo')) $('restGo').onclick = () => { R.rest = null; R.msg = ''; if (nextFloor()) { save(); runMap(); } };
  $('rogueQuit').onclick = () => finish(true);
  if (A) A.paint($('runbox'));
}
$('goArc').onclick = () => show('arc');
$('arcBoss').onclick = () => $('bosscard').scrollIntoView({ behavior: 'smooth', block: 'start' });
$('arcTF').onclick = () => $('startTF').click();
document.querySelectorAll('#v-arc [data-mg]').forEach(b => b.onclick = () => { show('mini'); AG.mini.start(b.dataset.mg); });

/* ---------- résultats ---------- */
function finish(early) {
  const qs = S.qs.filter((q, i) => S.ans[i] !== null);
  const ok = qs.filter(q => S.ans[S.qs.indexOf(q)] === q.ok).length;
  S.done = true;
  S.xp = (S.gain || []).reduce((a, b) => a + (b || 0), 0);
  S.newBadges = qs.length ? AG.game.endSeries({ ok, n: qs.length, mode: S.mode, boss: S.boss }) : [];
  if (S.boss) { bossFix(); const won = S.bs.hp <= 0, r = AG.game.bossEnd(S.boss, won, Math.round(100 * Math.min(S.bs.dealt, BOSS_MAX) / BOSS_MAX)); S.bossWon = won; S.bossOutfits = r.outfits; }
  if (S.run) runEnd();
  if (S.blanc) {
    // barème : chaque question vaut les étoiles de son chapitre ; une erreur retire le quart de cette valeur ; sans réponse : 0
    const w = q => (AG.THEMES.find(t => t.id === q.th) || { stars: 1 }).stars;
    let pts = 0, tot = 0, ko = 0;
    S.qs.forEach((q, i) => { tot += w(q); if (S.ans[i] === null) return; if (S.ans[i] === q.ok) pts += w(q); else { pts -= w(q) / 4; ko++; } });
    S.note = Math.round(200 * Math.max(0, pts) / tot) / 10; S.blancKo = ko; S.blancNone = S.ans.filter(a => a === null).length;
  }
  if (qs.length) {
    const th = {};
    S.qs.forEach((q, i) => { if (S.ans[i] === null) return; const t = th[q.th] = th[q.th] || [0, 0]; t[1]++; if (S.ans[i] === q.ok) t[0]++; });
    const h = LS.get('hist', []); h.unshift({ d: Date.now(), ok, n: qs.length, mode: S.mode, th, note: S.blanc ? S.note : undefined }); LS.set('hist', h.slice(0, 60));
  }
  save();
  results();
  show('res');
}
function results() {
  const ans = S.qs.map((q, i) => [q, S.ans[i]]).filter(x => x[1] !== null);
  const ok = ans.filter(([q, a]) => a === q.ok).length, n = ans.length;
  $('rscore').textContent = S.blanc ? `${String(S.note).replace('.', ',')} / 20` : `${ok} / ${n}`;
  const nh = (S.hints || []).filter(Boolean).length;
  const p = n ? ok / n : 0;
  $('rmsg').textContent = !n ? 'Aucune réponse.' : p >= .9 ? 'Excellent, ces notions sont acquises.' : p >= .75 ? 'Bon résultat. Relis la correction des erreurs ci-dessous.' : p >= .5 ? 'C’est en cours. Refais les questions ratées pour les ancrer.' : 'Il reste du travail : commence par les questions ratées, puis refais une série courte par chapitre.';
  if (nh) $('rmsg').textContent += ` Indice utilisé sur ${nh} question${nh > 1 ? 's' : ''}.`;
  if (S.blanc) $('rmsg').textContent = `Examen blanc : ${ok} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''}, ${S.blancKo} erreur${S.blancKo > 1 ? 's' : ''}, ${S.blancNone} sans réponse sur ${S.qs.length}. Barème : une question vaut les étoiles de son chapitre (1 à 3), une erreur retire le quart de cette valeur, une question sans réponse vaut 0. ` + $('rmsg').textContent;
  $('rgame').innerHTML = `<div><b>+${S.xp || 0}</b><span>XP gagnés</span></div><div><b>${S.cmax || 0}</b><span>meilleur combo</span></div>` +
    (S.boss && AG.avatar ? `<div class="rboss">${AG.avatar.tag(0, { demon: S.boss, scale: 2, crop: [2, 2, 36, 54] }, 1)}<div><b class="sm">${S.bossWon ? 'Victoire' : 'Défaite'} contre ${esc(AG.avatar.DEMONS[S.boss][0])}</b><span>${S.bossWon ? (S.bossOutfits && S.bossOutfits.length ? 'Tenue débloquée : ' + S.bossOutfits.map(o => esc(AG.avatar.OUTFITS[o].name)).join(', ') + '. Va la porter dans Profil et stats.' : 'Déjà battu, mais toujours bon à prendre.') : `Tu lui as retiré ${Math.min(S.bs ? S.bs.dealt : 0, BOSS_MAX)} PV sur ${BOSS_MAX}. Enchaîne les bonnes réponses (combo) et réponds sans traîner pour frapper plus fort.`}</span>${S.bossWon ? '' : `<button class="btn" id="rematch" style="margin-top:8px">Revanche</button>`}</div></div>` : '') +
    (S.run ? runResHTML() : '') +
    (S.newBadges && S.newBadges.length ? `<div class="wide"><span>Succès débloqué${S.newBadges.length > 1 ? 's' : ''}</span><b class="sm">${S.newBadges.map(esc).join(', ')}</b></div>` : '');
  const th = {};
  ans.forEach(([q, a]) => { const t = th[q.th] = th[q.th] || [0, 0]; t[1]++; if (a === q.ok) t[0]++; });
  $('rthemes').innerHTML = bars(th);
  if ($('rematch')) $('rematch').onclick = () => bossStart(S.boss);
  if ($('runagain')) $('runagain').onclick = () => S.run.type === 'surv' ? (show('run'), survShop()) : rogueStart();
  if (AG.avatar) AG.avatar.paint($('rgame'));
  list();
  $('againWrong').disabled = ok === n;
}
function bars(th) {
  const ks = Object.keys(th).sort((a, b) => th[a][0] / th[a][1] - th[b][0] / th[b][1]);
  if (!ks.length) return '<p class="mute">Pas encore de données.</p>';
  return ks.map(k => { const [o, n] = th[k], p = Math.round(100 * o / n); return `<div class="statrow"><span>${esc(AG.thName(k))}</span><div class="bar"><i style="width:${p}%;background:${p >= 75 ? 'var(--ok)' : p >= 50 ? 'var(--acc)' : 'var(--ko)'}"></i></div><span>${o}/${n}</span></div>`; }).join('');
}
function list() {
  const all = val('rf') === 'all';
  S.qs.forEach(AG.upgrade);
  $('rlist').innerHTML = (S.prob && S.qs[0] && S.qs[0].ctx ? `<div class="qctx">${ctxHTML({ ctx: S.qs[0].ctx })}</div>` : '') + S.qs.map((q, i) => [q, S.ans[i], i]).filter(([q, a]) => a !== null && (all || a !== q.ok)).map(([q, a, i]) => `
   <div class="review"><div class="qhead"><span><b>Question ${i + 1}</b> · <span class="tag">${esc(AG.thName(q.th))}</span></span><span style="color:${a === q.ok ? 'var(--ok)' : 'var(--ko)'}">${a === q.ok ? 'Juste' : 'Faux'}${S.hints && S.hints[i] ? ' (avec indice)' : ''}</span></div>
   <div>${AG.fmt(q.q)}</div><div class="schema">${AG.schema(q.s)}</div>
   ${q.fill ? `<div class="fbpick ${a === q.ok ? 'ok' : 'ko'}">${fillScore(q, S.fsel && S.fsel[i])}</div><div class="fill">${fillHTML(q, S.fsel && S.fsel[i], true)}</div>` : `${a !== q.ok ? (a === -1 ? '<div class="opt bad" style="cursor:default"><b>⏱</b><span>Temps écoulé, pas de réponse.</span></div>' : `<div class="opt bad" style="cursor:default"><b>${L[a]}</b><span>${AG.fmt(q.opts[a])}</span></div>`) : ''}
   <div class="opt good" style="cursor:default;margin-top:6px"><b>${L[q.ok]}</b><span>${AG.fmt(q.opts[q.ok])}</span></div>`}
   ${q.e || q.es || q.why ? `<div class="expl">${AG.fmt(q.e)}${whyHTML(q)}${q.es ? '<div class="schema">' + AG.schema(q.es) + '</div>' : ''}</div>` : ''}
   ${AG.illusHTML ? AG.illusHTML(q) : ''}
   ${q.h || q.fi || q.fis ? `<details style="margin-top:8px"><summary>Fiche de cours</summary><div class="expl" style="background:var(--hintbg)">${hintHTML(q, true)}</div></details>` : ''}</div>`).join('') || '<p class="mute">Aucune erreur. Bravo.</p>';
}
document.querySelectorAll('input[name=rf]').forEach(i => i.onchange = list);
// la série terminée reste enregistrée : sa correction reste consultable dans l'onglet Corrections jusqu'à la suivante
$('again').onclick = () => show(S && (S.run || S.boss) ? 'arc' : 'hub');
$('seeCorr').onclick = () => show('corr');
$('againWrong2').onclick = () => $('againWrong').click();
function corr() {
  const has = S && S.done && S.ans.some(a => a !== null);
  $('corrbody').classList.toggle('hidden', !has);
  if (!has) { $('corrinfo').textContent = S && !S.done ? 'La correction de la série en cours sera ici quand tu l\'auras terminée.' : 'Termine une série pour retrouver ici la correction détaillée de chaque question.'; return; }
  const ans = S.qs.map((q, i) => [q, S.ans[i]]).filter(x => x[1] !== null), ok = ans.filter(([q, a]) => a === q.ok).length, d = new Date(S.t);
  const kind = S.run ? (S.run.type === 'surv' ? 'Survie' : 'Expédition') : S.boss ? 'Boss de chapitre' : S.blanc ? 'Examen blanc' : S.prob ? 'Problème' : 'Série';
  $('corrinfo').textContent = `Dernière partie terminée : ${kind} du ${d.toLocaleDateString('fr-FR')} à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}, ${ok} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''} sur ${ans.length}.`;
  $('againWrong2').disabled = ok === ans.length;
  list();
}
$('againWrong').onclick = () => begin(S.qs.filter((q, i) => S.ans[i] !== null && S.ans[i] !== q.ok).map(q => ({ ...q, ...reshuffle(q) })));

/* ---------- statistiques ---------- */
function stats() {
  cfgSync();
  $('profile').innerHTML = AG.game.profile();
  $('cards').innerHTML = AG.game.cardsHTML();
  $('profile').querySelectorAll('[data-outfit]').forEach(b => b.onclick = () => { if (b.disabled) return; AG.game.setOutfit(b.dataset.outfit || null); stats(); });
  $('sthemes').innerHTML = bars(AG.thStats);
  const h = LS.get('hist', []);
  $('shist').innerHTML = h.length ? h.slice(0, 15).map(x => {
    const d = new Date(x.d), p = Math.round(100 * x.ok / x.n);
    return `<div class="statrow"><span>${d.toLocaleDateString('fr-FR')} ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span><div class="bar"><i style="width:${p}%"></i></div><span>${x.ok}/${x.n}</span></div>`;
  }).join('') : '<p class="mute">Aucune série terminée.</p>';
  const ids = Object.keys(AG.stats), mast = ids.filter(i => AG.stats[i][2] >= 2).length;
  $('sglobal').textContent = `${ids.length} questions différentes déjà vues, dont ${mast} réussies au moins deux fois de suite. ${Object.keys(AG.missed).length} questions en attente de révision.`;
}
$('reset').onclick = () => $('resetConfirm').classList.remove('hidden');
$('resetNo').onclick = () => $('resetConfirm').classList.add('hidden');
$('resetYes').onclick = () => {
  ['stats', 'th', 'missed', 'hist'].forEach(LS.del);
  AG.game.reset();
  AG.stats = {}; AG.thStats = {}; AG.missed = {};
  $('resetConfirm').classList.add('hidden'); stats();
};

/* ---------- reprise ---------- */
function boot(d) {
  const cur = (d && d.S) || LS.get('cur', null);
  if (cur && cur.qs && (cur.qs.length || cur.run)) { S = cur; S.qtI = -1; bossFix(); if (S.done) { results(); show('hub'); } else if (S.run && S.run.atMap) { show('run'); runMap(); } else { show('quiz'); quiz(); } }
  else show('hub');
  if (!d) show('title');
}
window.claude?.hot?.snapshot?.(() => ({ S }));
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
AG.ui = { begin: (qs, o) => begin(qs, o), quiz: () => quiz(), state: () => S };
}
