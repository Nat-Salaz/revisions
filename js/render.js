/* Rendu : mini-balisage des textes et schémas SVG (arbres, graphes, automates, points, tableaux). */
window.AG = window.AG || {};
{
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
AG.esc = esc;

/* formules au fil du texte : une suite de mots courts contenant au moins un symbole mathématique
   passe dans la police mathématique (le reste du texte garde la police pixel) */
const MSYM = /[Α-Ωα-ω∧∨¬→←↔⇒⇐⇔⟺↦⊢⊨⊤⊥∀∃∈∉⊆⊂⊇∪∩∖∅≤≥≠≡≈⟨⟩⟦⟧⟪⟫Σσεδφψαβγπρθλμωτχ∑∏√∞⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻₀₁₂₃₄₅₆₇₈₉ₚᵢℓ′×÷±⌊⌋⌈⌉Θ𝒫Ḡ□]/;
const MSHORT = /^[\wΑ-Ωα-ω()[\]{},.;:'′|=+\-*\/<>&#!?^]{1,5}$/;
const MWORD = /^(de|la|le|les|et|ou|si|un|une|est|en|à|du|des|au|aux|on|ne|pas|il|elle|que|qui|par|sur|son|sa|ses|car|ce|ces|mais|donc|or|ni|sont|avec|pour|dans|vrai|faux|alors|sinon|tout|toute)$/i;
const MFUN = /^(log|max|min|mod|exp|sup|inf|det|pgcd|gcd|len|deg)$/;
function mathWrap(t) {
  return t.split('\n').map(line => {
    const tk = line.split(' '), out = [];
    let i = 0;
    while (i < tk.length) {
      const ok = w => { if (!w || w.includes('**')) return false; const c = w.replace(/[.,;:?!]+$/, ''); if (MWORD.test(c) || /^[a-zà-ÿ]{3,}$/.test(c) && !MFUN.test(c)) return false; return MSYM.test(w) || MSHORT.test(w); };
      if (MSYM.test(tk[i]) && !tk[i].includes('**')) {
        let a = i, b = i;
        while (a > 0 && ok(tk[a - 1])) a--;
        while (b + 1 < tk.length && ok(tk[b + 1])) b++;
        const punct = w => /^[:;,.?!]+$/.test(w);
        while (a < i && punct(tk[a])) a++;
        while (b > i && punct(tk[b])) b--;
        out.splice(out.length - (i - a), i - a);
        out.push('<span class="math">' + tk.slice(a, b + 1).join(' ') + '</span>');
        i = b + 1;
      } else { out.push(tk[i]); i++; }
    }
    return out.join(' ');
  }).join('\n');
}

/* ```bloc``` → <pre>, `code` → <code>, **gras**, retours à la ligne. */
AG.fmt = function (s) {
  s = String(s ?? '').replace(/~~~/g, '```');
  const parts = s.split('```');
  return parts.map((p, i) => {
    if (i % 2) return '<pre><code>' + esc(p.replace(/^\n/, '').replace(/\n$/, '')) + '</code></pre>';
    return esc(p).split('`').map((t, j) => j % 2 ? '<code>' + t + '</code>' : mathWrap(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')).join('');
  }).join('');
};

const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs><g style="color:var(--ink)">${body}</g></svg>`;
const txt = (x, y, s, extra = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" class="svgtxt" ${extra}>${esc(s)}</text>`;
const stroke = 'stroke="currentColor" stroke-width="1.6" fill="none"';

/* ---------- Arbres : noeud = {v, c:[enfants]} ; un enfant null = sous-arbre vide (positionnement gauche/droite) ---------- */
function tree(s) {
  const R = 17, DX = 46, DY = 62;
  const nodes = [], links = [];
  let x0 = 0;
  function lay(n, d) {
    if (n == null) { const x = x0 + .25; x0 += .5; return { x, nil: true }; }
    const kids = n.c || [];
    if (!kids.length || kids.every(k => k == null)) {
      const me = { x: x0 + .5, y: d, n }; x0 += 1; nodes.push(me); return me;
    }
    const ch = kids.map(k => lay(k, d + 1));
    const me = { x: (ch[0].x + ch[ch.length - 1].x) / 2, y: d, n };
    nodes.push(me);
    ch.forEach((c, i) => { if (!c.nil) links.push([me, c, n.e ? n.e[i] : null]); });
    return me;
  }
  lay(s.root, 0);
  const W = Math.max(x0 * DX + 20, 80), H = (Math.max(...nodes.map(n => n.y)) + 1) * DY + 10;
  const P = n => [10 + n.x * DX, 10 + R + n.y * DY];
  let b = '';
  for (const [a, c, lab] of links) {
    const [x1, y1] = P(a), [x2, y2] = P(c);
    b += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${stroke}/>`;
    if (lab != null) b += txt((x1 + x2) / 2 + (x2 < x1 ? -9 : 9), (y1 + y2) / 2 - 4, lab, 'font-size="12"');
  }
  for (const n of nodes) {
    const [x, y] = P(n); const v = String(n.n.v);
    const hl = n.n.h ? 'fill="var(--hi)"' : 'fill="var(--card)"';
    const rw = Math.max(R, v.length * 4.6 + 6);
    b += rw > R + 2 ? `<rect x="${x - rw}" y="${y - R}" width="${2 * rw}" height="${2 * R}" rx="${R}" ${hl} stroke="currentColor" stroke-width="1.6"/>` : `<circle cx="${x}" cy="${y}" r="${R}" ${hl} stroke="currentColor" stroke-width="1.6"/>`;
    b += txt(x, y, v, n.n.h ? 'style="fill:var(--hiink)"' : '');
  }
  return svg(W, H, b);
}

/* ---------- Graphes et automates ---------- */
function circ(ids) {
  const n = ids.length, o = {};
  ids.forEach((id, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; o[id] = [0.5 + 0.42 * Math.cos(a), 0.5 + 0.42 * Math.sin(a)]; });
  return o;
}
function graph(s, auto) {
  const R = auto ? 20 : 17;
  const ids = s.nodes.map(n => n.id ?? n);
  const hasXY = s.nodes.every(n => n.x != null);
  const pos = {};
  let W, H;
  if (hasXY) {
    const mx = Math.max(...s.nodes.map(n => n.x)), my = Math.max(...s.nodes.map(n => n.y));
    const sx = s.sx || 110, sy = s.sy || 90;
    const top = auto ? 36 : 0;
    W = mx * sx + 2 * (R + 30); H = my * sy + 2 * (R + 26) + top;
    s.nodes.forEach(n => pos[n.id] = [R + 30 + n.x * sx, R + 26 + top + n.y * sy]);
  } else {
    const c = circ(ids); const S = Math.max(220, ids.length * 48);
    W = S + 60; H = S + 90;
    ids.forEach(id => pos[id] = [30 + c[id][0] * S, 60 + c[id][1] * S]);
  }
  if (auto) W += 10;
  const edges = s.edges || s.tr || [];
  // regrouper les étiquettes de mêmes extrémités
  const m = new Map();
  for (const e of edges) { const k = e[0] + '\u0000' + e[1]; if (m.has(k)) m.get(k)[2] += ',' + e[2]; else m.set(k, [e[0], e[1], e[2] == null ? null : String(e[2])]); }
  const dir = auto || s.dir;
  let b = '';
  for (const [a, c, lab] of m.values()) {
    const [x1, y1] = pos[a], [x2, y2] = pos[c];
    if (a === c) { // boucle
      const cx = x1, cy = y1 - R;
      b += `<path d="M${cx - 9},${cy + 3} C${cx - 28},${cy - 38} ${cx + 28},${cy - 38} ${cx + 9},${cy + 3}" ${stroke} ${dir ? 'marker-end="url(#ar)"' : ''}/>`;
      if (lab != null) b += txt(cx, cy - 36, lab, 'font-size="13"');
      continue;
    }
    const both = dir && m.has(c + '\u0000' + a);
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const sx = x1 + ux * R, sy = y1 + uy * R, ex = x2 - ux * (R + (dir ? 2 : 0)), ey = y2 - uy * (R + (dir ? 2 : 0));
    if (both || s.curve) {
      const off = 22, mx = (sx + ex) / 2 - uy * off, my = (sy + ey) / 2 + ux * off;
      b += `<path d="M${sx},${sy} Q${mx},${my} ${ex},${ey}" ${stroke} ${dir ? 'marker-end="url(#ar)"' : ''}/>`;
      if (lab != null) b += lbl((sx + ex) / 2 - uy * (off * .5 + 11), (sy + ey) / 2 + ux * (off * .5 + 11), lab);
    } else {
      b += `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" ${stroke} ${dir ? 'marker-end="url(#ar)"' : ''}/>`;
      if (lab != null) b += lbl((sx + ex) / 2 - uy * 11, (sy + ey) / 2 + ux * 11, lab);
    }
  }
  for (const n of s.nodes) {
    const id = n.id ?? n, [x, y] = pos[id];
    const hl = n.h ? 'var(--hi)' : 'var(--card)';
    b += `<circle cx="${x}" cy="${y}" r="${R}" fill="${hl}" stroke="currentColor" stroke-width="1.6"/>`;
    if (n.f) b += `<circle cx="${x}" cy="${y}" r="${R - 4}" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
    if (n.i) b += `<line x1="${x - R - 26}" y1="${y}" x2="${x - R - 2}" y2="${y}" ${stroke} marker-end="url(#ar)"/>`;
    b += txt(x, y, n.label ?? id, n.h ? 'style="fill:var(--hiink)"' : '');
  }
  return svg(W, H, b);
}
function lbl(x, y, s) {
  const w = String(s).length * 8.4 + 6;
  return `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="4" fill="var(--card)" opacity=".9"/>` + txt(x, y, s, 'font-size="13"');
}

/* ---------- Nuage de points (k-NN, k-moyennes) ---------- */
function pts(s) {
  const P = s.pts, all = P.concat(s.q ? [s.q] : []);
  const mx = Math.max(...all.map(p => p.x), 1), my = Math.max(...all.map(p => p.y), 1);
  const S = 34, W = (mx + 1) * S + 30, H = (my + 1) * S + 30;
  const X = x => 30 + x * S, Y = y => H - 30 - y * S;
  let b = '';
  for (let i = 0; i <= mx + .5; i++) b += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(my + .6)}" stroke="var(--line)"/>` + txt(X(i), Y(0) + 14, i, 'font-size="11"');
  for (let j = 0; j <= my + .5; j++) b += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(mx + .6)}" y2="${Y(j)}" stroke="var(--line)"/>` + txt(X(0) - 14, Y(j), j, 'font-size="11"');
  const shape = { A: (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="var(--pa)"/>`, B: (x, y) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="var(--pb)"/>`, C: (x, y) => `<path d="M${x},${y - 9}L${x + 9},${y + 7}L${x - 9},${y + 7}z" fill="var(--pc)"/>` };
  for (const p of P) {
    b += (shape[p.c] || ((x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="currentColor" stroke-width="2"/>`))(X(p.x), Y(p.y));
    if (p.l) b += txt(X(p.x) + 13, Y(p.y) - 11, p.l, 'font-size="12"');
  }
  if (s.q) b += `<path d="M${X(s.q.x) - 8},${Y(s.q.y) - 8}L${X(s.q.x) + 8},${Y(s.q.y) + 8}M${X(s.q.x) + 8},${Y(s.q.y) - 8}L${X(s.q.x) - 8},${Y(s.q.y) + 8}" stroke="currentColor" stroke-width="3"/>` + txt(X(s.q.x) + 14, Y(s.q.y) - 12, s.q.l || '?', 'font-size="13" font-weight="700"');
  let leg = '';
  if (s.legend) leg = `<div class="mute" style="font-size:16.5px;width:100%;text-align:center">${esc(s.legend)}</div>`;
  return svg(W, H, b) + leg;
}

function table(s) {
  return `<div class="scroll"><table>${s.cap ? `<caption class="mute" style="font-size:16.5px">${esc(s.cap)}</caption>` : ''}${s.head ? '<tr>' + s.head.map(h => `<th>${esc(h)}</th>`).join('') + '</tr>' : ''}${s.rows.map(r => '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join('')}</table></div>`;
}
function arr(s) {
  const n = s.v.length, C = 40, W = n * C + 2, H = s.idx === false ? 44 : 62;
  let b = '';
  s.v.forEach((v, i) => {
    b += `<rect x="${1 + i * C}" y="1" width="${C}" height="40" fill="${s.h && s.h.includes(i) ? 'var(--hi)' : 'var(--card)'}" stroke="currentColor" stroke-width="1.4"/>` + txt(1 + i * C + C / 2, 21, v, s.h && s.h.includes(i) ? 'style="fill:var(--hiink)"' : '');
    if (s.idx !== false) b += txt(1 + i * C + C / 2, 52, i + (s.base || 0), 'font-size="11" style="fill:var(--mute)"');
  });
  return (s.cap ? `<div class="mute" style="font-size:16.5px;width:100%;text-align:center">${esc(s.cap)}</div>` : '') + svg(W, H, b);
}

AG.schema = function (s) {
  if (!s) return '';
  if (Array.isArray(s)) return s.map(AG.schema).join('');
  try {
    switch (s.type) {
      case 'tree': return tree(s);
      case 'graph': return graph(s, false);
      case 'auto': return graph({ nodes: s.states, edges: s.tr, sx: s.sx, sy: s.sy }, true);
      case 'pts': return pts(s);
      case 'table': return table(s);
      case 'arr': return arr(s);
      case 'text': return `<pre>${esc(s.v)}</pre>`;
    }
  } catch (e) { console.error(e); return '<p class="mute">Schéma indisponible</p>'; }
  return '';
};

/* Aides pour construire des arbres : bin(v, g, d) ; nary(v, ...enfants) */
AG.bin = (v, l, r) => ({ v, c: (l || r) ? [l || null, r || null] : [] });
AG.nary = (v, ...c) => ({ v, c });
}
