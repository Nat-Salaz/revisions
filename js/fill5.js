/* Exercices interactifs, 5/6 : remise en ordre et appariements. */
{
const F = window.AG.fill;
const ord = (q, lines, e, code = true, sw) => ({ t: 'order', q, lines, e, code, sw });
const mt = (q, pairs, e, head) => ({ t: 'match', q, pairs, e, head });

/* ================= Remise en ordre ================= */
F('ocaml', [
ord('Remets dans l\'ordre les lignes de cette fonction qui calcule la somme d\'une liste avec un accumulateur.',
  ['let somme l =', '  let rec aux acc l = match l with', '    | [] -> acc', '    | x :: q -> aux (acc + x) q', '  in aux 0 l'],
  'On définit la fonction auxiliaire récursive avec son filtrage (cas de base puis cas récursif), puis on l\'appelle avec l\'accumulateur initial 0.'),
ord('Remets dans l\'ordre le tri par insertion sur les listes.',
  ['let rec inserer x l = match l with', '  | [] -> [x]', '  | y :: q -> if x <= y then x :: l else y :: inserer x q', 'let rec tri l = match l with', '  | [] -> []', '  | x :: q -> inserer x (tri q)'],
  'inserer doit être définie avant tri qui l\'utilise. On trie la queue récursivement, puis on y insère la tête à sa place.'),
ord('Remets dans l\'ordre ce programme qui lit des entiers dans un fichier jusqu\'à la fin et en fait la somme.',
  ['let somme_fichier nom =', '  let ic = open_in nom in', '  let s = ref 0 in', '  (try', '    while true do s := !s + int_of_string (input_line ic) done', '  with End_of_file -> ());', '  close_in ic;', '  !s'],
  'On ouvre le canal et on crée la référence (dans n\'importe quel ordre), on lit en boucle jusqu\'à l\'exception End_of_file, on ferme le canal puis on rend la somme.', true, [[1, 2]]),
]);
F('c', [
ord('Remets dans l\'ordre la fonction qui ajoute un élément en tête d\'une liste chaînée.',
  ['maillon *ajoute(maillon *l, int x) {', '  maillon *m = malloc(sizeof(maillon));', '  m->val = x;', '  m->suiv = l;', '  return m;', '}'],
  'On alloue d\'abord le maillon, on remplit ses champs (dans n\'importe quel ordre, les deux sont acceptés), puis on le rend comme nouvelle tête.', true, [[2, 3]]),
ord('Remets dans l\'ordre un client TCP minimal en C (sans la gestion des erreurs).',
  ['int s = socket(AF_INET, SOCK_STREAM, 0);', 'struct sockaddr_in adr = {0};', 'adr.sin_family = AF_INET; adr.sin_port = htons(80);', 'inet_pton(AF_INET, "192.0.2.1", &adr.sin_addr);', 'connect(s, (struct sockaddr *)&adr, sizeof adr);', 'write(s, "GET / HTTP/1.0\\r\\n\\r\\n", 18);', 'close(s);'],
  'socket crée la prise, on remplit l\'adresse du serveur, connect ouvre la connexion TCP (la poignée de main), puis on écrit et on ferme.'),
]);
F('python', [
ord('Remets dans l\'ordre un serveur TCP qui répond « bonjour » à chaque client.',
  ['import socket', 's = socket.socket(socket.AF_INET, socket.SOCK_STREAM)', 's.bind(("", 8000))', 's.listen()', 'while True:', '    c, adr = s.accept()', '    c.sendall(b"bonjour")', '    c.close()'],
  'Côté serveur : socket, bind, listen, puis une boucle d\'accept. Chaque accept rend une socket dédiée au client, qu\'on ferme après usage.'),
ord('Remets dans l\'ordre cette classe de file à deux piles.',
  ['class File:', '    def __init__(self):', '        self.e, self.s = [], []', '    def enfiler(self, x):', '        self.e.append(x)', '    def defiler(self):', '        if not self.s:', '            while self.e: self.s.append(self.e.pop())', '        return self.s.pop()'],
  'Le constructeur initialise les deux piles ; on ne transvase que lorsque la pile de sortie est vide.'),
]);
F('algo', [
ord('Remets dans l\'ordre les étapes de l\'algorithme de Kruskal.', ['Trier les arêtes par poids croissant.', 'Créer une classe unir & trouver par sommet.', 'Pour chaque arête (u, v) dans l\'ordre :', 'si trouver(u) ≠ trouver(v), garder l\'arête et unir(u, v) ;', 'sinon l\'ignorer (elle fermerait un cycle).', 'S\'arrêter quand n − 1 arêtes sont gardées.'],
  'Kruskal est glouton : il ajoute les arêtes de la plus légère à la plus lourde tant qu\'elles ne créent pas de cycle, ce que teste unir & trouver.', false),
ord('Remets dans l\'ordre la construction du code de Huffman.', ['Compter la fréquence de chaque symbole.', 'Mettre une feuille par symbole dans une file de priorité (par fréquence).', 'Tant qu\'il reste au moins deux arbres : extraire les deux de plus faible fréquence,', 'les réunir sous un nouveau nœud de fréquence la somme, et le remettre dans la file.', 'Lire les codes : 0 à gauche, 1 à droite, de la racine à chaque feuille.'],
  'Huffman fusionne toujours les deux arbres les moins fréquents : les symboles rares finissent profonds (codes longs), les fréquents près de la racine.', false),
ord('Remets dans l\'ordre l\'algorithme de Kosaraju (composantes fortement connexes).', ['Faire un parcours en profondeur complet de G en notant l\'ordre de fin des sommets.', 'Construire le graphe transposé Gᵀ (arcs inversés).', 'Prendre les sommets par date de fin décroissante.', 'Pour chaque sommet non vu, un parcours de Gᵀ depuis lui donne une composante.'],
  'Le premier parcours range les sommets ; le second, sur le graphe transposé et dans l\'ordre de fin décroissant, ne peut pas sortir de la composante en cours.', false),
ord('Remets dans l\'ordre le tri fusion (Python).', ['def tri_fusion(t):', '    if len(t) <= 1:', '        return t', '    m = len(t) // 2', '    g = tri_fusion(t[:m])', '    d = tri_fusion(t[m:])', '    return fusion(g, d)'],
  'Cas de base d\'abord, puis on coupe au milieu, on trie les deux moitiés récursivement (dans n\'importe quel ordre, les deux sont acceptés) et on les fusionne.', true, [[4, 5]]),
ord('Remets dans l\'ordre les étapes d\'une preuve de correction de boucle.', ['Énoncer un invariant de boucle.', 'Montrer qu\'il est vrai avant le premier tour (initialisation).', 'Montrer qu\'un tour le conserve (hérédité).', 'En déduire, avec la condition de sortie, que le résultat est juste.', 'Montrer la terminaison avec un variant.'],
  'Invariant, initialisation, conservation, conclusion à la sortie : c\'est la correction partielle. Le variant apporte la terminaison, donc la correction totale.', false),
]);
F('reseau', [
ord('Remets dans l\'ordre ce qui se passe quand on tape une adresse dans un navigateur.', ['Résolution DNS du nom de domaine en adresse IP.', 'Ouverture de la connexion TCP (SYN, SYN+ACK, ACK).', 'Négociation TLS et échange de la clé de session.', 'Envoi de la requête HTTP GET.', 'Réception de la réponse HTTP (code 200 et page).', 'Fermeture de la connexion (FIN).'],
  'Il faut l\'adresse IP avant de se connecter, la connexion TCP avant TLS, et TLS avant d\'envoyer la requête chiffrée.', false),
ord('Remets dans l\'ordre les couches traversées par une donnée envoyée, de l\'application au câble.', ['Application (HTTP)', 'Transport (TCP)', 'Réseau (IP)', 'Liaison (Ethernet)', 'Physique (signal)'],
  'Chaque couche ajoute son en-tête en descendant ; le récepteur les retire en remontant.', false),
]);
F('systeme', [
ord('Remets dans l\'ordre le démarrage d\'un ordinateur.', ['Le firmware (UEFI ou BIOS) teste et initialise le matériel.', 'Il charge et lance le chargeur d\'amorçage.', 'Le chargeur charge le noyau en mémoire et lui passe la main.', 'Le noyau initialise la mémoire, les pilotes et monte la racine.', 'Le noyau lance init (PID 1).', 'init démarre les services et les sessions utilisateur.'],
  'Chaque étape charge la suivante : firmware, chargeur, noyau, init, processus utilisateurs.', false),
ord('Remets dans l\'ordre le traitement d\'un défaut de page.', ['Le processus accède à une adresse dont la page n\'est pas en mémoire.', 'La MMU déclenche une exception (défaut de page) : passage en mode noyau.', 'Le noyau choisit un cadre libre, ou en libère un (remplacement de page).', 'Il charge la page depuis le disque dans ce cadre.', 'Il met à jour la table des pages.', 'L\'instruction fautive est réexécutée.'],
  'Le défaut de page est une exception traitée par le noyau ; une fois la page chargée et la table à jour, on réexécute l\'instruction qui avait échoué.', false),
ord('Remets dans l\'ordre ce programme C où le père attend son fils.', ['pid_t p = fork();', 'if (p == 0) {', '  printf("fils\\n");', '  exit(0);', '}', 'waitpid(p, NULL, 0);', 'printf("père : fils terminé\\n");'],
  'Le fils exécute le bloc du if puis se termine ; le père saute ce bloc et attend le fils avant d\'afficher.'),
]);
F('compil', [
ord('Remets dans l\'ordre le code pour machine à pile de l\'expression (2 + 3) × 4.', ['PUSH 2', 'PUSH 3', 'ADD', 'PUSH 4', 'MUL'],
  'On produit le code en ordre postfixe : 2 3 + 4 ×. ADD dépile 3 et 2 et empile 5 ; MUL dépile 4 et 5 et empile 20.'),
ord('Remets dans l\'ordre la compilation de `if c then a else b` vers la machine à pile.', ['<code de c>', 'JUMPZ sinon', '<code de a>', 'JUMP fin', 'LABEL sinon', '<code de b>', 'LABEL fin'],
  'On évalue la condition ; si elle est fausse on saute au code de b. Après a, on saute par-dessus b.'),
ord('Remets dans l\'ordre les étapes de la chaîne de compilation de `gcc prog.c`.', ['Préprocesseur : inclusion des #include, expansion des #define.', 'Compilation : analyse lexicale, syntaxique, sémantique, puis code assembleur.', 'Assemblage : production du fichier objet prog.o.', 'Édition de liens avec les bibliothèques : exécutable a.out.'],
  'Préprocesseur, compilateur, assembleur, éditeur de liens.', false),
]);
F('logique', [
ord('Remets dans l\'ordre la preuve qu\'un langage L n\'est pas régulier avec le lemme de l\'étoile.', ['Supposer L régulier et prendre sa constante n du lemme de l\'étoile.', 'Choisir un mot u de L de longueur au moins n (par exemple aⁿbⁿ).', 'Écrire u = xyz avec |xy| ≤ n et y non vide : y ne contient que des a.', 'Pomper : xy²z a plus de a que de b, donc n\'est pas dans L.', 'Contradiction : L n\'est pas régulier.'],
  'On ne choisit pas le découpage : il faut montrer que **tout** découpage autorisé mène à une contradiction. La contrainte |xy| ≤ n force y à n\'avoir que des a.', false),
ord('Remets dans l\'ordre la déterminisation d\'un automate par la construction des sous-ensembles.', ['Partir de l\'état {états initiaux} (avec leur ε-clôture s\'il y a des ε-transitions).', 'Pour un état X déjà créé et une lettre a, calculer l\'ensemble des états atteints depuis X par a.', 'Ajouter cet ensemble comme nouvel état s\'il n\'existe pas encore.', 'Recommencer tant qu\'il reste des transitions à calculer.', 'Déclarer finaux les ensembles qui contiennent un état final.'],
  'On ne construit que les sous-ensembles accessibles, ce qui évite souvent les 2ⁿ états du pire cas.', false),
]);
F('calc', [
ord('Remets dans l\'ordre la preuve que le problème de l\'arrêt est indécidable.', ['Supposer qu\'une machine H décide l\'arrêt : H(p, x) dit si p s\'arrête sur x.', 'Construire D qui, sur l\'entrée p, boucle si H(p, p) répond oui et s\'arrête sinon.', 'Lancer D sur son propre code : D(D).', 'D(D) s\'arrête si et seulement si H(D, D) répond non, c\'est-à-dire si D(D) ne s\'arrête pas.', 'Contradiction : H n\'existe pas.'],
  'C\'est l\'argument diagonal de Turing : D contredit H sur la diagonale (p, p).', false),
ord('Remets dans l\'ordre la preuve qu\'un problème X est NP-complet.', ['Montrer que X est dans NP : donner un certificat vérifiable en temps polynomial.', 'Choisir un problème NP-complet connu Y (par exemple 3-SAT).', 'Construire une transformation f de Y vers X, calculable en temps polynomial.', 'Montrer que y est une instance positive de Y si et seulement si f(y) l\'est pour X.', 'Conclure : X est NP-difficile et dans NP, donc NP-complet.'],
  'Le sens de la réduction compte : on réduit le problème connu (Y) vers le nouveau (X).', false),
]);
F('bdd', [
ord('Remets dans l\'ordre les clauses de cette requête SQL.', ['SELECT ville, COUNT(*) AS n', 'FROM clients', 'WHERE pays = \'France\'', 'GROUP BY ville', 'HAVING COUNT(*) > 5', 'ORDER BY n DESC', 'LIMIT 10;'],
  'L\'ordre d\'écriture est imposé : SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.'),
]);
F('ia', [
ord('Remets dans l\'ordre les étapes des k-moyennes.', ['Choisir k centres initiaux (par exemple k points au hasard).', 'Affecter chaque point au centre le plus proche.', 'Recalculer chaque centre comme la moyenne de ses points.', 'Recommencer l\'affectation tant que les groupes changent.', 'Rendre les k groupes et leurs centres.'],
  'Affectation et mise à jour alternent ; l\'inertie diminue à chaque étape, ce qui garantit l\'arrêt, sur un minimum local.', false),
ord('Remets dans l\'ordre la construction d\'un arbre de décision par ID3.', ['Si tous les exemples ont la même classe, rendre une feuille de cette classe.', 'Sinon, calculer le gain d\'information de chaque attribut.', 'Choisir l\'attribut de gain maximal comme test du nœud.', 'Partager les exemples selon la valeur de cet attribut.', 'Construire récursivement un sous-arbre pour chaque partie.'],
  'Cas de base d\'abord (nœud pur), puis choix glouton de l\'attribut qui fait le plus baisser l\'entropie.', false),
]);
F('archi', [
ord('Remets dans l\'ordre un appel de fonction au niveau assembleur.', ['L\'appelant place les arguments (registres ou pile).', 'Il exécute call : l\'adresse de retour est empilée et on saute à la fonction.', 'La fonction sauvegarde le pointeur de cadre et réserve la place de ses variables locales.', 'Elle calcule et place le résultat dans le registre de retour.', 'Elle restaure le cadre de l\'appelant et exécute ret.', 'L\'exécution reprend après le call.'],
  'Le prologue et l\'épilogue de la fonction encadrent son corps ; call et ret gèrent l\'adresse de retour.', false),
]);
F('genie', [
ord('Remets dans l\'ordre un cycle de travail avec git.', ['git pull', 'modifier les fichiers', 'git add fichiers', 'git commit -m "message"', 'git push'],
  'On récupère d\'abord le travail des autres, on modifie, on prépare (add), on enregistre localement (commit), puis on envoie (push).'),
]);

/* ================= Appariements ================= */
F('algo', [
mt('Associe chaque algorithme à sa complexité dans le pire cas.', [['tri fusion', 'O(n log n)'], ['tri par insertion', 'O(n²)'], ['recherche dichotomique', 'O(log n)'], ['parcours en largeur (listes d\'adjacence)', 'O(n + m)'], ['Floyd-Warshall', 'O(n³)'], ['insertion dans un tas', 'O(log n)'], ['tri rapide', 'O(n²)'], ['recherche dans une liste chaînée', 'O(n)']],
  'Attention au tri rapide : O(n log n) en moyenne, mais O(n²) dans le pire cas (pivot toujours extrême).'),
mt('Associe chaque algorithme à sa méthode de conception.', [['tri fusion', 'diviser pour régner'], ['Huffman', 'glouton'], ['plus longue sous-suite commune', 'programmation dynamique'], ['problème des n reines', 'retour sur trace'], ['Kruskal', 'glouton'], ['distance de Levenshtein', 'programmation dynamique'], ['points les plus proches', 'diviser pour régner'], ['tri rapide à pivot aléatoire', 'Las Vegas']],
  'Glouton : un choix local définitif. Programmation dynamique : sous-problèmes qui se chevauchent, mémorisés. Retour sur trace : exploration avec abandon des branches impossibles.'),
mt('Associe chaque structure à l\'opération qu\'elle fait en temps constant (ou constant amorti).', [['pile', 'retirer le dernier élément ajouté'], ['file', 'retirer le premier élément ajouté'], ['table de hachage', 'chercher une clé (en moyenne)'], ['tas binaire', 'lire le maximum'], ['tableau', 'accéder à la case i'], ['liste chaînée', 'ajouter en tête']],
  'Chaque structure est choisie pour l\'opération qu\'elle rend rapide.'),
]);
F('reseau', [
mt('Associe chaque protocole à sa couche.', [['HTTP', 'application'], ['TCP', 'transport'], ['IP', 'réseau'], ['Ethernet', 'liaison'], ['DNS', 'application'], ['UDP', 'transport'], ['ARP', 'entre liaison et réseau'], ['OSPF', 'réseau (routage)']],
  'ARP traduit une adresse IP en adresse MAC sur le réseau local ; OSPF est un protocole de routage par état de liens.'),
mt('Associe chaque service à son port habituel.', [['HTTP', '80'], ['HTTPS', '443'], ['DNS', '53'], ['SSH', '22'], ['SMTP', '25'], ['FTP (commande)', '21']],
  'Les ports inférieurs à 1024 sont les ports « bien connus » des services standard.'),
mt('Associe chaque notion à sa définition.', [['débit', 'quantité de données transmise par seconde'], ['délai de propagation', 'distance divisée par la vitesse du signal'], ['délai de transmission', 'taille du paquet divisée par le débit'], ['taux de perte', 'proportion de paquets qui n\'arrivent pas'], ['gigue', 'variation du délai d\'un paquet à l\'autre']],
  'Le délai total d\'un lien est la somme des délais de transmission, de propagation, de traitement et d\'attente.'),
]);
F('systeme', [
mt('Associe chaque appel système à son rôle.', [['fork', 'dupliquer le processus courant'], ['exec', 'remplacer le programme du processus'], ['wait', 'attendre la fin d\'un fils'], ['pipe', 'créer un tube'], ['dup2', 'rediriger un descripteur'], ['open', 'obtenir un descripteur de fichier'], ['mmap', 'projeter un fichier en mémoire']],
  'Le shell combine fork, exec, pipe, dup2 et wait pour lancer `ls | wc`.'),
mt('Associe chaque problème de synchronisation à sa description.', [['interblocage', 'chacun attend une ressource tenue par un autre'], ['famine', 'un processus attend indéfiniment alors que d\'autres avancent'], ['condition de course', 'le résultat dépend de l\'entrelacement des exécutions'], ['section critique', 'code qui accède à une ressource partagée'], ['attente active', 'boucler en testant une condition au lieu de dormir']],
  'Un mutex protège une section critique et évite les conditions de course ; un mauvais ordre de prise des verrous peut créer un interblocage.'),
]);
F('ocaml', [
mt('Associe chaque fonction à son type.', [['List.map', '(\'a -> \'b) -> \'a list -> \'b list'], ['List.filter', '(\'a -> bool) -> \'a list -> \'a list'], ['List.fold_left', '(\'a -> \'b -> \'a) -> \'a -> \'b list -> \'a'], ['List.length', '\'a list -> int'], ['List.mem', '\'a -> \'a list -> bool'], ['List.iter', '(\'a -> unit) -> \'a list -> unit'], ['List.rev', '\'a list -> \'a list'], ['fst', '\'a * \'b -> \'a']],
  'Le type dit tout : filter garde le type des éléments, map peut le changer, fold_left fait circuler un accumulateur de type \'a.'),
mt('Associe chaque exception à sa cause habituelle.', [['Not_found', 'List.assoc ou Hashtbl.find sur une clé absente'], ['Division_by_zero', 'x / 0 sur des entiers'], ['Invalid_argument', 't.(i) avec un indice hors du tableau'], ['Failure', 'appel à failwith ou List.hd []'], ['End_of_file', 'input_line à la fin d\'un fichier'], ['Match_failure', 'filtrage non exhaustif qui rencontre un cas oublié']],
  'Hashtbl.find et List.assoc lèvent Not_found ; failwith "msg" lève Failure "msg".'),
]);
F('c', [
mt('Associe chaque fonction C à son rôle.', [['malloc', 'réserver une zone dans le tas'], ['free', 'libérer une zone du tas'], ['strlen', 'longueur d\'une chaîne sans le \'\\0\''], ['strcpy', 'copier une chaîne'], ['atoi', 'convertir une chaîne en entier'], ['fopen', 'ouvrir un fichier'], ['pthread_join', 'attendre la fin d\'un fil'], ['sem_wait', 'décrémenter un sémaphore, en bloquant s\'il vaut 0']],
  'La bibliothèque standard C est petite : il faut connaître ces fonctions et leur gestion de la mémoire.'),
]);
F('python', [
mt('Associe chaque expression Python à sa valeur.', [['[1, 2, 3][::-1]', '[3, 2, 1]'], ['[1, 2, 3][1:]', '[2, 3]'], ['len({1, 1, 2})', '2'], ['7 // 2', '3'], ['7 / 2', '3.5'], ['2 ** 10', '1024'], ['"ab" * 2', '\'abab\''], ['[x * x for x in range(3)]', '[0, 1, 4]']],
  '`//` est la division entière, `/` rend toujours un flottant ; un ensemble supprime les doublons.'),
]);
F('archi', [
mt('Associe chaque circuit à sa fonction.', [['multiplexeur', 'choisir une entrée parmi plusieurs'], ['décodeur', 'activer une sortie parmi 2ⁿ'], ['additionneur complet', 'additionner deux bits et une retenue'], ['bascule D', 'mémoriser un bit au front d\'horloge'], ['registre', 'mémoriser un mot de plusieurs bits'], ['UAL', 'faire les opérations arithmétiques et logiques'], ['compteur', 'incrémenter une valeur à chaque front d\'horloge']],
  'Multiplexeur, décodeur, additionneur et UAL sont combinatoires ; bascule, registre et compteur sont séquentiels.'),
mt('Associe chaque nombre à son écriture en complément à 2 sur 8 bits.', [['−1', '11111111'], ['−128', '10000000'], ['127', '01111111'], ['−2', '11111110'], ['1', '00000001'], ['−127', '10000001'], ['64', '01000000'], ['−64', '11000000']],
  'Pour −x : on inverse les bits de x et on ajoute 1. Le bit de poids fort vaut −128.'),
]);
F('compil', [
mt('Associe chaque phase de compilation à ce qu\'elle produit.', [['analyse lexicale', 'une suite de lexèmes'], ['analyse syntaxique', 'un arbre de syntaxe'], ['analyse sémantique', 'un arbre annoté par les types'], ['génération de code', 'du code assembleur ou pour machine à pile'], ['édition de liens', 'un exécutable']],
  'Chaque phase transforme la représentation du programme pour la suivante.'),
]);
F('logique', [
mt('Associe chaque formule à une formule équivalente.', [['¬(a ∧ b)', '¬a ∨ ¬b'], ['¬(a ∨ b)', '¬a ∧ ¬b'], ['a → b', '¬a ∨ b'], ['¬¬a', 'a'], ['a ∧ (b ∨ c)', '(a ∧ b) ∨ (a ∧ c)'], ['a ↔ b', '(a → b) ∧ (b → a)'], ['¬(a → b)', 'a ∧ ¬b']],
  'De Morgan, définition de l\'implication, double négation et distributivité.'),
mt('Associe chaque construction sur les automates à son résultat.', [['construction des sous-ensembles', 'un automate déterministe'], ['construction de Thompson', 'un automate avec ε-transitions'], ['algorithme de Berry-Sethi', 'l\'automate de Glushkov, sans ε-transition'], ['élimination d\'états', 'une expression régulière'], ['automate produit', 'l\'intersection de deux langages'], ['échange des états finaux et non finaux (AFD complet)', 'le complémentaire du langage']],
  'Ces constructions démontrent le théorème de Kleene et les propriétés de clôture des langages réguliers.'),
]);
F('calc', [
mt('Associe chaque problème à sa classe (en supposant P ≠ NP).', [['2-SAT', 'P'], ['3-SAT', 'NP-complet'], ['problème de l\'arrêt', 'indécidable'], ['plus court chemin', 'P'], ['clique de taille k', 'NP-complet'], ['3-coloration', 'NP-complet'], ['tri d\'un tableau', 'P'], ['équivalence de deux programmes', 'indécidable']],
  'L\'équivalence de programmes est indécidable par le théorème de Rice.'),
]);
F('ia', [
mt('Associe chaque notion d\'apprentissage à sa définition.', [['précision', 'VP / (VP + FP)'], ['rappel', 'VP / (VP + FN)'], ['surapprentissage', 'bon sur l\'entraînement, mauvais sur le test'], ['k plus proches voisins', 'vote des k exemples les plus proches'], ['k-moyennes', 'regroupement non supervisé autour de k centres'], ['entropie', '−Σ p log₂ p']],
  'Précision et rappel se lisent dans la matrice de confusion.'),
mt('Associe chaque distance ou similarité à sa formule.', [['euclidienne', '√Σ (xᵢ − yᵢ)²'], ['Manhattan', 'Σ |xᵢ − yᵢ|'], ['Hamming', 'nombre de positions différentes'], ['cosinus', 'x·y / (‖x‖ ‖y‖)'], ['Jaccard', '|A ∩ B| / |A ∪ B|']],
  'Cosinus et Jaccard sont des similarités (1 = identiques) ; les autres sont des distances (0 = identiques).'),
]);
F('bdd', [
mt('Associe chaque clause SQL à son rôle.', [['WHERE', 'filtrer les lignes'], ['GROUP BY', 'former des groupes'], ['HAVING', 'filtrer les groupes'], ['ORDER BY', 'trier le résultat'], ['JOIN … ON', 'combiner deux tables'], ['DISTINCT', 'supprimer les doublons'], ['LIMIT', 'garder les premières lignes']],
  'WHERE filtre avant le regroupement, HAVING après.'),
]);
F('genie', [
mt('Associe chaque commande git à son effet.', [['git clone', 'copier un dépôt distant'], ['git add', 'préparer des modifications pour le prochain commit'], ['git commit', 'enregistrer un instantané local'], ['git push', 'envoyer ses commits au dépôt distant'], ['git pull', 'récupérer et fusionner les commits distants'], ['git branch', 'créer ou lister des branches'], ['git log', 'afficher l\'historique']],
  'commit est local ; seul push publie les commits.'),
]);
}
