/* Exercices à trous, 1/3 : code à compléter.
   Un trou s'écrit ⟪réponse§leurre§leurre…⟫ ; chaque trou devient une liste déroulante. */
{
const F = window.AG.fill;

/* ---------------- OCaml ---------------- */
F('ocaml', [
{ t: 'code', q: 'Complète cette fonction qui calcule la longueur d\'une liste en récursivité **terminale**.',
  b: `let longueur l =
  let rec aux acc = function
    | [] -> ⟪acc§0§1§[]⟫
    | _ :: q -> aux ⟪(acc + 1)§acc§(1 + aux acc q)§(acc - 1)⟫ ⟪q§l§(q @ [])§[]⟫
  in aux ⟪0§1§[]§l⟫ l`,
  e: 'L\'accumulateur compte les éléments déjà vus : on part de 0, on rend acc sur la liste vide, et l\'appel récursif `aux (acc + 1) q` est le dernier calcul effectué, donc l\'appel est terminal.' },
{ t: 'code', q: 'Complète `rev`, qui renverse une liste en temps linéaire.',
  b: `let rev l =
  let rec aux acc l = match l with
    | [] -> acc
    | x :: q -> aux ⟪(x :: acc)§(acc @ [x])§(x @ acc)§(acc :: x)⟫ q
  in aux ⟪[]§l§[l]§0⟫ l`,
  e: 'On empile chaque tête sur l\'accumulateur : le premier élément lu finit au fond. `acc @ [x]` donnerait aussi le bon résultat mais en temps quadratique, car `@` parcourt son argument gauche.' },
{ t: 'code', q: 'Complète `map` sur les listes.',
  b: `let rec map f l = match l with
  | [] -> ⟪[]§l§f []§None⟫
  | x :: q -> ⟪f x§x§f q§map f x⟫ :: map f ⟪q§l§x§(f q)⟫`,
  e: 'On applique f à la tête et on recommence sur la queue. Le type obtenu est `(\'a -> \'b) -> \'a list -> \'b list`.' },
{ t: 'code', q: 'Complète `fold_left` puis son utilisation pour faire la somme d\'une liste.',
  b: `let rec fold_left f acc l = match l with
  | [] -> acc
  | x :: q -> fold_left f ⟪(f acc x)§(f x acc)§acc§(f acc q)⟫ q

let somme l = fold_left ⟪(+)§(fun x -> x + 1)§(::)§(@)⟫ ⟪0§1§[]§l⟫ l`,
  e: '`fold_left f a [x1; …; xn]` calcule `f (… (f (f a x1) x2) …) xn`. Pour la somme, f est l\'addition `(+)` et l\'accumulateur part de 0.' },
{ t: 'code', q: 'Complète l\'insertion dans un arbre binaire de recherche (sans doublons).',
  b: `type abr = V | N of abr * int * abr

let rec inserer x a = match a with
  | V -> ⟪N (V, x, V)§V§N (a, x, a)§x⟫
  | N (g, y, d) ->
    if x < y then N (⟪inserer x g§g§inserer x d§inserer y g⟫, y, d)
    else if x > y then N (g, y, ⟪inserer x d§d§inserer x g§inserer y d⟫)
    else ⟪a§V§N (g, x, d)§inserer x a⟫`,
  e: 'On descend à gauche si x est plus petit que la racine, à droite s\'il est plus grand, et on crée une feuille à l\'arrivée sur un arbre vide. Si x est déjà présent, on rend l\'arbre tel quel.' },
{ t: 'code', q: 'Complète le calcul de la hauteur d\'un arbre binaire, avec la convention : hauteur de l\'arbre vide = −1.',
  b: `type 'a arbre = Vide | Noeud of 'a arbre * 'a * 'a arbre

let rec hauteur a = match a with
  | Vide -> ⟪-1§0§1§max_int⟫
  | Noeud (g, _, d) -> ⟪1§0§2§-1⟫ + ⟪max§min§(+)§compare⟫ (hauteur g) (hauteur d)`,
  e: 'Avec hauteur(Vide) = −1, une feuille a la hauteur 1 + max(−1, −1) = 0 : la hauteur compte les arêtes du plus long chemin racine-feuille.' },
{ t: 'code', q: 'Complète le parcours **infixe** d\'un arbre binaire, avec un accumulateur pour éviter `@`.',
  b: `let infixe a =
  let rec aux a acc = match a with
    | Vide -> acc
    | Noeud (g, x, d) -> aux ⟪g§d§a§Vide⟫ (x :: aux ⟪d§g§a§Vide⟫ acc)
  in aux a []`,
  e: 'On construit la liste de droite à gauche : d\'abord le sous-arbre droit dans acc, puis x devant, puis le sous-arbre gauche devant le tout. On obtient gauche, racine, droite.' },
{ t: 'code', q: 'Complète cette fonction qui cherche une clé dans une liste d\'association et lève une exception si elle manque.',
  b: `let rec assoc k l = match l with
  | [] -> ⟪raise Not_found§None§failwith§[]⟫
  | (k', v) :: q -> if k' = k then ⟪v§k'§Some v§(k', v)⟫ else assoc k q

let cherche k l = ⟪try§match§if§let⟫ Some (assoc k l) ⟪with§->§then§in⟫ Not_found -> None`,
  e: '`raise Not_found` interrompt le calcul ; `try … with Not_found -> None` rattrape l\'exception et transforme l\'absence en option.' },
{ t: 'code', q: 'Complète ce compteur qui utilise une **référence**.',
  b: `let compter_pairs t =
  let c = ⟪ref 0§0§ref§!0⟫ in
  for i = 0 to ⟪Array.length t - 1§Array.length t§List.length t§t⟫ do
    if t.(i) mod 2 = 0 then c ⟪:=§=§<-§:⟫ ⟪!c + 1§c + 1§!(c + 1)§ref (c + 1)⟫
  done;
  ⟪!c§c§ref c§()⟫`,
  e: '`ref 0` crée une case mutable, `!c` lit son contenu et `c := v` le remplace. La boucle `for` va jusqu\'à la borne **incluse**, d\'où `Array.length t - 1`.' },
{ t: 'code', q: 'Complète la création d\'une matrice n × m remplie de zéros, **sans** partager les lignes.',
  b: `let matrice n m =
  let t = Array.make n ⟪[||]§(Array.make m 0)§0§[]⟫ in
  for i = 0 to n - 1 do
    t.(i) ⟪<-§:=§=§->⟫ Array.make m 0
  done;
  t
(* équivalent : Array.⟪make_matrix§make§init§copy⟫ n m 0 *)`,
  e: '`Array.make n (Array.make m 0)` mettrait **la même** ligne dans les n cases (copie superficielle). Il faut créer une ligne neuve par case, ce que fait aussi `Array.make_matrix`. Un tableau se modifie avec `t.(i) <- v`.' },
{ t: 'code', q: 'Complète l\'évaluation d\'une formule logique représentée par un type somme.',
  b: `type formule = Var of int | Non of formule
             | Et of formule * formule | Ou of formule * formule

let rec eval v f = match f with
  | Var i -> ⟪v.(i)§i§v§true⟫
  | Non g -> ⟪not (eval v g)§eval v g§not g§false⟫
  | Et (g, h) -> eval v g ⟪&&§||§+§@⟫ eval v h
  | Ou (g, h) -> eval v g ⟪||§&&§or§::⟫ eval v h`,
  e: 'Un cas de filtrage par constructeur : la valuation v (un tableau de booléens) donne la valeur des variables, puis on combine récursivement avec `not`, `&&` et `||`.' },
{ t: 'code', q: 'Complète le parcours en largeur d\'un graphe donné par listes d\'adjacence (tableau de listes).',
  b: `let largeur g s =
  let n = Array.length g in
  let vu = Array.make n false in
  let f = Queue.create () in
  Queue.⟪push§pop§create§top⟫ s f; vu.(s) <- true;
  while not (Queue.⟪is_empty§length§mem§pop⟫ f) do
    let u = Queue.pop f in
    Printf.printf "%d " u;
    List.iter (fun v -> if not vu.(v) then begin
      vu.(v) <- ⟪true§false§u§v⟫; Queue.push v f end) ⟪g.(u)§g.(v)§g§u⟫
  done`,
  e: 'On marque un sommet **au moment où on l\'enfile**, pour ne jamais l\'enfiler deux fois. La file (FIFO) donne l\'ordre par distance croissante depuis s.' },
{ t: 'code', q: 'Complète cette version de `fib` avec mémoïsation dans une table de hachage.',
  b: `let memo = Hashtbl.create 100

let rec fib n =
  if n < 2 then n
  else match Hashtbl.⟪find_opt§find§mem§add⟫ memo n with
    | Some v -> v
    | None ->
      let v = fib (n - 1) + fib (n - 2) in
      Hashtbl.⟪add§replace_all§find§remove⟫ memo n v; ⟪v§n§()§memo⟫`,
  e: '`Hashtbl.find_opt` rend une option (pas d\'exception), ce qui permet le filtrage `Some`/`None`. On range le résultat avec `Hashtbl.add` avant de le rendre : chaque valeur n\'est calculée qu\'une fois, d\'où un temps linéaire.' },
{ t: 'code', q: 'Complète le type d\'un automate fini déterministe et la fonction qui teste si un mot est accepté.',
  b: `type afd = { init : int; finals : int list; delta : (int * char, int) Hashtbl.t }

let accepte a mot =
  let q = ref a.⟪init§finals§delta§0⟫ in
  String.iter (fun c -> q := Hashtbl.find a.delta (⟪!q§q§a.init§c⟫, c)) mot;
  List.⟪mem§exists§assoc§find⟫ !q a.finals`,
  e: 'On part de l\'état initial, on suit une transition par lettre, puis on regarde si l\'état d\'arrivée est final. Une transition absente fait lever `Not_found` à `Hashtbl.find`, ce qui revient à refuser le mot si on rattrape l\'exception.' },
{ t: 'code', q: 'Complète ce code qui lance deux fils d\'exécution protégés par un verrou.',
  b: `let compteur = ref 0
let m = Mutex.create ()

let travail () =
  for _ = 1 to 1000 do
    Mutex.⟪lock§unlock§create§join⟫ m;
    incr compteur;
    Mutex.⟪unlock§lock§release§exit⟫ m
  done

let () =
  let t1 = Thread.⟪create§join§lock§self⟫ travail () in
  let t2 = Thread.create travail () in
  Thread.⟪join§create§wait§lock⟫ t1; Thread.join t2;
  Printf.printf "%d\\n" !compteur`,
  e: 'La section critique `incr compteur` est entourée de `Mutex.lock`/`Mutex.unlock`, sinon deux incréments simultanés peuvent se perdre. `Thread.join` attend la fin d\'un fil ; le programme affiche alors 2000.' },
{ t: 'code', q: 'Complète la lecture de toutes les lignes d\'un fichier.',
  b: `let lignes nom =
  let ic = ⟪open_in§open_out§input_line§read_file⟫ nom in
  let rec aux acc =
    match input_line ic with
    | l -> aux (l :: acc)
    | exception ⟪End_of_file§Not_found§Exit§Failure _⟫ -> ⟪close_in§close_out§flush§exit⟫ ic; List.rev acc
  in aux []`,
  e: '`input_line` lève `End_of_file` à la fin du fichier : on le rattrape pour fermer le canal avec `close_in` et rendre les lignes dans l\'ordre.' },
]);

/* ---------------- C ---------------- */
F('c', [
{ t: 'code', q: 'Complète cette fonction qui échange deux entiers.',
  b: `void echange(⟪int *a§int a§int &a§int **a⟫, int *b) {
  int tmp = ⟪*a§a§&a§b⟫;
  *a = ⟪*b§b§&b§tmp⟫;
  *b = tmp;
}
/* appel : */ echange(⟪&x§x§*x§x, y⟫, &y);`,
  e: 'C passe les arguments par valeur : pour modifier x et y, on passe leurs adresses `&x` et `&y`, et la fonction écrit à travers les pointeurs avec `*a`.' },
{ t: 'code', q: 'Complète l\'allocation et la libération d\'un tableau dynamique de n doubles.',
  b: `double *t = ⟪malloc§calloc§sizeof§free⟫(n * sizeof(⟪double§double *§int§n⟫));
if (t == ⟪NULL§0.0§'\\0'§n⟫) { exit(1); }
for (int i = 0; i < n; i++) t[i] = 0.0;
/* … */
⟪free§delete§malloc§exit⟫(t);`,
  e: 'malloc prend une taille en octets, d\'où `n * sizeof(double)`, et rend NULL en cas d\'échec. Toute zone allouée doit être rendue par `free`, une seule fois.' },
{ t: 'code', q: 'Complète la structure de liste chaînée et l\'ajout en tête.',
  b: `typedef struct maillon {
  int val;
  struct maillon *⟪suiv§suiv[]§&suiv§val⟫;
} maillon;

maillon *ajoute(maillon *l, int x) {
  maillon *m = malloc(sizeof(⟪maillon§maillon *§int§l⟫));
  m⟪->§.§*§&⟫val = x;
  m->suiv = ⟪l§NULL§m§*l⟫;
  return ⟪m§l§NULL§m->suiv⟫;
}`,
  e: 'Le champ suivant est un **pointeur** vers la structure. On réserve `sizeof(maillon)` octets (pas la taille d\'un pointeur), on accède aux champs par `->` à travers un pointeur, et la nouvelle tête pointe vers l\'ancienne liste.' },
{ t: 'code', q: 'Complète une réimplantation de `strlen`.',
  b: `size_t longueur(const char *s) {
  size_t n = 0;
  while (s[n] != ⟪'\\0'§'0'§NULL§EOF⟫) n⟪++§--§= 0§+= s[n]⟫;
  return n;
}`,
  e: 'Une chaîne C se termine par l\'octet nul `\'\\0\'` (la sentinelle), qui n\'est pas compté dans la longueur.' },
{ t: 'code', q: 'Complète l\'accès à la case (i, j) d\'une matrice n × m **linéarisée** dans un tableau à une dimension, ligne par ligne.',
  b: `int *mat = malloc(n * m * sizeof(int));
/* case (i, j), 0 ≤ i < n, 0 ≤ j < m : */
mat[⟪i * m + j§i * n + j§j * m + i§i + j⟫] = 42;`,
  e: 'Chaque ligne occupe m cases ; la ligne i commence donc à l\'indice i × m, et la case (i, j) est à i × m + j.' },
{ t: 'code', q: 'Complète la garde d\'inclusion de ce fichier d\'en-tête `pile.h`.',
  b: `⟪#ifndef§#ifdef§#if§#include⟫ PILE_H
⟪#define§#undef§#include§#pragma⟫ PILE_H

typedef struct pile pile;
pile *pile_vide(void);
void empiler(pile *p, int x);

⟪#endif§#end§#fi§#else⟫`,
  e: 'La garde `#ifndef X / #define X / … / #endif` évite que les déclarations soient vues deux fois si le fichier est inclus plusieurs fois dans la même unité de compilation.' },
{ t: 'code', q: 'Complète ce `main` qui additionne les entiers passés en ligne de commande.',
  b: `int main(int argc, char *⟪argv[]§argv§*argv[]§argc[]⟫) {
  int s = 0;
  for (int i = ⟪1§0§2§argc⟫; i < argc; i++) s += ⟪atoi§strlen§sizeof§int⟫(argv[i]);
  printf("%d\\n", s);
  return 0;
}`,
  e: '`argv[0]` est le nom du programme : les arguments commencent à l\'indice 1. `atoi` convertit une chaîne en entier.' },
{ t: 'code', q: 'Complète la lecture d\'entiers dans un fichier jusqu\'à la fin.',
  b: `FILE *f = ⟪fopen§open§fclose§fscanf⟫("donnees.txt", ⟪"r"§"w"§"a"§'r'⟫);
int x, s = 0;
while (fscanf(f, "%d", ⟪&x§x§*x§"x"⟫) == 1) s += x;
⟪fclose§free§close§fflush⟫(f);`,
  e: '`fscanf` rend le nombre de valeurs lues : on s\'arrête quand il ne rend plus 1 (fin de fichier ou erreur). Il faut lui passer l\'**adresse** de x.' },
{ t: 'code', q: 'Complète la création de 4 fils d\'exécution POSIX qui partagent un compteur protégé.',
  b: `pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
int compteur = 0;

void *travail(void *arg) {
  pthread_mutex_⟪lock§unlock§init§join⟫(&m);
  compteur++;
  pthread_mutex_⟪unlock§lock§destroy§exit⟫(&m);
  return ⟪NULL§0§arg§m⟫;
}

int main(void) {
  pthread_t t[4];
  for (int i = 0; i < 4; i++) pthread_⟪create§join§self§exit⟫(&t[i], NULL, travail, NULL);
  for (int i = 0; i < 4; i++) pthread_join(⟪t[i]§&t[i]§t§i⟫, NULL);
}`,
  e: 'La fonction d\'un fil a le type `void *f(void *)`. `pthread_create` prend l\'adresse du `pthread_t`, `pthread_join` le `pthread_t` lui-même.' },
{ t: 'code', q: 'Complète ce producteur-consommateur à une case, avec deux sémaphores.',
  b: `sem_t vide, plein;   /* sem_init(&vide, 0, ⟪1§0§2§-1⟫); sem_init(&plein, 0, ⟪0§1§2§-1⟫); */
int caseb;

void produire(int x) {
  sem_⟪wait§post§init§destroy⟫(&vide);
  caseb = x;
  sem_⟪post§wait§init§trywait⟫(&plein);
}
int consommer(void) {
  sem_wait(&⟪plein§vide§caseb§x⟫);
  int x = caseb;
  sem_post(&⟪vide§plein§caseb§x⟫);
  return x;
}`,
  e: '`vide` compte les places libres (1 au départ), `plein` les valeurs disponibles (0 au départ). Le producteur attend une place et signale une valeur ; le consommateur fait l\'inverse.' },
{ t: 'code', q: 'Complète cette fonction qui rend à la fois le minimum et le maximum d\'un tableau (non vide).',
  b: `void minmax(int *t, int n, int *mini, int *maxi) {
  ⟪*mini§mini§&mini§t⟫ = t[0]; *maxi = t[0];
  for (int i = 1; i < n; i++) {
    if (t[i] < *mini) *mini = t[i];
    if (t[i] > ⟪*maxi§maxi§&maxi§t[0]⟫) *maxi = t[i];
  }
}
/* appel */ int a, b; minmax(t, n, ⟪&a, &b§a, b§*a, *b§&a, b⟫);`,
  e: 'Pour rendre plusieurs valeurs, on passe des pointeurs vers les variables à remplir : la fonction écrit `*mini`, et l\'appelant fournit `&a` et `&b`.' },
{ t: 'code', q: 'Complète la libération d\'une liste chaînée entière.',
  b: `void liberer(maillon *l) {
  while (l != NULL) {
    maillon *s = ⟪l->suiv§l§NULL§*l⟫;
    free(⟪l§s§l->suiv§&l⟫);
    l = ⟪s§l->suiv§NULL§l⟫;
  }
}`,
  e: 'Il faut lire `l->suiv` **avant** `free(l)` : après la libération, lire le maillon est un comportement indéfini.' },
]);

/* ---------------- Python ---------------- */
F('python', [
{ t: 'code', q: 'Complète cette classe de pile.',
  b: `class Pile:
    def ⟪__init__§__new__§init§Pile⟫(self):
        ⟪self.l§l§Pile.l§self⟫ = []

    def empiler(self, x):
        self.l.⟪append§push§add§insert⟫(x)

    def depiler(self):
        assert self.l, "pile vide"
        return self.l.⟪pop()§pop(0)§remove()§del()⟫

    def est_vide(self):
        return ⟪len(self.l) == 0§self.l == None§self is None§not self⟫`,
  e: '`__init__` initialise l\'objet et l\'attribut se range sur `self`. `append` et `pop()` travaillent en fin de liste, en temps constant amorti ; `pop(0)` serait linéaire.' },
{ t: 'code', q: 'Complète l\'héritage et l\'appel au constructeur parent.',
  b: `class Animal:
    def __init__(self, nom):
        self.nom = nom
    def cri(self):
        return "..."

class Chat(⟪Animal§object§self§Animal()⟫):
    def __init__(self, nom):
        ⟪super().__init__(nom)§Animal(nom)§self.__init__(nom)§super(nom)⟫
    def cri(self):
        return "miaou"

for a in [Animal("x"), Chat("Tom")]:
    print(a.⟪cri()§cri§nom()§Chat.cri()⟫)   # affiche ... puis miaou`,
  e: 'La classe parente se met entre parenthèses. `super().__init__(nom)` exécute le constructeur parent sur l\'objet en cours. L\'appel `a.cri()` choisit la méthode selon la classe réelle de l\'objet : c\'est le polymorphisme de sous-typage.' },
{ t: 'code', q: 'Complète ces compréhensions.',
  b: `carres_pairs = [x * x for x in range(10) ⟪if x % 2 == 0§while x % 2 == 0§for x % 2 == 0§and x % 2 == 0⟫]
inverse = {v: k for k, v in d.⟪items()§keys()§values()§get()⟫}
lettres = ⟪{c for c in mot}§[c for c in mot]§(c for c in mot)§{c: c for c in mot}⟫   # ensemble des lettres`,
  e: 'Le filtre se met en fin de compréhension avec `if`. `d.items()` donne les couples (clé, valeur). Les accolades sans `:` construisent un ensemble.' },
{ t: 'code', q: 'Complète la lecture d\'un fichier ligne par ligne avec fermeture automatique.',
  b: `total = 0
⟪with§try§for§open⟫ open("notes.txt") ⟪as§in§=§:⟫ f:
    for ligne in ⟪f§f.read()§open(f)§ligne⟫:
        total += int(ligne.⟪strip()§split§close()§pop()⟫)`,
  e: '`with open(...) as f:` ferme le fichier même en cas d\'exception. Itérer sur f donne les lignes, avec leur retour à la ligne que `strip()` retire.' },
{ t: 'code', q: 'Complète cette fonction qui ne doit **pas** modifier la liste reçue.',
  b: `def trie_copie(l: ⟪list[int]§int§list(int)§[int]⟫) -> list[int]:
    m = ⟪l.copy()§l§l.sort()§sorted⟫
    m.sort()
    return m`,
  e: 'Python passe une référence vers l\'objet : `m = l` désignerait la même liste et `m.sort()` modifierait celle de l\'appelant. `l.copy()` (ou `l[:]`) fait une copie superficielle. L\'annotation `list[int]` est vérifiée par mypy, pas à l\'exécution.' },
{ t: 'code', q: 'Complète l\'insertion dans un arbre binaire de recherche codé avec une classe.',
  b: `class Noeud:
    def __init__(self, v):
        self.v, self.g, self.d = v, None, None

def inserer(a, v):
    if a ⟪is None§== []§is False§== 0⟫:
        return ⟪Noeud(v)§None§v§a⟫
    if v < a.v:
        a.g = inserer(⟪a.g§a.d§a§v⟫, v)
    else:
        a.d = inserer(a.d, v)
    return ⟪a§a.v§None§Noeud(v)⟫`,
  e: 'L\'arbre vide est `None`, testé avec `is None`. La fonction rend la racine du sous-arbre modifié, ce qui permet de raccrocher la nouvelle feuille avec `a.g = inserer(a.g, v)`.' },
{ t: 'code', q: 'Complète la gestion d\'exception.',
  b: `def division(a, b):
    ⟪try§with§if§assert⟫:
        return a / b
    ⟪except§catch§else§finally⟫ ZeroDivisionError:
        return None

def racine(x):
    ⟪assert§raise§try§return⟫ x >= 0, "x doit être positif"
    return x ** 0.5`,
  e: '`try/except` rattrape une exception nommée. `assert cond, message` lève `AssertionError` si la condition est fausse.' },
{ t: 'code', q: 'Complète ce serveur TCP minimal qui renvoie ce qu\'il reçoit.',
  b: `import socket
s = socket.socket(socket.AF_INET, socket.⟪SOCK_STREAM§SOCK_DGRAM§SOCK_RAW§TCP⟫)
s.⟪bind§connect§listen§accept⟫(("", 5000))
s.listen()
while True:
    c, adr = s.⟪accept()§recv(1024)§listen()§connect()⟫
    data = c.⟪recv§recvfrom§read§accept⟫(1024)
    c.sendall(data)
    c.close()`,
  e: 'TCP correspond à `SOCK_STREAM`. Côté serveur : bind, listen, puis accept, qui rend une **nouvelle** socket dédiée au client. On lit avec `recv` sur cette socket.' },
]);

/* ---------------- Algo ---------------- */
F('algo', [
{ t: 'code', q: 'Complète la recherche dichotomique dans un tableau trié (Python).',
  b: `def dicho(t, x):
    g, d = 0, len(t) - 1
    while g ⟪<=§<§!=§>=⟫ d:
        m = (g + d) ⟪//§/§%§*⟫ 2
        if t[m] == x:
            return m
        if t[m] < x:
            g = ⟪m + 1§m§m - 1§d⟫
        else:
            d = ⟪m - 1§m§m + 1§g⟫
    return -1`,
  e: 'On garde l\'invariant « si x est présent, il est entre g et d inclus ». La boucle continue tant que l\'intervalle est non vide (g ≤ d). On exclut m à chaque fois, ce qui garantit la terminaison : d − g décroît strictement.' },
{ t: 'code', q: 'Complète le tri par insertion (Python).',
  b: `def tri_insertion(t):
    for i in range(1, len(t)):
        x = t[i]
        j = ⟪i - 1§i§0§i + 1⟫
        while j >= 0 and t[j] ⟪>§<§>=§==⟫ x:
            t[j + 1] = t[j]
            j -= 1
        t[⟪j + 1§j§i§j - 1⟫] = x`,
  e: 'Invariant : t[0..i−1] est trié. On décale vers la droite les éléments plus grands que x, puis on pose x dans le trou à j + 1. Comparer avec `>` strict rend le tri stable.' },
{ t: 'code', q: 'Complète la fonction de fusion du tri fusion (Python).',
  b: `def fusion(a, b):
    i, j, r = 0, 0, []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            r.append(a[i]); i += 1
        else:
            r.append(b[j]); j += 1
    return r + ⟪a[i:]§a§a[:i]§[]⟫ + ⟪b[j:]§b§b[:j]§[]⟫`,
  e: 'Quand une des deux listes est épuisée, on recopie la fin de l\'autre telle quelle (au moins une des deux tranches est vide). La fusion coûte O(len(a) + len(b)).' },
{ t: 'code', q: 'Complète le partitionnement de Lomuto pour le tri rapide (Python).',
  b: `def partition(t, g, d):        # trie autour du pivot t[d]
    p = t[d]
    i = g
    for j in range(g, ⟪d§d + 1§len(t)§g⟫):
        if t[j] < p:
            t[i], t[j] = t[j], t[i]
            i ⟪+= 1§-= 1§= j§= 0⟫
    t[i], t[d] = t[d], t[i]
    return ⟪i§j§d§p⟫`,
  e: 'Invariant : t[g..i−1] < p ≤ t[i..j−1]. À la fin on place le pivot en i, sa position définitive, qu\'on rend pour les deux appels récursifs.' },
{ t: 'code', q: 'Complète la descente (tamisage) dans un tas-max stocké dans un tableau indexé à partir de 0 (Python).',
  b: `def descendre(t, i, n):
    while True:
        g, d, m = ⟪2 * i + 1§2 * i§i // 2§i + 1⟫, ⟪2 * i + 2§2 * i + 1§i // 2 + 1§i + 2⟫, i
        if g < n and t[g] > t[m]: m = g
        if d < n and t[d] > t[m]: m = d
        if m == ⟪i§g§d§n⟫: return
        t[i], t[m] = t[m], t[i]
        i = ⟪m§g§i + 1§n⟫`,
  e: 'Avec des indices à partir de 0, les fils de i sont 2i + 1 et 2i + 2. On échange avec le plus grand fils tant qu\'il dépasse le nœud ; le coût est O(log n).' },
{ t: 'code', q: 'Complète unir & trouver avec compression de chemin (Python).',
  b: `parent = list(range(n))

def trouver(x):
    if parent[x] ⟪!=§==§<§is⟫ x:
        parent[x] = trouver(⟪parent[x]§x§parent§n⟫)
    return ⟪parent[x]§x§n§trouver(x)⟫

def unir(x, y):
    parent[trouver(x)] = ⟪trouver(y)§y§x§parent[y]⟫`,
  e: 'Un représentant est sa propre racine. La compression de chemin rattache directement chaque nœud visité à la racine, ce qui accélère les appels suivants.' },
{ t: 'code', q: 'Complète Dijkstra avec une file de priorité (module heapq).',
  b: `import heapq
def dijkstra(g, s):              # g[u] = liste de (v, poids)
    dist = {s: 0}
    f = [(⟪0§s§float("inf")§1⟫, s)]
    while f:
        d, u = heapq.⟪heappop§heappush§heapify§pop⟫(f)
        if d > dist[u]: continue
        for v, w in g[u]:
            if v not in dist or ⟪d + w < dist[v]§d < dist[v]§w < dist[v]§d + w > dist[v]⟫:
                dist[v] = d + w
                heapq.heappush(f, (⟪d + w§w§d§dist[u]⟫, v))
    return dist`,
  e: 'On extrait le sommet de distance provisoire minimale ; une entrée périmée (d > dist[u]) est ignorée. On relâche chaque arc u → v. Les poids doivent être positifs.' },
{ t: 'code', q: 'Complète le calcul de la longueur de la plus longue sous-suite commune (programmation dynamique).',
  b: `def lcs(a, b):
    n, m = len(a), len(b)
    T = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                T[i][j] = ⟪T[i - 1][j - 1] + 1§T[i - 1][j] + 1§T[i][j - 1] + 1§1⟫
            else:
                T[i][j] = ⟪max§min§sum§abs⟫(T[i - 1][j], T[i][j - 1])
    return T[⟪n][m§0][0§n - 1][m - 1§m][n⟫]`,
  e: 'T[i][j] est la longueur d\'une PLSC des préfixes a[:i] et b[:j]. Si les dernières lettres sont égales on les garde (+1 sur la diagonale), sinon on prend le meilleur en retirant une lettre de a ou de b. Coût O(nm).' },
{ t: 'code', q: 'Complète la distance de Levenshtein.',
  b: `def lev(a, b):
    n, m = len(a), len(b)
    D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): D[i][0] = ⟪i§0§1§m⟫
    for j in range(m + 1): D[0][j] = ⟪j§0§1§n⟫
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            c = 0 if a[i - 1] == b[j - 1] else 1
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, ⟪D[i - 1][j - 1] + c§D[i - 1][j - 1]§D[i - 1][j - 1] + 1§D[i][j] + c⟫)
    return D[n][m]`,
  e: 'Passer de a[:i] au mot vide coûte i suppressions. Les trois cas sont une suppression, une insertion, ou une substitution (gratuite si les lettres sont égales).' },
{ t: 'code', q: 'Complète le sac à dos 0/1 (capacité C, objets de poids p et valeur v).',
  b: `def sac(p, v, C):
    n = len(p)
    T = [[0] * (C + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for c in range(C + 1):
            T[i][c] = T[i - 1][c]                       # sans l'objet i
            if p[i - 1] ⟪<=§<§>§==⟫ c:
                T[i][c] = max(T[i][c], ⟪T[i - 1][c - p[i - 1]] + v[i - 1]§T[i][c - p[i - 1]] + v[i - 1]§T[i - 1][c] + v[i - 1]§T[i - 1][c - 1] + v[i - 1]⟫)
    return T[n][C]`,
  e: 'T[i][c] est la meilleure valeur avec les i premiers objets et une capacité c. Prendre l\'objet i n\'est possible que s\'il tient, et on se ramène alors aux i − 1 premiers objets (chaque objet au plus une fois).' },
{ t: 'code', q: 'Complète la file réalisée avec deux piles (Python).',
  b: `class File:
    def __init__(self):
        self.entree, self.sortie = [], []
    def enfiler(self, x):
        self.⟪entree§sortie§entree[0]§x⟫.append(x)
    def defiler(self):
        if not self.⟪sortie§entree§sortie[0]§self⟫:
            while self.entree:
                self.sortie.append(self.entree.⟪pop()§pop(0)§append()§remove()⟫)
        return self.sortie.pop()`,
  e: 'On ne transvase que lorsque la pile de sortie est vide : l\'ordre est alors inversé et le plus ancien élément se retrouve au sommet. Chaque élément est déplacé au plus une fois, d\'où un coût amorti constant.' },
{ t: 'code', q: 'Complète le tri topologique par parcours en profondeur (Python).',
  b: `def tri_topo(g):           # g[u] = successeurs de u
    vu, ordre = set(), []
    def pp(u):
        vu.add(u)
        for v in g[u]:
            if v not in vu: pp(v)
        ordre.⟪append(u)§insert(0, v)§append(v)§pop()⟫     # u est terminé
    for u in g:
        if u not in vu: pp(u)
    return ⟪ordre[::-1]§ordre§sorted(ordre)§ordre[1:]⟫`,
  e: 'Un sommet est ajouté quand tous ses successeurs sont terminés : la liste est donc dans l\'ordre de fin, et son renversement est un ordre topologique (pour un graphe sans cycle).' },
]);

/* ---------------- SQL ---------------- */
F('bdd', [
{ t: 'code', q: 'Complète la requête qui donne, pour chaque ville, le nombre de clients, en ne gardant que les villes avec au moins 10 clients.',
  b: `SELECT ville, ⟪COUNT(*)§SUM(*)§COUNT(ville) > 10§MAX(id)⟫ AS n
FROM clients
⟪GROUP BY§ORDER BY§WHERE§HAVING⟫ ville
⟪HAVING§WHERE§AND§GROUP BY⟫ COUNT(*) >= 10;`,
  e: 'GROUP BY forme un groupe par ville, COUNT(*) compte ses lignes. Une condition sur un agrégat se met dans HAVING : WHERE filtre les lignes **avant** le regroupement.' },
{ t: 'code', q: 'Complète la jointure qui liste le nom de chaque client et le montant de ses commandes.',
  b: `SELECT c.nom, o.montant
FROM clients ⟪AS c§c.nom§ON c§c,⟫
⟪JOIN§UNION§WHERE§GROUP BY⟫ commandes AS o ⟪ON§WHERE§USING§AND⟫ o.client_id = c.id;`,
  e: 'JOIN … ON associe les lignes qui vérifient la condition de jointure (ici la clé étrangère client_id = la clé primaire id).' },
{ t: 'code', q: 'Complète la requête qui liste aussi les clients **sans** commande.',
  b: `SELECT c.nom, COUNT(o.id) AS nb
FROM clients AS c
⟪LEFT JOIN§JOIN§RIGHT JOIN§CROSS JOIN⟫ commandes AS o ON o.client_id = c.id
GROUP BY c.id, c.nom;
-- les clients sans commande ont nb = ⟪0§NULL§1§-1⟫`,
  e: 'LEFT JOIN garde toutes les lignes de la table de gauche, complétées par NULL quand il n\'y a pas de correspondance. COUNT(o.id) ignore les NULL, d\'où 0 pour ces clients.' },
{ t: 'code', q: 'Complète la requête qui donne les 3 produits les plus chers.',
  b: `SELECT nom, prix
FROM produits
ORDER BY prix ⟪DESC§ASC§MAX§UP⟫
⟪LIMIT§TOP§FIRST§HAVING⟫ 3;`,
  e: 'ORDER BY … DESC trie du plus grand au plus petit, LIMIT garde les premières lignes.' },
{ t: 'code', q: 'Complète la requête qui trouve les employés mieux payés que la moyenne.',
  b: `SELECT nom FROM employes
WHERE salaire > (SELECT ⟪AVG(salaire)§MAX(salaire)§salaire§COUNT(salaire)⟫ FROM employes);
-- les clients qui n'ont jamais commandé :
SELECT nom FROM clients
WHERE id ⟪NOT IN§IN§<>§NOT⟫ (SELECT client_id FROM commandes);`,
  e: 'Une sous-requête qui rend une seule valeur peut servir dans une comparaison. `NOT IN (sous-requête)` garde les lignes dont la valeur n\'apparaît pas dans le résultat (attention aux NULL dans la sous-requête).' },
{ t: 'code', q: 'Complète la création de table avec clé primaire et clé étrangère.',
  b: `CREATE TABLE commandes (
  id INTEGER ⟪PRIMARY KEY§UNIQUE KEY§FOREIGN KEY§NOT NULL KEY⟫,
  client_id INTEGER ⟪REFERENCES§FOREIGN§JOIN§LINK⟫ clients(id),
  montant REAL ⟪CHECK§WHERE§HAVING§IF⟫ (montant >= 0)
);`,
  e: 'PRIMARY KEY identifie chaque ligne, REFERENCES déclare une clé étrangère (contrainte d\'intégrité référentielle), CHECK impose une condition à chaque ligne.' },
{ t: 'code', q: 'Complète les requêtes de modification.',
  b: `⟪INSERT INTO§ADD TO§UPDATE§INSERT⟫ clients (nom, ville) VALUES ('Ada', 'Paris');
UPDATE clients ⟪SET§VALUES§WITH§TO⟫ ville = 'Lyon' WHERE nom = 'Ada';
⟪DELETE FROM§DROP§REMOVE FROM§DELETE⟫ clients WHERE ville IS NULL;`,
  e: 'INSERT INTO … VALUES ajoute une ligne, UPDATE … SET modifie, DELETE FROM supprime les lignes (DROP supprimerait la table entière). On teste NULL avec IS NULL, jamais avec = NULL.' },
{ t: 'code', q: 'Complète la requête qui donne le nombre de villes **distinctes** et le montant moyen des commandes de plus de 100 €.',
  b: `SELECT COUNT(⟪DISTINCT ville§ville§UNIQUE ville§*⟫) FROM clients;
SELECT AVG(montant) FROM commandes ⟪WHERE§HAVING§GROUP BY§ON⟫ montant > 100;`,
  e: 'COUNT(DISTINCT x) compte les valeurs différentes. Ici le filtre porte sur les lignes, pas sur un agrégat : c\'est un WHERE.' },
]);

/* ---------------- Compilation ---------------- */
F('compil', [
{ t: 'code', q: 'Complète l\'analyseur par descente récursive de la grammaire E → T (+ T)*, T → nombre | ( E ), en OCaml. `peek ()` regarde le lexème suivant, `next ()` le consomme.',
  b: `let rec e () =
  let v = ref (t ()) in
  while peek () = PLUS do
    next (); v := !v ⟪+§*§-§@⟫ ⟪t ()§e ()§!v§next ()⟫
  done; !v
and t () = match next () with
  | NB n -> n
  | PARG -> let v = ⟪e ()§t ()§next ()§peek ()⟫ in
            if next () <> ⟪PARD§PARG§PLUS§EOF⟫ then failwith "attendu )"; v
  | _ -> failwith "erreur de syntaxe"`,
  e: 'Une fonction par non-terminal. La répétition (+ T)* devient une boucle, ce qui évite la récursivité gauche de E → E + T. Une parenthèse ouvrante relance l\'analyse d\'une expression complète puis attend la fermante.' },
{ t: 'code', q: 'Complète la génération de code pour une machine à pile, à partir d\'un arbre de syntaxe abstraite (OCaml).',
  b: `type expr = Cst of int | Add of expr * expr | Mul of expr * expr

let rec compile e = match e with
  | Cst n -> [⟪PUSH n§ADD§POP§n⟫]
  | Add (a, b) -> compile a @ compile b @ [⟪ADD§PUSH§MUL§SUB⟫]
  | Mul (a, b) -> ⟪compile a @ compile b @ [MUL]§[MUL] @ compile a @ compile b§compile a @ [MUL] @ compile b§compile (Add (a, b))⟫`,
  e: 'On produit le code en ordre **postfixe** : les deux opérandes sont empilés, puis l\'opération les dépile et empile le résultat. (1 + 2) × 3 donne PUSH 1, PUSH 2, ADD, PUSH 3, MUL.' },
{ t: 'code', q: 'Complète la compilation d\'une boucle `while c do s` vers la machine à pile (étiquettes et sauts).',
  b: `| While (c, s) ->
    let l1 = nouvelle () and l2 = nouvelle () in
    [LABEL ⟪l1§l2§c§s⟫] @ compile c @ [⟪JUMPZ l2§JUMP l1§JUMPZ l1§LABEL l2⟫]
    @ compile s @ [⟪JUMP l1§JUMP l2§JUMPZ l1§RET⟫; LABEL l2]`,
  e: 'On évalue la condition au début ; si elle vaut 0 (fausse), on saute après la boucle (JUMPZ l2). Sinon on exécute le corps puis on revient au test (JUMP l1).' },
{ t: 'code', q: 'Complète la vérification de types d\'un petit langage, avec un environnement (liste d\'association) pour les variables.',
  b: `type ty = TInt | TBool
let rec typ env e = match e with
  | Int _ -> TInt
  | Var x -> List.⟪assoc§mem§map§find⟫ x env
  | Plus (a, b) ->
    if typ env a = TInt && typ env b = TInt then ⟪TInt§TBool§a§env⟫ else failwith "type"
  | If (c, a, b) ->
    if typ env c <> ⟪TBool§TInt§a§b⟫ then failwith "condition";
    let t = typ env a in if typ env b = t then t else failwith "branches"
  | Let (x, a, b) -> typ (⟪(x, typ env a) :: env§env§(x, a) :: env§x :: env⟫) b`,
  e: 'L\'environnement associe un type à chaque variable visible. `let x = a in b` type b dans l\'environnement étendu par x : type de a. Les deux branches d\'un if doivent avoir le même type.' },
]);

/* ---------------- IA ---------------- */
F('ia', [
{ t: 'code', q: 'Complète minimax avec élagage alpha-bêta (Python).',
  b: `def alphabeta(n, prof, a, b, maxi):
    if prof == 0 or feuille(n):
        return h(n)
    if maxi:
        v = float("-inf")
        for f in fils(n):
            v = max(v, alphabeta(f, prof - 1, a, b, ⟪False§True§maxi§not a⟫))
            a = ⟪max(a, v)§min(a, v)§max(b, v)§v⟫
            if a ⟪>=§<=§<§==⟫ b: break       # coupure bêta
        return v
    else:
        v = float("inf")
        for f in fils(n):
            v = min(v, alphabeta(f, prof - 1, a, b, True))
            b = ⟪min(b, v)§max(b, v)§min(a, v)§v⟫
            if a >= b: break       # coupure alpha
        return v`,
  e: 'α est la valeur garantie pour Max, β celle garantie pour Min. Dès que α ≥ β, les frères restants ne changeront pas la décision de l\'ancêtre : on coupe.' },
{ t: 'code', q: 'Complète les k plus proches voisins (Python).',
  b: `from collections import Counter
def knn(train, x, k):          # train = liste de (point, classe)
    proches = ⟪sorted§max§min§reversed⟫(train, key=lambda pc: dist(pc[0], x))[:⟪k§1§k + 1§len(train)⟫]
    votes = Counter(c for _, c in proches)
    return votes.⟪most_common(1)[0][0]§most_common()§keys()[0]§max()⟫`,
  e: 'On trie les exemples par distance au point, on garde les k premiers et on renvoie la classe majoritaire parmi eux.' },
{ t: 'code', q: 'Complète une itération des k-moyennes (Python).',
  b: `def iteration(points, centres):
    groupes = [[] for _ in centres]
    for p in points:
        i = min(range(len(centres)), key=lambda j: ⟪dist(p, centres[j])§dist(centres[j], centres[0])§len(groupes[j])§j⟫)
        groupes[i].append(p)
    return [⟪moyenne(g)§g[0]§max(g)§len(g)⟫ if g else c for g, c in zip(groupes, centres)]`,
  e: 'Chaque point rejoint le centre le plus proche, puis chaque centre devient la moyenne de son groupe. On répète jusqu\'à stabilité ; on converge vers un minimum local de l\'inertie, qui dépend de l\'initialisation.' },
{ t: 'code', q: 'Complète le calcul de l\'entropie d\'un ensemble d\'étiquettes, utilisée par ID3 (Python).',
  b: `from math import log2
def entropie(etiquettes):
    n = len(etiquettes)
    H = 0
    for c in set(etiquettes):
        p = etiquettes.count(c) / n
        H ⟪-=§+=§*=§=⟫ p * ⟪log2(p)§log2(n)§p§log2(1 - p)⟫
    return H`,
  e: 'H = −Σ p·log₂ p. Elle vaut 0 pour un ensemble pur et 1 bit pour deux classes à égalité. ID3 choisit l\'attribut qui fait le plus baisser l\'entropie (gain d\'information).' },
]);

/* ---------------- Système ---------------- */
F('systeme', [
{ t: 'code', q: 'Complète ce programme C qui crée un fils, lui fait exécuter `ls`, et attend sa fin.',
  b: `pid_t p = ⟪fork()§exec()§wait()§getpid()⟫;
if (p == ⟪0§-1§1§getpid()⟫) {             /* fils */
  execlp("ls", "ls", "-l", NULL);
  exit(1);                    /* seulement si exec échoue */
} else {
  int st;
  ⟪waitpid(p, &st, 0)§wait(p)§exit(0)§fork()⟫;   /* évite un zombie */
}`,
  e: 'fork rend 0 dans le fils et le PID du fils dans le père. exec remplace le programme du processus et ne revient qu\'en cas d\'échec. waitpid récupère le code de fin du fils, qui sinon resterait zombie.' },
{ t: 'code', q: 'Complète la redirection de la sortie de `ls` vers l\'entrée de `wc -l` avec un tube.',
  b: `int fd[2]; pipe(fd);
if (fork() == 0) {
  dup2(fd[⟪1§0§2§fd⟫], STDOUT_FILENO);    /* ls écrit dans le tube */
  close(fd[0]); close(fd[1]);
  execlp("ls", "ls", NULL);
}
if (fork() == 0) {
  dup2(fd[⟪0§1§2§fd⟫], ⟪STDIN_FILENO§STDOUT_FILENO§STDERR_FILENO§fd[1]⟫);
  close(fd[0]); close(fd[1]);
  execlp("wc", "wc", "-l", NULL);
}
close(fd[0]); close(fd[1]);`,
  e: 'fd[1] est le bout écriture, fd[0] le bout lecture. dup2 branche ces bouts sur la sortie et l\'entrée standard. Il faut fermer les copies inutiles, sinon wc n\'aurait jamais de fin de fichier.' },
{ t: 'code', q: 'Complète l\'algorithme de Peterson pour deux processus (i vaut 0 ou 1).',
  b: `int veut[2] = {0, 0}, tour;

void entrer(int i) {
  veut[i] = ⟪1§0§i§tour⟫;
  tour = ⟪1 - i§i§0§veut[i]⟫;
  while (veut[1 - i] && tour == ⟪1 - i§i§0§1⟫) ;   /* attente active */
}
void sortir(int i) { veut[i] = ⟪0§1§tour§1 - i⟫; }`,
  e: 'On annonce qu\'on veut entrer, puis on laisse poliment la priorité à l\'autre. On attend seulement si l\'autre veut entrer **et** a la priorité. Cela assure l\'exclusion mutuelle, l\'absence d\'interblocage et l\'attente bornée.' },
{ t: 'code', q: 'Complète un verrou construit avec l\'instruction atomique test-and-set.',
  b: `int verrou = 0;
/* test_and_set(&v) met v à 1 et rend l'ancienne valeur, en une seule opération atomique */
void lock(void)   { while (test_and_set(&verrou) == ⟪1§0§-1§verrou⟫) ; }
void unlock(void) { verrou = ⟪0§1§-1§test_and_set(&verrou)⟫; }`,
  e: 'Tant que l\'ancienne valeur est 1, quelqu\'un d\'autre tient le verrou : on recommence. Le premier qui lit 0 l\'obtient, et l\'a déjà mis à 1 dans la même opération atomique.' },
]);

/* ---------------- Réseau ---------------- */
F('reseau', [
{ t: 'code', q: 'Complète ce client UDP en Python.',
  b: `import socket
s = socket.socket(socket.AF_INET, socket.⟪SOCK_DGRAM§SOCK_STREAM§SOCK_UDP§SOCK_RAW⟫)
s.⟪sendto§send§connect§sendall⟫(b"bonjour", ("192.0.2.1", 9999))
reponse, adr = s.⟪recvfrom§recv§accept§listen⟫(1024)`,
  e: 'UDP correspond à `SOCK_DGRAM`, sans connexion : on précise le destinataire à chaque envoi avec `sendto`, et `recvfrom` rend aussi l\'adresse de l\'expéditeur.' },
{ t: 'code', q: 'Complète le calcul de l\'adresse réseau et de l\'adresse de diffusion (adresses IPv4 vues comme des entiers sur 32 bits, Python).',
  b: `def reseau_diffusion(ip, n):        # n = longueur du préfixe
    masque = (⟪0xFFFFFFFF§0xFF§1§0⟫ << (32 - n)) & 0xFFFFFFFF
    reseau = ip ⟪&§|§^§+⟫ masque
    diffusion = reseau ⟪|§&§^§-⟫ (~masque & 0xFFFFFFFF)
    return reseau, diffusion`,
  e: 'Le masque a n bits à 1 à gauche. Le ET avec le masque garde la partie réseau (bits machine à 0) ; le OU avec le complément du masque met tous les bits machine à 1, ce qui donne la diffusion.' },
]);

/* ---------------- Architecture ---------------- */
F('archi', [
{ t: 'code', q: 'Complète ce code assembleur (style RISC) qui calcule la somme 1 + 2 + … + n, avec n dans r1 et le résultat dans r2.',
  b: `      li   r2, 0          # somme = 0
boucle:
      ⟪beq§bne§jmp§add⟫  r1, r0, fin    # si n = 0, fini (r0 vaut toujours 0)
      add  r2, r2, ⟪r1§r2§r0§1⟫
      ⟪addi§add§li§beq⟫ r1, r1, -1
      ⟪j§beq§bne§ret⟫    boucle
fin:`,
  e: 'beq saute si les deux registres sont égaux : on sort quand le compteur atteint 0. Le corps ajoute le compteur à la somme et le décrémente (addi avec une constante −1), puis le saut inconditionnel revient au test.' },
]);

/* ---------------- Logique ---------------- */
F('logique', [
{ t: 'code', q: 'Complète la mise en forme normale négative d\'une formule (OCaml) : les négations sont poussées jusqu\'aux variables.',
  b: `let rec fnn f = match f with
  | Var _ | Non (Var _) -> f
  | Non (Non g) -> ⟪fnn g§Non (fnn g)§g§fnn (Non g)⟫
  | Non (Et (g, h)) -> ⟪Ou§Et§Non§Imp⟫ (fnn (Non g), fnn (Non h))
  | Non (Ou (g, h)) -> Et (fnn (⟪Non g§g§Non h§Ou (g, h)⟫), fnn (Non h))
  | Et (g, h) -> Et (fnn g, fnn h)
  | Ou (g, h) -> Ou (fnn g, fnn h)`,
  e: 'On applique la double négation et les lois de De Morgan : ¬(g ∧ h) ≡ ¬g ∨ ¬h et ¬(g ∨ h) ≡ ¬g ∧ ¬h, récursivement.' },
{ t: 'code', q: 'Complète l\'algorithme de Quine : satisfiabilité par substitution d\'une variable puis simplification (OCaml).',
  b: `let rec quine f = match simplifie f with
  | Vrai -> ⟪true§false§f§Vrai⟫
  | Faux -> ⟪false§true§f§Faux⟫
  | g -> let x = une_variable g in
         quine (subst x Vrai g) ⟪||§&&§=§@⟫ quine (subst x ⟪Faux§Vrai§g§x⟫ g)`,
  e: 'On remplace une variable par Vrai puis par Faux, on simplifie et on recommence. La formule est satisfiable si l\'**une** des deux branches l\'est, d\'où le OU.' },
]);

/* ---------------- Calculabilité ---------------- */
F('calc', [
{ t: 'code', q: 'Complète le raisonnement diagonal : on suppose qu\'il existe une fonction `arret p x` qui dit toujours si le programme p s\'arrête sur l\'entrée x.',
  b: `let diag p =
  if arret p ⟪p§0§diag§x⟫ then ⟪while true do () done§()§exit 0§arret p p⟫
  else ⟪()§while true do () done§raise Exit§diag p⟫
(* diag diag s'arrête  ⟺  arret diag diag = ⟪false§true§diag§()⟫ : contradiction *)`,
  e: 'diag fait le contraire de ce qu\'annonce arret sur (p, p). Appliqué à lui-même, diag s\'arrête si et seulement si il ne s\'arrête pas : la fonction arret ne peut pas exister.' },
]);
}
