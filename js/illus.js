/* Illustrations explicatives : petits schémas SVG montrés dans la correction quand la question parle du mécanisme.
   Chaque illustration a un titre, les chapitres concernés, des motifs à chercher dans l'énoncé, la bonne réponse
   et l'explication, une légende et un dessin. */
{
const AG = window.AG;
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- petit langage de dessin ---------- */
const lines = (x, y, txt, lh = 14) => String(txt).split('\n').map((l, i, a) => `<tspan x="${x}" y="${y + (i - (a.length - 1) / 2) * lh}">${e(l)}</tspan>`).join('');
// boîte avec texte centré ; cls : a (accent), b (accent 2), ok, ko, hl (surligné), m (discret)
const B = (x, y, w, h, txt = '', cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${txt !== '' ? `<text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${lines(x + w / 2, y + h / 2 + 4, txt)}</text>` : ''}</g>`;
const T = (x, y, txt, cls = '', anchor = 'middle') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${lines(x, y, txt)}</text>`;
const Ln = (x1, y1, x2, y2, cls = '') => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
// flèche avec pointe, étiquette au milieu
const A = (x1, y1, x2, y2, txt = '', cls = '', dy = -5) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 7;
  const p = [[x2, y2], [x2 - h * Math.cos(a - .45), y2 - h * Math.sin(a - .45)], [x2 - h * Math.cos(a + .45), y2 - h * Math.sin(a + .45)]];
  return `<g class="arr ${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polygon points="${p.map(q => q.join(',')).join(' ')}"/>${txt ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + dy}" text-anchor="middle">${lines((x1 + x2) / 2, (y1 + y2) / 2 + dy, txt)}</text>` : ''}</g>`;
};
const C = (x, y, r, txt = '', cls = '') => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r}"/>${txt !== '' ? `<text x="${x}" y="${y + 4}" text-anchor="middle">${e(txt)}</text>` : ''}</g>`;
const svg = (w, h, body) => `<svg class="ill" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
// rangée de cases (tableau, ruban, octets)
const row = (x, y, cells, w = 26, h = 22, cls = []) => cells.map((c, i) => B(x + i * w, y, w, h, c, cls[i] || '')).join('');

const ILL = [
/* ----- Réseau ----- */
{ t: 'Ouverture de connexion TCP en 3 temps', th: ['reseau', 'c', 'python'], k: /trois temps|3 temps|\bSYN\b|poignée de main|handshake/i,
  cap: 'Chaque côté choisit un numéro de séquence initial et le fait acquitter : SYN, puis SYN+ACK, puis ACK. La connexion est ouverte après le 3e message.',
  d: () => svg(420, 170, B(20, 10, 90, 26, 'Client', 'a') + B(310, 10, 90, 26, 'Serveur', 'b') + Ln(65, 36, 65, 165, 'm') + Ln(355, 36, 355, 165, 'm') +
    A(65, 55, 355, 80, 'SYN  seq = x') + A(355, 95, 65, 120, 'SYN+ACK  seq = y, ack = x+1') + A(65, 135, 355, 160, 'ACK  ack = y+1', 'ok')) },
{ t: 'Encapsulation dans la pile TCP/IP', th: ['reseau'], k: /encapsul|en-tête|entête|trame|datagramme|couche (liaison|réseau|transport|application)|modèle (OSI|TCP\/IP)/i,
  cap: 'Chaque couche ajoute son en-tête devant les données de la couche du dessus : le segment TCP devient la charge d\'un paquet IP, lui-même transporté dans une trame Ethernet.',
  d: () => svg(440, 150, B(150, 10, 140, 24, 'Données (HTTP…)', 'hl') + T(20, 27, 'Application', 'm', 'start') +
    B(110, 44, 40, 24, 'TCP', 'b') + B(150, 44, 140, 24, 'Données') + T(20, 61, 'Transport', 'm', 'start') +
    B(70, 78, 40, 24, 'IP', 'a') + B(110, 78, 40, 24, 'TCP', 'b') + B(150, 78, 140, 24, 'Données') + T(20, 95, 'Réseau', 'm', 'start') +
    B(20, 112, 50, 24, 'Eth', 'ok') + B(70, 112, 40, 24, 'IP', 'a') + B(110, 112, 40, 24, 'TCP', 'b') + B(150, 112, 140, 24, 'Données') + B(290, 112, 40, 24, 'CRC', 'ok') + T(340, 129, 'Liaison', 'm', 'start')) },
{ t: 'Masque et notation CIDR', th: ['reseau'], k: /masque|CIDR|sous-réseau|\/(8|16|2\d|1\d)\b|adresse de (diffusion|broadcast|réseau)/i,
  cap: 'Dans a.b.c.d/n, les n premiers bits désignent le réseau, les 32 − n suivants la machine. Tous les bits machine à 0 donnent l\'adresse du réseau, tous à 1 l\'adresse de diffusion.',
  d: () => svg(440, 110, T(220, 16, '192.168.10.77 / 26') + row(8, 26, '11000000101010000000101001001101'.split(''), 13, 22, Array(26).fill('a').concat(Array(6).fill('b'))) + T(177, 66, '26 bits réseau', 'a') + T(432, 66, '6 bits machine', 'b', 'end') + T(220, 96, 'réseau 192.168.10.64 · diffusion 192.168.10.127 · 62 machines', 'm')) },
{ t: 'Échange de clé puis chiffrement symétrique (HTTPS)', th: ['reseau', 'genie'], k: /HTTPS|TLS|asymétrique|clé publique|clé de session|chiffrement symétrique/i,
  cap: 'Le chiffrement asymétrique (lent) sert seulement à se mettre d\'accord sur une clé de session ; tout le reste de l\'échange est chiffré en symétrique (rapide) avec cette clé.',
  d: () => svg(420, 170, B(20, 10, 90, 26, 'Navigateur', 'a') + B(310, 10, 90, 26, 'Serveur', 'b') + Ln(65, 36, 65, 165, 'm') + Ln(355, 36, 355, 165, 'm') +
    A(355, 60, 65, 60, 'certificat + clé publique') + A(65, 95, 355, 95, 'clé de session chiffrée (asymétrique)') + A(65, 135, 355, 135, 'données chiffrées (symétrique)', 'ok') + A(355, 155, 65, 155, '', 'ok')) },

/* ----- Système ----- */
{ t: 'Traduction d\'adresse par pagination', th: ['systeme', 'archi'], k: /pagination|table des pages|\bMMU\b|\bTLB\b|défaut de page|adresse virtuelle|cadre de page/i,
  cap: 'L\'adresse virtuelle se coupe en numéro de page et décalage. La MMU (aidée du cache TLB) remplace le numéro de page par le numéro de cadre physique ; le décalage ne change pas. Page absente : défaut de page.',
  d: () => svg(440, 190, T(90, 16, 'adresse virtuelle') + B(20, 24, 80, 26, 'page 3', 'a') + B(100, 24, 70, 26, 'décalage', 'b') + T(330, 16, 'table des pages') + row(270, 24, ['0 → 5'], 120, 20) + row(270, 44, ['1 → absente'], 120, 20, ['ko']) + row(270, 64, ['2 → 9'], 120, 20) + row(270, 84, ['3 → 2'], 120, 20, ['hl']) + A(60, 50, 268, 94, '', 'a') + T(215, 66, 'MMU (TLB)', 'a') + T(95, 180, 'adresse physique') + B(20, 136, 80, 26, 'cadre 2', 'a') + B(100, 136, 70, 26, 'décalage', 'b') + A(330, 104, 62, 134, '', 'a') + A(135, 50, 135, 134, '', 'b') + T(142, 112, 'inchangé', 'b', 'start')) },
{ t: 'fork : deux processus repartent du même point', th: ['systeme', 'c'], k: /\bfork\b|waitpid|\bwait\b|zombie|orphelin|processus fils/i,
  cap: 'fork duplique le processus : le père reçoit le PID du fils, le fils reçoit 0, et les deux continuent après l\'appel. Un fils terminé dont le père n\'a pas fait wait reste zombie.',
  d: () => svg(420, 150, B(150, 10, 120, 26, 'père  pid 100', 'a') + A(210, 36, 210, 56) + T(218, 52, 'fork()', 'm', 'start') + B(10, 70, 180, 26, 'père : fork = 101', 'a') + B(230, 70, 185, 26, 'fils pid 101 : fork = 0', 'b') +
    Ln(210, 56, 100, 70) + Ln(210, 56, 322, 70) + A(100, 96, 100, 120) + A(322, 96, 322, 120) + T(108, 113, 'wait()', 'm', 'start') + T(330, 113, 'exit(0)', 'm', 'start') + B(10, 122, 180, 22, 'récupère le fils', 'ok') + B(230, 122, 185, 22, 'zombie jusqu\'au wait', 'ko')) },
{ t: 'Tube entre deux processus', th: ['systeme'], k: /\bpipe\b|\btube\b|redirection|\bdup2?\b|descripteur/i,
  cap: 'Un tube est un tampon du noyau avec un bout écriture et un bout lecture : ce que A écrit dans fd[1], B le lit dans fd[0], dans l\'ordre (premier entré, premier sorti).',
  d: () => svg(420, 90, B(10, 30, 90, 30, 'processus A', 'a') + A(100, 45, 140, 45, 'fd[1]') + row(140, 33, ['o', 'l', 'l', 'e', 'h'], 28, 24, Array(5).fill('hl')) + A(280, 45, 320, 45, 'fd[0]') + B(320, 30, 90, 30, 'processus B', 'b') + T(210, 80, 'tampon du noyau (FIFO)', 'm')) },
{ t: 'Interblocage : attente circulaire', th: ['systeme', 'c'], k: /interblocage|deadlock|philosophes|attente circulaire/i,
  cap: 'P1 tient R1 et attend R2, P2 tient R2 et attend R1 : le cycle d\'attente bloque tout. Prendre les ressources toujours dans le même ordre casse le cycle.',
  d: () => svg(420, 150, C(90, 40, 26, 'P1', 'a') + C(330, 40, 26, 'P2', 'b') + B(60, 105, 60, 30, 'R1', 'hl') + B(300, 105, 60, 30, 'R2', 'hl') +
    A(90, 105, 90, 68, 'tient', 'ok', 0) + A(116, 48, 300, 108, '', 'ko') + A(330, 105, 330, 68, 'tient', 'ok', 0) + A(304, 48, 120, 108, '', 'ko') + T(210, 140, 'chacun attend la ressource tenue par l\'autre', 'ko')) },
{ t: 'Pile et tas d\'un processus', th: ['c', 'systeme', 'archi'], k: /malloc|\bfree\b|\bpile\b.*\btas\b|\btas\b.*\bpile\b|durée de vie|variable locale|fuite mémoire/i,
  cap: 'Les variables locales vivent dans la pile et disparaissent au retour de la fonction ; malloc réserve dans le tas une zone qui vit jusqu\'au free. La pile descend, le tas monte.',
  d: () => svg(420, 170, B(120, 10, 180, 34, 'pile\n(variables locales)', 'a') + A(210, 44, 210, 62, '', 'a') + B(140, 70, 140, 24, '… libre …', 'm') + A(210, 112, 210, 96, '', 'b') +
    B(140, 112, 140, 24, 'tas (malloc)', 'b') + B(140, 136, 140, 14, 'données globales') + B(140, 150, 140, 14, 'code') + T(300, 20, 'adresses hautes', 'm', 'start') + T(300, 160, 'adresses basses', 'm', 'start') +
    T(70, 30, 'int x;', '', 'middle') + A(100, 26, 140, 26) + T(60, 122, 'p = malloc(…)', '', 'middle') + A(100, 124, 140, 124)) },
{ t: 'Pointeurs : une variable qui contient une adresse', th: ['c'], k: /pointeur|\*p\b|&x|adresse de|->|déréférenc|passage par adresse/i,
  cap: 'p contient l\'adresse de x ; *p désigne la case x elle-même. Passer &x à une fonction lui permet donc de modifier x.',
  d: () => svg(420, 110, T(80, 18, 'x (adresse 0x10)') + B(40, 26, 80, 30, '42', 'a') + T(300, 18, 'p (adresse 0x18)') + B(260, 26, 80, 30, '0x10', 'b') + A(260, 41, 122, 41, '*p désigne x', 'b') +
    T(210, 90, 'p = &x;   *p = 7;  →  x vaut 7', 'm')) },

/* ----- Architecture ----- */
{ t: 'Complément à 2 sur 8 bits', th: ['archi', 'c'], k: /complément à (2|deux)|entier signé|dépassement|overflow|int8_t|-128/i,
  cap: 'Le bit de poids fort compte pour −128 au lieu de +128. Pour obtenir −x : inverser tous les bits de x puis ajouter 1.',
  d: () => svg(440, 110, row(20, 10, ['-128', '64', '32', '16', '8', '4', '2', '1'], 50, 22, ['ko', 'm', 'm', 'm', 'm', 'm', 'm', 'm']) +
    row(20, 34, ['1', '1', '1', '1', '1', '0', '1', '1'], 50, 26, ['hl']) + T(220, 84, '−128 + 64 + 32 + 16 + 8 + 2 + 1 = −5') + T(220, 104, '5 = 00000101 → inversé 11111010 → +1 = 11111011', 'm')) },
{ t: 'Flottant IEEE 754 simple précision', th: ['archi'], k: /IEEE|flottant|mantisse|exposant biaisé|virgule flottante|float\b|double précision/i,
  cap: 'Valeur = (−1)^s × 1,mantisse × 2^(e − 127). L\'exposant est stocké avec un biais de 127, et le 1 avant la virgule n\'est pas stocké.',
  d: () => svg(440, 100, B(20, 20, 30, 30, 's', 'ko') + B(50, 20, 130, 30, 'exposant e', 'a') + B(180, 20, 240, 30, 'mantisse m', 'b') +
    T(220, 76, '−6,5 = −1,101₂ × 2² → s = 1, e = 129, m = 101…') + T(220, 94, '1 bit · 8 bits · 23 bits', 'm')) },
{ t: 'Hiérarchie mémoire', th: ['archi', 'systeme'], k: /\bcache\b|hiérarchie mémoire|localité|défaut de cache|associativ|\bL1\b|\bL2\b/i,
  cap: 'Plus on descend, plus c\'est gros mais lent. Les caches gardent près du processeur les données utilisées récemment (localité temporelle) et leurs voisines (localité spatiale).',
  d: () => svg(420, 150, B(170, 8, 80, 24, 'registres', 'hl') + B(140, 36, 140, 24, 'caches L1 L2 L3', 'a') + B(100, 64, 220, 24, 'RAM', 'b') + B(80, 92, 260, 24, 'SSD / disque') + T(410, 24, '~1 ns', 'm', 'end') + T(410, 52, '~1-10 ns', 'm', 'end') + T(410, 80, '~100 ns', 'm', 'end') + T(410, 108, '~0,1 ms', 'm', 'end') + T(210, 140, 'rapide et petit en haut · lent et grand en bas', 'm')) },
{ t: 'Cycle chargement, décodage, exécution', th: ['archi'], k: /chargement.*décodage|décodage|von Neumann|compteur ordinal|\bPC\b|cycle d'instruction|registre d'instruction/i,
  cap: 'Le processeur lit l\'instruction à l\'adresse PC, incrémente PC, la décode puis l\'exécute. Un saut modifie simplement PC.',
  d: () => svg(420, 130, B(20, 50, 110, 32, 'chargement\nmem[PC]', 'a') + B(155, 50, 110, 32, 'décodage', 'b') + B(290, 50, 110, 32, 'exécution', 'ok') +
    A(130, 66, 155, 66) + A(265, 66, 290, 66) + `<path class="arrp" d="M345 82 v28 H75 v-28" />` + A(75, 96, 75, 84, '') + T(210, 125, 'PC ← PC + 1 (ou cible du saut)', 'm')) },
{ t: 'Pile d\'exécution et cadres d\'activation', th: ['archi', 'c', 'ocaml', 'compil'], k: /cadre d'activation|pile d'exécution|pile d'appels|adresse de retour|convention d'appel|Stack_overflow|débordement de pile/i,
  cap: 'Chaque appel empile un cadre (arguments, adresse de retour, variables locales) ; le retour le dépile. Une récursion trop profonde remplit la pile : débordement de pile.',
  d: () => svg(420, 150, B(120, 10, 180, 30, 'cadre de fact 1', 'hl') + B(120, 40, 180, 30, 'cadre de fact 2', 'a') + B(120, 70, 180, 30, 'cadre de fact 3', 'a') + B(120, 100, 180, 30, 'cadre de main', 'b') +
    A(330, 25, 330, 120, '', 'm') + T(338, 75, 'sommet\nen haut', 'm', 'start') + T(60, 25, 'actif', 'hl', 'middle') + T(60, 85, 'arg n,\nretour,\nlocales', 'm')) },

/* ----- Algorithmique ----- */
{ t: 'Tas binaire rangé dans un tableau', th: ['algo', 'ocaml'], k: /\btas\b|percol|tamis|file de priorité|tri par tas|heap/i,
  cap: 'Tas min : chaque nœud est plus petit que ses fils. Le nœud i a ses fils en 2i+1 et 2i+2 et son père en (i−1)/2, d\'où un rangement compact dans un tableau.',
  d: () => svg(440, 170, C(220, 20, 14, '1', 'hl') + C(130, 60, 14, '3', 'a') + C(310, 60, 14, '2', 'a') + C(85, 100, 14, '7', 'b') + C(175, 100, 14, '4', 'b') + C(265, 100, 14, '5', 'b') + C(355, 100, 14, '8', 'b') +
    Ln(220, 34, 130, 46) + Ln(220, 34, 310, 46) + Ln(130, 74, 85, 86) + Ln(130, 74, 175, 86) + Ln(310, 74, 265, 86) + Ln(310, 74, 355, 86) +
    row(129, 130, ['1', '3', '2', '7', '4', '5', '8'], 26, 22, ['hl', 'a', 'a', 'b', 'b', 'b', 'b']) + T(110, 146, 'tableau', 'm', 'end') + T(220, 166, 'indices 0  1  2  3  4  5  6', 'm')) },
{ t: 'Arbre binaire de recherche', th: ['algo', 'ocaml', 'python'], k: /\bABR\b|arbre binaire de recherche|bicolore|rouge-noir|rotation|parcours infixe/i,
  cap: 'Tout ce qui est à gauche d\'un nœud est plus petit, tout ce qui est à droite plus grand : le parcours infixe donne les clés triées, la recherche suit un seul chemin.',
  d: () => svg(420, 150, C(210, 20, 14, '8', 'hl') + C(120, 60, 14, '3', 'a') + C(300, 60, 14, '10', 'b') + C(75, 100, 14, '1', 'a') + C(165, 100, 14, '6', 'a') + C(345, 100, 14, '14', 'b') +
    Ln(210, 34, 120, 46) + Ln(210, 34, 300, 46) + Ln(120, 74, 75, 86) + Ln(120, 74, 165, 86) + Ln(300, 74, 345, 86) + T(120, 132, '< 8', 'a') + T(300, 132, '> 8', 'b') + T(210, 146, 'infixe : 1 3 6 8 10 14', 'm')) },
{ t: 'Parcours en largeur et en profondeur', th: ['algo', 'ocaml', 'python'], k: /en largeur|en profondeur|\bBFS\b|\bDFS\b|parcours d'un graphe|tri topologique|composantes? (fortement )?connexes?/i,
  cap: 'Depuis A, la largeur (file) visite par distance croissante ; la profondeur (pile ou récursion) descend le plus loin possible avant de revenir en arrière.',
  d: () => svg(420, 150, C(60, 75, 15, 'A', 'hl') + C(160, 35, 15, 'B', 'a') + C(160, 115, 15, 'C', 'a') + C(260, 35, 15, 'D', 'b') + C(260, 115, 15, 'E', 'b') + C(360, 75, 15, 'F', 'm') +
    Ln(74, 69, 146, 41) + Ln(74, 81, 146, 109) + Ln(175, 35, 245, 35) + Ln(175, 115, 245, 115) + Ln(274, 41, 346, 69) + T(210, 140, 'largeur : A B C D E F   ·   profondeur : A B D F E C', 'm')) },
{ t: 'Dijkstra : relâchement des arcs', th: ['algo', 'reseau'], k: /Dijkstra|relâch|plus courts? chemins?|état de liens|OSPF/i,
  cap: 'On fixe le sommet non traité de plus petite distance, puis on relâche ses arcs : d(v) ← min(d(v), d(u) + poids). Les poids doivent être positifs.',
  d: () => svg(420, 150, C(50, 75, 18, 'S 0', 'hl') + C(190, 30, 18, 'A 4', 'a') + C(190, 120, 18, 'B 1', 'ok') + C(340, 75, 18, 'C 3', 'b') +
    A(68, 70, 172, 36, '4') + A(68, 80, 172, 116, '1', 'ok', 14) + A(205, 112, 172, 40, '2', 'ok', 0) + A(206, 34, 322, 70, '5') + A(208, 116, 322, 80, '2', 'ok', 14) + T(210, 148, 'A passe de 4 à 3 grâce à B, C vaut 1 + 2 = 3', 'm')) },
{ t: 'Diviser pour régner : tri fusion', th: ['algo', 'ocaml', 'python'], k: /tri fusion|diviser pour régner|fusionner|merge/i,
  cap: 'On coupe en deux, on trie chaque moitié récursivement, puis on fusionne deux listes triées en temps linéaire : T(n) = 2T(n/2) + n = O(n log n).',
  d: () => svg(440, 160, row(120, 8, ['5', '2', '7', '1', '6', '3'], 30, 22, ['a', 'a', 'a', 'b', 'b', 'b']) + A(165, 30, 110, 48) + A(255, 30, 310, 48) +
    row(50, 50, ['5', '2', '7'], 30, 22, Array(3).fill('a')) + row(280, 50, ['1', '6', '3'], 30, 22, Array(3).fill('b')) + A(95, 72, 95, 90) + A(325, 72, 325, 90) + T(105, 85, 'trier', 'm', 'start') + T(335, 85, 'trier', 'm', 'start') +
    row(50, 92, ['2', '5', '7'], 30, 22, Array(3).fill('a')) + row(280, 92, ['1', '3', '6'], 30, 22, Array(3).fill('b')) + A(140, 114, 180, 132) + A(280, 114, 250, 132) + row(120, 134, ['1', '2', '3', '5', '6', '7'], 30, 22, Array(6).fill('ok'))) },
{ t: 'Programmation dynamique : remplir un tableau', th: ['algo'], k: /programmation dynamique|sous-suite commune|Levenshtein|distance d'édition|sac à dos|mémoïs/i,
  cap: 'Chaque case se calcule à partir de cases déjà remplies (gauche, haut, diagonale) : on évite de recalculer les mêmes sous-problèmes. Ici, plus longue sous-suite commune de ABC et AC.',
  d: () => svg(420, 140, row(120, 10, ['', 'ε', 'A', 'B', 'C'], 34, 22, ['m', 'm', 'm', 'm', 'm']) + row(120, 32, ['ε', '0', '0', '0', '0'], 34, 22, ['m']) + row(120, 54, ['A', '0', '1', '1', '1'], 34, 22, ['m', '', 'ok']) +
    row(120, 76, ['C', '0', '1', '1', '2'], 34, 22, ['m', '', '', 'a', 'hl']) + A(248, 76, 268, 86, '', 'ok', 0) + T(210, 120, 'même lettre : diagonale + 1 ; sinon max(gauche, haut)', 'm')) },
{ t: 'Table de hachage avec chaînage', th: ['algo', 'ocaml', 'python', 'bdd'], k: /hachage|collision|Hashtbl|dictionnaire|fonction de hachage/i,
  cap: 'La clé est envoyée par la fonction de hachage vers une case ; les clés qui tombent dans la même case (collision) sont rangées dans une petite liste. En moyenne, accès en O(1).',
  d: () => svg(420, 150, row(40, 10, ['0'], 30, 26, ['m']) + row(40, 36, ['1'], 30, 26, ['m']) + row(40, 62, ['2'], 30, 26, ['m']) + row(40, 88, ['3'], 30, 26, ['m']) + row(40, 114, ['4'], 30, 26, ['m']) + A(70, 49, 120, 49) + B(120, 38, 70, 22, '"chat"', 'a') + A(190, 49, 230, 49) + B(230, 38, 70, 22, '"rat"', 'ko') + A(70, 101, 120, 101) + B(120, 90, 70, 22, '"chien"', 'b') + T(400, 145, 'h("chat") = h("rat") = 1 : collision', 'm', 'end')) },
{ t: 'Une file avec deux piles', th: ['algo', 'ocaml', 'python'], k: /deux piles|file.*piles|piles.*file|coût amorti/i,
  cap: 'On empile à l\'arrière ; pour défiler, on dépile l\'avant, et si l\'avant est vide on y retourne toute la pile arrière. Chaque élément est déplacé une fois : O(1) amorti.',
  d: () => svg(420, 140, B(40, 20, 60, 100, '') + row(40, 92, ['1'], 60, 28, ['a']) + row(40, 64, ['2'], 60, 28, ['a']) + row(40, 36, ['3'], 60, 28, ['a']) + T(70, 136, 'arrière (enfiler)', 'm') +
    B(300, 20, 60, 100, '') + row(300, 92, ['5'], 60, 28, ['b']) + row(300, 64, ['4'], 60, 28, ['b']) + T(330, 136, 'avant (défiler 4 puis 5)', 'm') + A(120, 70, 280, 70, 'si l\'avant est vide :\non retourne tout', '', -22)) },
{ t: 'Unir et trouver', th: ['algo'], k: /unir|union-find|union find|trouver|Kruskal|classes d'équivalence/i,
  cap: 'Chaque classe est un arbre dont la racine sert de représentant. trouver remonte à la racine ; unir accroche une racine sous l\'autre (avec compression de chemin, presque O(1)).',
  d: () => svg(420, 140, C(100, 25, 15, 'a', 'hl') + C(60, 75, 15, 'b', 'a') + C(140, 75, 15, 'c', 'a') + C(140, 120, 15, 'd', 'a') + A(70, 62, 92, 38) + A(140, 60, 108, 38) + A(140, 105, 140, 90) +
    C(300, 25, 15, 'e', 'hl') + C(300, 75, 15, 'f', 'b') + A(300, 60, 300, 40) + A(285, 25, 115, 25, 'unir(d, f) : e sous a', 'ok', -8) + T(300, 120, 'trouver(d) :\nd → c → a', 'm')) },

/* ----- OCaml, Python ----- */
{ t: 'Listes OCaml : partage avec ::, copie avec @', th: ['ocaml'], k: /::|\s@\s|List\.(append|rev|concat)|concaténation de listes|liste chaînée/i,
  cap: 'x :: l crée une seule cellule qui pointe sur l (O(1), l est partagée). l1 @ l2 recopie toutes les cellules de l1 : coût proportionnel à la longueur de l1.',
  d: () => svg(440, 130, T(30, 22, 'l', 'b', 'start') + row(60, 10, ['2'], 34, 22, ['b']) + A(94, 21, 120, 21) + row(120, 10, ['3'], 34, 22, ['b']) + A(154, 21, 180, 21) + T(195, 26, '[]', 'm') +
    T(30, 62, '1 :: l', 'a', 'start') + row(80, 50, ['1'], 34, 22, ['a']) + A(97, 50, 77, 32, '', 'ok') + T(125, 66, 'l est partagée', 'ok', 'start') +
    T(30, 104, '[0] @ l', 'hl', 'start') + row(100, 92, ['0'], 34, 22, ['hl']) + A(134, 103, 160, 103) + row(160, 92, ['2'], 34, 22, ['hl']) + A(194, 103, 220, 103) + row(220, 92, ['3'], 34, 22, ['hl']) + T(350, 108, 'copie de [0] seulement', 'm')) },
{ t: 'Récursivité terminale et accumulateur', th: ['ocaml', 'python', 'algo'], k: /récursi(f|vité|on) terminale|accumulateur|appel terminal/i,
  cap: 'Sans accumulateur, chaque appel attend le résultat du suivant : la pile grandit en O(n). En récursion terminale, l\'appel récursif est la dernière action, le cadre peut être réutilisé.',
  d: () => svg(440, 140, T(110, 16, 'somme [1;2;3]', 'a') + B(30, 24, 160, 22, '1 + somme [2;3]', 'a') + B(40, 46, 150, 22, '2 + somme [3]', 'a') + B(50, 68, 140, 22, '3 + somme []', 'a') + T(110, 110, 'pile : 3 cadres en attente', 'ko') +
    T(330, 16, 'aux 0 [1;2;3]', 'b') + B(250, 24, 160, 22, 'aux 1 [2;3]', 'b') + B(250, 52, 160, 22, 'aux 3 [3]', 'b') + B(250, 80, 160, 22, 'aux 6 [] = 6', 'ok') + T(330, 124, 'un seul cadre réutilisé', 'ok')) },
{ t: 'Noms et objets en Python', th: ['python'], k: /alias|copie superficielle|mutable|immuable|\bis\b|\.copy\(\)|deepcopy|passage par référence/i,
  cap: 'Une affectation ne copie rien : a et b sont deux étiquettes sur la même liste. Modifier la liste par b se voit donc par a ; list(a) ou a.copy() crée une nouvelle liste (copie superficielle).',
  d: () => svg(420, 120, B(30, 15, 50, 26, 'a', 'a') + B(30, 55, 50, 26, 'b', 'a') + A(80, 28, 180, 40) + A(80, 68, 180, 52) + row(180, 35, ['1', '2', '3'], 34, 26, ['hl', 'hl', 'hl']) +
    B(30, 90, 50, 26, 'c', 'b') + A(80, 103, 180, 103) + row(180, 90, ['1', '2', '3'], 34, 26, ['b', 'b', 'b']) + T(330, 52, 'b = a', 'm', 'start') + T(330, 107, 'c = a.copy()', 'm', 'start')) },

/* ----- Logique, automates ----- */
{ t: 'Déterminisation par sous-ensembles', th: ['logique', 'compil'], k: /détermini|sous-ensembles|automate non déterministe|AFND|AFN\b/i,
  cap: 'Chaque état de l\'automate déterministe est un ensemble d\'états de l\'AFND : celui où l\'on peut se trouver après la lecture du mot. Au pire 2^n états.',
  d: () => svg(440, 120, C(50, 40, 18, '{0}', 'hl') + C(170, 40, 20, '{0,1}', 'a') + C(300, 40, 22, '{0,2}', 'ok') + A(68, 40, 150, 40, 'a') + A(190, 40, 278, 40, 'b') +
    `<path class="arrp" d="M160 22 q10 -20 20 0"/>` + T(170, 12, 'a') + A(290, 62, 70, 58, 'b', '', 12) + T(220, 110, 'AFND : 0 -a-> 0, 0 -a-> 1, 0 -b-> 0, 1 -b-> 2  (2 final)', 'm')) },
{ t: 'Lemme de l\'étoile', th: ['logique'], k: /lemme de l'étoile|pompage|pumping|n'est pas (un langage )?régulier|non régulier/i,
  cap: 'Pour un langage régulier, tout mot assez long s\'écrit xyz avec y non vide, |xy| ≤ n, et xy^k z reste dans le langage pour tout k. Pour aⁿbⁿ, pomper y (que des a) casse l\'égalité.',
  d: () => svg(440, 110, row(20, 20, ['a', 'a', 'a', 'a', 'b', 'b', 'b', 'b'], 30, 26, ['a', 'hl', 'hl', 'a', 'b', 'b', 'b', 'b']) + T(35, 62, 'x', 'a') + T(80, 62, 'y', 'hl') + T(200, 62, 'z', 'b') +
    T(290, 37, '→ xy²z = a⁶b⁴ ∉ L', 'ko', 'start') + T(220, 96, '|xy| ≤ n impose que y ne contienne que des a', 'm')) },
{ t: 'Déduction naturelle : un arbre de preuve', th: ['logique'], k: /déduction naturelle|séquent|règle d'(introduction|élimination)|⊢/i,
  cap: 'On lit l\'arbre de bas en haut : pour prouver A → (B → A), on suppose A (introduction de →), puis B, et A est déjà dans les hypothèses (axiome).',
  d: () => svg(440, 110, T(220, 20, 'A, B ⊢ A', 'hl') + Ln(140, 30, 300, 30) + T(310, 34, 'ax', 'm', 'start') + T(220, 52, 'A ⊢ B → A', 'a') + Ln(140, 62, 300, 62) + T(310, 66, '→i', 'm', 'start') + T(220, 84, '⊢ A → (B → A)', 'ok') + T(220, 104, 'on lit de bas en haut', 'm')) },

/* ----- Calculabilité, complexité ----- */
{ t: 'Réduction polynomiale', th: ['calc'], k: /réduction|NP-complet|NP-difficile|≤\s?p|se réduit/i,
  cap: 'A ≤p B : une transformation f, calculable en temps polynomial, envoie toute instance x de A sur une instance f(x) de B avec la même réponse. Si B est facile, A aussi ; si A est difficile, B aussi.',
  d: () => svg(440, 110, B(5, 40, 100, 40, 'instance x\nde A', 'a') + A(105, 60, 215, 60, 'f polynomiale', '', -10) + B(215, 40, 120, 40, 'f(x) :\ninstance de B', 'b') + A(335, 60, 360, 60) + B(360, 42, 75, 36, 'oui/non', 'ok') + T(220, 100, 'x ∈ A  ⟺  f(x) ∈ B', 'm')) },
{ t: 'Classes P et NP', th: ['calc'], k: /\bNP\b|certificat|classe P\b|P ⊆ NP|P = NP|temps polynomial/i,
  cap: 'P : décidable en temps polynomial. NP : une solution proposée (certificat) se vérifie en temps polynomial. P ⊆ NP ; les NP-complets sont les plus durs de NP.',
  d: () => svg(420, 150, `<ellipse class="ell" cx="210" cy="78" rx="190" ry="66"/>` + `<ellipse class="ell a" cx="150" cy="82" rx="90" ry="44"/>` + T(150, 86, 'P : 2-SAT, tri…', 'a') + T(330, 60, 'NP-complets', 'ko') + T(330, 80, 'SAT, 3-SAT,', 'm') + T(330, 98, 'clique, 3-COL', 'm') + T(210, 26, 'NP', 'b')) },
{ t: 'Problème de l\'arrêt : la diagonale', th: ['calc'], k: /arrêt|diagonal|indécidable|semi-décidable/i,
  cap: 'Si un programme H décidait l\'arrêt, on construirait D qui, sur son propre code, fait l\'inverse de ce que prédit H : contradiction sur la diagonale.',
  d: () => svg(440, 160, row(110, 10, ['', 'P0', 'P1', 'P2', 'P3'], 52, 24, ['m', 'm', 'm', 'm', 'm']) + row(110, 34, ['P0', 'arrêt', '∞', 'arrêt', '∞'], 52, 24, ['m', 'hl']) + row(110, 58, ['P1', '∞', '∞', 'arrêt', 'arrêt'], 52, 24, ['m', '', 'hl']) +
    row(110, 82, ['P2', 'arrêt', 'arrêt', 'arrêt', '∞'], 52, 24, ['m', '', '', 'hl']) + row(110, 106, ['D', '∞', 'arrêt', '∞', '?'], 52, 24, ['ko', 'ko', 'ko', 'ko', 'ko']) + T(240, 152, 'D fait l\'inverse de la diagonale', 'm')) },

{ t: 'Machine de Turing', th: ['calc'], k: /Turing|ruban|machine universelle|tête de lecture/i,
  cap: 'À chaque étape, selon l\'état courant et le symbole sous la tête, la machine écrit un symbole, déplace la tête d\'une case et change d\'état.',
  d: () => svg(440, 120, row(30, 50, ['…', '□', '1', '0', '1', '1', '□', '…'], 46, 28, ['m', '', '', 'hl', '', '', '', 'm']) + A(191, 22, 191, 48, '', 'a') + B(160, 2, 62, 20, 'état q', 'a') +
    T(220, 104, 'δ(q, 0) = (q′, 1, →)', 'm')) },
/* ----- Compilation ----- */
{ t: 'Chaîne de compilation', th: ['compil', 'c'], k: /préprocesseur|éditeur de liens|édition de liens|assembleur|fichier objet|compilation séparée|\.o\b/i,
  cap: 'Le préprocesseur traite les #include et #define, le compilateur produit de l\'assembleur, l\'assembleur un fichier objet .o, et l\'éditeur de liens réunit les .o et les bibliothèques en exécutable.',
  d: () => svg(440, 90, B(5, 30, 60, 30, 'prog.c', 'hl') + A(65, 45, 85, 45) + B(85, 26, 75, 38, 'pré-\nprocesseur', 'a') + A(160, 45, 175, 45) + B(175, 26, 75, 38, 'compi-\nlateur', 'a') + A(250, 45, 265, 45) +
    B(265, 26, 70, 38, 'assem-\nbleur', 'a') + A(335, 45, 350, 45) + B(350, 26, 85, 38, 'éditeur\nde liens', 'b') + T(392, 84, '→ exécutable', 'ok')) },
{ t: 'Grammaire ambiguë : deux arbres pour 1 − 2 − 3', th: ['compil', 'logique'], k: /ambigu|arbre d'analyse|arbre syntaxique|dérivation|associativ|priorité des opérateurs|sinon pendant|dangling/i,
  cap: 'Avec E → E − E | n, le mot 1 − 2 − 3 a deux arbres : (1 − 2) − 3 = −4 et 1 − (2 − 3) = 2. Imposer l\'associativité à gauche (E → E − n | n) lève l\'ambiguïté.',
  d: () => svg(440, 130, C(100, 20, 13, '−', 'a') + C(60, 60, 13, '−', 'a') + C(140, 60, 13, '3') + C(30, 100, 13, '1') + C(90, 100, 13, '2') + Ln(100, 33, 60, 47) + Ln(100, 33, 140, 47) + Ln(60, 73, 30, 87) + Ln(60, 73, 90, 87) + T(100, 126, '(1 − 2) − 3 = −4', 'ok') +
    C(330, 20, 13, '−', 'b') + C(290, 60, 13, '1') + C(370, 60, 13, '−', 'b') + C(340, 100, 13, '2') + C(400, 100, 13, '3') + Ln(330, 33, 290, 47) + Ln(330, 33, 370, 47) + Ln(370, 73, 340, 87) + Ln(370, 73, 400, 87) + T(340, 126, '1 − (2 − 3) = 2', 'ko')) },
{ t: 'Évaluation sur une machine à pile', th: ['compil', 'archi'], k: /machine à pile|code postfixe|notation polonaise|polonaise inverse|empiler|génération de code/i,
  cap: '(2 + 3) × 4 se compile en : push 2, push 3, add, push 4, mul. Chaque opération dépile ses arguments et empile le résultat.',
  d: () => svg(440, 120, [['push 2', ['2']], ['push 3', ['2', '3']], ['add', ['5']], ['push 4', ['5', '4']], ['mul', ['20']]].map(([op, st], i) =>
    T(45 + i * 85, 112, op, i === 4 ? 'ok' : 'm') + st.map((v, j) => B(20 + i * 85, 78 - j * 24, 50, 24, v, j === st.length - 1 ? 'hl' : 'a')).join('')).join('')) },

/* ----- IA ----- */
{ t: 'k plus proches voisins', th: ['ia'], k: /plus proches voisins|\bk-?NN\b|\bkNN\b|voisinage/i,
  cap: 'On classe le point ? avec la classe majoritaire parmi ses k voisins les plus proches : ici, pour k = 3, deux ronds contre un carré, donc rond.',
  d: () => svg(420, 150, `<circle class="ell" cx="210" cy="75" r="52"/>` + C(210, 75, 9, '?', 'hl') + C(180, 50, 8, '', 'a') + C(240, 95, 8, '', 'a') + B(225, 40, 14, 14, '', 'b') + C(100, 30, 8, '', 'a') + B(330, 110, 14, 14, '', 'b') + B(350, 40, 14, 14, '', 'b') + C(80, 120, 8, '', 'a') + T(210, 144, 'k = 3 : ronds 2, carrés 1 → rond', 'm')) },
{ t: 'k-moyennes : affecter puis recentrer', th: ['ia'], k: /k-moyennes|k-means|centroïde|centre de gravité|partitionnement/i,
  cap: 'On répète deux étapes : chaque point rejoint le centre le plus proche, puis chaque centre se déplace au barycentre de ses points. Ça converge, mais parfois vers un minimum local.',
  d: () => svg(420, 140, C(60, 40, 6, '', 'a') + C(80, 60, 6, '', 'a') + C(50, 70, 6, '', 'a') + C(90, 35, 6, '', 'a') + C(300, 90, 6, '', 'b') + C(330, 110, 6, '', 'b') + C(320, 80, 6, '', 'b') + C(350, 95, 6, '', 'b') +
    B(150, 60, 12, 12, '', 'hl') + A(150, 64, 80, 52, '', 'a') + T(150, 92, 'recentrer', 'a') + B(250, 60, 12, 12, '', 'hl') + A(262, 70, 318, 92, '', 'b') + T(210, 132, '■ centres  ● points', 'm')) },
{ t: 'Minimax et élagage alpha-bêta', th: ['ia'], k: /minimax|alpha-?bêta|élagage|arbre de jeu/i,
  cap: 'Max prend le maximum de ses fils, Min le minimum. À droite, dès qu\'un fils vaut 2 < 3, Min fera au plus 2 : Max ne choisira pas cette branche, on coupe le reste.',
  d: () => svg(440, 150, C(220, 20, 15, '3', 'hl') + T(250, 24, 'Max', 'm', 'start') + C(120, 70, 15, '3', 'a') + C(320, 70, 15, '≤2', 'b') + T(150, 74, 'Min', 'm', 'start') +
    C(80, 120, 13, '3') + C(160, 120, 13, '5') + C(290, 120, 13, '2') + C(350, 120, 13, '?', 'ko') + Ln(220, 35, 120, 55) + Ln(220, 35, 320, 55) + Ln(120, 85, 80, 107) + Ln(120, 85, 160, 107) + Ln(320, 85, 290, 107) + Ln(320, 85, 350, 107, 'cut') + T(390, 112, 'coupé', 'ko', 'start')) },
{ t: 'Matrice de confusion', th: ['ia'], k: /matrice de confusion|précision|rappel|faux positifs?|faux négatifs?|vrais positifs/i,
  cap: 'Précision = VP / (VP + FP) : parmi ce qu\'on a annoncé positif, la part juste. Rappel = VP / (VP + FN) : parmi les vrais positifs, la part retrouvée.',
  d: () => svg(420, 130, row(120, 10, ['', 'prédit +', 'prédit −'], 90, 24, ['m', 'm', 'm']) + row(120, 34, ['réel +', 'VP 40', 'FN 10'], 90, 30, ['m', 'ok', 'ko']) + row(120, 64, ['réel −', 'FP 5', 'VN 45'], 90, 30, ['m', 'ko', 'ok']) +
    T(210, 116, 'précision 40/45 ≈ 0,89 · rappel 40/50 = 0,8', 'm')) },

/* ----- Bases de données, génie logiciel ----- */
{ t: 'Jointure de deux tables', th: ['bdd'], k: /jointure|\bJOIN\b|produit cartésien|clé étrangère/i,
  cap: 'La jointure associe chaque ligne de A aux lignes de B qui vérifient la condition (ici A.id = B.eleve) : c\'est un produit cartésien filtré.',
  d: () => svg(440, 140, T(70, 14, 'Eleve', 'a') + row(20, 20, ['id', 'nom'], 50, 22, ['m', 'm']) + row(20, 42, ['1', 'Ana'], 50, 22, ['a', 'a']) + row(20, 64, ['2', 'Bo'], 50, 22, ['b', 'b']) +
    T(220, 14, 'Note', 'b') + row(170, 20, ['eleve', 'note'], 50, 22, ['m', 'm']) + row(170, 42, ['1', '15'], 50, 22, ['a', 'a']) + row(170, 64, ['2', '9'], 50, 22, ['b', 'b']) + row(170, 86, ['1', '12'], 50, 22, ['a', 'a']) +
    T(370, 14, 'Eleve JOIN Note', 'ok') + row(320, 20, ['nom', 'note'], 50, 22, ['m', 'm']) + row(320, 42, ['Ana', '15'], 50, 22, ['a', 'a']) + row(320, 64, ['Bo', '9'], 50, 22, ['b', 'b']) + row(320, 86, ['Ana', '12'], 50, 22, ['a', 'a']) + T(220, 130, 'ON Eleve.id = Note.eleve', 'm')) },
{ t: 'GROUP BY : regrouper puis agréger', th: ['bdd'], k: /GROUP BY|HAVING|agrégat|fonction d'agrégation|COUNT|\bSUM\b|\bAVG\b/i,
  cap: 'GROUP BY forme un paquet de lignes par valeur de la colonne ; l\'agrégat (COUNT, SUM, AVG…) réduit chaque paquet à une seule ligne. HAVING filtre ensuite les paquets.',
  d: () => svg(440, 120, row(20, 10, ['ville', 'prix'], 60, 22, ['m', 'm']) + row(20, 32, ['Lyon', '10'], 60, 22, ['a', 'a']) + row(20, 54, ['Nice', '7'], 60, 22, ['b', 'b']) + row(20, 76, ['Lyon', '5'], 60, 22, ['a', 'a']) +
    A(150, 60, 230, 60) + T(190, 82, 'GROUP BY\nville', 'm') + row(240, 20, ['ville', 'SUM(prix)'], 80, 22, ['m', 'm']) + row(240, 42, ['Lyon', '15'], 80, 22, ['a', 'a']) + row(240, 64, ['Nice', '7'], 80, 22, ['b', 'b'])) },
];

// première illustration dont un motif apparaît dans l'énoncé, la bonne réponse ou l'explication (même chapitre)
AG.illusFor = function (q) {
  if (!q) return null;
  const txt = [q.q, q.opts && q.opts[q.ok], q.e].filter(Boolean).join(' \n ');
  return ILL.find(i => i.th.includes(q.th) && i.k.test(txt)) || null;
};
AG.illusHTML = function (q) {
  const i = AG.illusFor(q); if (!i) return '';
  let d = ''; try { d = i.d(); } catch (err) { return ''; }
  return `<figure class="illus"><figcaption><b>Illustration : ${e(i.t)}</b></figcaption>${d}<p>${e(i.cap)}</p></figure>`;
};
AG.ILLUS = ILL;
AG.D = { B, T, Ln, A, C, svg, row, e };
}
