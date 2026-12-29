/* Exercices à trous, 3/3 : schémas à compléter (fixes et tirés au hasard).
   Dans un schéma, ⟦i⟧ marque la case i ; blanks[i] = [réponse, [leurres]]. */
{
const AG = window.AG, F = AG.fill, G = AG.fillGen, R = AG.R;
const { B, T, Ln, A, C, svg, row } = AG.D;
const S = i => '⟦' + i + '⟧';
const ell = (cx, cy, rx, ry, cls = '') => `<ellipse class="ell ${cls}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
const ellN = (cx, cy, rx, ry) => `<ellipse class="ell" style="fill:none" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
const rrect = (x, y, w, h, r, cls = '') => `<rect class="ell ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const vtext = (x, y, txt, cls = 'm') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle" transform="rotate(-90 ${x} ${y})">${AG.D.e(txt)}</text>`;
const diag = (q, d, blanks, e, pool) => ({ t: 'diag', q, d, blanks, e, pool });
const CLS = ['P', 'NP', 'NP-complet', 'NP-difficile', 'co-NP', 'PSPACE', 'EXPTIME', 'indécidable'];

/* ---------------- Calculabilité, complexité ---------------- */
F('calc', [
diag('Complète le schéma des classes de complexité (en supposant P ≠ NP).',
  () => svg(460, 320, `<path class="ell" style="fill:none" d="M 45 0 A 155 185 0 0 0 355 0"/>` + ellN(200, 215, 175, 95) + rrect(135, 238, 130, 50, 25) +
    T(200, 60, S(0)) + T(200, 150, S(1)) + T(200, 212, S(2)) + T(200, 268, S(3)) + A(430, 300, 430, 20) + vtext(448, 160, 'difficulté croissante')),
  [['NP-difficile', ['PSPACE', 'EXPTIME', 'indécidable']], ['NP-complet', ['co-NP', 'PSPACE', 'NP-difficile']], ['NP', ['co-NP', 'PSPACE', 'EXPTIME']], ['P', ['co-NP', 'NP-complet', 'PSPACE']]],
  'P ⊆ NP. Un problème est NP-difficile si tout problème de NP s\'y réduit en temps polynomial ; il est NP-complet s\'il est NP-difficile **et** dans NP : c\'est l\'intersection des deux zones. Si P ≠ NP, aucun problème NP-complet n\'est dans P. Un NP-difficile peut être hors de NP, voire indécidable (l\'arrêt).', CLS),
diag('Place chaque problème dans la bonne zone (en supposant P ≠ NP).',
  () => svg(460, 320, `<path class="ell" style="fill:none" d="M 45 0 A 155 185 0 0 0 355 0"/>` + ellN(200, 215, 175, 95) + rrect(135, 238, 130, 50, 25) +
    T(200, 22, 'NP-difficile', 'm') + T(200, 50, S(0)) + T(200, 140, 'NP-complet', 'm') + T(200, 162, S(1)) + T(70, 230, 'NP', 'm') + T(200, 262, S(2)) + T(200, 280, 'P', 'm')),
  [['arrêt d\'une machine de Turing', ['2-SAT', 'tri d\'un tableau', 'clique de taille k']], ['3-SAT', ['2-SAT', 'tri d\'un tableau', 'plus court chemin']], ['2-SAT', ['3-SAT', 'clique de taille k', 'arrêt d\'une machine de Turing']]],
  '2-SAT se résout en temps linéaire (composantes fortement connexes). 3-SAT est NP-complet. Le problème de l\'arrêt est NP-difficile (tout problème de NP s\'y réduit) mais indécidable, donc hors de NP.', ['3-coloration', 'clique de taille k', 'plus court chemin', 'tri d\'un tableau']),
diag('Complète l\'inclusion des classes de langages.',
  () => svg(460, 300, ell(230, 160, 220, 135) + ell(230, 185, 175, 108) + ell(230, 210, 130, 80) + ell(230, 235, 85, 52) +
    T(230, 44, S(0)) + T(230, 96, S(1)) + T(230, 148, S(2)) + T(230, 240, S(3))),
  [['semi-décidables', ['algébriques', 'réguliers', 'finis']], ['décidables', ['semi-décidables', 'réguliers', 'locaux']], ['algébriques', ['réguliers', 'décidables', 'finis']], ['réguliers', ['algébriques', 'semi-décidables', 'décidables']]],
  'Tout langage régulier est algébrique (un automate est une grammaire linéaire), tout algébrique est décidable (analyse CYK), tout décidable est semi-décidable. Les inclusions sont strictes : aⁿbⁿ, aⁿbⁿcⁿ, l\'arrêt.', ['finis', 'locaux', 'NP']),
diag('Place chaque langage dans la plus petite classe qui le contient.',
  () => svg(460, 300, ell(230, 152, 222, 143) + ell(230, 185, 175, 108) + ell(230, 210, 130, 80) + ell(230, 235, 85, 52) +
    T(230, 36, 'semi-décidables', 'm') + T(230, 58, S(0)) + T(230, 92, 'décidables', 'm') + T(230, 112, S(1)) + T(230, 144, 'algébriques', 'm') + T(230, 164, S(2)) + T(230, 220, 'réguliers', 'm') + T(230, 245, S(3))),
  [['arrêt des machines de Turing', ['aⁿbⁿ', '(ab)*', 'aⁿbⁿcⁿ']], ['aⁿbⁿcⁿ', ['aⁿbⁿ', '(ab)*', 'arrêt des machines de Turing']], ['aⁿbⁿ', ['(ab)*', 'aⁿbⁿcⁿ', 'a*b*']], ['(ab)*', ['aⁿbⁿ', 'aⁿbⁿcⁿ', 'mots bien parenthésés']]],
  '(ab)* est régulier. aⁿbⁿ est algébrique (S → aSb | ε) mais pas régulier (lemme de l\'étoile). aⁿbⁿcⁿ est décidable mais pas algébrique. L\'arrêt est semi-décidable (on simule) mais pas décidable.', ['a*b*', 'mots bien parenthésés']),
diag('Complète le schéma de la réduction qui prouve que B est indécidable.',
  () => svg(460, 150, B(10, 50, 90, 40, 'instance x', 'a') + T(10, 108, 'de ' + S(0), '', 'start') + A(100, 70, 170, 70) + B(170, 45, 120, 50, 'réduction f\n' + S(1), 'hl') + A(290, 70, 350, 70) + B(350, 50, 100, 40, 'instance f(x)\nde B', 'b') +
    T(230, 125, 'x ∈ A  ⟺  f(x) ∈ B : si B était décidable, ' + S(2))),
  [['A (indécidable connu)', ['B', 'un problème de P', 'un langage régulier']], ['calculable', ['polynomiale obligatoirement', 'non calculable', 'indécidable']], ['A le serait aussi', ['B serait dans P', 'A serait régulier', 'rien ne changerait']]],
  'On part d\'un problème A connu comme indécidable (l\'arrêt) et on fabrique une fonction calculable f qui le transforme en B. Un algorithme pour B, composé avec f, déciderait A : contradiction.'),
]);

/* ---------------- Réseau ---------------- */
F('reseau', [
diag('Complète l\'ouverture de connexion TCP.',
  () => svg(440, 190, B(20, 10, 90, 26, 'Client', 'a') + B(330, 10, 90, 26, 'Serveur', 'b') + Ln(65, 36, 65, 185, 'm') + Ln(375, 36, 375, 185, 'm') +
    A(65, 60, 375, 72, S(0) + '  seq = x', '', -8) + A(375, 115, 65, 127, S(1) + '  seq = y, ' + S(2), '', -8) + A(65, 168, 375, 180, 'ACK  ' + S(3), 'ok', -8)),
  [['SYN', ['ACK', 'FIN', 'RST']], ['SYN+ACK', ['SYN', 'FIN+ACK', 'RST']], ['ack = x + 1', ['ack = y + 1', 'ack = x', 'ack = y']], ['ack = y + 1', ['ack = x + 1', 'ack = y', 'seq = x']]],
  'Chacun annonce son numéro de séquence initial (SYN) et acquitte celui de l\'autre en indiquant le prochain octet attendu : x + 1 puis y + 1.', ['FIN', 'PSH']),
diag('Complète les couches du modèle OSI.',
  () => svg(440, 200, ['Application', S(0), S(1), 'Transport', S(2), S(3), 'Physique'].map((n, i) => B(20, 8 + i * 26, 180, 24, n, i % 2 ? '' : 'm')).join('') +
    ['HTTP, DNS', 'chiffrement, encodage', 'dialogue', 'TCP, UDP', 'IP, routage', 'Ethernet, MAC', 'bits, signal'].map((n, i) => T(220, 24 + i * 26, n, 'm', 'start')).join('')),
  [['Présentation', ['Session', 'Réseau', 'Liaison']], ['Session', ['Présentation', 'Transport', 'Réseau']], ['Réseau', ['Liaison', 'Transport', 'Session']], ['Liaison', ['Réseau', 'Physique', 'Présentation']]],
  'De haut en bas : Application, Présentation, Session, Transport, Réseau, Liaison de données, Physique. Le modèle TCP/IP fusionne les trois couches hautes.', ['Internet', 'Accès réseau']),
diag('Complète l\'encapsulation d\'une requête HTTP.',
  () => svg(440, 150, B(150, 10, 140, 24, 'requête HTTP', 'hl') + B(90, 44, 60, 24, S(0), 'b') + B(150, 44, 140, 24, 'données') + T(380, 61, 'segment', 'm') +
    B(30, 78, 60, 24, S(1), 'a') + B(90, 78, 60, 24, S(0), 'b') + B(150, 78, 140, 24, 'données') + T(380, 95, 'paquet', 'm') +
    B(0, 112, 30, 24, S(2), 'ok') + B(30, 112, 60, 24, S(1), 'a') + B(90, 112, 60, 24, S(0), 'b') + B(150, 112, 140, 24, 'données') + T(380, 129, 'trame', 'm')),
  [['TCP', ['IP', 'Eth', 'DNS']], ['IP', ['TCP', 'MAC', 'UDP']], ['Eth', ['IP', 'TCP', 'HTTP']]],
  'Chaque couche ajoute son en-tête devant ce qu\'elle reçoit : le segment TCP est la charge du paquet IP, lui-même la charge de la trame Ethernet (qui ajoute aussi un CRC en queue).', ['UDP', 'HTTP']),
diag('Complète : à quelle couche travaille chaque équipement ?',
  () => svg(460, 130, B(10, 10, 120, 28, 'routeur', 'a') + A(130, 24, 190, 24) + B(190, 10, 260, 28, S(0)) +
    B(10, 50, 120, 28, 'commutateur', 'b') + A(130, 64, 190, 64) + B(190, 50, 260, 28, S(1)) + B(10, 90, 120, 28, 'concentrateur', 'm') + A(130, 104, 190, 104) + B(190, 90, 260, 28, S(2))),
  [['3 : réseau (adresses IP)', ['2 : liaison (adresses MAC)', '1 : physique (bits)', '4 : transport (ports)']], ['2 : liaison (adresses MAC)', ['3 : réseau (adresses IP)', '1 : physique (bits)', '7 : application']], ['1 : physique (bits)', ['2 : liaison (adresses MAC)', '3 : réseau (adresses IP)', '4 : transport (ports)']]],
  'Le concentrateur répète les bits sur tous ses ports ; le commutateur aiguille les trames selon l\'adresse MAC ; le routeur relaie les paquets entre réseaux selon l\'adresse IP.'),
diag('Complète le schéma de HTTPS.',
  () => svg(440, 170, B(20, 10, 100, 26, 'Navigateur', 'a') + B(320, 10, 100, 26, 'Serveur', 'b') + Ln(70, 36, 70, 165, 'm') + Ln(370, 36, 370, 165, 'm') +
    A(370, 60, 70, 60, 'certificat + ' + S(0)) + A(70, 100, 370, 100, 'clé de session chiffrée en ' + S(1)) + A(70, 145, 370, 145, 'données chiffrées en ' + S(2), 'ok')),
  [['clé publique', ['clé privée', 'clé de session', 'mot de passe']], ['asymétrique', ['symétrique', 'base64', 'clair']], ['symétrique', ['asymétrique', 'clair', 'base64']]],
  'Le serveur ne divulgue jamais sa clé privée. L\'asymétrique, lent, ne sert qu\'à transmettre la clé de session ; ensuite tout passe en symétrique, rapide.'),
]);

/* ---------------- Système ---------------- */
F('systeme', [
diag('Complète la traduction d\'adresse par pagination.',
  () => svg(460, 190, T(100, 16, 'adresse virtuelle') + B(20, 24, 90, 26, S(0), 'a') + B(110, 24, 90, 26, S(1), 'b') + T(360, 16, 'table des pages') + row(300, 24, ['0 → 5'], 120, 20) + row(300, 44, ['1 → absente'], 120, 20, ['ko']) + row(300, 64, ['2 → 9'], 120, 20) + row(300, 84, ['3 → 2'], 120, 20, ['hl']) +
    A(65, 50, 298, 94, '', 'a') + T(230, 64, S(2), 'a') + T(100, 182, 'adresse physique') + B(20, 136, 90, 26, S(3), 'a') + B(110, 136, 90, 26, 'décalage', 'b') + A(360, 104, 66, 134, '', 'a') + A(155, 50, 155, 134, '', 'b') + T(250, 150, 'page 1 → ' + S(4), 'ko', 'start')),
  [['n° de page', ['décalage', 'n° de cadre', 'PID']], ['décalage', ['n° de page', 'n° de cadre', 'inode']], ['MMU', ['TLB seule', 'ordonnanceur', 'chargeur']], ['n° de cadre', ['n° de page', 'décalage', 'n° de bloc']], ['défaut de page', ['interblocage', 'zombie', 'erreur de segmentation']]],
  'La MMU coupe l\'adresse virtuelle en numéro de page et décalage, remplace le numéro de page par le numéro de cadre lu dans la table (via le cache TLB) et garde le décalage. Une page absente provoque un défaut de page traité par le noyau.', ['inode']),
diag('Complète la chaîne de démarrage.',
  () => svg(540, 70, [S(0), S(1), S(2), S(3), 'processus\nutilisateurs'].map((n, i) => B(5 + i * 108, 12, 96, 44, n, i < 4 ? 'a' : 'b')).join('') + [0, 1, 2, 3].map(i => A(101 + i * 108, 34, 113 + i * 108, 34)).join('')),
  [['UEFI / BIOS', ['noyau', 'init', 'shell']], ['chargeur', ['UEFI / BIOS', 'init', 'compilateur']], ['noyau', ['chargeur', 'init', 'UEFI / BIOS']], ['init', ['noyau', 'chargeur', 'shell']]],
  'Le firmware (BIOS ou UEFI) initialise le matériel et lance le chargeur d\'amorçage, qui charge le noyau ; le noyau crée le premier processus, init (PID 1), qui lance les autres.', ['shell']),
diag('Complète le diagramme d\'états d\'un processus.',
  () => svg(440, 240, C(70, 90, 40, '', 'a') + T(70, 94, S(0)) + C(370, 90, 40, '', 'ok') + T(370, 94, S(1)) + C(220, 195, 40, '', 'ko') + T(220, 199, S(2)) +
    A(108, 78, 332, 78, 'choisi par l\'ordonnanceur', '', -8) + A(332, 102, 108, 102, 'fin du quantum', '', 18) + A(350, 125, 252, 172) + T(318, 162, 'attente E/S', 'm', 'start') + A(188, 172, 90, 125) + T(124, 162, 'E/S terminée', 'm', 'end')),
  [['prêt', ['élu', 'bloqué', 'zombie']], ['élu', ['prêt', 'bloqué', 'terminé']], ['bloqué', ['prêt', 'élu', 'orphelin']]],
  'Un processus prêt attend le processeur ; élu, il s\'exécute ; il repasse prêt à la fin de son quantum (préemption). S\'il attend une entrée-sortie, il est bloqué, puis redevient prêt (pas élu directement) quand elle se termine.', ['zombie', 'terminé']),
diag('Complète l\'organisation de la mémoire d\'un processus (adresses croissantes vers le haut).',
  () => svg(460, 200, B(130, 10, 150, 36, S(0), 'a') + T(290, 32, '↓ grandit vers le bas', 'm', 'start') + B(130, 46, 150, 50, '', 'm') + B(130, 96, 150, 36, S(1), 'b') + T(290, 118, '↑ grandit vers le haut', 'm', 'start') +
    B(130, 132, 150, 28, S(2)) + B(130, 160, 150, 28, S(3), 'hl') + T(120, 184, 'adresses basses', 'm', 'end') + T(120, 20, 'adresses hautes', 'm', 'end')),
  [['pile', ['tas', 'code', 'données globales']], ['tas', ['pile', 'code', 'données globales']], ['données globales', ['pile', 'tas', 'code']], ['code', ['pile', 'tas', 'données globales']]],
  'En bas le code (lecture seule), puis les variables globales, puis le tas qui grandit vers le haut à chaque malloc ; en haut la pile, qui grandit vers le bas à chaque appel. L\'espace libre entre les deux leur sert à tous les deux.'),
diag('Complète ce que rend fork dans chaque processus.',
  () => svg(440, 140, B(150, 10, 140, 26, 'père (PID 100)', 'a') + A(220, 36, 220, 56) + T(228, 52, 'p = fork()', 'm', 'start') + Ln(220, 56, 100, 72) + Ln(220, 56, 330, 72) +
    B(10, 72, 190, 26, 'père : p = ' + S(0), 'a') + B(240, 72, 190, 26, 'fils (PID 101) : p = ' + S(1), 'b') + T(105, 120, 'si fork échoue : p = ' + S(2), 'ko')),
  [['101', ['0', '100', '-1']], ['0', ['101', '100', '-1']], ['-1', ['0', '101', '100']]],
  'fork rend le PID du fils au père, 0 au fils (qui obtient le PID de son père par getppid) et −1 en cas d\'échec, sans créer de fils.', ['1']),
diag('Complète les deux types d\'hyperviseurs.',
  () => svg(460, 170, T(110, 14, 'type 1') + row(20, 22, ['appli', 'appli'], 90, 26, ['m', 'm']) + row(20, 48, ['OS invité', 'OS invité'], 90, 26, ['b', 'b']) + B(20, 74, 180, 26, S(0), 'a') + B(20, 100, 180, 26, 'matériel', 'm') +
    T(350, 14, 'type 2') + row(260, 22, ['appli', 'appli'], 90, 26, ['m', 'm']) + row(260, 48, ['OS invité', 'OS invité'], 90, 26, ['b', 'b']) + B(260, 74, 180, 26, S(1), 'a') + B(260, 100, 180, 26, S(2), 'hl') + B(260, 126, 180, 26, 'matériel', 'm')),
  [['hyperviseur natif', ['OS hôte', 'conteneur', 'firmware']], ['hyperviseur hébergé', ['hyperviseur natif', 'OS hôte', 'noyau invité']], ['OS hôte', ['hyperviseur natif', 'conteneur', 'firmware']]],
  'Un hyperviseur de type 1 (natif) tourne directement sur le matériel ; un hyperviseur de type 2 (hébergé) est une application d\'un système hôte.', ['firmware']),
diag('Complète le schéma du tube `ls | wc -l`.',
  () => svg(440, 140, B(10, 10, 80, 34, 'ls', 'a') + A(90, 27, 160, 27) + row(160, 15, ['', '', '', ''], 30, 24, ['hl', 'hl', 'hl', 'hl']) + A(280, 27, 350, 27) + B(350, 10, 80, 34, 'wc -l', 'b') +
    T(10, 75, 'pour ls : ' + S(0), '', 'start') + T(10, 100, 'pour wc : ' + S(1), '', 'start') + T(10, 125, 'le tube : ' + S(2), '', 'start')),
  [['fd[1] → sortie standard', ['fd[0] → entrée standard', 'fd[1] → entrée standard', 'fd[0] → sortie standard']], ['fd[0] → entrée standard', ['fd[1] → sortie standard', 'fd[0] → sortie standard', 'fd[1] → entrée standard']], ['tampon du noyau, premier entré premier sorti', ['fichier sur le disque', 'mémoire partagée sans ordre', 'pile du processus ls']]],
  'pipe(fd) donne fd[0] pour lire et fd[1] pour écrire. Le shell branche la sortie standard de ls sur fd[1] et l\'entrée standard de wc sur fd[0] avec dup2. Les données passent par un tampon du noyau, dans l\'ordre.'),
]);

/* ---------------- Architecture ---------------- */
F('archi', [
diag('Complète la hiérarchie mémoire.',
  () => svg(440, 220, `<polygon class="ell" points="220,0 420,195 20,195"/>` + Ln(158, 60, 282, 60) + Ln(113, 105, 327, 105) + Ln(67, 150, 373, 150) +
    T(220, 47, S(0)) + T(220, 90, S(1)) + T(220, 135, S(2)) + T(220, 180, S(3)) + T(440, 20, 'rapide, petit, cher', 'm', 'end') + T(440, 215, 'lent, grand, bon marché', 'm', 'end')),
  [['registres', ['cache', 'RAM', 'disque']], ['cache', ['registres', 'RAM', 'disque']], ['RAM', ['cache', 'disque', 'registres']], ['disque', ['RAM', 'cache', 'registres']]],
  'Plus on descend, plus la mémoire est grande, lente et bon marché : quelques registres (≈ 1 cycle), caches L1/L2/L3 (quelques cycles), RAM (≈ 100 cycles), disque (des millions de cycles pour un disque dur).'),
diag('Complète le format d\'un flottant IEEE 754 simple précision.',
  () => svg(460, 100, B(5, 20, 55, 30, S(0), 'ko') + B(60, 20, 140, 30, S(1), 'a') + B(200, 20, 255, 30, S(2), 'b') + T(32, 70, S(3)) + T(130, 70, S(4)) + T(327, 70, S(5)) + T(230, 95, 'valeur = (−1)ˢ × 1,m × 2^(e − biais)', 'm')),
  [['signe', ['exposant', 'mantisse', 'biais']], ['exposant biaisé', ['mantisse', 'signe', 'exposant en complément à 2']], ['mantisse', ['exposant biaisé', 'signe', 'retenue']], ['1 bit', ['8 bits', '23 bits', '11 bits']], ['8 bits', ['1 bit', '23 bits', '11 bits']], ['23 bits', ['8 bits', '52 bits', '24 bits']]],
  '32 bits = 1 bit de signe, 8 bits d\'exposant biaisé (biais 127), 23 bits de mantisse ; le 1 avant la virgule est implicite. En double précision : 1, 11 et 52 bits.', ['52 bits', '11 bits']),
diag('Complète la classification de Flynn.',
  () => svg(440, 170, T(250, 14, 'flux de données') + T(185, 34, 'une seule', 'm') + T(325, 34, 'multiples', 'm') + vtext(30, 105, 'flux d\'instructions') + T(80, 74, 'une seule', 'm') + T(80, 134, 'multiples', 'm') +
    B(120, 44, 140, 56, S(0), 'a') + B(260, 44, 140, 56, S(1), 'b') + B(120, 100, 140, 56, S(2), 'm') + B(260, 100, 140, 56, S(3), 'ok')),
  [['SISD', ['SIMD', 'MISD', 'MIMD']], ['SIMD', ['SISD', 'MIMD', 'MISD']], ['MISD', ['MIMD', 'SISD', 'SIMD']], ['MIMD', ['MISD', 'SIMD', 'SISD']]],
  'S/M = single/multiple, I = instructions, D = données. SISD : processeur séquentiel ; SIMD : unité vectorielle, GPU ; MIMD : multicœur, grappe ; MISD : rare (redondance).'),
diag('Complète le demi-additionneur et l\'additionneur complet.',
  () => svg(460, 130, T(100, 14, 'demi-additionneur') + T(20, 45, 'a', '', 'start') + T(20, 85, 'b', '', 'start') + Ln(30, 41, 80, 41) + Ln(30, 81, 80, 81) + B(80, 30, 70, 24, S(0), 'a') + B(80, 70, 70, 24, S(1), 'b') + A(150, 42, 190, 42, 's') + A(150, 82, 190, 82, 'r') +
    T(340, 14, 'additionneur complet') + B(260, 30, 160, 70, '') + T(340, 55, 's = ' + S(2)) + T(340, 82, 'r = ' + S(3))),
  [['XOR', ['AND', 'OR', 'NAND']], ['AND', ['XOR', 'OR', 'NOR']], ['a ⊕ b ⊕ c', ['a ∧ b ∧ c', 'a ∨ b ∨ c', 'a ⊕ b']], ['ab + c(a ⊕ b)', ['a ⊕ b ⊕ c', 'abc', 'a + b + c']]],
  'Sur un bit, la somme vaut a ⊕ b et la retenue a ∧ b. Avec une retenue entrante c, la somme vaut a ⊕ b ⊕ c et la retenue sortante vaut 1 dès que deux entrées au moins valent 1 : ab + c(a ⊕ b).', ['NOT', 'MUX']),
diag('Complète l\'architecture de von Neumann.',
  () => svg(470, 175, B(5, 10, 270, 110, '', 'm') + T(140, 26, 'processeur', 'm') + B(15, 36, 130, 70, S(0), 'a') + B(150, 36, 115, 70, S(1), 'b') +
    B(300, 10, 165, 60, S(2), 'hl') + B(300, 90, 165, 40, S(3)) + Ln(5, 150, 465, 150) + T(235, 168, S(4), 'm') + Ln(140, 120, 140, 150) + Ln(320, 70, 320, 90) + Ln(440, 130, 440, 150)),
  [['unité de contrôle', ['UAL', 'mémoire centrale', 'bus']], ['UAL', ['unité de contrôle', 'mémoire centrale', 'disque']], ['mémoire centrale', ['UAL', 'disque', 'unité de contrôle']], ['entrées-sorties', ['UAL', 'unité de contrôle', 'compteur ordinal']], ['bus', ['UAL', 'pile', 'TLB']]],
  'L\'unité de contrôle lit et décode les instructions (registre PC) ; l\'UAL fait les calculs. Le programme et les données partagent la même mémoire centrale, reliée au processeur et aux entrées-sorties par le bus.'),
diag('Complète le cycle d\'exécution d\'une instruction.',
  () => svg(440, 120, B(20, 40, 120, 40, S(0), 'a') + A(140, 60, 160, 60) + B(160, 40, 120, 40, S(1), 'b') + A(280, 60, 300, 60) + B(300, 40, 120, 40, S(2), 'ok') + `<path class="arrp" d="M 360 80 V 105 H 80 V 84"/>` + T(220, 100, 'PC ← instruction suivante (ou saut)', 'm')),
  [['chargement', ['décodage', 'exécution', 'édition de liens']], ['décodage', ['chargement', 'exécution', 'compilation']], ['exécution', ['décodage', 'chargement', 'assemblage']]],
  'Chargement : lire en mémoire l\'instruction à l\'adresse PC. Décodage : identifier l\'opération et les opérandes. Exécution : calcul par l\'UAL, accès mémoire ou saut ; PC passe à l\'instruction suivante.', ['compilation']),
]);

/* ---------------- Compilation ---------------- */
F('compil', [
diag('Complète la chaîne de compilation d\'un programme C.',
  () => svg(500, 150, B(5, 10, 70, 26, 'prog.c', 'hl') + A(75, 23, 95, 23) + B(95, 10, 125, 26, S(0), 'a') + A(220, 23, 240, 23) + B(240, 10, 125, 26, S(1), 'a') + A(365, 23, 385, 23) + B(385, 10, 70, 26, 'prog.s', 'hl') +
    A(420, 36, 420, 64) + B(365, 64, 125, 26, S(2), 'a') + A(365, 77, 345, 77) + B(275, 64, 70, 26, S(3), 'hl') + A(275, 77, 255, 77) + B(105, 64, 150, 26, S(4), 'a') + A(105, 77, 85, 77) + B(5, 64, 80, 26, 'a.out', 'ok') + T(180, 125, 'autres .o et bibliothèques', 'm') + A(180, 112, 180, 92)),
  [['préprocesseur', ['compilateur', 'assembleur', 'éditeur de liens']], ['compilateur', ['préprocesseur', 'assembleur', 'interpréteur']], ['assembleur', ['compilateur', 'éditeur de liens', 'préprocesseur']], ['prog.o', ['prog.h', 'prog.i', 'a.out']], ['éditeur de liens', ['assembleur', 'chargeur', 'compilateur']]],
  'Le préprocesseur traite #include et #define, le compilateur produit de l\'assembleur, l\'assembleur un fichier objet .o, et l\'éditeur de liens réunit les .o et les bibliothèques en un exécutable.', ['chargeur', 'prog.h']),
diag('Complète les phases d\'un compilateur.',
  () => svg(540, 110, B(5, 10, 60, 30, 'texte', 'hl') + A(65, 25, 80, 25) + B(80, 10, 145, 30, S(0), 'a') + A(225, 25, 240, 25) + B(240, 10, 115, 30, S(1), 'hl') + A(355, 25, 370, 25) + B(370, 10, 165, 30, S(2), 'a') +
    A(452, 40, 452, 70) + B(395, 70, 140, 30, S(3), 'hl') + A(395, 85, 380, 85) + B(220, 70, 160, 30, S(4), 'a') + A(220, 85, 205, 85) + B(100, 70, 105, 30, 'génération\nde code', 'b')),
  [['analyse lexicale', ['analyse syntaxique', 'analyse sémantique', 'édition de liens']], ['lexèmes', ['arbre de syntaxe', 'code objet', 'grammaire']], ['analyse syntaxique', ['analyse lexicale', 'analyse sémantique', 'génération de code']], ['arbre de syntaxe', ['lexèmes', 'automate', 'table de hachage']], ['analyse sémantique', ['analyse syntaxique', 'analyse lexicale', 'préprocesseur']]],
  'Le lexer découpe le texte en lexèmes (expressions régulières, automates), le parser construit l\'arbre de syntaxe (grammaire non contextuelle), l\'analyse sémantique vérifie portées et types, puis on génère le code.'),
diag('Complète l\'arbre de syntaxe abstraite de `2 + 3 * 4 - 1` (× prioritaire, − et + associatifs à gauche).',
  () => svg(300, 200, C(150, 25, 18, '') + T(150, 29, S(0)) + C(90, 80, 18, '') + T(90, 84, S(1)) + C(210, 80, 18, '1') + C(50, 135, 18, '2') + C(130, 135, 18, '') + T(130, 139, S(2)) + C(100, 185, 15, '3') + C(160, 185, 15, '4') +
    Ln(140, 40, 100, 65) + Ln(160, 40, 200, 65) + Ln(80, 95, 58, 119) + Ln(100, 95, 122, 119) + Ln(122, 151, 106, 171) + Ln(138, 151, 154, 171)),
  [['−', ['+', '×', '/']], ['+', ['−', '×', '/']], ['×', ['+', '−', '/']]],
  'Le × est le plus profond car il est prioritaire : 3 × 4 est calculé d\'abord. Avec l\'associativité à gauche, (2 + 12) − 1 : le − est à la racine, le + à sa gauche.', ['/']),
]);

/* ---------------- Logique ---------------- */
F('logique', [
diag('Complète cet automate déterministe qui reconnaît les mots sur {a, b} qui **finissent par ab**.',
  () => svg(440, 160, A(10, 80, 42, 80) + C(70, 80, 26, 'q0', 'a') + C(220, 80, 26, 'q1') + C(370, 80, 26, 'q2', 'ok') + `<circle cx="370" cy="80" r="21" style="fill:none;stroke:var(--ok)"/>` +
    A(96, 74, 194, 74, 'a') + A(246, 74, 344, 74, 'b') + A(346, 92, 244, 92, '', '', 0) + T(295, 110, 'a', '') + `<path class="arrp" d="M 60 55 C 50 25, 90 25, 80 55"/>` + T(70, 22, 'b → ' + S(0)) +
    `<path class="arrp" d="M 210 55 C 200 25, 240 25, 230 55"/>` + T(220, 22, 'a → ' + S(1)) + `<path class="arrp" d="M 360 105 C 330 150, 110 150, 80 106"/>` + T(220, 150, 'b → ' + S(2))),
  [['q0', ['q1', 'q2', 'puits']], ['q1', ['q0', 'q2', 'puits']], ['q0', ['q1', 'q2', 'puits']]],
  'q0 : pas de début de « ab » en cours ; q1 : on vient de lire a ; q2 : on vient de lire ab (final). Depuis q0, b ne fait rien avancer ; depuis q1, un nouveau a reste un début possible ; depuis q2, b fait tout recommencer.'),
diag('Complète la construction de Thompson pour l\'union e | f.',
  () => svg(440, 140, C(40, 70, 18, 'i', 'a') + B(160, 15, 110, 34, S(0), 'b') + B(160, 92, 110, 34, S(1), 'b') + C(400, 70, 18, 'f', 'ok') +
    A(56, 62, 158, 34, S(2)) + A(56, 78, 158, 108, 'ε', '', 16) + A(272, 34, 384, 62, 'ε') + A(272, 108, 384, 78, 'ε', '', 16)),
  [['automate de e', ['automate de e*', 'automate de ef', 'ε']], ['automate de f', ['automate de f*', 'automate de ef', 'ε']], ['ε', ['a', 'e', 'f']]],
  'Thompson relie un nouvel état initial aux automates de e et de f par des ε-transitions, et leurs états finaux à un nouvel état final par des ε-transitions.', ['a']),
diag('Complète les règles d\'introduction et d\'élimination de l\'implication.',
  () => svg(460, 120, T(110, 30, S(0)) + Ln(30, 40, 190, 40) + T(110, 60, 'Γ ⊢ A → B') + T(205, 45, '→i', 'm', 'start') +
    T(340, 30, 'Γ ⊢ A → B     ' + S(1)) + Ln(250, 40, 430, 40) + T(340, 60, S(2)) + T(440, 45, '→e', 'm', 'start') + T(230, 100, 'la règle →e s\'appelle aussi ' + S(3), 'm')),
  [['Γ, A ⊢ B', ['Γ ⊢ B', 'Γ, B ⊢ A', 'Γ ⊢ A']], ['Γ ⊢ A', ['Γ ⊢ B', 'Γ, A ⊢ B', 'Γ ⊢ ¬A']], ['Γ ⊢ B', ['Γ ⊢ A', 'Γ, A ⊢ B', 'Γ ⊢ A ∧ B']], ['modus ponens', ['tiers exclu', 'raisonnement par l\'absurde', 'affaiblissement']]],
  'Pour prouver A → B, on suppose A (on l\'ajoute aux hypothèses) et on prouve B. Pour utiliser A → B, il faut aussi prouver A ; on obtient B : c\'est le modus ponens.'),
]);

/* ---------------- IA ---------------- */
F('ia', [
diag('Complète la matrice de confusion et les formules.',
  () => svg(460, 170, T(230, 14, 'classe prédite') + T(175, 36, 'positif', 'm') + T(285, 36, 'négatif', 'm') + vtext(30, 100, 'classe réelle') + T(80, 74, 'positif', 'm') + T(80, 134, 'négatif', 'm') +
    B(120, 44, 110, 56, S(0), 'ok') + B(230, 44, 110, 56, S(1), 'ko') + B(120, 100, 110, 56, S(2), 'ko') + B(230, 100, 110, 56, 'VN', 'ok') + T(400, 70, 'précision =', 'm') + T(400, 90, S(3)) + T(400, 120, 'rappel =', 'm') + T(400, 140, S(4))),
  [['VP', ['FP', 'FN', 'VN']], ['FN', ['FP', 'VP', 'VN']], ['FP', ['FN', 'VP', 'VN']], ['VP / (VP + FP)', ['VP / (VP + FN)', 'VN / (VN + FP)', '(VP + VN) / n']], ['VP / (VP + FN)', ['VP / (VP + FP)', 'FP / (FP + VN)', '(VP + VN) / n']]],
  'Un faux négatif est un vrai positif que le modèle a déclaré négatif. La précision mesure la fiabilité des prédictions positives, le rappel la proportion de positifs retrouvés.'),
diag('Complète le principe de l\'apprentissage supervisé.',
  () => svg(480, 110, B(5, 25, 100, 40, 'données\nétiquetées', 'hl') + A(105, 40, 135, 20) + A(105, 50, 135, 80) + B(135, 5, 115, 30, S(0), 'a') + B(135, 65, 115, 30, S(1), 'b') +
    A(250, 20, 300, 20) + B(300, 5, 100, 30, 'modèle', 'ok') + A(350, 35, 350, 65) + A(250, 80, 300, 80) + B(300, 65, 175, 30, S(2), 'hl')),
  [['entraînement', ['test', 'validation croisée seulement', 'production']], ['test', ['entraînement', 'étiquetage', 'centres']], ['taux d\'erreur estimé', ['nombre de voisins', 'entropie des données', 'nombre de classes']]],
  'On sépare les données : le modèle n\'apprend que sur l\'ensemble d\'entraînement, et on mesure ses performances sur l\'ensemble de test, jamais vu, pour détecter le surapprentissage.'),
]);

/* ---------------- Algo ---------------- */
F('algo', [
diag('Complète la file réalisée avec deux piles : on a enfilé 1, 2, 3, défilé une fois, puis enfilé 4.',
  () => svg(440, 150, T(110, 14, 'pile d\'entrée') + T(330, 14, 'pile de sortie') + B(60, 110, 100, 26, S(0), 'a') + B(280, 110, 100, 26, S(1), 'b') + B(280, 84, 100, 26, S(2), 'b') +
    T(110, 148, 'sommet en haut', 'm') + T(330, 148, 'prochain défilé : ' + S(3), 'm')),
  [['4', ['1', '2', '3']], ['3', ['2', '4', '1']], ['2', ['3', '1', '4']], ['2', ['1', '3', '4']]],
  'Au premier défilement, la pile de sortie est vide : on y transvase 3, 2, 1 (1 au sommet) et on dépile 1. Il reste 2 au sommet et 3 dessous. 4 va dans la pile d\'entrée.'),
]);

/* ---------------- SQL ---------------- */
F('bdd', [
diag('Complète le schéma relationnel.',
  () => svg(460, 130, T(90, 14, 'clients', 'a') + row(20, 22, ['id', 'nom'], 70, 24, ['hl', 'm']) + T(330, 14, 'commandes', 'b') + row(230, 22, ['id', 'client_id', 'montant'], 75, 24, ['hl', 'b', 'm']) +
    `<path class="arrp" d="M 342 46 V 66 H 55"/>` + A(55, 66, 55, 47) + T(55, 90, S(0), 'hl') + T(342, 90, S(1), 'b') + T(200, 120, 'un client a ' + S(2) + ' commandes', 'm')),
  [['clé primaire', ['clé étrangère', 'index', 'attribut calculé']], ['clé étrangère', ['clé primaire', 'agrégat', 'vue']], ['0 ou plusieurs', ['exactement 1', 'au plus 1', 'au moins 2']]],
  'client_id fait référence à la clé primaire de clients : c\'est une clé étrangère. Plusieurs commandes peuvent porter le même client_id, et un client peut n\'en avoir aucune : relation 1 à n.'),
]);

/* =============== Schémas tirés au hasard =============== */
// arbre binaire dessiné : x selon le rang infixe, y selon la profondeur
function drawTree(root, label, cls = () => '') {
  const pos = []; let k = 0;
  (function lay(n, d) { if (!n) return; lay(n.g, d + 1); pos.push([n, k++, d]); lay(n.d, d + 1); })(root, 0);
  const W = Math.max(k * 46 + 20, 200), H = (Math.max(...pos.map(p => p[2])) + 1) * 56 + 10, P = new Map(pos.map(([n, i, d]) => [n, [W / 2 - (k - 1) * 23 + i * 46, 26 + d * 56]]));
  let s = '';
  for (const [n] of pos) for (const c of [n.g, n.d]) if (c) { const [x1, y1] = P.get(n), [x2, y2] = P.get(c); s += Ln(x1, y1 + 18, x2, y2 - 18); }
  for (const [n] of pos) { const [x, y] = P.get(n); s += C(x, y, 18, '', cls(n)) + T(x, y + 4, label(n)); }
  return svg(W, H, s);
}
const near = (v, k, lo = -99, hi = 999) => R.shuffle([...new Set(R.shuffle([-3, -2, -1, 1, 2, 3, 5, -5, 10, -10]).map(d => v + d).filter(x => x >= lo && x <= hi && x !== v))]).slice(0, k).map(String);

G('algo', 'abr', () => {
  const keys = R.sample([...Array(40).keys()].map(x => x + 1), R.int(7, 9));
  let root = null; const ins = (n, v) => n ? (v < n.v ? (n.g = ins(n.g, v), n) : (n.d = ins(n.d, v), n)) : { v };
  keys.forEach(v => root = ins(root, v));
  const nodes = []; (function w(n) { if (n) { nodes.push(n); w(n.g); w(n.d); } })(root);
  const hid = R.sample(nodes.filter(n => n !== root), 3); hid.forEach((n, i) => n.i = i);
  return { t: 'diag', q: `On insère dans cet ordre, dans un ABR vide : ${keys.join(', ')}. Complète les nœuds cachés.`,
    d: () => drawTree(root, n => n.i != null ? S(n.i) : n.v, n => n.i != null ? 'hl' : ''),
    blanks: hid.map(n => [String(n.v), R.sample(keys.filter(k => k !== n.v).map(String), 4)]),
    e: 'Chaque clé descend depuis la racine : à gauche si elle est plus petite que le nœud, à droite sinon, jusqu\'à une place libre. Le parcours infixe de l\'arbre obtenu donne les clés triées : ' + [...keys].sort((a, b) => a - b).join(', ') + '.' };
}, { n: 30 });

G('algo', 'tas', () => {
  const n = R.int(7, 10), t = [];
  const vals = R.sample([...Array(60).keys()].map(x => x + 1), n);
  for (const v of vals) { t.push(v); let i = t.length - 1; while (i > 0 && t[(i - 1) >> 1] < t[i]) { [t[i], t[(i - 1) >> 1]] = [t[(i - 1) >> 1], t[i]]; i = (i - 1) >> 1; } }
  const hid = R.sample([...Array(n).keys()].slice(1), 3);
  const mk = i => i < n ? { v: t[i], i, g: mk(2 * i + 1), d: mk(2 * i + 2) } : null;
  const root = mk(0);
  return { t: 'diag', q: `Ce tas-max est stocké dans le tableau [${t.map((v, i) => hid.includes(i) ? '?' : v).join(', ')}] (indices à partir de 0). Complète l'arbre.`,
    d: () => drawTree(root, x => hid.includes(x.i) ? S(hid.indexOf(x.i)) : x.v, x => hid.includes(x.i) ? 'hl' : ''),
    blanks: hid.map(i => [String(t[i]), R.sample(t.filter(v => v !== t[i]).map(String), 4)]),
    e: 'Les fils de la case i sont les cases 2i + 1 et 2i + 2 : on remplit l\'arbre niveau par niveau, de gauche à droite. Chaque nœud est plus grand que ses fils. Tableau complet : [' + t.join(', ') + '].' };
}, { n: 30 });

G('ia', 'minimax', () => {
  const b = R.int(2, 3), leaves = Array.from({ length: b * 2 }, () => R.int(-9, 9));
  const mins = Array.from({ length: b }, (_, i) => Math.min(leaves[2 * i], leaves[2 * i + 1])), root = Math.max(...mins);
  const W = b * 150, lx = i => 20 + i * (W - 40) / (2 * b - 1) , mx = i => (lx(2 * i) + lx(2 * i + 1)) / 2;
  let s = B(W / 2 - 30, 8, 60, 28, S(0), 'a') + T(W / 2 + 40, 26, 'Max', 'a', 'start');
  for (let i = 0; i < b; i++) { s += Ln(W / 2, 36, mx(i), 72) + C(mx(i), 90, 18, '', 'b') + T(mx(i), 94, S(i + 1)) + Ln(mx(i), 108, lx(2 * i), 142) + Ln(mx(i), 108, lx(2 * i + 1), 142); }
  s += T(W - 10, 94, 'Min', 'b', 'end');
  leaves.forEach((v, i) => s += B(lx(i) - 16, 142, 32, 24, String(v), 'm'));
  const pool = [...new Set([...leaves, ...mins, root].map(String))];
  return { t: 'diag', q: 'Complète les valeurs minimax : la racine est un nœud Max, ses fils des nœuds Min.',
    d: () => svg(W, 175, s),
    blanks: [[String(root), [...new Set([...pool.filter(x => x !== String(root)), ...near(root, 4)])].slice(0, 4)], ...mins.map(m => [String(m), [...new Set([...pool.filter(x => x !== String(m)), ...near(m, 4)])].slice(0, 4)])],
    e: `Chaque nœud Min prend le minimum de ses feuilles : ${mins.join(', ')}. La racine Max prend le maximum de ces valeurs : ${root}.` };
}, { n: 30 });

G('algo', 'largeur', () => {
  const N = ['s', 'a', 'b', 'c', 'd', 'e', 'f'], P = [[40, 70], [130, 25], [130, 115], [230, 25], [230, 115], [330, 25], [330, 115]];
  const E = new Set(); const add = (i, j) => E.add(Math.min(i, j) + '-' + Math.max(i, j));
  for (let i = 1; i < 7; i++) add(i, R.pick([...Array(i).keys()].filter(j => Math.abs(P[j][0] - P[i][0]) <= 100)));
  for (let k = 0; k < 2; k++) { const i = R.int(0, 6), j = R.int(0, 6); if (i !== j && Math.abs(P[j][0] - P[i][0]) <= 100) add(i, j); }
  const adj = N.map(() => []); [...E].forEach(x => { const [i, j] = x.split('-').map(Number); adj[i].push(j); adj[j].push(i); });
  const dist = Array(7).fill(-1); dist[0] = 0; const f = [0]; while (f.length) { const u = f.shift(); for (const v of adj[u]) if (dist[v] < 0) { dist[v] = dist[u] + 1; f.push(v); } }
  const hid = R.sample([1, 2, 3, 4, 5, 6], 4);
  let s = [...E].map(x => { const [i, j] = x.split('-').map(Number); return Ln(P[i][0], P[i][1], P[j][0], P[j][1]); }).join('');
  N.forEach((n, i) => { s += C(P[i][0], P[i][1], 18, n, i ? '' : 'a') + T(P[i][0], P[i][1] + 34, 'd = ' + (i === 0 ? 0 : hid.includes(i) ? S(hid.indexOf(i)) : dist[i]), 'm'); });
  return { t: 'diag', q: 'Un parcours en largeur part de s. Complète la distance (en nombre d\'arêtes) de chaque sommet à s.',
    d: () => svg(370, 160, s), blanks: hid.map(i => [String(dist[i]), ['0', '1', '2', '3', '4', '5'].filter(x => x !== String(dist[i])).slice(0, 4)]),
    e: 'Le parcours en largeur visite les sommets par distance croissante : d\'abord les voisins de s (distance 1), puis leurs voisins non vus (distance 2), etc. Distances : ' + N.map((n, i) => n + ' = ' + dist[i]).join(', ') + '.' };
}, { n: 30 });

G('algo', 'dijkstra', () => {
  const N = ['s', 'a', 'b', 'c', 'd'], P = [[40, 80], [150, 25], [150, 135], [290, 25], [290, 135]];
  const E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], R.pick([[1, 4], [2, 3]])].map(([i, j]) => [i, j, R.int(1, 9)]);
  const dist = [0, 1e9, 1e9, 1e9, 1e9], done = [];
  for (let k = 0; k < 5; k++) { let u = -1; for (let i = 0; i < 5; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; done[u] = 1; for (const [i, j, w] of E) { if (i === u && dist[u] + w < dist[j]) dist[j] = dist[u] + w; if (j === u && dist[u] + w < dist[i]) dist[i] = dist[u] + w; } }
  let s = E.map(([i, j, w]) => Ln(P[i][0], P[i][1], P[j][0], P[j][1]) + B((P[i][0] + P[j][0]) / 2 - 9, (P[i][1] + P[j][1]) / 2 - 9, 18, 18, String(w), 'm')).join('');
  N.forEach((n, i) => s += C(P[i][0], P[i][1], 18, n, i ? '' : 'a') + T(P[i][0] + (i % 2 ? 0 : 0), P[i][1] + (i === 0 ? 34 : i % 2 ? -24 : 36), i ? 'd = ' + S(i - 1) : 'd = 0', 'm'));
  return { t: 'diag', q: 'Complète les distances finales calculées par Dijkstra depuis s (graphe non orienté).',
    d: () => svg(330, 175, s), blanks: [1, 2, 3, 4].map(i => [String(dist[i]), near(dist[i], 4, 1, 60)]),
    e: 'On fixe à chaque étape le sommet de plus petite distance provisoire, puis on relâche ses arêtes. Distances finales : ' + N.map((n, i) => n + ' = ' + dist[i]).join(', ') + '.' };
}, { n: 30 });

G('reseau', 'cidr', () => {
  const n = R.pick([20, 22, 24, 25, 26, 27, 28, 29]), ip = [R.pick([10, 172, 192]), R.int(0, 255), R.int(0, 255), R.int(1, 254)];
  const v = ((ip[0] << 24) | (ip[1] << 16) | (ip[2] << 8) | ip[3]) >>> 0, m = n ? (0xFFFFFFFF << (32 - n)) >>> 0 : 0;
  const dot = x => [24, 16, 8, 0].map(k => (x >>> k) & 255).join('.'), net = (v & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, h = 2 ** (32 - n) - 2;
  const alt = (k) => dot(((v & ((0xFFFFFFFF << (32 - k)) >>> 0)) >>> 0));
  return { t: 'diag', q: `Complète le schéma pour l'adresse ${ip.join('.')}/${n}.`,
    d: () => svg(460, 130, T(230, 16, ip.join('.') + ' / ' + n) + B(10, 26, 440 * n / 32, 28, n + ' bits réseau', 'a') + B(10 + 440 * n / 32, 26, 440 * (32 - n) / 32, 28, '', 'b') +
      T(10, 76, 'masque : ' + S(0), '', 'start') + T(10, 98, 'réseau : ' + S(1) + '    diffusion : ' + S(2), '', 'start') + T(10, 120, 'machines : ' + S(3), '', 'start')),
    blanks: [[dot(m), [dot((0xFFFFFFFF << (32 - n + 1)) >>> 0), dot((0xFFFFFFFF << (32 - n - 1)) >>> 0), '255.255.255.0', '255.255.0.0'].filter(x => x !== dot(m))],
      [dot(net), [...new Set([alt(n - 1), alt(n + 1), ip.join('.'), dot(bc), alt(24)])].filter(x => x !== dot(net))],
      [dot(bc), [...new Set([dot(net), dot(bc - 1), dot(bc + 1), ip.slice(0, 3).join('.') + '.255'])].filter(x => x !== dot(bc))],
      [String(h), [String(h + 2), String(h + 1), String(2 ** (32 - n - 1)), String(2 ** (33 - n))].filter(x => x !== String(h))]],
    e: `Le masque a ${n} bits à 1 : ${dot(m)}. Réseau = adresse ET masque = ${dot(net)} ; diffusion = réseau avec tous les bits machine à 1 = ${dot(bc)} ; 2^${32 - n} − 2 = ${h} machines (on retire réseau et diffusion).` };
}, { n: 40 });

G('compil', 'pile', () => {
  const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 9), op1 = R.pick(['ADD', 'MUL', 'SUB']), op2 = R.pick(['ADD', 'MUL']);
  const f = (o, x, y) => o === 'ADD' ? x + y : o === 'MUL' ? x * y : x - y;
  const prog = [['PUSH ' + a, [a]], ['PUSH ' + b, [a, b]], [op1, [f(op1, a, b)]], ['PUSH ' + c, [f(op1, a, b), c]], [op2, [f(op2, f(op1, a, b), c)]]];
  const hid = [1, 2, 3, 4];
  const sym = { ADD: '+', MUL: '×', SUB: '−' };
  let s = '';
  prog.forEach(([ins, st], i) => { const x = 10 + i * 92; s += B(x, 8, 84, 24, ins, 'a'); st.forEach((v, j) => s += B(x + 12, 140 - (j + 1) * 28, 60, 26, hid.includes(i) && j === st.length - 1 ? S(hid.indexOf(i)) : String(v), hid.includes(i) && j === st.length - 1 ? 'hl' : '')); });
  const res = prog.map(p => p[1][p[1].length - 1]);
  return { t: 'diag', q: `Complète le sommet de la pile après chaque instruction (calcul de (${a} ${sym[op1]} ${b}) ${sym[op2]} ${c}).`,
    d: () => svg(470, 150, s + Ln(5, 141, 465, 141)),
    blanks: hid.map(i => [String(res[i]), near(res[i], 4, -99, 9999)]),
    e: 'PUSH empile une constante ; une opération dépile deux valeurs (la seconde dépilée est l\'opérande gauche) et empile le résultat. Sommets successifs : ' + res.join(', ') + '.' };
}, { n: 30 });

G('archi', 'c2', () => {
  const x = R.int(-128, 127), bits = ((x + 256) % 256).toString(2).padStart(8, '0');
  const flip = s => s.split('').map(c => c === '1' ? '0' : '1').join('');
  const one = (s, k) => s.slice(0, k) + (s[k] === '1' ? '0' : '1') + s.slice(k + 1), pad = (s, l) => [...new Set([...l, one(s, 7), one(s, 6), one(s, 3), s.split('').reverse().join('')])].filter(y => y !== s).slice(0, 4);
  const lures = [...new Set([flip(bits), (Math.abs(x) % 256).toString(2).padStart(8, '0'), bits.split('').reverse().join(''), (bits[0] === '1' ? '0' : '1') + bits.slice(1)])].filter(y => y !== bits);
  const mx = x === -128 ? 127 : -x;
  const b2 = ((mx + 256) % 256).toString(2).padStart(8, '0');
  return { t: 'diag', q: 'Complète les représentations en complément à 2 sur 8 bits.',
    d: () => svg(460, 90, row(10, 10, [String(x), S(0)], 120, 30, ['m', 'hl']) + row(10, 50, [String(mx), S(1)], 120, 30, ['m', 'hl']) + T(256, 30, '← poids fort = −128', 'm', 'start')),
    blanks: [[bits, pad(bits, lures)], [b2, pad(b2, [flip(b2), (Math.abs(mx) % 256).toString(2).padStart(8, '0'), (b2[0] === '1' ? '0' : '1') + b2.slice(1)])]],
    e: `Un entier positif s'écrit en binaire ; pour un négatif, on prend x + 256. ${x} → ${bits}, ${mx} → ${b2}. Pour obtenir −x, on inverse les bits et on ajoute 1.` };
}, { n: 30 });
}
