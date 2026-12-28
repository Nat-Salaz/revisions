/* Exercices interactifs, 6/6 : trouver le bug et réponses courtes à taper. */
{
const AG = window.AG, F = AG.fill, G = AG.fillGen, R = AG.R;
const bug = (q, b, e) => ({ t: 'bug', q: q || 'Une ligne de ce code est fausse. Touche-la.', b, e });
const sh = (q, acc, e, o = {}) => ({ t: 'short', q, acc: [].concat(acc), e, ph: o.ph, num: o.num });

/* ================= Trouver le bug ================= */
F('ocaml', [
bug('Cette fonction doit calculer la longueur d\'une liste. Touche la ligne fausse.', `⟪let longueur l =§let rec longueur l =⟫
  match l with
  | [] -> 0
  | _ :: q -> 1 + longueur q`, 'Une fonction qui s\'appelle elle-même doit être déclarée avec `let rec`, sinon `longueur` désigne une fonction précédente ou n\'existe pas.'),
bug('Cette fonction doit renverser une liste en temps linéaire. Touche la ligne fausse.', `let rev l =
  let rec aux acc l = match l with
    | [] -> acc
    | x :: q -> aux ⟪(acc @ x)§(x :: acc)⟫ q
  in aux [] l`, '`@` concatène deux listes : `acc @ x` ne type même pas (x n\'est pas une liste). Il faut empiler x sur l\'accumulateur avec `x :: acc`.'),
bug('Cette fonction doit rendre le maximum d\'une liste non vide. Touche la ligne fausse.', `let rec maxi l = match l with
  | [] -> failwith "vide"
  | ⟪[x] -> 0§[x] -> x⟫
  | x :: q -> max x (maxi q)`, 'Le maximum d\'une liste à un élément est cet élément, pas 0 : avec 0, une liste de nombres négatifs donnerait un résultat faux.'),
bug('Ce code doit créer une matrice 3 × 3 de zéros et modifier une seule case. Touche la ligne fausse.', `let m = ⟪Array.make 3 (Array.make 3 0)§Array.make_matrix 3 3 0⟫ in
m.(0).(0) <- 1;
m`, '`Array.make 3 (Array.make 3 0)` place la **même** ligne dans les trois cases : modifier m.(0).(0) modifie aussi m.(1).(0) et m.(2).(0). Il faut `Array.make_matrix`.'),
bug('Ce compteur doit valoir 10 à la fin. Touche la ligne fausse.', `let c = ref 0 in
for i = 1 to 10 do
  ⟪c := c + 1§c := !c + 1⟫
done;
!c`, 'c est une référence : on lit son contenu avec `!c`. `c + 1` est mal typé (int ref + int).'),
bug('Cette fonction doit chercher x dans un ABR. Touche la ligne fausse.', `let rec mem x a = match a with
  | V -> false
  | N (g, y, d) ->
    if x = y then true
    else if x < y then mem x ⟪d§g⟫
    else mem x d`, 'Si x est plus petit que la racine, il ne peut être que dans le sous-arbre **gauche**.'),
bug('Cette fonction doit être récursive terminale. Touche la ligne qui l\'en empêche.', `let somme l =
  let rec aux acc l = match l with
    | [] -> acc
    | x :: q -> ⟪x + aux acc q§aux (acc + x) q⟫
  in aux 0 l`, 'Dans `x + aux acc q`, il reste une addition à faire après l\'appel : il n\'est pas terminal. Il faut passer x dans l\'accumulateur.'),
]);
F('c', [
bug('Ce code doit copier une chaîne dans une zone allouée. Touche la ligne fausse.', `char *copie(const char *s) {
  char *c = malloc(⟪strlen(s)§strlen(s) + 1⟫);
  strcpy(c, s);
  return c;
}`, 'Il faut une case de plus pour le caractère nul final \'\\0\' que strcpy recopie aussi : `strlen(s) + 1`.'),
bug('Cette fonction doit rendre un tableau de n entiers. Touche la ligne fausse.', `int *cree(int n) {
  ⟪int t[n];§int *t = malloc(n * sizeof(int));⟫
  for (int i = 0; i < n; i++) t[i] = i;
  return t;
}`, 'Un tableau local vit dans la pile et disparaît au retour de la fonction : rendre son adresse donne un pointeur invalide. Il faut l\'allouer dans le tas.'),
bug('Cette boucle doit afficher les n cases du tableau. Touche la ligne fausse.', `void affiche(int *t, int n) {
  for (int i = 0; ⟪i <= n§i < n⟫; i++)
    printf("%d\\n", t[i]);
}`, 'Les indices vont de 0 à n − 1 : avec `i <= n`, on lit t[n], hors du tableau (comportement indéfini).'),
bug('Cette fonction doit échanger deux entiers. Touche la ligne fausse.', `void echange(int *a, int *b) {
  int tmp = *a;
  ⟪a = b;§*a = *b;⟫
  *b = tmp;
}`, '`a = b` modifie la copie locale du pointeur, pas l\'entier pointé. Il faut écrire à travers le pointeur : `*a = *b`.'),
bug('Ce code doit libérer toute une liste chaînée. Touche la ligne fausse.', `while (l != NULL) {
  free(l);
  ⟪l = l->suiv;§l = suivant;⟫
}`, 'Après `free(l)`, lire `l->suiv` est interdit (la mémoire est rendue). Il faut lire le suivant **avant** de libérer : `maillon *suivant = l->suiv; free(l); l = suivant;`.'),
bug('Ce code doit lire un entier au clavier. Touche la ligne fausse.', `int x;
⟪scanf("%d", x);§scanf("%d", &x);⟫
printf("%d\\n", 2 * x);`, 'scanf a besoin de l\'**adresse** de la variable à remplir : `&x`.'),
bug('Ces fils doivent incrémenter le compteur sans perte. Touche la ligne fausse.', `void *travail(void *arg) {
  pthread_mutex_lock(&m);
  compteur++;
  ⟪pthread_mutex_lock(&m);§pthread_mutex_unlock(&m);⟫
  return NULL;
}`, 'Le verrou doit être relâché avec `pthread_mutex_unlock` ; le reprendre bloque le fil pour toujours (interblocage avec lui-même).'),
]);
F('python', [
bug('Cette fonction doit ajouter x à une liste vide neuve à chaque appel sans argument. Touche la ligne fausse.', `⟪def ajoute(x, l=[]):§def ajoute(x, l=None):⟫
    if l is None: l = []
    l.append(x)
    return l`, 'La valeur par défaut `[]` est créée une seule fois, à la définition : elle serait partagée entre les appels. On met `None` et on crée la liste dans le corps.'),
bug('Ce code doit garder une copie de la liste avant de la trier. Touche la ligne fausse.', `notes = [12, 8, 15]
⟪sauvegarde = notes§sauvegarde = notes.copy()⟫
notes.sort()
print(sauvegarde)   # doit afficher [12, 8, 15]`, '`sauvegarde = notes` ne copie rien : les deux noms désignent la même liste, triée ensuite.'),
bug('Cette méthode doit modifier l\'attribut de l\'objet. Touche la ligne fausse.', `class Compte:
    def __init__(self):
        self.solde = 0
    def depot(self, x):
        ⟪solde = self.solde + x§self.solde = self.solde + x⟫`, 'Sans `self.`, on crée une variable locale qui disparaît à la fin de la méthode.'),
bug('Cette fonction doit rendre la moyenne. Touche la ligne fausse.', `def moyenne(t):
    s = 0
    for x in t:
        s += x
    ⟪return s // len(t)§return s / len(t)⟫`, '`//` est la division entière : la moyenne de [1, 2] donnerait 1 au lieu de 1,5.'),
bug('Ce code doit tester si l\'arbre est vide. Touche la ligne fausse.', `def taille(a):
    ⟪if a == []:§if a is None:⟫
        return 0
    return 1 + taille(a.g) + taille(a.d)`, 'L\'arbre vide est représenté par None, pas par une liste vide : le test `a == []` est toujours faux sur un nœud ou sur None.'),
]);
F('algo', [
bug('Cette recherche dichotomique boucle parfois indéfiniment. Touche la ligne fausse.', `def dicho(t, x):
    g, d = 0, len(t) - 1
    while g <= d:
        m = (g + d) // 2
        if t[m] == x: return m
        ⟪if t[m] < x: g = m§if t[m] < x: g = m + 1⟫
        else: d = m - 1
    return -1`, 'Avec `g = m`, si g = m (intervalle de taille 1 ou 2), l\'intervalle ne rétrécit plus : le variant d − g ne décroît pas strictement.'),
bug('Ce parcours en largeur peut enfiler un sommet plusieurs fois. Touche la ligne fausse.', `vu = {s}
f = deque([s])
while f:
    u = f.popleft()
    for v in g[u]:
        ⟪if v not in f:§if v not in vu:⟫
            vu.add(v)
            f.append(v)`, 'Il faut tester l\'ensemble des sommets déjà vus, pas la file : un sommet déjà sorti de la file serait enfilé à nouveau.'),
bug('Ce tri par insertion est faux. Touche la ligne fausse.', `for i in range(1, len(t)):
    x = t[i]
    j = i - 1
    while j >= 0 and t[j] > x:
        t[j + 1] = t[j]
        j -= 1
    ⟪t[j] = x§t[j + 1] = x⟫`, 'À la sortie de la boucle, t[j] ≤ x (ou j = −1) : la place de x est juste après, en j + 1.'),
bug('Cette programmation dynamique (rendu de monnaie, nombre minimal de pièces) est fausse. Touche la ligne fausse.', `def monnaie(pieces, s):
    T = [0] + [float("inf")] * s
    for v in range(1, s + 1):
        for p in pieces:
            if p <= v:
                ⟪T[v] = min(T[v], T[v - p])§T[v] = min(T[v], T[v - p] + 1)⟫
    return T[s]`, 'Utiliser la pièce p coûte une pièce de plus que la solution pour v − p : il manque le + 1.'),
]);
F('bdd', [
bug('Cette requête doit garder les villes de plus de 10 clients. Touche la ligne fausse.', `SELECT ville, COUNT(*)
FROM clients
⟪WHERE COUNT(*) > 10§GROUP BY ville⟫
HAVING COUNT(*) > 10;`, 'Il manque le GROUP BY, et un agrégat ne peut pas apparaître dans WHERE (qui filtre les lignes avant le regroupement).'),
bug('Cette requête doit trouver les clients sans ville renseignée. Touche la ligne fausse.', `SELECT nom
FROM clients
⟪WHERE ville = NULL;§WHERE ville IS NULL;⟫`, '`ville = NULL` vaut toujours « inconnu », jamais vrai : on teste avec IS NULL.'),
]);
F('systeme', [
bug('Ce programme crée des zombies. Touche la ligne fausse.', `for (int i = 0; i < 3; i++) {
  if (fork() == 0) { travail(); exit(0); }
}
⟪sleep(100);§while (wait(NULL) > 0);⟫`, 'Le père doit récupérer ses fils avec wait ; sinon les fils terminés restent zombies tant que le père vit.'),
bug('Le tube ne se termine jamais : wc attend toujours. Touche la ligne fausse.', `int fd[2]; pipe(fd);
if (fork() == 0) { dup2(fd[1], 1); close(fd[0]); close(fd[1]); execlp("ls", "ls", NULL); }
if (fork() == 0) { dup2(fd[0], 0); close(fd[0]); close(fd[1]); execlp("wc", "wc", NULL); }
⟪wait(NULL); wait(NULL);§close(fd[0]); close(fd[1]); wait(NULL); wait(NULL);⟫`, 'Le père garde une copie du bout écriture du tube : wc ne reçoit jamais de fin de fichier. Le père doit fermer les deux bouts.'),
]);
F('compil', [
bug('Cette grammaire doit servir à une analyse descendante récursive. Touche la règle qui pose problème.', `S → E $
⟪E → E + T | T§E → T E'⟫
E' → + T E' | ε
T → nombre | ( E )`, 'E → E + T est récursive à gauche : la fonction E() s\'appellerait elle-même sans consommer de lexème, à l\'infini. On la remplace par E → T E\'.'),
bug('Ce code pour machine à pile doit calculer (2 + 3) × 4. Touche la ligne fausse.', `PUSH 2
PUSH 3
⟪MUL§ADD⟫
PUSH 4
MUL`, 'Les deux premières valeurs empilées doivent être additionnées : (2 + 3) se compile en PUSH 2, PUSH 3, ADD. Avec MUL on calculerait (2 × 3) × 4 = 24 au lieu de 20.'),
]);
F('reseau', [
bug('Ce client UDP en Python est faux. Touche la ligne fausse.', `import socket
⟪s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)§s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)⟫
s.sendto(b"ping", ("192.0.2.1", 9999))
rep, adr = s.recvfrom(1024)`, 'UDP correspond à SOCK_DGRAM ; SOCK_STREAM est TCP, qui exigerait connect et refuserait sendto sans connexion.'),
]);
F('logique', [
bug('Cette mise en forme normale négative est fausse. Touche la ligne fausse.', `let rec fnn f = match f with
  | Non (Non g) -> fnn g
  ⟪| Non (Et (g, h)) -> Et (fnn (Non g), fnn (Non h))§| Non (Et (g, h)) -> Ou (fnn (Non g), fnn (Non h))⟫
  | Non (Ou (g, h)) -> Et (fnn (Non g), fnn (Non h))
  | f -> f`, 'De Morgan : ¬(g ∧ h) ≡ ¬g ∨ ¬h. La négation d\'une conjonction est une disjonction.'),
]);
F('ia', [
bug('Cet élagage alpha-bêta coupe trop. Touche la ligne fausse.', `for f in fils(n):
    v = max(v, alphabeta(f, a, b, False))
    a = max(a, v)
    ⟪if a > 0: break§if a >= b: break⟫
return v`, 'On coupe quand α ≥ β : la valeur garantie pour Max dépasse déjà ce que Min accepte plus haut. Comparer à 0 n\'a pas de sens.'),
]);

/* ================= Réponses courtes ================= */
F('ocaml', [
sh('Donne le type de `fun x y -> x + y`.', ['int -> int -> int'], 'L\'addition `+` est celle des entiers, donc x et y sont des int ; la fonction est curryfiée.', { ph: 'un type OCaml' }),
sh('Donne le type de `fun f x -> f (f x)`.', ["('a -> 'a) -> 'a -> 'a"], 'Le résultat de f est repassé à f : entrée et sortie ont le même type \'a.', { ph: 'un type OCaml' }),
sh('Donne le type de `List.map`.', ["('a -> 'b) -> 'a list -> 'b list"], 'map applique une fonction de \'a vers \'b à chaque élément.', { ph: 'un type OCaml' }),
sh('Que vaut `List.fold_left (fun a x -> a * 10 + x) 0 [4; 2; 7]` ?', ['427'], '((0 × 10 + 4) × 10 + 2) × 10 + 7 = 427.', { num: true }),
sh('Que vaut `let x = 2 in let f y = x * y in let x = 5 in f 3` ?', ['6'], 'Portée lexicale : f voit le x de sa définition, qui vaut 2. f 3 = 6.', { num: true }),
sh('Que vaut `List.length ([1; 2] @ [3] @ [])` ?', ['3'], 'La concaténation donne [1; 2; 3].', { num: true }),
sh('Quel est le type de `[]` ?', ["'a list"], 'La liste vide est polymorphe.', { ph: 'un type OCaml' }),
]);
F('c', [
sh('Que vaut `sizeof(int32_t)` (en octets) ?', ['4'], '32 bits = 4 octets.', { num: true }),
sh('Que vaut `strlen("bonjour")` ?', ['7'], 'Le caractère nul final n\'est pas compté.', { num: true }),
sh('Un `uint8_t x = 250;` reçoit `x = x + 10;`. Que vaut x ?', ['4'], 'Calcul modulo 256 : 260 − 256 = 4.', { num: true }),
sh('Que vaut `7 / 2` en C (entre deux int) ?', ['3'], 'La division entre entiers tronque vers 0.', { num: true }),
sh('Que vaut `-7 % 3` en C ?', ['-1'], 'En C, la division tronque vers 0 (−7 / 3 = −2), donc le reste a le signe du dividende : −7 − (−2 × 3) = −1.', { num: true }),
]);
F('python', [
sh('Que vaut `len([x for x in range(20) if x % 3 == 0])` ?', ['7'], '0, 3, 6, 9, 12, 15, 18 : sept valeurs.', { num: true }),
sh('Que vaut `[1, 2, 3, 4, 5][1:4]` ?', ['[2, 3, 4]', '[2,3,4]'], 'Indices 1, 2 et 3 : la borne de fin est exclue.'),
sh('Que vaut `-7 // 2` en Python ?', ['-4'], 'En Python, `//` arrondit vers −∞ : −3,5 donne −4 (contrairement au C qui tronque vers 0).', { num: true }),
sh('Après `a = [1]; b = a; b.append(2)`, que vaut `len(a)` ?', ['2'], 'a et b désignent la même liste.', { num: true }),
]);
F('algo', [
sh('Hauteur minimale d\'un arbre binaire à 100 nœuds (hauteur d\'une feuille seule = 0) ?', ['6'], 'Un arbre de hauteur h a au plus 2^(h+1) − 1 nœuds : 2⁶ − 1 = 63 < 100 ≤ 127 = 2⁷ − 1, donc h = 6.', { num: true }),
sh('Combien de comparaisons fait au plus une recherche dichotomique dans un tableau trié de 1000 éléments (une comparaison à trois issues par tour) ?', ['10'], '⌈log₂(1001)⌉ = 10 tours : 2¹⁰ = 1024 > 1000.', { num: true }),
sh('Combien d\'arêtes a un arbre couvrant d\'un graphe connexe à 50 sommets ?', ['49'], 'Un arbre à n sommets a n − 1 arêtes.', { num: true }),
sh('Distance de Levenshtein entre « chat » et « chats » ?', ['1'], 'Une insertion suffit.', { num: true }),
sh('Distance de Levenshtein entre « niche » et « chien » ?', ['4'], 'Par exemple : niche → iche → che (deux suppressions) → chie → chien (deux insertions). La table de programmation dynamique confirme qu\'on ne peut pas faire moins.', { num: true }),
]);
F('reseau', [
sh('Combien d\'adresses de machines utilisables dans un réseau /26 ?', ['62'], '2⁶ − 2 = 62 (on retire réseau et diffusion).', { num: true }),
sh('Combien de bits fait une adresse IPv6 ?', ['128'], 'IPv4 : 32 bits, IPv6 : 128 bits.', { num: true }),
sh('Quel masque (notation pointée) correspond à /20 ?', ['255.255.240.0'], '20 bits à 1 : 8 + 8 + 4, et 11110000 = 240.'),
]);
F('archi', [
sh('Combien de bits de mantisse (stockés) dans un flottant IEEE 754 double précision ?', ['52'], '1 bit de signe, 11 bits d\'exposant, 52 bits de mantisse.', { num: true }),
sh('Que vaut le biais de l\'exposant en simple précision ?', ['127'], 'Biais = 2⁷ − 1 = 127 pour 8 bits d\'exposant.', { num: true }),
sh('Écris 0,75 en binaire.', ['0.11', '0,11'], '0,75 = 1/2 + 1/4.'),
]);
F('logique', [
sh('Combien de lignes a la table de vérité d\'une formule à 5 variables ?', ['32'], '2⁵ valuations.', { num: true }),
sh('Combien d\'états a au plus le déterminisé d\'un automate à 4 états ?', ['16'], 'Un état par sous-ensemble : 2⁴ = 16.', { num: true }),
sh('Combien de sous-formules distinctes a (a ∧ b) ∨ ¬a ?', ['5'], 'a, b, a ∧ b, ¬a et la formule entière.', { num: true }),
]);
F('calc', [
sh('Quelle classe de complexité contient 2-SAT ?', ['P'], '2-SAT se résout en temps linéaire avec les composantes fortement connexes du graphe d\'implication.'),
sh('Quel est le premier problème démontré NP-complet (théorème de Cook-Levin) ?', ['SAT'], 'Cook a montré que tout problème de NP se réduit à SAT en simulant la machine de Turing par une formule.'),
]);
F('bdd', [
sh('Une table A a 4 lignes, B en a 5. Combien de lignes dans `SELECT * FROM A, B` ?', ['20'], 'Sans condition, c\'est le produit cartésien : 4 × 5.', { num: true }),
]);

/* ----- réponses courtes tirées au hasard ----- */
G('archi', 'sh-bin', () => { const n = R.int(19, 250); return sh(`Écris ${n} en binaire.`, [n.toString(2)], `${n} = ${n.toString(2).split('').map((b, i, a) => b === '1' ? '2^' + (a.length - 1 - i) : '').filter(Boolean).join(' + ')}.`, { num: true }); }, { n: 40 });
G('archi', 'sh-hex', () => { const n = R.int(30, 255), h = n.toString(16).toUpperCase(); return sh(`Convertis 0x${h} en décimal.`, [String(n)], `0x${h} = ${parseInt(h[0], 16)} × 16 + ${parseInt(h[h.length - 1], 16)} = ${n}.`, { num: true }); }, { n: 40 });
G('archi', 'sh-c2', () => { const x = R.int(-128, -1), b = (x + 256).toString(2); return sh(`Quel entier code ${b} en complément à 2 sur 8 bits ?`, [String(x)], `Le bit de poids fort pèse −128 : ${b} vaut ${x + 256} − 256 = ${x}.`, { num: true }); }, { n: 40 });
G('reseau', 'sh-cidr', () => { const n = R.int(20, 30); return sh(`Combien d'adresses de machines utilisables dans un réseau /${n} ?`, [String(2 ** (32 - n) - 2)], `2^${32 - n} − 2 = ${2 ** (32 - n) - 2}.`, { num: true }); }, { n: 11 });
G('reseau', 'sh-delai', () => { const mo = R.pick([1, 2, 5, 10]), deb = R.pick([8, 16, 40, 80]); const ms = mo * 8 * 1000 / deb; return sh(`Temps de transmission (en ms) d'un fichier de ${mo} Mo sur un lien à ${deb} Mbit/s ?`, [String(ms)], `${mo} Mo = ${mo * 8} Mbit ; ${mo * 8} / ${deb} = ${ms / 1000} s = ${ms} ms.`, { num: true }); }, { n: 16 });
G('algo', 'sh-pgcd', () => { const g = R.int(2, 15), a = g * R.int(3, 20), b = g * R.int(3, 20); const pg = (x, y) => y ? pg(y, x % y) : x; return sh(`Que vaut pgcd(${a}, ${b}) ?`, [String(pg(a, b))], `Euclide : on remplace (a, b) par (b, a mod b) jusqu'à b = 0. Résultat : ${pg(a, b)}.`, { num: true }); }, { n: 40 });
G('ocaml', 'sh-fold', () => { const l = Array.from({ length: 4 }, () => R.int(0, 1)); l[0] = 1; const v = l.reduce((a, x) => a * 2 + x, 0); return sh(`Que vaut \`List.fold_left (fun a x -> 2 * a + x) 0 [${l.join('; ')}]\` ?`, [String(v)], `On lit les bits de gauche à droite comme un nombre binaire : ${l.join('')} en base 2 = ${v}.`, { num: true }); }, { n: 8 });
G('python', 'sh-range', () => { const a = R.int(1, 5), b = R.int(8, 15), s = R.int(2, 3); const v = []; for (let i = a; i < b; i += s) v.push(i); return sh(`Que vaut \`sum(range(${a}, ${b}, ${s}))\` ?`, [String(v.reduce((x, y) => x + y, 0))], `range(${a}, ${b}, ${s}) donne ${v.join(', ')} (la borne ${b} est exclue).`, { num: true }); }, { n: 40 });
G('algo', 'sh-arbre', () => { const h = R.int(2, 9); return sh(`Combien de nœuds a un arbre binaire parfait de hauteur ${h} (une feuille seule a la hauteur 0) ?`, [String(2 ** (h + 1) - 1)], `1 + 2 + 4 + … + 2^${h} = 2^${h + 1} − 1 = ${2 ** (h + 1) - 1}.`, { num: true }); }, { n: 8 });
}
