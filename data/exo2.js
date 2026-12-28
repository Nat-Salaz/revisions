/* Exercices type examen (2/3) : réseau, système, architecture, compilation. */
AG.pool('reseau', {
  id: 'situation', k: 'exo', q: 'Quel protocole ou équipement intervient : {k} ?',
  items: [
    ['quand une machine cherche l\'adresse MAC correspondant à l\'IP de sa passerelle', 'ARP'],
    ['quand une machine qui démarre obtient automatiquement son adresse IP', 'DHCP'],
    ['quand le navigateur traduit www.exemple.fr en adresse IP', 'DNS'],
    ['quand on vérifie qu\'une machine distante répond avec ping', 'ICMP'],
    ['pour un appel vidéo où une image perdue ne doit pas être retransmise', 'UDP'],
    ['pour transférer un fichier sans perte ni désordre', 'TCP'],
    ['pour relier deux réseaux IP différents', 'Routeur'],
    ['pour relier les machines d\'un même réseau local en aiguillant selon les adresses MAC', 'Commutateur'],
    ['pour qu\'une box partage une adresse publique entre plusieurs machines privées', 'NAT'],
    ['pour envoyer un courriel vers un serveur de messagerie', 'SMTP'],
    ['pour se connecter à distance en ligne de commande de façon chiffrée', 'SSH'],
    ['pour charger une page web chiffrée', 'HTTPS'],
    ['pour calculer les routes avec Dijkstra à l\'intérieur d\'un domaine', 'OSPF'],
    ['pour échanger des vecteurs de distance limités à 15 sauts', 'RIP'],
    ['pour router entre les grands opérateurs d\'Internet', 'BGP'],
  ],
});

AG.hand('reseau', [
  { k: 'exo', q: "Quel est le masque d'un réseau /26 ?", a: '255.255.255.192', w: ['255.255.255.0', '255.255.255.224', '255.255.255.128', '255.255.192.0', '255.255.255.240'], e: '26 bits à 1 : le dernier octet vaut 11000000 = 192.', h: 'Écris les bits du dernier octet.' },
  { k: 'exo', q: "Quel préfixe correspond au masque 255.255.240.0 ?", a: '/20', w: ['/24', '/16', '/21', '/12', '/28'], e: '240 = 11110000 : 16 + 4 = 20 bits.' },
  { k: 'exo', q: "En combien de sous-réseaux /27 peut-on découper un /24 ?", a: '8', w: ['3', '4', '16', '27', '32'], e: '2^(27 − 24) = 8 sous-réseaux de 32 adresses.' },
  { k: 'exo', q: "Quel est le plus petit préfixe donnant au moins 50 machines ?", a: '/26', w: ['/25', '/27', '/24', '/28', '/50'], e: '/26 : 64 − 2 = 62 machines ; /27 : 30.' },
  { k: 'exo', q: "Quel est le plus petit préfixe donnant au moins 500 machines ?", a: '/23', w: ['/24', '/22', '/9', '/25', '/21'], e: '/23 : 512 − 2 = 510.' },
  { k: 'exo', q: "Quelle est l'adresse de diffusion de 192.168.10.0/23 ?", a: '192.168.11.255', w: ['192.168.10.255', '192.168.12.255', '192.168.11.254', '192.168.10.254', '192.168.255.255'], e: 'Le /23 couvre 192.168.10.0 à 192.168.11.255.' },
  { k: 'exo', q: "Quel préfixe agrège 10.0.0.0/24 et 10.0.1.0/24 ?", a: '10.0.0.0/23', w: ['10.0.0.0/22', '10.0.0.0/25', '10.0.0.0/16', '10.0.1.0/23', '10.0.0.0/24'], e: 'Les deux /24 consécutifs alignés forment un /23.' },
  { k: 'exo', q: "192.168.1.130/25 et 192.168.1.100/25 sont-ils dans le même réseau ?", a: 'Non : 192.168.1.128/25 et 192.168.1.0/25', w: ['Oui : 192.168.1.0/25', 'Oui : 192.168.1.128/25', 'Oui, même /24', 'On ne peut pas savoir', 'Non : 192.168.0.0/25 et 192.168.1.0/25'], e: 'Avec /25, le dernier octet se coupe à 128.' },
  { k: 'exo', q: "Un fichier de 10 Mo est envoyé à 100 Mbit/s. Quel est le temps de transmission ?", a: '0,8 s', w: ['0,1 s', '8 s', '1 s', '80 s', '0,08 s'], e: '10 × 8 = 80 Mbit ; 80 / 100 = 0,8 s.' },
  { k: 'exo', q: "En TCP slow start, la fenêtre part de 1 segment. Combien vaut-elle après 4 allers-retours sans perte (sous le seuil) ?", a: '16 segments', w: ['4 segments', '5 segments', '8 segments', '32 segments', '1 segment'], e: 'Elle double à chaque aller-retour : 1, 2, 4, 8, 16.' },
  { k: 'exo', q: "Après une perte détectée par trois acquittements dupliqués, la fenêtre de congestion vaut 20. Que devient-elle avec AIMD ?", a: '10', w: ['1', '19', '20', '40', '0'], e: 'Diminution multiplicative de moitié ; ensuite croissance additive de 1 par aller-retour.' },
  { k: 'exo', q: "Un routeur RIP reçoit de son voisin B (lien de coût 1) la distance 3 vers le réseau N. Sa table indique 5 vers N via C. Que retient-il ?", a: '4 via B', w: ['5 via C', '3 via B', '4 via C', '6 via B', '8 via B'], e: 'Bellman-Ford : min(5, 1 + 3) = 4.' },
  { k: 'exo', q: "Un paquet IP part avec un TTL de 64 et traverse 10 routeurs. Quel TTL a-t-il à l'arrivée ?", a: '54', w: ['64', '74', '53', '10', '0'], e: 'Chaque routeur décrémente le TTL de 1.' },
  { k: 'exo', q: "Combien d'adresses contient un réseau IPv6 /64 ?", a: '2^64', w: ['2^32', '64', '2^128', '2^96', '254'], e: '128 − 64 = 64 bits d\'interface.' },
  { k: 'exo', q: "Délai aller-retour 40 ms, fenêtre de 64 Ko. Quel débit maximal TCP environ ?", a: '≈ 13 Mbit/s', w: ['≈ 1,6 Mbit/s', '≈ 64 Mbit/s', '≈ 100 Mbit/s', '≈ 0,5 Mbit/s', '≈ 640 Mbit/s'], e: 'Débit ≤ fenêtre / RTT = 64 × 1 024 × 8 / 0,04 ≈ 13 Mbit/s.' },
]);

AG.pool('systeme', {
  id: 'appel', k: 'exo', q: 'Quel appel système ou quelle commande utiliser pour : {k} ?',
  items: [
    ['créer un nouveau processus copie du courant', 'fork'],
    ['remplacer le programme du processus courant', 'execvp'],
    ['attendre la fin d\'un fils précis', 'waitpid'],
    ['créer un canal de communication entre un père et son fils', 'pipe'],
    ['rediriger la sortie standard vers un descripteur de fichier', 'dup2'],
    ['ouvrir un fichier et obtenir un descripteur', 'open'],
    ['projeter un fichier en mémoire', 'mmap'],
    ['terminer le processus courant avec un code de retour', 'exit'],
    ['envoyer un signal à un processus', 'kill'],
    ['changer les droits d\'un fichier', 'chmod'],
    ['créer un lien symbolique', 'ln -s'],
    ['créer un lien physique', 'ln'],
    ['afficher le numéro d\'inode des fichiers', 'ls -i'],
    ['lister les processus en cours', 'ps'],
  ],
});

AG.hand('systeme', [
  { k: 'exo', q: "Adresses virtuelles de 32 bits, pages de 4 Kio : combien d'entrées a une table des pages à un niveau ?", a: '2^20', w: ['2^12', '2^32', '4 096', '2^10', '2^22'], e: '32 − 12 = 20 bits de numéro de page.' },
  { k: 'exo', q: "Adresses virtuelles de 32 bits, entrées de table des pages de 4 octets, pages de 4 Kio : quelle taille a la table à un niveau ?", a: '4 Mio', w: ['4 Kio', '1 Mio', '16 Mio', '4 Gio', '32 Kio'], e: '2^20 entrées × 4 octets = 4 Mio : d\'où les tables à plusieurs niveaux.' },
  { k: 'exo', q: "Avec un umask de 022, quels droits reçoit un nouveau fichier ordinaire (demandé en 666) ?", a: 'rw-r--r--', w: ['rw-rw-rw-', 'rwxr-xr-x', 'rw-------', 'r--r--r--', 'rw-rw-r--'], e: '666 ET NON 022 = 644.' },
  { k: 'exo', q: "Avec un umask de 027, quels droits reçoit un nouveau répertoire (demandé en 777) ?", a: '750', w: ['777', '755', '700', '027', '640'], e: '777 ET NON 027 = 750.' },
  { k: 'exo', q: "Un sémaphore vaut 2. Trois fils font sem_wait, puis un fil fait sem_post. Combien de fils restent bloqués ?", a: '0', w: ['1', '2', '3', 'Tous', 'Indéterminé'], e: 'Deux passent, le troisième bloque, puis sem_post le libère.' },
  { k: 'exo', q: "Un sémaphore vaut 1. Quatre fils font sem_wait sans sem_post. Combien sont bloqués ?", a: '3', w: ['0', '1', '4', '2', 'Aucun, le sémaphore devient négatif'], e: 'Un seul passe.' },
  { k: 'exo', q: "Tourniquet de quantum 2, processus A (3 unités) puis B (2 unités) arrivés à 0. À quelle date termine A ?", a: '5', w: ['3', '2', '4', '7', '6'], e: 'A 0–2, B 2–4, A 4–5.' },
  { k: 'exo', q: "Combien de processus zombies au plus après ce code si le père ne fait jamais wait et reste vivant ?\n~~~\nfor (int i = 0; i < 3; i++) if (fork() == 0) exit(0);\n~~~", a: '3', w: ['0', '1', '8', '7', '2'], e: 'Chaque fils se termine aussitôt sans être attendu.' },
  { k: 'exo', q: "Qu'affiche `echo bonjour | wc -c` ?", a: '8', w: ['7', '1', 'bonjour', '0', '2'], e: '7 lettres plus le retour à la ligne.' },
  { k: 'exo', q: "Un fichier a un compteur de liens physiques égal à 3. Après deux rm sur deux de ses noms, que vaut le compteur ?", a: '1', w: ['0', '3', '2', '5', 'Le fichier est supprimé'], e: 'Les données restent accessibles par le dernier nom.' },
  { k: 'exo', q: "Pages de 1 Kio, l'adresse virtuelle 5 000 est dans quelle page et à quel décalage ?", a: 'Page 4, décalage 904', w: ['Page 5, décalage 0', 'Page 4, décalage 1 000', 'Page 5, décalage 904', 'Page 3, décalage 904', 'Page 4, décalage 96'], e: '5 000 = 4 × 1 024 + 904.' },
  { k: 'exo', q: "Combien de tours d'attente au minimum doit faire un fil dans Peterson si l'autre fil n'est pas intéressé ?", a: '0', w: ['1', '2', 'Infini', 'Autant que de fils', 'Il doit attendre le tour suivant'], e: 'veut[autre] est faux : il entre directement.' },
]);

AG.pool('archi', {
  id: 'circuit-choix', k: 'exo', q: 'Quel composant utiliser pour : {k} ?',
  items: [
    ['choisir une entrée parmi huit selon trois bits de commande', 'Multiplexeur'],
    ['activer une seule ligne parmi seize à partir d\'un code de 4 bits', 'Décodeur'],
    ['additionner deux bits avec une retenue entrante', 'Additionneur complet'],
    ['mémoriser un bit au front d\'horloge', 'Bascule D'],
    ['compter les impulsions d\'horloge', 'Compteur'],
    ['effectuer les opérations arithmétiques et logiques', 'UAL'],
    ['mémoriser un mot de 64 bits dans le processeur', 'Registre'],
    ['traduire une adresse virtuelle en adresse physique', 'MMU'],
    ['éviter un accès à la RAM pour une donnée récemment utilisée', 'Cache'],
  ],
});

AG.hand('archi', [
  { k: 'exo', q: "Que vaut 0x2F en décimal ?", a: '47', w: ['32', '215', '45', '63', '29'], e: '2 × 16 + 15.' },
  { k: 'exo', q: "Quelle est l'écriture hexadécimale de 11010111 ?", a: 'D7', w: ['B7', 'D6', '7D', 'E7', '215'], e: '1101 = D, 0111 = 7.' },
  { k: 'exo', q: "Que vaut 01111111 + 00000001 en complément à 2 sur 8 bits ?", a: '10000000, soit −128 : dépassement', w: ['10000000, soit 128', '00000000', '11111111, soit −1', '01111111', '10000001, soit −127'], e: 'Deux positifs donnent un négatif : dépassement signé.' },
  { k: 'exo', q: "Que vaut 11111111 + 00000001 sur 8 bits en non signé ?", a: '0 avec retenue sortante', w: ['256', '255', '1', '−1', '128'], e: '255 + 1 = 256 ≡ 0 mod 256.' },
  { k: 'exo', q: "Quelle est l'écriture de −1 en complément à 2 sur 16 bits, en hexadécimal ?", a: 'FFFF', w: ['8001', '0001', 'FFFE', '7FFF', '8000'], e: 'Tous les bits à 1.' },
  { k: 'exo', q: "Quelle valeur représente 0 10000000 00000000000000000000000 en simple précision ?", a: '2', w: ['1', '0', '128', '−2', '0,5'], e: 'Exposant 128 − 127 = 1, mantisse 1,0 : 2¹.' },
  { k: 'exo', q: "Quelle valeur représente 1 01111111 10000000000000000000000 en simple précision ?", a: '−1,5', w: ['1,5', '−0,5', '−1', '−3', '0,75'], e: 'Signe −, exposant 0, mantisse 1,1₂ = 1,5.' },
  { k: 'exo', q: "Quel est l'écart entre 1 et le flottant simple précision suivant ?", a: '2^−23', w: ['2^−52', '2^−127', '10^−7', '2^−24', '2^−8'], e: '23 bits de mantisse.' },
  { k: 'exo', q: "Combien de nombres flottants normalisés positifs différents en simple précision ont l'exposant stocké 130 ?", a: '2^23', w: ['2^8', '130', '2^32', '2^24', '1'], e: 'Toutes les mantisses de 23 bits.' },
  { k: 'exo', q: "Cache direct de 4 lignes de 1 mot, adresses (en mots) accédées : 0, 4, 0, 4. Combien de défauts ?", a: '4', w: ['2', '0', '1', '3', '8'], e: '0 et 4 tombent sur la même ligne (0 mod 4) et s\'évincent mutuellement.' },
  { k: 'exo', q: "Même suite 0, 4, 0, 4 avec un cache associatif à 2 voies de 4 lignes. Combien de défauts ?", a: '2', w: ['4', '0', '1', '3', '8'], e: 'Les deux blocs tiennent dans le même ensemble.' },
  { k: 'exo', q: "Combien de demi-additionneurs pour construire un additionneur complet ?", a: '2 (plus une porte OU)', w: ['1', '3', '4', '8', 'Aucun'], e: 'Somme partielle puis ajout de la retenue ; on combine les deux retenues par OU.' },
  { k: 'exo', q: "Combien de bascules faut-il pour un compteur modulo 10 ?", a: '4', w: ['10', '3', '5', '2', '1'], e: '2³ = 8 < 10 ≤ 16 = 2⁴.' },
  { k: 'exo', q: "Une machine de Moore qui reconnaît les mots se terminant par « ab » a besoin d'au moins combien d'états ?", a: '3', w: ['2', '4', '1', '5', '6'], e: 'États : rien vu, vient de lire a, vient de lire ab (sortie 1).' },
  { k: 'exo', q: "Un processeur à 3 GHz exécute en moyenne 1,5 cycle par instruction. Combien d'instructions par seconde ?", a: '2 × 10⁹', w: ['4,5 × 10⁹', '3 × 10⁹', '1,5 × 10⁹', '10⁹', '2 × 10⁶'], e: '3 × 10⁹ / 1,5.' },
  { k: 'exo', q: "Temps d'accès : cache 1 ns, RAM 100 ns, taux de succès 95 %. Temps moyen d'accès ?", a: '6 ns', w: ['1 ns', '5 ns', '95 ns', '100 ns', '50,5 ns'], e: '1 + 0,05 × 100 = 6 ns.' },
]);

AG.pool('compil', {
  id: 'grammaire-langage', k: 'exo', q: 'Quel langage engendre la grammaire {k} ?',
  items: [
    ['S → aSb | ε', '{aⁿbⁿ | n ≥ 0}'],
    ['S → aSa | bSb | a | b | ε', 'Les palindromes sur {a, b}'],
    ['S → (S)S | ε', 'Les mots bien parenthésés'],
    ['S → aS | bS | ε', '{a, b}*'],
    ['S → aS | b', 'a*b'],
    ['S → aSbb | ε', '{aⁿb²ⁿ | n ≥ 0}'],
    ['S → aSb | ab', '{aⁿbⁿ | n ≥ 1}'],
    ['S → SS | a', 'a⁺'],
    ['S → aSc | B ; B → bBc | ε', '{aⁿbᵐcⁿ⁺ᵐ | n, m ≥ 0}'],
    ['S → AB ; A → aA | ε ; B → bB | ε', 'a*b*'],
  ],
});

AG.hand('compil', [
  { k: 'exo', q: "Combien de lexèmes compte `x1 = y + 42 * (z - 3);` ?", a: '12', w: ['10', '11', '13', '8', '20'], e: 'x1, =, y, +, 42, *, (, z, -, 3, ), ;', h: 'Compte identifiants, constantes, opérateurs et ponctuation séparément.' },
  { k: 'exo', q: "Combien de lexèmes compte `if (a<=b) return a;` ?", a: '9', w: ['8', '10', '7', '11', '12'], e: 'if, (, a, <=, b, ), return, a, ; — `<=` est un seul lexème (plus long préfixe).' },
  { k: 'exo', q: "Que vaut l'expression postfixe `3 4 + 2 *` ?", a: '14', w: ['11', '10', '24', '9', '7'], e: '(3 + 4) × 2.' },
  { k: 'exo', q: "Que vaut l'expression postfixe `5 1 2 + 4 * + 3 -` ?", a: '14', w: ['12', '17', '20', '8', '6'], e: '5 + (1 + 2) × 4 − 3.' },
  { k: 'exo', q: "Quelle est la forme postfixe de `a * (b + c) - d` ?", a: 'a b c + * d -', w: ['a b * c + d -', '- * a + b c d', 'a b c d + * -', 'a * b + c - d', 'a b + c * d -'], e: 'Parcours postfixe de l\'arbre.' },
  { k: 'exo', q: "Quelle est la forme préfixe de `(a + b) * c` ?", a: '* + a b c', w: ['+ * a b c', 'a b + c *', '* a + b c', '+ a * b c', 'a + b * c'], e: 'Parcours préfixe : opérateur puis opérandes.' },
  { k: 'exo', q: "Après élimination de la récursivité gauche de E → E + T | T, qu'obtient-on ?", a: 'E → T E′ ; E′ → + T E′ | ε', w: ['E → T + E | T', 'E → + T E | T', 'E → T E′ ; E′ → E + T | ε', 'E → E′ T ; E′ → E′ + | ε', 'E → T | T + T'], e: 'A → Aα | β devient A → βA′, A′ → αA′ | ε.' },
  { k: 'exo', q: "Pour S → aB | bA ; A → a | aS | bAA ; B → b | bS | aBB, que vaut Premiers(S) ?", a: '{a, b}', w: ['{a}', '{b}', '{a, b, ε}', '{ε}', '{S}'], e: 'Les deux règles de S commencent par a et par b.' },
  { k: 'exo', q: "Pour A → B c ; B → b | ε, que vaut Premiers(A) ?", a: '{b, c}', w: ['{b}', '{c}', '{b, ε}', '{b, c, ε}', '{ε}'], e: 'B peut s\'annuler : on ajoute Premiers(c).' },
  { k: 'exo', q: "La grammaire S → aS | a est-elle LL(1) ?", a: 'Non : les deux règles commencent par a ; il faut factoriser', w: ['Oui', 'Non, elle est ambiguë', 'Non, elle est récursive à gauche', 'Oui, car elle est régulière', 'On ne peut pas savoir'], e: 'Factorisée : S → aS′, S′ → S | ε.' },
  { k: 'exo', q: "Combien d'instructions pour machine à pile pour compiler `(1 + 2) * (3 + 4)` (push compris) ?", a: '7', w: ['4', '5', '6', '8', '11'], e: '4 push + 2 add + 1 mul.' },
  { k: 'exo', q: "Quelle hauteur maximale de pile atteint le code de `1 + (2 + (3 + 4))` ?", a: '4', w: ['2', '3', '1', '5', '7'], e: 'On empile 1, 2, 3, 4 avant le premier add. `((1 + 2) + 3) + 4` n\'utilise que 2 cases.' },
  { k: 'exo', q: "Combien d'arbres de dérivation a `a + a + a + a` pour E → E + E | a ?", a: '5', w: ['3', '4', '6', '1', '14'], e: 'Nombre de Catalan C₃ = 5.' },
  { k: 'exo', q: "Dans `int x; { float x; x = 1.5; } x = 2;`, à quelle déclaration se rapporte le dernier x ?", a: 'À int x', w: ['À float x', 'Aux deux', 'À aucune : erreur', 'Au dernier déclaré dans le fichier', 'Cela dépend de l\'exécution'], e: 'La portée de float x s\'arrête à l\'accolade fermante.' },
]);
