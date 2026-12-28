/* Exercices type examen (4/4) : petits programmes à exécuter de tête, diagnostics, calculs. */

/* ---------- OCaml ---------- */
AG.pool('ocaml', {
  id: 'eval', k: 'exo', q: 'Que vaut cette expression OCaml ?\n~~~\n{k}\n~~~',
  extra: ['Erreur de typage', 'Exception Not_found'],
  items: [
    ['let f x y = x * 10 + y in\nlet g = f 4 in\ng 2', '42', 'Application partielle : g = fun y -> 4 * 10 + y.'],
    ['let rec f n = if n = 0 then 0 else n + f (n - 1) in f 6', '21', '6 + 5 + 4 + 3 + 2 + 1.'],
    ['let rec p n = if n = 0 then 1 else 2 * p (n - 1) in p 5', '32'],
    ['List.length ([1; 2] @ [3] @ [])', '3'],
    ['List.fold_left (+) 0 (List.map (fun x -> x * x) [1; 2; 3])', '14', '1 + 4 + 9.'],
    ['let x = 5 in let x = x + 1 in x * 2', '12', 'Le second x masque le premier et vaut 6.'],
    ['let c = ref 0 in\nfor i = 1 to 4 do c := !c + i done;\n!c', '10'],
    ['let c = ref 1 in\nfor i = 3 downto 1 do c := !c * i done;\n!c', '6'],
    ['let r = ref 10 in\nwhile !r > 3 do r := !r - 4 done;\n!r', '2', '10 → 6 → 2.'],
    ['match [3; 1; 4] with\n| [] -> 0\n| x :: _ :: _ -> x * 2\n| [x] -> x', '6', 'Le motif x :: _ :: _ filtre les listes d\'au moins deux éléments.'],
    ['let t = Array.make 3 7 in\nt.(1) <- 2;\nt.(0) + t.(1) + t.(2)', '16'],
    ['let a = [| 1; 2; 3 |] in\nlet b = a in\nb.(0) <- 9;\na.(0)', '9', 'b et a désignent le même tableau.'],
    ['let a = [| 1; 2; 3 |] in\nlet b = Array.copy a in\nb.(0) <- 9;\na.(0)', '1', 'Array.copy crée un nouveau tableau.'],
    ['let compose f g x = f (g x) in\ncompose (fun x -> x + 1) (fun x -> 2 * x) 5', '11', 'f (g 5) = (2 × 5) + 1.'],
    ['let rec ack m n =\n  if m = 0 then n + 1\n  else if n = 0 then ack (m - 1) 1\n  else ack (m - 1) (ack m (n - 1)) in\nack 1 2', '4', 'ack 1 n = n + 2.'],
    ['let h = Hashtbl.create 8 in\nHashtbl.add h "a" 1;\nHashtbl.replace h "a" 5;\nHashtbl.find h "a"', '5'],
    ['let s = Stack.create () in\nStack.push 1 s; Stack.push 2 s; Stack.push 3 s;\nlet x = Stack.pop s in\nx * 10 + Stack.top s', '32', 'Pile : dernier entré, premier sorti.'],
    ['let q = Queue.create () in\nQueue.push 1 q; Queue.push 2 q; Queue.push 3 q;\nlet x = Queue.pop q in\nx * 10 + Queue.peek q', '12', 'File : premier entré, premier sorti.'],
    ['let f = function\n  | Some x -> x + 1\n  | None -> 0 in\nf (Some 4) + f None', '5'],
    ['try 10 / 0 with Division_by_zero -> -1', '-1'],
    ['try List.assoc 3 [(1, 10); (2, 20)] with Not_found -> 0', '0'],
    ['let rec len acc = function [] -> acc | _ :: q -> len (acc + 1) q in\nlen 0 [5; 5; 5; 5]', '4', 'Version récursive terminale avec accumulateur.'],
    ['type t = { mutable v : int };;\nlet r = { v = 3 } in\nr.v <- r.v * r.v;\nr.v', '9'],
    ['let rec fib n = if n < 2 then n else fib (n - 1) + fib (n - 2) in fib 7', '13'],
    ['List.nth [4; 8; 15; 16] 2', '15', 'Les indices commencent à 0.'],
    ['String.length "agreg" + String.length ""', '5'],
    ['let x = 3 in\nlet f y = x * y in\nlet x = 100 in\nf 2 + x', '106', 'f utilise x = 3 (portée lexicale), puis on ajoute le x = 100 courant.'],
    ['let m = Array.make_matrix 2 3 0 in\nm.(1).(2) <- 4;\nm.(0).(2) + m.(1).(2)', '4', 'make_matrix crée des lignes indépendantes.'],
  ],
});

AG.pool('ocaml', {
  id: 'diagnostic', k: 'exo', q: 'Que se passe-t-il à l\'évaluation (ou à la compilation) de ce code ?\n~~~\n{k}\n~~~',
  items: [
    ['let x = 1 + 2.5', 'Erreur de typage', '+ attend deux int ; pour les flottants il faut +. et 2.5 doit rester float.'],
    ['let f x = if x > 0 then "positif" else 0', 'Erreur de typage', 'Les deux branches d\'un if doivent avoir le même type.'],
    ['let l = [1; "a"]', 'Erreur de typage', 'Une liste est homogène.'],
    ['List.hd []', 'Exception Failure "hd"', 'List.hd lève Failure sur la liste vide.'],
    ['let t = [| 1; 2 |] in t.(2)', 'Exception Invalid_argument (indice hors bornes)', 'Les indices valides sont 0 et 1.'],
    ['List.find (fun x -> x > 10) [1; 2; 3]', 'Exception Not_found', 'Aucun élément ne vérifie le prédicat.'],
    ['let rec f n = f (n + 1) + 1 in f 0', 'Stack_overflow (récursion non terminale infinie)', 'Chaque appel attend le résultat du suivant : la pile déborde.'],
    ['let rec f n = f (n + 1) in f 0', 'Boucle infinie sans débordement de pile', 'Appel terminal : optimisé en boucle, il ne consomme pas de pile.'],
    ['let f l = match l with\n  | x :: _ -> x', 'Avertissement : filtrage non exhaustif', 'Le cas [] n\'est pas traité ; f [] lèvera Match_failure.'],
    ['let f l = match l with\n  | _ -> 0\n  | [] -> 1', 'Avertissement : cas de filtrage inutile', 'Le motif _ capture tout ; le second cas n\'est jamais atteint.'],
    ['let x = ref 0 in x := !x + 1; !x', 'Renvoie 1', 'Séquence : on incrémente puis on lit.'],
    ['1 / 0', 'Exception Division_by_zero'],
    ['failwith "stop"', 'Exception Failure "stop"'],
    ['let x = ref 0 in x + 1', 'Erreur de typage', 'x est de type int ref : il faut !x pour lire son contenu.'],
    ['let f x = x in (f 1, f true)', 'Renvoie (1, true)', 'f est polymorphe : \'a -> \'a.'],
    ['let a = Array.make 3 0 in a.(0) <- "x"', 'Erreur de typage', 'Le tableau est de type int array.'],
    ['let rec f = function 0 -> 1 | n -> n * f (n - 1) in f (-1)', 'Stack_overflow (récursion non terminale infinie)', 'Depuis −1, on n\'atteint jamais 0.'],
    ['print_int 3; 4', 'Affiche 3 et renvoie 4', 'La séquence e1; e2 évalue e1 (de type unit) puis renvoie e2.'],
  ],
});

/* ---------- C ---------- */
AG.pool('c', {
  id: 'affiche', k: 'exo', q: 'Qu\'affiche ce programme C ?\n~~~\n{k}\n~~~',
  items: [
    ['int a = 7, b = 2;\nprintf("%d", a / b * b + a % b);', '7', '(a / b) * b + a % b = a.'],
    ['int x = 5;\nint y = x++ + 1;\nprintf("%d %d", x, y);', '6 6', 'x++ renvoie l\'ancienne valeur 5 puis incrémente x.'],
    ['int s = 0;\nfor (int i = 0; i < 5; i = i + 1)\n  if (i % 2 == 0) s += i;\nprintf("%d", s);', '6', '0 + 2 + 4.'],
    ['int t[4] = {3, 1, 4, 1};\nint m = t[0];\nfor (int i = 1; i < 4; i++) if (t[i] > m) m = t[i];\nprintf("%d", m);', '4'],
    ['unsigned char c = 250;\nc = c + 10;\nprintf("%d", c);', '4', '260 mod 256.'],
    ['double d = 7 / 2;\nprintf("%.1f", d);', '3.0', '7 / 2 est une division entière (3) avant la conversion.'],
    ['double d = 7 / 2.0;\nprintf("%.1f", d);', '3.5'],
    ['int n = 0;\nwhile (n * n < 30) n++;\nprintf("%d", n);', '6', '5² = 25 < 30, 6² = 36.'],
    ['char s[] = "agreg";\nprintf("%d", (int)strlen(s));', '5'],
    ['char s[10] = "ab";\nstrcat(s, "cd");\nprintf("%s", s);', 'abcd'],
    ['int x = 1;\nfor (int i = 0; i < 4; i++) x = x * 3;\nprintf("%d", x);', '81'],
    ['int a = 3;\nint *p = &a;\n*p = *p + 4;\nprintf("%d", a);', '7'],
    ['int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\n…\nprintf("%d", f(5));', '120'],
    ['int t[5] = {1, 2, 3};\nprintf("%d", t[3] + t[4]);', '0', 'Les éléments non initialisés d\'un tableau partiellement initialisé valent 0.'],
    ['int i = 10;\ndo { i = i - 3; } while (i > 0);\nprintf("%d", i);', '-2', '10 → 7 → 4 → 1 → −2.'],
    ['bool b = (3 > 2) && (1 == 2);\nprintf("%d", b);', '0'],
    ['int x = 17;\nprintf("%d", x >> 2);', '4', 'Décalage à droite de 2 bits : division entière par 4.'],
    ['int x = 5;\nprintf("%d", x & 3);', '1', '101 ET 011 = 001.'],
    ['int c = 0;\nfor (int i = 0; i < 3; i++)\n  for (int j = i; j < 3; j++) c++;\nprintf("%d", c);', '6', '3 + 2 + 1.'],
    ['struct p { int x; int y; };\nstruct p a = {1, 2};\nstruct p b = a;\nb.x = 9;\nprintf("%d", a.x);', '1', 'L\'affectation de structures copie les champs.'],
  ],
});

AG.pool('c', {
  id: 'bug', k: 'exo', q: 'Quel est le problème de ce code C ?\n~~~\n{k}\n~~~',
  items: [
    ['int *p = malloc(10 * sizeof(int));\np[0] = 1;\nreturn 0;', 'Fuite mémoire', 'Le bloc alloué n\'est jamais libéré.'],
    ['int *p = malloc(sizeof(int));\nfree(p);\nfree(p);', 'Double libération', 'free sur un pointeur déjà libéré : comportement indéfini.'],
    ['int *f(void) {\n  int x = 3;\n  return &x;\n}', 'Pointeur vers une variable locale disparue', 'x vit dans le cadre de f, détruit au retour.'],
    ['int t[5];\nfor (int i = 0; i <= 5; i++) t[i] = 0;', 'Accès hors des bornes du tableau', 't[5] n\'existe pas.'],
    ['int s;\nfor (int i = 0; i < 3; i++) s += i;', 'Variable non initialisée', 's a une valeur indéterminée au départ.'],
    ['int *p = NULL;\n*p = 4;', 'Déréférencement de NULL', 'Écriture à l\'adresse NULL : erreur de segmentation en pratique.'],
    ['char s[3];\nstrcpy(s, "abc");', 'Dépassement : pas de place pour le \'\\0\'', '"abc" occupe 4 octets.'],
    ['int *p = malloc(sizeof(int));\nfree(p);\n*p = 2;', 'Utilisation après libération', 'p est un pointeur pendant après free.'],
    ['int *t = malloc(n);\nfor (int i = 0; i < n; i++) t[i] = i;', 'Taille d\'allocation incorrecte (oubli de sizeof)', 'Il faut malloc(n * sizeof(int)).'],
    ['int x = INT_MAX;\nx = x + 1;', 'Dépassement d\'entier signé (comportement indéfini)', 'Seuls les non signés sont calculés modulo 2^N.'],
    ['pthread_mutex_lock(&m);\nif (x < 0) return -1;\nx--;\npthread_mutex_unlock(&m);', 'Verrou jamais relâché sur un chemin', 'Le return quitte la fonction en gardant le mutex : interblocage ensuite.'],
    ['FILE *f = fopen("data.txt", "r");\nfscanf(f, "%d", &n);', 'Retour de fopen non testé', 'fopen renvoie NULL si le fichier n\'existe pas.'],
    ['char *s = "abc";\ns[0] = \'x\';', 'Modification d\'une chaîne littérale', 'Les littéraux sont en lecture seule : comportement indéfini.'],
    ['if (x = 0) printf("nul");', 'Affectation au lieu d\'une comparaison', 'x = 0 vaut 0 : la condition est toujours fausse et x est modifié.'],
  ],
});

/* ---------- Python ---------- */
AG.pool('python', {
  id: 'affiche', k: 'exo', q: 'Qu\'affiche ce programme Python ?\n~~~\n{k}\n~~~',
  items: [
    ['t = [3, 1, 2]\nt.sort()\nprint(t[-1])', '3'],
    ['t = [1, 2, 3, 4, 5]\nprint(sum(t[1:4]))', '9', 't[1:4] = [2, 3, 4].'],
    ['t = [1, 2, 3]\nx = t.pop()\nprint(x + len(t))', '5', 'pop renvoie 3, il reste 2 éléments.'],
    ['d = {"a": 1, "b": 2}\nd["a"] += 5\nprint(sum(d.values()))', '8'],
    ['s = {1, 2, 3}\ns.add(2)\nprint(len(s))', '3', 'Un ensemble ne contient pas de doublon.'],
    ['print(len([x for x in range(10) if x % 3 == 0]))', '4', '0, 3, 6, 9.'],
    ['print(7 // 2 + 7 % 2)', '4'],
    ['print(-7 // 2)', '-4', '// arrondit vers −∞ en Python.'],
    ['print(-7 % 3)', '2', 'En Python, le reste a le signe du diviseur.'],
    ['a = [1, 2]\nb = a\na = a + [3]\nprint(len(b))', '2', 'a + [3] crée une nouvelle liste ; b garde l\'ancienne.'],
    ['def f(n):\n    return 1 if n == 0 else n * f(n - 1)\nprint(f(4))', '24'],
    ['x = 10\ndef g():\n    x = 3\n    return x\ng()\nprint(x)', '10', 'x = 3 est une variable locale de g.'],
    ['t = [[0] * 3 for _ in range(2)]\nt[0][0] = 5\nprint(t[1][0])', '0', 'La compréhension crée des lignes distinctes.'],
    ['print(len("agreg"[1:-1]))', '3', '"gre".'],
    ['class A:\n    def f(self): return 1\nclass B(A):\n    def f(self): return 2\nprint(A().f() + B().f())', '3', 'B redéfinit f : polymorphisme de sous-typage.'],
    ['try:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    x = 7\nprint(x)', '7'],
    ['t = (1, 2, 3)\na, b, c = t\nprint(c - a)', '2'],
    ['n = 0\nfor i in range(1, 4):\n    for j in range(i):\n        n += 1\nprint(n)', '6', '1 + 2 + 3.'],
    ['print(max([3, 8, 1], key=lambda x: -x))', '1', 'Le maximum de −x est atteint pour x = 1.'],
    ['print(sorted("cab")[0] == "a")', 'True'],
  ],
});

/* ---------- Algorithmique ---------- */
AG.pool('algo', {
  id: 'recurrences', k: 'exo', q: 'Quelle est la solution de la récurrence {k} ?',
  extra: ['Θ(n log² n)', 'Θ(3^n)'],
  items: [
    ['T(n) = T(n − 1) + Θ(1)', 'Θ(n)'],
    ['T(n) = T(n − 1) + Θ(n)', 'Θ(n²)', 'Σ k = n(n + 1)/2 : c\'est le tri par insertion dans le pire cas.'],
    ['T(n) = 2T(n/2) + Θ(n)', 'Θ(n log n)', 'Tri fusion.'],
    ['T(n) = T(n/2) + Θ(1)', 'Θ(log n)', 'Recherche dichotomique.'],
    ['T(n) = 2T(n/2) + Θ(1)', 'Θ(n)', 'Parcours d\'un arbre équilibré.'],
    ['T(n) = 2T(n − 1) + Θ(1)', 'Θ(2^n)', 'Tours de Hanoï.'],
    ['T(n) = T(n/2) + Θ(n)', 'Θ(n)', 'n + n/2 + n/4 + … ≤ 2n.'],
    ['T(n) = 4T(n/2) + Θ(n)', 'Θ(n²)', 'log₂ 4 = 2 > 1.'],
    ['T(n) = 3T(n/2) + Θ(n)', 'Θ(n^log₂3)', 'Karatsuba : n^1,58.'],
    ['T(n) = 7T(n/2) + Θ(n²)', 'Θ(n^log₂7)', 'Strassen : n^2,81.'],
    ['T(n) = T(n − 1) + T(n − 2) + Θ(1)', 'Θ(φ^n)', 'φ = (1 + √5)/2 : Fibonacci naïf.'],
    ['T(n) = 2T(n/2) + Θ(n log n)', 'Θ(n log² n)'],
  ],
});

AG.pool('algo', {
  id: 'trace-tri', k: 'exo', q: 'Quel tri produit cette trace (état après chaque passe de la boucle externe) ?\n~~~\n{k}\n~~~',
  items: [
    ['5 2 4 1\n2 5 4 1\n2 4 5 1\n1 2 4 5', 'Tri par insertion', 'Le préfixe est trié mais contient des éléments pas encore à leur place définitive.'],
    ['5 2 4 1\n1 2 4 5\n1 2 4 5\n1 2 4 5', 'Tri par sélection', 'Chaque passe place le minimum du suffixe en tête (5 et 1 échangés).'],
    ['5 2 4 1\n2 4 1 5\n2 1 4 5\n1 2 4 5', 'Tri à bulles', 'Chaque passe fait remonter le maximum en fin de tableau.'],
    ['5 2 4 1\n2 5 1 4\n1 2 4 5', 'Tri fusion (ascendant)', 'Fusion des paires, puis des blocs de 4.'],
    ['5 2 4 1 3\n2 1 3 5 4\n1 2 3 4 5', 'Tri rapide (pivot = dernier élément)', 'Le pivot 3 est placé, puis on trie à gauche et à droite.'],
    ['5 2 4 1\n5 2 4 1 (tas max)\n4 2 1 | 5\n2 1 | 4 5\n1 | 2 4 5', 'Tri par tas', 'On extrait le maximum du tas et on le place à la fin.'],
  ],
});

AG.hand('algo', [
  { k: 'exo', q: 'Quel est un variant de la boucle `while g <= d` d\'une recherche dichotomique ?', a: 'd − g + 1', w: ['g', 'd', 'g + d', '(g + d) / 2', 'n − g'], e: 'La taille de l\'intervalle de recherche est un entier positif qui décroît strictement à chaque tour.' },
  { k: 'exo', q: 'Quel est l\'invariant du tri par sélection après i tours ?', a: 't[0..i−1] contient les i plus petits éléments, triés, à leur place définitive', w: ['t[0..i−1] est trié mais pas forcément définitif', 't[i..n−1] est trié', 't[0..n−1] est une permutation triée', 'Le minimum est en t[i]', 't[0..i−1] contient les i premiers éléments d\'origine triés'], e: 'C\'est ce qui distingue sélection et insertion.' },
  { k: 'exo', q: 'Quel est l\'invariant du tri par insertion après i tours ?', a: 't[0..i] contient les éléments initiaux t[0..i], triés', w: ['t[0..i] contient les i + 1 plus petits éléments', 't[i..n−1] est trié', 'Le maximum est en t[n−1]', 't[0..i] est à sa place définitive', 't est trié'], e: 'Insertion : préfixe trié, mais formé des éléments initiaux du préfixe.' },
  { k: 'exo', q: 'Un tri fusion sur n = 1024 éléments : quelle est la profondeur de la récursion ?', a: '10', w: ['1024', '512', '20', '32', '11 000'], e: 'log₂ 1024 = 10 niveaux de découpage.' },
  { k: 'exo', q: 'Un algorithme en Θ(n²) traite 1 000 éléments en 1 s. Combien de temps environ pour 10 000 ?', a: '100 s', w: ['10 s', '20 s', '1 000 s', '13 s', '1 s'], e: 'Facteur 10 sur n, facteur 100 sur n².' },
  { k: 'exo', q: 'Un algorithme en Θ(n log n) traite 10⁶ éléments en 1 s. Ordre de grandeur pour 2 × 10⁶ ?', a: 'Un peu plus de 2 s', w: ['4 s', '1 s', 'Exactement 2 s', '20 s', '1,4 s'], e: '2n log(2n) = 2n (log n + 1) : facteur ≈ 2 × 21/20 ≈ 2,1.' },
]);

/* ---------- Réseau ---------- */
AG.pool('reseau', {
  id: 'calcul', k: 'exo', q: '{k}',
  items: [
    ['Combien d\'adresses IPv4 contient un bloc /22 ?', '1 024', '2^(32 − 22).'],
    ['Combien de machines au plus dans un réseau /26 ?', '62', '2⁶ − 2.'],
    ['Combien de machines au plus dans un réseau /30 (lien point à point) ?', '2', '2² − 2.'],
    ['Combien de sous-réseaux /27 dans un /24 ?', '8', '2^(27 − 24).'],
    ['Combien de bits a une adresse IPv6 ?', '128'],
    ['Combien de bits a une adresse MAC ?', '48'],
    ['Combien de temps faut-il pour émettre 1 Mo sur un lien à 8 Mbit/s ?', '1 s', '8 Mbit / 8 Mbit/s.'],
    ['Quel est le délai de propagation sur 2 000 km à 2 × 10⁸ m/s ?', '10 ms'],
    ['Combien de segments TCP échangés lors de l\'ouverture de connexion ?', '3', 'SYN, SYN-ACK, ACK.'],
    ['Combien de segments au minimum pour fermer proprement une connexion TCP (sans regroupement) ?', '4', 'FIN, ACK dans chaque sens.'],
    ['Quel est le numéro de port bien connu de HTTPS ?', '443'],
    ['Quel est le numéro de port bien connu de DNS ?', '53'],
    ['Quel est l\'en-tête IPv4 minimal (sans options) en octets ?', '20'],
    ['Quelle est la valeur « infini » du protocole RIP ?', '16', 'Distance maximale 15 sauts.'],
    ['Avec une fenêtre de 4 segments et un RTT de 100 ms, combien de segments au plus par seconde (émission instantanée) ?', '40', '4 segments par aller-retour, 10 allers-retours par seconde.'],
  ],
});

/* ---------- Système ---------- */
AG.pool('systeme', {
  id: 'trace', k: 'exo', q: 'Qu\'affiche ce programme (on suppose que tous les appels réussissent) ?\n~~~\n{k}\n~~~',
  items: [
    ['int x = 1;\nif (fork() == 0) { x = 2; exit(0); }\nwait(NULL);\nprintf("%d", x);', '1', 'Le fils modifie sa propre copie de x.'],
    ['int fd[2]; pipe(fd);\nif (fork() == 0) { write(fd[1], "ok", 2); exit(0); }\nchar b[3] = {0};\nread(fd[0], b, 2);\nprintf("%s", b);', 'ok', 'Le tube transmet les octets du fils au père.'],
    ['int x = 5;\npid_t p = fork();\nif (p == 0) x++; else { wait(NULL); x--; }\nprintf("%d ", x);', '6 4', 'Le fils affiche 6 et se termine ; le père attend puis affiche 4.'],
    ['// sortie standard : un terminal\nprintf("a");\nfork();\nprintf("b\\n");', 'abab (deux lignes « ab »)', '« a » est encore dans le tampon au moment du fork : il est dupliqué.'],
    ['// sortie standard : un terminal\nprintf("a\\n");\nfork();\nprintf("b\\n");', 'a puis b deux fois', 'Le \\n vide le tampon (sortie terminal) avant le fork.'],
    ['int *p = mmap(NULL, 4, PROT_READ | PROT_WRITE,\n               MAP_SHARED | MAP_ANONYMOUS, -1, 0);\n*p = 1;\nif (fork() == 0) { *p = 7; exit(0); }\nwait(NULL);\nprintf("%d", *p);', '7', 'Une projection partagée est visible des deux processus.'],
    ['for (int i = 0; i < 3; i++)\n  if (fork() == 0) { printf("%d", i); exit(0); }\nwhile (wait(NULL) > 0);\nprintf("F");', 'Les chiffres 0, 1, 2 dans un ordre quelconque, puis F', 'Le père attend tous ses fils avant d\'afficher F.'],
    ['int fd = open("f.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);\ndup2(fd, 1);\nprintf("x");', 'Rien à l\'écran : « x » va dans f.txt', 'dup2 redirige la sortie standard vers le fichier.'],
  ],
});

AG.hand('systeme', [
  { k: 'exo', q: 'Deux fils exécutent chacun 1 000 fois `compteur++` sur une variable partagée, sans verrou. Quelle valeur finale est possible ?', a: 'Toute valeur entre 2 et 2 000', w: ['Toujours 2 000', 'Toujours 1 000', 'Seulement 1 000 ou 2 000', '0', 'Seulement des valeurs paires'], e: 'compteur++ = lire, ajouter, écrire : des entrelacements perdent des mises à jour.' },
  { k: 'exo', q: 'Trois processus utilisent deux ressources, chacun en demandant une puis l\'autre, dans un ordre aléatoire. Comment éviter l\'interblocage le plus simplement ?', a: 'Imposer un ordre global d\'acquisition des ressources', w: ['Augmenter le quantum', 'Utiliser des sémaphores initialisés à 0', 'Faire tourner les processus en mode noyau', 'Utiliser un tube', 'Donner une priorité plus forte au premier'], e: 'Un ordre total supprime l\'attente circulaire.' },
  { k: 'exo', q: 'Dîner des philosophes à 5 : chacun prend la fourchette gauche puis la droite. Quel scénario mène à l\'interblocage ?', a: 'Les 5 prennent leur fourchette gauche en même temps', w: ['Un seul philosophe mange', 'Deux voisins mangent en même temps', 'Les philosophes pairs prennent la droite d\'abord', 'Un philosophe repose ses fourchettes', 'Il n\'y a jamais d\'interblocage'], e: 'Attente circulaire : chacun tient une fourchette et attend celle de son voisin.' },
]);

/* ---------- Architecture ---------- */
AG.pool('archi', {
  id: 'conversions', k: 'exo', q: '{k}',
  items: [
    ['Quelle est la valeur de 0x2F en décimal ?', '47'],
    ['Quelle est la valeur de 1011 0110 (non signé) en décimal ?', '182'],
    ['Quelle est la valeur de 1111 1110 en complément à 2 sur 8 bits ?', '-2'],
    ['Quelle est la valeur de 1000 0000 en complément à 2 sur 8 bits ?', '-128'],
    ['Quel est le plus grand entier signé sur 16 bits ?', '32767'],
    ['Combien vaut 2¹⁰ ?', '1024'],
    ['Quelle est la valeur de 0o17 (octal) en décimal ?', '15'],
    ['Combien vaut 0,75 en binaire à virgule ?', '0,11'],
    ['Combien vaut 0,101₂ en décimal ?', '0,625'],
    ['Combien de bits de mantisse stockés en double précision IEEE 754 ?', '52'],
    ['Quel est le biais de l\'exposant en simple précision IEEE 754 ?', '127'],
    ['Quel est le biais de l\'exposant en double précision IEEE 754 ?', '1023'],
    ['Combien de nombres distincts représente-t-on avec 12 bits ?', '4096'],
    ['Combien vaut 0xFF + 1 en décimal ?', '256'],
  ],
});

AG.hand('archi', [
  { k: 'exo', q: 'Quel est le résultat en simple précision de `(1e8 + 1) − 1e8` ?', a: '0', w: ['1', '1e8', '−1', 'NaN', 'Une erreur de dépassement'], e: '1e8 + 1 n\'est pas représentable avec 24 bits de mantisse : il est arrondi à 1e8.' },
  { k: 'exo', q: 'Un cache a un taux de succès de 95 %, un temps d\'accès de 1 ns, et la RAM répond en 100 ns. Temps moyen d\'accès ?', a: '6 ns', w: ['5 ns', '95 ns', '1 ns', '100 ns', '50,5 ns'], e: '1 + 0,05 × 100 = 6 ns (le cache est toujours consulté).' },
  { k: 'exo', q: 'On parcourt une matrice C de 1000 × 1000 entiers colonne par colonne. Pourquoi est-ce lent ?', a: 'Mauvaise localité spatiale : deux accès consécutifs sont éloignés de 1000 entiers', w: ['La matrice ne tient pas dans les registres', 'Les accès colonne sont interdits en C', 'Le TLB est désactivé', 'Les entiers sont mal alignés', 'Le compilateur ne sait pas optimiser les boucles'], e: 'C stocke les matrices ligne par ligne.' },
]);

/* ---------- Compilation ---------- */
AG.pool('compil', {
  id: 'etape', k: 'exo', q: 'Quelle étape de la compilation signale cette erreur : {k} ?',
  items: [
    ['« identificateur 3x invalide »', 'Analyse lexicale'],
    ['« caractère @ inattendu »', 'Analyse lexicale'],
    ['« parenthèse fermante manquante »', 'Analyse syntaxique'],
    ['« ; attendu avant } »', 'Analyse syntaxique'],
    ['« variable y non déclarée »', 'Analyse sémantique'],
    ['« int attendu mais string trouvé »', 'Analyse sémantique'],
    ['« référence indéfinie vers la fonction f » (définie dans aucun fichier)', 'Édition de liens'],
    ['« fichier stdio.h introuvable »', 'Préprocesseur'],
    ['« macro MAX redéfinie »', 'Préprocesseur'],
    ['« division par zéro » à l\'exécution', 'Exécution (aucune étape de compilation)'],
  ],
});

AG.hand('compil', [
  { k: 'exo', q: 'Quelle grammaire est obtenue en éliminant la récursivité gauche de `A → A a | b` ?', a: 'A → b A\' ; A\' → a A\' | ε', w: ['A → a A | b', 'A → b a A | ε', 'A → b | a', 'A → A\' b ; A\' → a A\' | ε', 'A → b A ; A → a'], e: 'A engendre b a* : on écrit b puis une suite de a.' },
  { k: 'exo', q: 'Comment factoriser à gauche `S → if E then S | if E then S else S` ?', a: 'S → if E then S S\' ; S\' → else S | ε', w: ['S → if E then S else S', 'S → S\' if E ; S\' → else | ε', 'S → if E S | then S', 'S → if E then S\' ; S\' → S | ε', 'Impossible'], e: 'On met en commun le préfixe if E then S.' },
  { k: 'exo', q: 'Quel code pour machine à pile correspond à `if x < 3 then y := 1 else y := 2` ?', a: 'push x ; push 3 ; lt ; jz L1 ; push 1 ; store y ; jmp L2 ; L1: push 2 ; store y ; L2:', w: ['push x ; push 3 ; lt ; push 1 ; store y ; push 2 ; store y', 'push 3 ; push x ; lt ; jz L1 ; push 1 ; store y ; L1: push 2 ; store y', 'push x ; push 3 ; lt ; jz L1 ; push 1 ; store y ; L1: push 2 ; store y ; L2:', 'push x ; push 3 ; jz L1 ; lt ; push 1 ; store y ; jmp L2 ; L1: push 2 ; store y ; L2:', 'push x ; push 3 ; lt ; jmp L1 ; push 1 ; store y ; L1: push 2 ; store y'], e: 'Sans le jmp L2, la branche « alors » tomberait dans la branche « sinon ».' },
]);

/* ---------- Logique et automates ---------- */
AG.pool('logique', {
  id: 'regle', k: 'exo', q: 'Quelle règle de la déduction naturelle justifie cette étape ?\n~~~\n{k}\n~~~',
  items: [
    ['Γ ⊢ A    Γ ⊢ B\n──────────────\n  Γ ⊢ A ∧ B', 'Introduction de ∧'],
    ['Γ ⊢ A ∧ B\n─────────\n  Γ ⊢ A', 'Élimination de ∧'],
    ['   Γ ⊢ A\n──────────\nΓ ⊢ A ∨ B', 'Introduction de ∨'],
    ['Γ ⊢ A ∨ B    Γ, A ⊢ C    Γ, B ⊢ C\n─────────────────────────────\n            Γ ⊢ C', 'Élimination de ∨'],
    ['Γ, A ⊢ B\n─────────\nΓ ⊢ A → B', 'Introduction de →'],
    ['Γ ⊢ A → B    Γ ⊢ A\n─────────────────\n      Γ ⊢ B', 'Élimination de → (modus ponens)'],
    ['Γ, A ⊢ ⊥\n────────\nΓ ⊢ ¬A', 'Introduction de ¬'],
    ['Γ ⊢ A    Γ ⊢ ¬A\n──────────────\n     Γ ⊢ ⊥', 'Élimination de ¬'],
    ['Γ, ¬A ⊢ ⊥\n────────\n  Γ ⊢ A', 'Raisonnement par l\'absurde'],
    ['  Γ ⊢ ⊥\n────────\n Γ ⊢ A', 'Élimination de ⊥ (ex falso)'],
    ['A ∈ Γ\n─────\nΓ ⊢ A', 'Axiome'],
    ['Γ ⊢ A    (x non libre dans Γ)\n──────────────────────\n      Γ ⊢ ∀x A', 'Introduction de ∀'],
    ['  Γ ⊢ ∀x A\n────────────\nΓ ⊢ A[x ← t]', 'Élimination de ∀'],
    ['Γ ⊢ A[x ← t]\n──────────\n Γ ⊢ ∃x A', 'Introduction de ∃'],
  ],
});

AG.pool('logique', {
  id: 'langage-automate', k: 'exo', extra: ['5', '6', '8'], q: 'Sur l\'alphabet {a, b}, combien d\'états a le plus petit AFD **complet** reconnaissant {k} ?',
  items: [
    ['les mots qui contiennent au moins un a', '2'],
    ['les mots de longueur paire', '2'],
    ['les mots dont le nombre de a est multiple de 3', '3'],
    ['les mots qui finissent par ab', '3'],
    ['les mots qui commencent par a', '3', 'Un état puits est nécessaire pour les mots qui commencent par b.'],
    ['le langage vide', '1'],
    ['tous les mots', '1'],
    ['les mots qui contiennent le facteur aa', '3'],
    ['les mots de longueur exactement 2', '4', 'Longueurs 0, 1, 2 et un puits.'],
    ['les mots qui finissent par abb', '4'],
    ['les mots où le nombre de a et le nombre de b sont pairs', '4'],
    ['le mot vide seul', '2'],
  ],
});

AG.hand('logique', [
  { k: 'exo', q: 'Pour prouver que L = {aⁿbⁿ} n\'est pas régulier avec le lemme de l\'étoile, quel mot choisir pour une constante p ?', a: 'aᵖbᵖ', w: ['ab', '(ab)ᵖ', 'aᵖ', 'bᵖaᵖ', 'a²ᵖ'], e: 'Toute décomposition xyz avec |xy| ≤ p a y = aᵏ (k ≥ 1) : xy⁰z = aᵖ⁻ᵏbᵖ ∉ L.' },
  { k: 'exo', q: 'Lequel de ces langages est régulier ?', a: '{aⁿbᵐ | n, m ≥ 0}', w: ['{aⁿbⁿ | n ≥ 0}', '{ww | w ∈ {a, b}*}', '{les palindromes sur {a, b}}', '{aⁿ | n premier}', '{aⁿ² | n ≥ 0}'], e: 'a*b* est une expression régulière.' },
  { k: 'exo', q: 'L₁ régulier et L₂ régulier. Lequel de ces langages n\'est **pas forcément** régulier ?', a: 'Aucun : ils le sont tous', w: ['L₁ ∩ L₂', 'L₁ ∪ L₂', 'le complémentaire de L₁', 'L₁ · L₂', 'L₁*'], e: 'Les réguliers sont clos par toutes ces opérations.' },
  { k: 'exo', q: 'Quelle est la négation de ∀x ∃y (P(x) → Q(y)) ?', a: '∃x ∀y (P(x) ∧ ¬Q(y))', w: ['∃x ∀y (P(x) → ¬Q(y))', '∀x ∃y (¬P(x) → ¬Q(y))', '∃x ∀y (¬P(x) ∨ Q(y))', '∃x ∃y (P(x) ∧ ¬Q(y))', '∀x ∀y ¬(P(x) → Q(y))'], e: 'On échange les quantificateurs et ¬(A → B) ≡ A ∧ ¬B.' },
  { k: 'exo', q: 'Quel est le résultat de la substitution (∀y P(x, y))[x ← y], en évitant la capture ?', a: '∀z P(y, z)', w: ['∀y P(y, y)', '∀y P(x, y)', '∀x P(y, x)', 'P(y, y)', '∀y P(y, z)'], e: 'On renomme d\'abord la variable liée y pour ne pas capturer le y substitué.' },
]);

/* ---------- Calculabilité ---------- */
AG.hand('calc', [
  { k: 'exo', q: 'Pour montrer que TOTAL = {⟨M⟩ | M s\'arrête sur toute entrée} est indécidable, on réduit l\'arrêt : à (M, w) on associe M\' qui…', a: 'ignore son entrée et simule M sur w', w: ['simule M sur son entrée', 'refuse tout', 'accepte tout', 'simule M sur w puis boucle', 'énumère les entrées de M'], e: 'M\' s\'arrête partout ssi M s\'arrête sur w.' },
  { k: 'exo', q: 'On sait que A ≤ₚ B et que A est NP-difficile. Que peut-on en déduire ?', a: 'B est NP-difficile', w: ['A est dans P', 'B est dans NP', 'B est dans P', 'A est NP-complet', 'Rien'], e: 'La réduction transporte la difficulté de A vers B.' },
  { k: 'exo', q: 'On sait que A ≤ₚ B et que B est dans P. Que peut-on en déduire ?', a: 'A est dans P', w: ['B est NP-complet', 'A est NP-difficile', 'A est indécidable', 'Rien', 'B ≤ₚ A'], e: 'On calcule la réduction puis on décide B en temps polynomial.' },
  { k: 'exo', q: 'Une machine à 2 rubans s\'exécute en temps T(n). En combien de temps une machine à 1 ruban peut-elle la simuler ?', a: 'O(T(n)²)', w: ['O(T(n))', 'O(2^T(n))', 'O(T(n) log T(n))', 'O(n · T(n)³)', 'Elle ne peut pas'], e: 'Chaque pas demande de parcourir la zone utilisée, de taille O(T(n)).' },
  { k: 'exo', q: 'On passe de « trouver un stable de taille maximale » à un problème de décision. Lequel ?', a: 'Existe-t-il un stable de taille ≥ k ?', w: ['Le graphe a-t-il un stable ?', 'Quel est le plus grand stable ?', 'Existe-t-il un stable de taille ≤ k ?', 'Le graphe est-il biparti ?', 'Combien de stables a le graphe ?'], e: 'On ajoute un seuil k ; « ≤ k » serait trivial (l\'ensemble vide).' },
]);

/* ---------- IA ---------- */
AG.hand('ia', [
  { k: 'exo', q: 'k-NN avec k = 1 : quelle est l\'erreur sur l\'ensemble d\'entraînement (sans doublons contradictoires) ?', a: '0 %', w: ['50 %', '100 %', '1/k', 'Égale à l\'erreur de test', 'Impossible à dire'], e: 'Chaque point est son propre plus proche voisin : signe typique de surapprentissage.' },
  { k: 'exo', q: 'Un modèle a 99 % d\'exactitude sur l\'entraînement et 60 % sur le test. Diagnostic ?', a: 'Surapprentissage', w: ['Sous-apprentissage', 'Biais de l\'ensemble de test', 'Modèle parfait', 'Données non normalisées', 'k trop grand'], e: 'Grand écart entre entraînement et test.' },
  { k: 'exo', q: 'Classe positive rare (1 %). Un classifieur répond toujours « négatif ». Quelle est son exactitude et son rappel ?', a: 'Exactitude 99 %, rappel 0 %', w: ['Exactitude 1 %, rappel 100 %', 'Exactitude 99 %, rappel 99 %', 'Exactitude 50 %, rappel 0 %', 'Exactitude 0 %, rappel 0 %', 'Exactitude 99 %, rappel 1 %'], e: 'L\'exactitude est trompeuse avec des classes déséquilibrées.' },
  { k: 'exo', q: 'Une heuristique h vérifie h(u) ≤ c(u, v) + h(v) pour tout arc et h(but) = 0. Que peut-on dire ?', a: 'Elle est monotone, donc admissible', w: ['Elle est admissible mais pas forcément monotone', 'Elle n\'est pas admissible', 'A* devient un parcours en largeur', 'Elle est nulle', 'Elle surestime toujours'], e: 'Monotone ⇒ admissible ; A* n\'a alors pas besoin de rouvrir les sommets fermés.' },
  { k: 'exo', q: 'Les k-moyennes sur les mêmes données donnent des partitions différentes d\'une exécution à l\'autre. Pourquoi ?', a: 'Le résultat dépend des centres initiaux (minima locaux)', w: ['L\'algorithme ne termine pas', 'La distance euclidienne n\'est pas symétrique', 'k change à chaque exécution', 'Les données sont modifiées', 'C\'est un algorithme exact'], e: 'L\'inertie décroît mais converge vers un minimum local.' },
]);

/* ---------- SQL ---------- */
AG.pool('bdd', {
  id: 'ecrire', k: 'exo', q: 'Tables Eleve(id, nom, classe) et Note(eleve, matiere, valeur). Quelle requête donne {k} ?',
  items: [
    ['le nombre d\'élèves par classe', 'SELECT classe, COUNT(*) FROM Eleve GROUP BY classe'],
    ['la moyenne de chaque élève (par nom)', 'SELECT e.nom, AVG(n.valeur) FROM Eleve e JOIN Note n ON e.id = n.eleve GROUP BY e.id, e.nom'],
    ['les classes de plus de 30 élèves', 'SELECT classe FROM Eleve GROUP BY classe HAVING COUNT(*) > 30'],
    ['les élèves sans aucune note', 'SELECT nom FROM Eleve WHERE id NOT IN (SELECT eleve FROM Note)'],
    ['la meilleure note de maths', 'SELECT MAX(valeur) FROM Note WHERE matiere = \'maths\''],
    ['les noms distincts d\'élèves ayant au moins un 20', 'SELECT DISTINCT e.nom FROM Eleve e JOIN Note n ON e.id = n.eleve WHERE n.valeur = 20'],
    ['les 3 meilleures notes, de la plus haute à la plus basse', 'SELECT valeur FROM Note ORDER BY valeur DESC LIMIT 3'],
    ['le nombre de matières différentes', 'SELECT COUNT(DISTINCT matiere) FROM Note'],
  ],
});
