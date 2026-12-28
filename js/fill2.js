/* Exercices à trous, 2/3 : textes de cours à compléter. */
{
const F = window.AG.fill;
const t = (q, b, e) => ({ t: 'text', q, b, e });
const Q = 'Complète ce résumé de cours.';

F('ocaml', [
t(Q, 'En OCaml, `let f x y = x + y` a le type ⟪int -> int -> int§int * int -> int§(int -> int) -> int§int -> int⟫ : la fonction est ⟪curryfiée§récursive§polymorphe§impure⟫, donc `f 3` est une fonction qui attend encore ⟪un argument§deux arguments§aucun argument§un couple⟫.',
  'Une fonction à plusieurs arguments prend ses arguments un par un : l\'application partielle `f 3` rend `fun y -> 3 + y`.'),
t(Q, 'L\'opérateur `@` concatène deux listes en temps ⟪linéaire en la longueur de la première§constant§linéaire en la longueur de la seconde§quadratique⟫, alors que `::` ajoute en tête en temps ⟪constant§linéaire§logarithmique§quadratique⟫.',
  '`l1 @ l2` recopie les maillons de l1 et réutilise l2 tel quel.'),
t(Q, 'Un appel récursif est ⟪terminal§direct§croisé§imbriqué⟫ quand son résultat est rendu tel quel, sans calcul après. Le compilateur le transforme alors en ⟪boucle§exception§fermeture§thread⟫, ce qui évite le débordement de ⟪pile§tas§tableau§file⟫.',
  'Dans `aux (acc + 1) q` il ne reste rien à faire après l\'appel ; dans `1 + longueur q` il reste l\'addition.'),
t(Q, 'Avec `let x = 1 in let f y = x + y in let x = 10 in f 0`, on obtient ⟪1§10§11§0⟫, car OCaml a une portée ⟪lexicale§dynamique§globale§mutable⟫ : la valeur de x est figée au moment de la ⟪définition§l\'appel§compilation§l\'exécution de f⟫ de f.',
  'La seconde définition de x crée une nouvelle liaison qui masque la première, mais f garde celle qu\'elle voyait.'),
t(Q, 'Le type `\'a option` a deux constructeurs : ⟪None§Nil§Null§Empty⟫ et `Some of \'a`. Un filtrage qui oublie un constructeur déclenche un avertissement de non-⟪exhaustivité§terminaison§typage§linéarité⟫, et à l\'exécution l\'exception ⟪Match_failure§Not_found§Failure§Invalid_argument⟫ si le cas se présente.',
  'Le compilateur vérifie l\'exhaustivité des filtrages ; un cas manquant n\'est qu\'un avertissement.'),
t(Q, 'Le type de `fun f x -> f (f x)` est ⟪(\'a -> \'a) -> \'a -> \'a§(\'a -> \'b) -> \'a -> \'b§\'a -> \'a -> \'a§(\'a -> \'b) -> \'b⟫. Le résultat de f est repassé à f, donc son type de sortie doit être ⟪égal à son type d\'entrée§un booléen§une fonction§unit⟫.',
  'Comme f reçoit à la fois x et f x, l\'argument et le résultat de f ont le même type.'),
t(Q, 'Dans un champ d\'enregistrement déclaré ⟪mutable§ref§var§val⟫, on écrit avec `r.champ ⟪<-§:=§=§->⟫ v`. Pour une référence `c`, on écrit `c := v` et on lit avec ⟪!c§c.contents()§*c§&c⟫.',
  'Une référence est un enregistrement à un champ mutable `contents` : `!c` vaut `c.contents`.'),
]);

F('c', [
t(Q, 'En C, une variable locale vit dans ⟪la pile§le tas§le segment de code§un registre réservé⟫ et disparaît à la fin de ⟪son bloc§du programme§l\'appel à free§la boucle principale⟫. Une zone obtenue par malloc vit dans ⟪le tas§la pile§la mémoire de la carte graphique§le segment de code⟫ jusqu\'à l\'appel à ⟪free§return§exit§delete⟫.',
  'Rendre l\'adresse d\'une variable locale est donc une erreur : la case n\'existe plus après le retour.'),
t(Q, 'Un `uint8_t` qui vaut 255 et auquel on ajoute 1 vaut ⟪0§256§−128§255⟫ : les entiers non signés calculent modulo ⟪2⁸§2⁷§10⁸§256²⟫. Pour un `int` signé, le dépassement est un ⟪comportement indéfini§retour à 0 garanti§arrondi§avertissement de compilation seulement⟫.',
  'Les non signés « bouclent » proprement ; le dépassement des signés n\'est pas défini par la norme.'),
t(Q, 'La compilation séparée produit un fichier ⟪objet (.o)§d\'en-tête (.h)§source (.c)§exécutable⟫ par fichier source ; ⟪l\'éditeur de liens§le préprocesseur§l\'assembleur§le chargeur⟫ les réunit en un exécutable. Les fichiers `.h` contiennent les ⟪déclarations§définitions des fonctions§fichiers objets§variables locales⟫.',
  'Chaque .c est compilé seul ; il connaît les fonctions des autres par leurs prototypes déclarés dans les .h.'),
t(Q, 'Pour un pointeur `p` vers une structure, `p->x` est équivalent à ⟪(*p).x§*p.x§&p.x§p.x⟫. Un `void *` peut recevoir l\'adresse de ⟪n\'importe quel type§seulement un entier§seulement un char§rien⟫, mais doit être ⟪transtypé§libéré§initialisé à NULL§déréférencé directement⟫ avant d\'accéder aux données.',
  'Le point est prioritaire sur l\'étoile, d\'où les parenthèses dans (*p).x.'),
]);

F('python', [
t(Q, 'En Python, une ⟪liste§chaîne§un tuple§un entier⟫ est mutable alors qu\'une ⟪chaîne§liste§un dictionnaire§un ensemble⟫ ne l\'est pas. Seuls les objets ⟪immuables (hachables)§mutables§numériques§itérables⟫ peuvent servir de clés de dictionnaire.',
  'Une clé de dictionnaire doit avoir un hash stable, ce qui exclut les listes.'),
t(Q, 'Après `a = [[0] * 3] * 2` puis `a[0][0] = 1`, on obtient ⟪[[1, 0, 0], [1, 0, 0]]§[[1, 0, 0], [0, 0, 0]]§[[1, 1, 1], [0, 0, 0]]§une erreur⟫ : la multiplication copie ⟪la référence à la même liste§chaque élément en profondeur§rien du tout§seulement le premier élément⟫.',
  'Il faut écrire `[[0] * 3 for _ in range(2)]` pour avoir deux lignes distinctes.'),
t(Q, 'La tranche `t[1:4]` contient les indices ⟪1, 2 et 3§1, 2, 3 et 4§2, 3 et 4§0 à 4⟫ ; `t[::-1]` donne ⟪la liste renversée§le dernier élément§une erreur§la liste triée⟫, et une tranche crée toujours une ⟪nouvelle liste§vue partagée§référence à t§chaîne⟫.',
  'La borne de fin d\'une tranche est exclue.'),
t(Q, 'On compare à None avec ⟪is None§== None§=None§None()⟫, qui teste l\'⟪identité§égalité des valeurs§le type§la longueur⟫ des objets. L\'outil ⟪mypy§pip§pytest§black⟫ vérifie les annotations de types sans exécuter le programme.',
  'None est un objet unique : le test d\'identité est le plus sûr et le plus rapide.'),
]);

F('algo', [
t(Q, 'Pour prouver la terminaison d\'une boucle, on exhibe un ⟪variant§invariant§certificat§pivot⟫ : une quantité entière ⟪positive qui décroît strictement§constante§qui croît strictement sans borne§nulle⟫ à chaque tour. Pour la correction, on utilise un ⟪invariant§variant§oracle§test⟫ vrai avant et après chaque tour.',
  'Terminaison : variant dans un ordre bien fondé. Correction partielle : invariant + condition de sortie.'),
t(Q, 'La récurrence T(n) = 2T(n/2) + O(n) donne ⟪O(n log n)§O(n)§O(n²)§O(log n)⟫ (tri fusion) ; T(n) = T(n/2) + O(1) donne ⟪O(log n)§O(1)§O(n)§O(n log n)⟫ (dichotomie) ; T(n) = T(n − 1) + O(n) donne ⟪O(n²)§O(n)§O(n log n)§O(2ⁿ)⟫ (tri rapide dans le pire cas).',
  'Diviser en deux à coût linéaire : log n étages de coût n. Retirer un élément à coût linéaire : somme 1 + 2 + … + n.'),
t(Q, 'Le tri par ⟪insertion§fusion§tas§sélection⟫ est en O(n) sur un tableau déjà trié. Le tri ⟪fusion§rapide§par insertion§par sélection⟫ est en O(n log n) dans le pire cas mais demande un tableau auxiliaire. Le tri ⟪rapide§fusion§par tas§par insertion⟫ est en O(n²) dans le pire cas mais en O(n log n) en moyenne.',
  'Le tri par tas est aussi en O(n log n) dans le pire cas, et en place, mais pas stable.'),
t(Q, 'Dans un tas binaire stocké dans un tableau à partir de l\'indice 1, les fils du nœud i sont ⟪2i et 2i + 1§i + 1 et i + 2§2i + 1 et 2i + 2§i/2 et i/2 + 1⟫ et son père est ⟪⌊i/2⌋§2i§i − 1§⌊(i − 1)/2⌋⟫. Insérer ou extraire le maximum coûte ⟪O(log n)§O(1)§O(n)§O(n log n)⟫.',
  'Un tas est un arbre binaire presque complet, de hauteur ⌊log₂ n⌋.'),
t(Q, 'Le parcours en ⟪largeur§profondeur§infixe§postfixe⟫ utilise une file et donne les distances en nombre d\'arêtes. Le parcours en ⟪profondeur§largeur§préfixe§aléatoire⟫ utilise une pile (ou la récursivité) et sert au tri topologique. Les deux coûtent ⟪O(n + m)§O(n²)§O(m log n)§O(n·m)⟫ avec des listes d\'adjacence.',
  'Chaque sommet est traité une fois et chaque arc examiné une fois.'),
t(Q, 'Dijkstra calcule les plus courts chemins depuis une source quand les poids sont ⟪positifs§quelconques§entiers§tous égaux⟫. Floyd-Warshall calcule ⟪toutes les paires§une seule paire§l\'arbre couvrant§les composantes⟫ en ⟪O(n³)§O(n²)§O(m log n)§O(n + m)⟫. Kruskal construit un ⟪arbre couvrant de poids minimal§plus court chemin§couplage maximum§tri topologique⟫.',
  'Kruskal trie les arêtes et les ajoute si elles ne créent pas de cycle, ce que teste unir & trouver.'),
t(Q, 'Un algorithme ⟪glouton§diviser pour régner§de retour sur trace§probabiliste⟫ fait à chaque étape le choix qui semble le meilleur, sans revenir en arrière. La programmation dynamique s\'applique quand les sous-problèmes ⟪se chevauchent§sont indépendants§sont tous de taille 1§n\'existent pas⟫ ; on mémorise leurs solutions dans un ⟪tableau§arbre bicolore§tas§automate⟫.',
  'Huffman et la sélection d\'activités sont gloutons et optimaux ; le rendu de monnaie glouton ne l\'est pas pour tous les systèmes.'),
t(Q, 'Un algorithme ⟪Las Vegas§Monte Carlo§glouton§déterministe⟫ donne toujours une réponse juste mais en temps aléatoire. Un algorithme ⟪Monte Carlo§Las Vegas§exact§glouton⟫ a un temps borné mais peut se tromper avec une petite probabilité.',
  'Le tri rapide à pivot aléatoire est Las Vegas ; le test de primalité de Miller-Rabin est Monte Carlo.'),
t(Q, 'Rabin-Karp compare des ⟪empreintes (hachés)§suffixes§automates§arbres⟫ de fenêtres glissantes, recalculées en ⟪O(1)§O(m)§O(n)§O(log m)⟫ à chaque décalage. Boyer-Moore compare le motif ⟪de droite à gauche§de gauche à droite§au hasard§lettre par lettre depuis le milieu⟫ et saute plusieurs positions grâce à la table des ⟪dernières occurrences§premières occurrences§fréquences§préfixes⟫.',
  'Un hachage égal doit être vérifié lettre à lettre (collision possible).'),
]);

F('reseau', [
t(Q, 'Dans le modèle TCP/IP, IP appartient à la couche ⟪réseau§liaison§transport§application⟫, TCP et UDP à la couche ⟪transport§réseau§application§physique⟫, et Ethernet à la couche ⟪liaison§réseau§transport§session⟫. Une adresse MAC fait ⟪48§32§128§64⟫ bits.',
  'IPv4 : 32 bits, IPv6 : 128 bits, MAC : 48 bits.'),
t(Q, 'Le délai de bout en bout d\'un paquet comprend le temps de ⟪transmission§compilation§routage DNS§chiffrement⟫, égal à taille / débit, et le temps de ⟪propagation§transmission§traitement DNS§chargement⟫, égal à distance / vitesse du signal. Pour 1 Mo à 8 Mbit/s, le temps de transmission est ⟪1 s§8 s§0,125 s§1 ms⟫.',
  '1 Mo = 8 Mbit, donc 8 Mbit ÷ 8 Mbit/s = 1 s.'),
t(Q, 'Un réseau /24 compte ⟪254§256§255§24⟫ adresses de machines utilisables, car on retire l\'adresse du ⟪réseau§routeur§DNS§serveur⟫ (bits machine à 0) et celle de ⟪diffusion§passerelle§bouclage§multicast⟫ (bits machine à 1).',
  '2⁸ − 2 = 254.'),
t(Q, 'Le routage par ⟪vecteur de distance§état de liens§inondation§routage statique⟫ (RIP) échange des tables avec les voisins et utilise Bellman-Ford ; il souffre du ⟪comptage à l\'infini§problème de l\'arrêt§pire cas quadratique§sinon pendant⟫. Le routage par ⟪état de liens§vecteur de distance§diffusion§NAT⟫ (OSPF) diffuse la topologie à tous et chaque routeur lance ⟪Dijkstra§Kruskal§Floyd-Warshall§un parcours en largeur⟫.',
  'Avec l\'état de liens, chaque routeur connaît tout le graphe.'),
t(Q, 'UDP est ⟪sans connexion§avec connexion§fiable§ordonné⟫ et ne garantit pas la livraison. TCP ouvre une connexion en ⟪3§2§4§1⟫ messages, numérote les octets et les retransmet s\'ils ne sont pas ⟪acquittés§chiffrés§routés§compressés⟫. Le contrôle de ⟪congestion§flux§parité§version⟫ adapte le débit à l\'état du réseau, celui de ⟪flux§congestion§routage§nommage⟫ à la capacité du récepteur.',
  'Flux : fenêtre annoncée par le récepteur. Congestion : fenêtre de congestion côté émetteur (démarrage lent, AIMD).'),
t(Q, 'Le DNS traduit un ⟪nom de domaine§adresse MAC§numéro de port§masque⟫ en ⟪adresse IP§adresse MAC§certificat§port⟫. HTTP est un protocole de la couche ⟪application§transport§réseau§liaison⟫ ; la méthode ⟪GET§POST§PUT§HEAD⟫ passe les paramètres dans l\'URL, ⟪POST§GET§DELETE§OPTIONS⟫ dans le corps de la requête.',
  'HTTPS ajoute TLS sous HTTP.'),
]);

F('systeme', [
t(Q, 'Au démarrage, le ⟪firmware (BIOS/UEFI)§noyau§processus init§shell⟫ s\'exécute en premier, puis le ⟪chargeur d\'amorçage§processus init§shell§compilateur⟫ charge le ⟪noyau§firmware§shell§pilote réseau⟫, qui lance le premier processus, ⟪init§bash§le compilateur§le BIOS⟫ (PID 1).',
  'Chaque étape charge la suivante en mémoire puis lui passe la main.'),
t(Q, 'Un appel système fait passer le processeur du mode ⟪utilisateur§noyau§superviseur§réel⟫ au mode ⟪noyau§utilisateur§protégé de l\'utilisateur§virtuel⟫, par une ⟪interruption logicielle (trap)§boucle d\'attente§exception OCaml§fonction de bibliothèque ordinaire⟫. Une interruption matérielle est déclenchée par ⟪un périphérique§le compilateur§un processus utilisateur§le DNS⟫.',
  'Seul le noyau peut exécuter les instructions privilégiées et accéder directement au matériel.'),
t(Q, 'Un ⟪lien physique§lien symbolique§descripteur§tube⟫ est une deuxième entrée de répertoire vers le même inode, alors qu\'un ⟪lien symbolique§lien physique§inode§bloc⟫ est un petit fichier qui contient un chemin. L\'inode contient les métadonnées (droits, taille…) mais pas ⟪le nom du fichier§la taille§les droits§le propriétaire⟫.',
  'Le nom est dans le répertoire ; un fichier est supprimé quand son nombre de liens physiques tombe à 0 (et qu\'il n\'est plus ouvert).'),
t(Q, 'Les droits `rwxr-x---` s\'écrivent ⟪750§755§640§700⟫ en octal : le propriétaire peut tout faire, le ⟪groupe§reste du monde§superutilisateur§noyau⟫ peut lire et exécuter, et les ⟪autres§membres du groupe§administrateurs§processus fils⟫ n\'ont aucun droit.',
  'r = 4, w = 2, x = 1 : rwx = 7, r-x = 5, --- = 0.'),
t(Q, 'Un processus ⟪zombie§orphelin§démon§bloqué⟫ est terminé mais son père n\'a pas encore appelé wait. Un processus ⟪orphelin§zombie§bloqué§léger⟫ a perdu son père et est adopté par ⟪init§le shell§le noyau directement§son grand-père toujours⟫.',
  'Le zombie garde seulement son code de retour dans la table des processus.'),
t(Q, 'Un interblocage exige quatre conditions : exclusion mutuelle, ⟪attente circulaire§préemption§famine§attente active⟫, détention et attente, et ⟪pas de réquisition§réquisition possible§ordonnancement équitable§un seul processeur⟫. Attribuer les ressources dans ⟪un ordre global fixe§un ordre aléatoire§l\'ordre d\'arrivée§l\'ordre inverse du PID⟫ supprime l\'attente circulaire.',
  'Ce sont les conditions de Coffman ; casser l\'une d\'elles suffit.'),
t(Q, 'Un sémaphore contient un ⟪compteur§booléen seulement§pointeur§descripteur⟫. `wait` (P) le ⟪décrémente§incrémente§remet à zéro§lit seulement⟫ et bloque s\'il devient négatif ; `post` (V) l\'⟪incrémente§décrémente§annule§double⟫ et réveille un processus en attente. Un mutex est un sémaphore initialisé à ⟪1§0§n§−1⟫.',
  'Initialisé à n, un sémaphore laisse passer au plus n processus à la fois.'),
t(Q, 'Un hyperviseur de type 1 (⟪natif§hébergé§conteneur§émulé⟫) s\'exécute directement sur le matériel, un hyperviseur de type 2 (⟪hébergé§natif§paravirtualisé§matériel⟫) au-dessus d\'un système d\'exploitation. Les conteneurs partagent ⟪le noyau de l\'hôte§un hyperviseur§le firmware seulement§rien⟫. En ⟪paravirtualisation§émulation complète§virtualisation matérielle§conteneurisation⟫, le système invité est modifié pour appeler l\'hyperviseur.',
  'Les conteneurs isolent avec des espaces de noms et des cgroups, sans noyau invité.'),
]);

F('archi', [
t(Q, 'En complément à 2 sur 8 bits, on représente les entiers de ⟪−128 à 127§−127 à 127§0 à 255§−255 à 255⟫. Pour obtenir −x, on ⟪inverse tous les bits puis on ajoute 1§inverse le bit de signe§inverse tous les bits§retranche 1 puis inverse le bit de poids fort⟫. Ainsi −1 s\'écrit ⟪11111111§10000001§10000000§01111111⟫.',
  'Le bit de poids fort pèse −2⁷ = −128.'),
t(Q, 'Un flottant IEEE 754 simple précision a 1 bit de ⟪signe§parité§retenue§garde⟫, 8 bits d\'⟪exposant biaisé§mantisse§exposant en complément à 2§arrondi⟫ (biais ⟪127§128§255§1023⟫) et 23 bits de ⟪mantisse§exposant§signe§biais⟫, avec un 1 implicite devant pour les nombres normalisés.',
  'Valeur = (−1)ˢ × 1,m × 2^(e − 127).'),
t(Q, 'Un ⟪multiplexeur§décodeur§additionneur§registre⟫ choisit une entrée parmi 2ⁿ selon n bits de sélection. Un ⟪décodeur§multiplexeur§compteur§comparateur⟫ active une sortie parmi 2ⁿ. Un additionneur complet a ⟪3§2§4§1⟫ entrées et calcule la somme ⟪a ⊕ b ⊕ c§a ∧ b ∧ c§a ∨ b ∨ c§¬(a ∧ b)⟫.',
  'La retenue sortante vaut ab + c(a ⊕ b).'),
t(Q, 'Une machine de ⟪Moore§Mealy§Turing§von Neumann⟫ a des sorties qui ne dépendent que de l\'état, une machine de ⟪Mealy§Moore§Harvard§Flynn⟫ des sorties qui dépendent de l\'état et de l\'entrée. Le circuit qui retient un bit sur un front d\'horloge est une ⟪bascule D§porte XOR§multiplexeur§décodeur⟫.',
  'Les circuits séquentiels ont une mémoire (bascules), les combinatoires non.'),
t(Q, 'Le cycle de la machine de von Neumann enchaîne ⟪chargement, décodage, exécution§décodage, chargement, compilation§exécution, chargement, édition de liens§lecture, écriture, effacement⟫. Le registre ⟪compteur ordinal (PC)§accumulateur§pointeur de pile§registre d\'état⟫ contient l\'adresse de la prochaine instruction. Programme et données partagent ⟪la même mémoire§deux mémoires séparées§le cache L1 seulement§le disque⟫.',
  'L\'architecture de Harvard, elle, sépare les mémoires d\'instructions et de données.'),
t(Q, 'Le cache exploite la localité ⟪temporelle§matérielle§logique§virtuelle⟫ (une donnée utilisée sera réutilisée bientôt) et la localité ⟪spatiale§temporelle§absolue§réseau⟫ (les voisines aussi). Un cache ⟪associatif par ensembles§à correspondance directe§totalement associatif§inclusif⟫ à 4 voies place un bloc dans l\'une des 4 lignes de son ensemble.',
  'Correspondance directe = 1 voie ; totalement associatif = une seule grande voie.'),
t(Q, 'Dans la classification de Flynn, un processeur vectoriel est ⟪SIMD§MIMD§SISD§MISD⟫, un multicœur est ⟪MIMD§SIMD§SISD§MISD⟫ et un processeur séquentiel classique est ⟪SISD§SIMD§MIMD§MISD⟫.',
  'Single/Multiple Instruction, Single/Multiple Data.'),
t(Q, 'Lors d\'un appel de fonction, l\'⟪adresse de retour§valeur de retour§code de la fonction§table des pages⟫ est sauvegardée, puis un ⟪cadre d\'activation§segment de code§bloc de cache§inode⟫ est empilé pour les variables locales. La pile croît en général vers les adresses ⟪basses§hautes§aléatoires§paires⟫.',
  'Le pointeur de pile désigne le sommet ; la convention d\'appel fixe où passent les arguments.'),
]);

F('compil', [
t(Q, 'La chaîne de compilation C enchaîne le ⟪préprocesseur§lieur§chargeur§débogueur⟫, qui traite les #include et #define, le compilateur, l\'⟪assembleur§interpréteur§préprocesseur§analyseur lexical seul⟫, qui produit un fichier objet, et l\'⟪éditeur de liens§assembleur§optimiseur§chargeur⟫, qui résout les symboles entre fichiers objets.',
  'gcc -E, -S, -c puis l\'édition de liens.'),
t(Q, 'L\'analyse ⟪lexicale§syntaxique§sémantique§de flot⟫ découpe le texte en lexèmes à l\'aide d\'⟪expressions régulières§grammaires ambiguës§arbres de syntaxe§tables de symboles⟫, réalisées par des ⟪automates finis§machines de Turing§piles§tas⟫. L\'analyse ⟪syntaxique§lexicale§d\'édition§de liens⟫ construit ensuite l\'arbre à partir d\'une grammaire non contextuelle.',
  'Les identifiants, nombres et mots-clés sont des langages réguliers ; les parenthèses bien formées ne le sont pas.'),
t(Q, 'Une grammaire est ⟪ambiguë§récursive gauche§régulière§LL(1)⟫ si un mot a deux arbres de dérivation. Le « sinon pendant » vient de `if a then if b then s1 else s2` : on attache par convention le else au ⟪if le plus proche§premier if§if le plus externe§deux if à la fois⟫.',
  'On lève l\'ambiguïté par une convention ou en réécrivant la grammaire.'),
t(Q, 'Pour une analyse descendante, on élimine la récursivité ⟪gauche§droite§croisée§terminale⟫ : E → E + T | T devient E → T E\', E\' → ⟪+ T E\' | ε§E + T | ε§T + E\'§+ E | T⟫. L\'ensemble ⟪Premiers§Suivants§Terminaux§Accessibles⟫(X) contient les terminaux par lesquels peut commencer un mot dérivé de X.',
  'Une grammaire LL(1) se choisit sa règle avec un seul lexème d\'avance.'),
t(Q, 'Pour que × soit prioritaire sur +, on met × ⟪plus bas dans la grammaire (plus près des feuilles)§plus haut dans la grammaire§dans l\'analyseur lexical§dans la table des symboles⟫. Pour que − soit associatif à ⟪gauche§droite§aucun côté§les deux côtés⟫, on écrit E → E − T, si bien que 5 − 3 − 1 vaut ⟪1§3§−1§9⟫.',
  'Les opérateurs prioritaires sont réduits en premier, donc plus profonds dans l\'arbre.'),
]);

F('ia', [
t(Q, 'Entre (1, 2) et (4, 6), la distance euclidienne vaut ⟪5§7§4§25⟫, la distance de Manhattan ⟪7§5§12§3⟫. La distance de ⟪Hamming§Jaccard§Manhattan§cosinus⟫ compte les positions différentes entre deux mots de même longueur.',
  '√(3² + 4²) = 5 et |3| + |4| = 7.'),
t(Q, 'Dans une matrice de confusion, la précision vaut ⟪VP / (VP + FP)§VP / (VP + FN)§(VP + VN) / total§FP / (FP + VN)⟫ et le rappel ⟪VP / (VP + FN)§VP / (VP + FP)§VN / (VN + FP)§FN / total⟫. Un modèle excellent sur l\'entraînement et mauvais sur le test fait du ⟪surapprentissage§sous-apprentissage§clustering§élagage⟫.',
  'Précision : parmi les prédits positifs, combien le sont vraiment. Rappel : parmi les vrais positifs, combien sont trouvés.'),
t(Q, 'A* explore les nœuds par f = g + h, où g est ⟪le coût depuis le départ§l\'heuristique§la profondeur maximale§le nombre de fils⟫. Si h est ⟪admissible§positive§surestimée§aléatoire⟫ (elle ne surestime jamais le coût restant), A* trouve un chemin optimal. Avec h = 0, A* devient ⟪Dijkstra§un parcours en profondeur§glouton pur§minimax⟫.',
  'Une heuristique monotone (cohérente) est aussi admissible.'),
t(Q, 'Dans un jeu d\'accessibilité, l\'⟪attracteur§heuristique§arbre minimax§élagage⟫ du joueur 1 est l\'ensemble des positions depuis lesquelles il peut forcer l\'arrivée dans la cible. On le calcule en ajoutant les positions du joueur 1 dont ⟪un successeur§tous les successeurs§aucun successeur§le premier successeur⟫ est déjà dedans, et celles du joueur 2 dont ⟪tous les successeurs§un successeur§aucun successeur§la moitié des successeurs⟫ y sont.',
  'Les stratégies gagnantes obtenues sont sans mémoire (positionnelles).'),
t(Q, 'Les k-moyennes sont un apprentissage ⟪non supervisé§supervisé§par renforcement§génératif⟫. Elles convergent toujours, mais vers un ⟪minimum local§minimum global§maximum§point selle⟫ qui dépend de ⟪l\'initialisation des centres§l\'ordre des colonnes§la précision des flottants§la profondeur de l\'arbre⟫.',
  'On relance souvent plusieurs fois avec des centres initiaux différents.'),
]);

F('logique', [
t(Q, 'Une formule est ⟪satisfiable§valide§contradictoire§close⟫ si elle a au moins un modèle, une ⟪tautologie§antilogie§clause§formule close⟫ si toutes les valuations la rendent vraie. φ est une tautologie si et seulement si ¬φ est ⟪insatisfiable§satisfiable§une tautologie§en FNC⟫.',
  'C\'est pourquoi un solveur SAT sait aussi tester la validité.'),
t(Q, 'Les lois de De Morgan donnent ¬(a ∧ b) ≡ ⟪¬a ∨ ¬b§¬a ∧ ¬b§a ∨ b§¬a → b⟫. L\'implication a → b est équivalente à ⟪¬a ∨ b§a ∨ ¬b§¬a ∧ b§¬b → ¬a ∧ a⟫, et à sa ⟪contraposée§réciproque§négation§converse⟫ ¬b → ¬a.',
  'La réciproque b → a n\'est pas équivalente.'),
t(Q, 'Une FNC est une ⟪conjonction de clauses§disjonction de monômes§conjonction de littéraux§implication de clauses⟫, une clause étant une ⟪disjonction de littéraux§conjonction de littéraux§variable seule§formule close⟫. Le problème 2-SAT est dans ⟪P§NP-complet§indécidable§EXPTIME-complet⟫, alors que 3-SAT est ⟪NP-complet§dans P§indécidable§trivial⟫.',
  '2-SAT se ramène aux composantes fortement connexes du graphe d\'implication.'),
t(Q, 'En déduction naturelle, la règle d\'introduction de → dit : si Γ, A ⊢ B alors Γ ⊢ ⟪A → B§B → A§A ∧ B§¬A⟫. L\'élimination de → (modus ponens) : de Γ ⊢ A → B et Γ ⊢ ⟪A§B§¬A§¬B⟫, on déduit Γ ⊢ B. La ⟪correction§complétude§décidabilité§compacité⟫ du système dit que tout séquent prouvable est valide.',
  'La complétude est la réciproque : tout séquent valide est prouvable.'),
t(Q, 'Dans ∀x (P(x) → Q(x, y)), la variable x est ⟪liée§libre§constante§non typée⟫ et y est ⟪libre§liée§une constante§un prédicat⟫. Substituer x à y sans renommer provoquerait une ⟪capture de variable§skolémisation§normalisation§erreur de typage seulement⟫.',
  'On renomme d\'abord la variable liée (α-conversion) avant de substituer.'),
t(Q, 'La construction des ⟪sous-ensembles§produits§résiduels§Glushkov⟫ déterminise un automate à n états en au plus ⟪2ⁿ§n²§n!§2n⟫ états. Un automate ⟪émondé§complet§minimal§déterministe⟫ n\'a que des états accessibles et co-accessibles.',
  'L\'explosion en 2ⁿ peut réellement se produire (langage « la n-ième lettre avant la fin est un a »).'),
t(Q, 'Le théorème de ⟪Kleene§Cook§Rice§Church⟫ dit que les langages reconnus par automates finis sont exactement les langages ⟪réguliers§algébriques§décidables§locaux⟫. Pour montrer qu\'un langage n\'est **pas** régulier, on utilise le lemme ⟪de l\'étoile§de Zorn§de Kőnig§d\'Arden⟫, par exemple pour aⁿbⁿ.',
  'Les langages réguliers sont clos par union, intersection, complémentaire, concaténation et étoile.'),
t(Q, 'La construction de ⟪Thompson§Glushkov§Brzozowski§Kleene⟫ produit un automate avec transitions spontanées (ε). L\'automate de ⟪Glushkov§Thompson§Moore§Mealy⟫, obtenu par l\'algorithme de Berry-Sethi, n\'a pas d\'ε-transition et a ⟪n + 1§2n§n§2ⁿ⟫ états pour une expression à n lettres.',
  'Glushkov passe par un langage local : on linéarise l\'expression en numérotant les lettres.'),
]);

F('calc', [
t(Q, 'Un langage est ⟪décidable§semi-décidable§régulier§NP⟫ s\'il existe une machine de Turing qui s\'arrête sur toute entrée et répond correctement. Il est ⟪semi-décidable§décidable§co-décidable§fini⟫ si une machine accepte exactement ses mots, mais peut boucler sur les autres. Le problème de l\'arrêt est ⟪semi-décidable mais pas décidable§décidable§ni l\'un ni l\'autre§dans P⟫.',
  'On semi-décide l\'arrêt en simulant la machine ; si elle boucle, la simulation boucle aussi.'),
t(Q, 'Pour montrer que B est indécidable, on ⟪réduit un problème indécidable connu à B§réduit B à un problème décidable§montre que B est dans NP§donne une machine pour B⟫. Si A se réduit à B et ⟪B est décidable§A est décidable§B est indécidable§A est fini⟫, alors A est décidable.',
  'La réduction transporte la décidabilité de B vers A, donc l\'indécidabilité de A vers B.'),
t(Q, 'Un problème est dans NP si une solution peut être ⟪vérifiée en temps polynomial§trouvée en temps polynomial§vérifiée en temps exponentiel§décidée sans certificat⟫ à l\'aide d\'un ⟪certificat§oracle§automate§invariant⟫ de taille polynomiale. On a ⟪P ⊆ NP§NP ⊆ P§P = NP (démontré)§P ∩ NP = ∅⟫.',
  'La question P = NP est ouverte.'),
t(Q, 'Le théorème de ⟪Cook§Kleene§Rice§Turing⟫ établit que SAT est NP-complet. Pour montrer qu\'un problème X de NP est NP-complet, il suffit de réduire ⟪un problème NP-complet connu à X§X à SAT§X à un problème de P§X à lui-même⟫ en temps ⟪polynomial§exponentiel§linéaire obligatoirement§constant⟫.',
  'Réductions classiques : SAT → 3-SAT → stable, clique, couverture de sommets, 3-coloration…'),
t(Q, 'Une machine de Turing à k rubans se simule par une machine à un ruban avec un coût ⟪quadratique§exponentiel§constant§logarithmique⟫ en temps. Une machine ⟪universelle§non déterministe§linéaire§à pile⟫ prend en entrée le code d\'une machine et un mot, et la simule : c\'est l\'idée d\'un programme vu comme une ⟪donnée§constante§exception§interruption⟫.',
  'Les variantes (ruban bi-infini, plusieurs rubans) reconnaissent les mêmes langages.'),
t(Q, 'Pour passer d\'un problème d\'optimisation à un problème de ⟪décision§approximation§énumération§comptage⟫, on ajoute un ⟪seuil§certificat§oracle§invariant⟫ : « existe-t-il une clique de taille ⟪au moins k§exactement 0§au plus 1§infinie⟫ ? ».',
  'Le problème de décision n\'est pas plus dur que le problème d\'optimisation.'),
]);

F('bdd', [
t(Q, 'Une ⟪clé primaire§clé étrangère§vue§jointure⟫ identifie chaque ligne d\'une table de façon unique. Une ⟪clé étrangère§clé primaire§contrainte CHECK§projection⟫ référence la clé d\'une autre table. En algèbre relationnelle, la ⟪sélection σ§projection π§jointure ⋈§union ∪⟫ filtre les lignes et la ⟪projection π§sélection σ§différence −§division ÷⟫ garde certaines colonnes.',
  'SELECT … correspond à la projection, WHERE à la sélection.'),
t(Q, 'L\'ordre d\'évaluation logique d\'une requête est FROM, puis ⟪WHERE§HAVING§SELECT§ORDER BY⟫, puis GROUP BY, puis ⟪HAVING§WHERE§FROM§LIMIT⟫, puis SELECT, puis ⟪ORDER BY§WHERE§GROUP BY§FROM⟫.',
  'C\'est pourquoi un alias défini dans SELECT n\'est pas utilisable dans WHERE.'),
t(Q, 'En SQL, `NULL = NULL` vaut ⟪inconnu (NULL)§vrai§faux§une erreur⟫ : on teste l\'absence de valeur avec ⟪IS NULL§= NULL§== NULL§NULL()⟫. Les fonctions d\'agrégat comme AVG ⟪ignorent les NULL§comptent les NULL comme 0§échouent sur un NULL§remplacent NULL par la moyenne⟫.',
  'COUNT(*) compte toutes les lignes, COUNT(col) seulement celles où col n\'est pas NULL.'),
]);

F('genie', [
t(Q, 'Un test ⟪unitaire§d\'intégration§de recette§de charge⟫ vérifie une fonction isolée. Un test d\'⟪intégration§unité§acceptation seule§régression visuelle⟫ vérifie que plusieurs modules fonctionnent ensemble. Rejouer les anciens tests après une modification sert à détecter les ⟪régressions§fuites mémoire seulement§erreurs de syntaxe§conflits de fusion⟫.',
  'Une batterie de tests automatiques rend les modifications plus sûres.'),
t(Q, 'Avec git, ⟪commit§push§clone§stash⟫ enregistre un instantané dans le dépôt local, ⟪push§pull§fetch§merge⟫ envoie les commits vers le dépôt distant, et ⟪branch§tag§diff§log⟫ crée une ligne de développement parallèle.',
  'pull = fetch + merge.'),
t(Q, 'En chiffrement ⟪symétrique§asymétrique§par hachage§par signature⟫, la même clé sert à chiffrer et à déchiffrer. En chiffrement asymétrique, on chiffre avec la clé ⟪publique§privée§de session§maître⟫ du destinataire, et on signe avec sa propre clé ⟪privée§publique§de session§symétrique⟫.',
  'La signature se vérifie avec la clé publique du signataire.'),
t(Q, 'Une injection SQL vient d\'une requête construite par ⟪concaténation de texte fourni par l\'utilisateur§jointure externe§index manquant§transaction trop longue⟫. On s\'en protège avec des ⟪requêtes préparées (paramétrées)§index§vues§clés étrangères⟫. Un mot de passe se stocke ⟪haché avec un sel§en clair§chiffré en base64§dans un cookie⟫.',
  'Base64 est un encodage, pas un chiffrement.'),
]);
}
