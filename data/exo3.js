/* Exercices type examen (3/3) : logique et automates, calculabilité, IA, SQL, génie logiciel. */
AG.pool('logique', {
  id: 'desc-regex', k: 'exo', q: 'Quelle expression régulière dénote, sur {a, b}, {k} ?',
  items: [
    ['les mots qui commencent par a', 'a(a|b)*'],
    ['les mots qui finissent par ab', '(a|b)*ab'],
    ['les mots qui contiennent le facteur aba', '(a|b)*aba(a|b)*'],
    ['les mots de longueur paire', '((a|b)(a|b))*'],
    ['les mots contenant exactement un b', 'a*ba*'],
    ['les mots contenant au moins deux b', '(a|b)*b(a|b)*b(a|b)*'],
    ['les mots sans deux a consécutifs', '(b|ab)*(a|ε)'],
    ['les mots dont toutes les lettres a précèdent toutes les lettres b', 'a*b*'],
    ['les mots formés de blocs ab répétés', '(ab)*'],
    ['les mots non vides ne contenant que des a', 'aa*'],
    ['les mots de longueur exactement 2', '(a|b)(a|b)'],
    ['les mots dont le nombre de a est pair', '(b*ab*a)*b*'],
    ['les mots qui commencent et finissent par la même lettre (longueur ≥ 1)', 'a(a|b)*a|b(a|b)*b|a|b'],
    ['les mots dont l\'avant-dernière lettre est a', '(a|b)*a(a|b)'],
  ],
});

AG.hand('logique', [
  { k: 'exo', q: "Combien de modèles a p ∨ q ∨ r sur (p, q, r) ?", a: '7', w: ['1', '3', '6', '8', '4'], e: 'Seule la valuation tout à 0 la rend fausse.' },
  { k: 'exo', q: "Combien de modèles a p ⊕ q ⊕ r sur (p, q, r) ?", a: '4', w: ['1', '3', '6', '8', '2'], e: 'Vraie quand un nombre impair de variables vaut 1.' },
  { k: 'exo', q: "Combien de modèles a (p → q) ∧ (q → r) ∧ (r → p) sur (p, q, r) ?", a: '2', w: ['1', '3', '4', '8', '0'], e: 'Les trois sont égales : tout vrai ou tout faux.' },
  { k: 'exo', q: "Quelle est une FNC de p ↔ q ?", a: '(¬p ∨ q) ∧ (p ∨ ¬q)', w: ['(p ∧ q) ∨ (¬p ∧ ¬q)', '(p ∨ q) ∧ (¬p ∨ ¬q)', 'p ∧ q', '(¬p ∧ q) ∨ (p ∧ ¬q)', '¬p ∨ q'], e: '(p → q) ∧ (q → p). La forme (p ∧ q) ∨ (¬p ∧ ¬q) est une FND.' },
  { k: 'exo', q: "Quelle est une FND de p ⊕ q ?", a: '(p ∧ ¬q) ∨ (¬p ∧ q)', w: ['(p ∨ q) ∧ (¬p ∨ ¬q)', '(p ∧ q) ∨ (¬p ∧ ¬q)', 'p ∨ q', '(p → q) ∧ (q → p)', 'p ∧ q'], e: 'Un monôme par modèle.' },
  { k: 'exo', q: "Combien de clauses a la FNC obtenue en distribuant (p₁ ∧ q₁) ∨ (p₂ ∧ q₂) ∨ (p₃ ∧ q₃) ?", a: '8', w: ['3', '6', '9', '2', '27'], e: 'On choisit un littéral par conjonction : 2³ clauses. D\'où l\'explosion exponentielle.' },
  { k: 'exo', q: "{p → q, q → r} ⊨ ?", a: 'p → r', w: ['r → p', 'p', 'q ∧ r', '¬p', 'r'], e: 'Transitivité de l\'implication.' },
  { k: 'exo', q: "{p ∨ q, ¬p} ⊨ ?", a: 'q', w: ['p', '¬q', 'p ∧ q', '⊥', '¬q ∨ p'], e: 'Syllogisme disjonctif.' },
  { k: 'exo', q: "Quel séquent est prouvable en déduction naturelle intuitionniste ?", a: 'A ⊢ ¬¬A', w: ['¬¬A ⊢ A', '⊢ A ∨ ¬A', '¬(A ∧ B) ⊢ ¬A ∨ ¬B', '((A → B) → A) ⊢ A', '⊢ ¬¬A → A'], e: 'Les autres demandent le raisonnement par l\'absurde (logique classique).' },
  { k: 'exo', q: "Quelles règles prouvent A ∧ B ⊢ B ∧ A ?", a: 'Deux éliminations de ∧ puis une introduction de ∧', w: ['Une introduction de → seulement', 'L\'élimination de ∨', 'Le raisonnement par l\'absurde', 'Deux introductions de ∧', 'L\'affaiblissement seul'], e: '∧e₂ donne B, ∧e₁ donne A, puis ∧i.' },
  { k: 'exo', q: "Quelle est la dernière règle d'une preuve de ⊢ A → (B → A) ?", a: 'Introduction de →', w: ['Élimination de →', 'Axiome', 'Introduction de ∧', 'Absurde', 'Élimination de ∧'], e: 'On introduit A en hypothèse, puis B, puis l\'axiome A.' },
  { k: 'exo', q: "Combien d'états a l'automate minimal reconnaissant les mots sur {a, b} dont la longueur est multiple de 3 ?", a: '3', w: ['2', '4', '1', '6', '8'], e: 'Un état par reste modulo 3.' },
  { k: 'exo', q: "Combien d'états a l'AFD complet minimal des mots sur {a, b} qui contiennent le facteur ab ?", a: '3', w: ['2', '4', '1', '5', '6'], e: 'Rien vu, vu a, vu ab (puits acceptant).' },
  { k: 'exo', q: "Combien d'états a l'AFD complet minimal des mots sur {a} de longueur exactement 2 ?", a: '4', w: ['3', '2', '5', '1', '6'], e: 'Longueurs 0, 1, 2 et un puits pour ≥ 3.' },
  { k: 'exo', q: "Combien de mots de longueur 3 sur {a, b} contiennent au moins un a ?", a: '7', w: ['8', '3', '4', '1', '6'], e: '2³ − 1 (tous sauf bbb).' },
  { k: 'exo', q: "Combien de facteurs distincts (mot vide compris) a le mot abab ?", a: '8', w: ['10', '11', '16', '7', '9'], e: 'ε, a, b, ab, ba, aba, bab, abab.' },
  { k: 'exo', q: "Combien de préfixes a un mot de longueur n (mot vide compris) ?", a: 'n + 1', w: ['n', '2ⁿ', 'n(n + 1)/2', 'n − 1', 'n²'], e: 'Un préfixe par longueur de 0 à n.' },
  { k: 'exo', q: "Combien d'états a l'automate de Glushkov de (ab|b)*a ?", a: '5', w: ['4', '3', '6', '8', '2'], e: '4 occurrences de lettres + 1.' },
  { k: 'exo', q: "Pour e = (a₁b₂|b₃)*a₄ (linéarisée), que vaut P(e), l'ensemble des premières lettres ?", a: '{a₁, b₃, a₄}', w: ['{a₁, b₃}', '{a₁}', '{a₄}', '{a₁, b₂, b₃, a₄}', '{b₂, b₃, a₄}'], e: 'L\'étoile peut être sautée, donc a₄ peut commencer.' },
  { k: 'exo', q: "Pour e = (a₁b₂|b₃)*a₄, que vaut D(e), l'ensemble des dernières lettres ?", a: '{a₄}', w: ['{b₂, b₃}', '{b₂, b₃, a₄}', '{a₁, a₄}', '{b₃}', '{a₁, b₂, b₃, a₄}'], e: 'Tout mot se termine par a₄.' },
  { k: 'exo', q: "Pour montrer que {aⁿbⁿ} n'est pas régulier, quel mot choisir dans le lemme de l'étoile ?", a: 'aᴺbᴺ', w: ['(ab)ᴺ', 'aᴺ', 'ab', 'bᴺaᴺ', 'ε'], e: '|xy| ≤ N impose que y ne contienne que des a.' },
  { k: 'exo', q: "Quel langage est régulier ?", a: '{aⁿbᵐ | n + m pair}', w: ['{aⁿbⁿ}', '{aⁿ² | n ≥ 0}', '{ww | w ∈ {a,b}*}', '{aᵖ | p premier}', 'Les palindromes sur {a, b}'], e: 'La parité de la longueur se reconnaît avec 2 états (sur a*b*).' },
  { k: 'exo', q: "L'automate produit de deux AFD complets à 3 et 4 états a combien d'états ?", a: '12', w: ['7', '3', '4', '81', '64'], e: 'Couples d\'états.' },
  { k: 'exo', q: "Dans ∀x (P(x) → ∃y (R(x, y) ∧ Q(y, z))), quelle est l'unique variable libre ?", a: 'z', w: ['x', 'y', 'x et z', 'Aucune', 'x, y et z'], e: 'x et y sont liés.' },
  { k: 'exo', q: "Que donne (∃y R(x, y))[f(y)/x] après renommage correct ?", a: '∃z R(f(y), z)', w: ['∃y R(f(y), y)', '∃y R(x, f(y))', 'R(f(y), y)', '∃x R(f(y), y)', '∃y R(f(z), y)'], e: 'Le y de f(y) serait capturé : on renomme la variable liée.' },
  { k: 'exo', q: "Dans la structure (ℕ, ≤), que vaut ∀x ∃y (y < x) ?", a: 'Faux, car x = 0 n\'a pas de prédécesseur', w: ['Vrai', 'Indécidable', 'Vrai pour x > 0 seulement, donc vrai', 'Ce n\'est pas une formule close', 'Faux, car ≤ n\'est pas un ordre'], e: 'Dans (ℤ, ≤), elle serait vraie.' },
]);

AG.pool('calc', {
  id: 'reduction-source', k: 'exo', q: 'Pour montrer que {k} est NP-difficile, depuis quel problème fait-on la réduction usuelle ?',
  items: [
    ['3-SAT', 'SAT'], ['STABLE', '3-SAT'], ['CLIQUE', 'STABLE'], ['COUVERTURE DE SOMMETS', 'STABLE'],
    ['3-COLORATION', '3-SAT'], ['SOMME D\'UN SOUS-ENSEMBLE', '3-SAT'], ['VOYAGEUR DE COMMERCE', 'CYCLE HAMILTONIEN'], ['SAC À DOS', 'SOMME D\'UN SOUS-ENSEMBLE'], ['SAT', 'Tout problème de NP (théorème de Cook)'],
  ],
});

AG.hand('calc', [
  { k: 'exo', q: "Un graphe a 10 sommets et un stable maximum de taille 4. Quelle est la taille d'une couverture minimum ?", a: '6', w: ['4', '10', '5', '14', '40'], e: 'n − α(G).' },
  { k: 'exo', q: "Le complémentaire d'un graphe G à 8 sommets a une clique maximum de taille 3. Quelle est la taille d'un stable maximum de G ?", a: '3', w: ['5', '8', '24', '11', '1'], e: 'Un stable de G est une clique de son complémentaire.' },
  { k: 'exo', q: "La réduction de 3-SAT à STABLE sur une formule à 5 clauses construit un graphe de combien de sommets ?", a: '15', w: ['5', '10', '25', '8', '30'], e: 'Trois sommets par clause.' },
  { k: 'exo', q: "Dans la réduction de 3-SAT à STABLE sur m clauses, quelle taille de stable cherche-t-on ?", a: 'm', w: ['3m', 'Le nombre de variables', '2m', 'm − 1', '1'], e: 'Un littéral vrai par clause.' },
  { k: 'exo', q: "Combien d'arcs a le graphe d'implications d'une formule 2-SAT à m clauses (littéraux distincts) ?", a: '2m', w: ['m', 'm²', '4m', 'Le nombre de variables', 'm + 2'], e: 'Chaque clause a ∨ b donne ¬a → b et ¬b → a.' },
  { k: 'exo', q: "Combien de sommets a le graphe d'implications d'une formule 2-SAT à n variables ?", a: '2n', w: ['n', 'n²', '2ⁿ', 'Le nombre de clauses', 'n + 1'], e: 'Un sommet par littéral.' },
  { k: 'exo', q: "(x ∨ y) ∧ (¬x ∨ y) ∧ (x ∨ ¬y) ∧ (¬x ∨ ¬y) est-elle satisfiable ?", a: 'Non : x et ¬x sont dans la même composante du graphe d\'implications', w: ['Oui avec x = y = 1', 'Oui avec x = 1, y = 0', 'Oui avec x = y = 0', 'Oui avec x = 0, y = 1', 'C\'est indécidable'], e: 'Les 4 clauses excluent chacune une valuation.' },
  { k: 'exo', q: "Combien de nouvelles variables crée la réduction SAT → 3-SAT pour une clause de 10 littéraux ?", a: '7', w: ['8', '10', '3', '9', '30'], e: 'k − 3.' },
  { k: 'exo', q: "Une machine de Turing à 2 rubans s'exécute en 100 étapes. Ordre de grandeur du temps de la simulation sur un ruban ?", a: '10⁴ étapes', w: ['100 étapes', '200 étapes', '2¹⁰⁰ étapes', '10⁶ étapes', '1 000 étapes'], e: 'Simulation en O(T²).' },
  { k: 'exo', q: "Combien de bits faut-il pour écrire l'entier 1 000 000 ?", a: '20', w: ['7', '1 000 000', '10', '32', '64'], e: '2^20 ≈ 10⁶ : c\'est la taille de l\'instance.' },
  { k: 'exo', q: "Un algorithme fait N opérations où N est l'entier en entrée (écrit en binaire sur k bits). Quelle est sa complexité en fonction de la taille k ?", a: 'Exponentielle : O(2ᵏ)', w: ['Linéaire : O(k)', 'Logarithmique', 'Polynomiale : O(k²)', 'Constante', 'Quadratique'], e: 'N ≈ 2ᵏ.' },
  { k: 'exo', q: "Quelle réduction montre que l'arrêt sur l'entrée vide est indécidable ?", a: 'À (M, w), associer la machine qui efface son entrée, écrit w puis simule M', w: ['Réduire l\'arrêt sur l\'entrée vide à SAT', 'Réduire l\'arrêt sur l\'entrée vide à l\'arrêt général', 'Une diagonalisation directe sur SAT', 'Énumérer les entrées', 'Utiliser le lemme de l\'étoile'], e: 'Elle s\'arrête sur ε ssi M s\'arrête sur w.' },
  { k: 'exo', q: "Combien de valuations faut-il tester par force brute pour SAT à 30 variables ?", a: '2³⁰ ≈ 10⁹', w: ['30', '30²', '30!', '2 × 30', '10³⁰'], e: 'Exponentiel en le nombre de variables.' },
]);

AG.pool('ia', {
  id: 'methode', k: 'exo', q: 'Quelle méthode utiliser pour : {k} ?',
  items: [
    ['prédire l\'étiquette d\'un nouveau point à partir des exemples les plus proches', 'k plus proches voisins'],
    ['regrouper des clients sans étiquette en 4 segments', 'k-moyennes'],
    ['obtenir une hiérarchie de regroupements sans fixer leur nombre', 'Classification hiérarchique ascendante'],
    ['apprendre des règles de décision lisibles à partir d\'attributs', 'Arbre de décision ID3'],
    ['accélérer la recherche des plus proches voisins en petite dimension', 'Arbre k-dimensionnel'],
    ['choisir un coup dans un jeu à deux joueurs à information complète', 'Minimax'],
    ['réduire le nombre de positions explorées sans changer la valeur minimax', 'Élagage alpha-bêta'],
    ['trouver un plus court chemin en se guidant par une estimation du reste', 'A*'],
    ['déterminer depuis quelles positions un joueur peut forcer la victoire', 'Calcul d\'attracteur'],
    ['comparer deux documents vus comme des ensembles de mots', 'Indice de Jaccard'],
    ['comparer deux vecteurs de fréquences sans tenir compte de leur norme', 'Similarité cosinus'],
    ['estimer la performance sur peu de données en tournant les rôles', 'Validation croisée'],
  ],
});

AG.hand('ia', [
  { k: 'exo', q: "Quelle est la similarité cosinus entre (1, 0) et (1, 1) ?", a: '1/√2 ≈ 0,71', w: ['1', '0', '0,5', '√2', '2'], e: '1 / (1 × √2).' },
  { k: 'exo', q: "Quelle est la similarité cosinus entre (1, 2) et (2, 4) ?", a: '1', w: ['0,5', '2', '0', '10', '0,8'], e: 'Vecteurs colinéaires de même sens.' },
  { k: 'exo', q: "Quelle est la distance de Hamming entre 10110 et 11100 ?", a: '2', w: ['1', '3', '4', '5', '0'], e: 'Positions 2 et 4 diffèrent.' },
  { k: 'exo', q: "Quelle est l'entropie d'un ensemble avec 4 classes équiprobables ?", a: '2 bits', w: ['1 bit', '4 bits', '0,25 bit', '0', '0,5 bit'], e: 'log2 4.' },
  { k: 'exo', q: "Un ensemble de 8 exemples (4+, 4−) est coupé en (4+, 0−) et (0+, 4−). Quel est le gain d'information ?", a: '1', w: ['0', '0,5', '2', '0,25', '4'], e: '1 − 0 : la coupe sépare parfaitement.' },
  { k: 'exo', q: "Un ensemble de 8 exemples (4+, 4−) est coupé en (2+, 2−) et (2+, 2−). Quel est le gain d'information ?", a: '0', w: ['1', '0,5', '2', '0,25', '−1'], e: 'Les deux parts gardent la même entropie : 1 − 1 = 0.' },
  { k: 'exo', q: "Racine Max avec deux enfants Min : le premier a pour feuilles 3 et 5, le second 2 et 9. Quelle est la valeur minimax ?", a: '3', w: ['2', '5', '9', '7', '4'], e: 'min(3, 5) = 3, min(2, 9) = 2, max = 3.' },
  { k: 'exo', q: "Même arbre (Max ; Min[3, 5] ; Min[2, 9]) exploré de gauche à droite avec alpha-bêta : quelle feuille est élaguée ?", a: '9', w: ['3', '5', '2', 'Aucune', '2 et 9'], e: 'Après 2, le second Min vaut au plus 2 < 3 = α : on coupe.' },
  { k: 'exo', q: "A* : g(n) = 7, h(n) = 4. Que vaut f(n) ?", a: '11', w: ['3', '28', '7', '4', '1,75'], e: 'f = g + h.' },
  { k: 'exo', q: "Sur une grille, du point (1, 1) au but (4, 5), que vaut l'heuristique de Manhattan ?", a: '7', w: ['5', '25', '3', '4', '12'], e: '|4 − 1| + |5 − 1|.' },
  { k: 'exo', q: "Un classifieur a 90 % d'exactitude sur l'entraînement et 55 % sur le test. Que conclure ?", a: 'Surapprentissage', w: ['Sous-apprentissage', 'Modèle idéal', 'Données de test trop simples', 'Il faut entraîner plus longtemps', 'Le test est inutile'], e: 'Grand écart entre entraînement et test.' },
  { k: 'exo', q: "k-NN avec k = 3 : les 3 voisins les plus proches sont de classes A, B, A. Quelle classe prédit-on ?", a: 'A', w: ['B', 'Indéterminé', 'A et B', 'Aucune', 'La classe du plus lointain'], e: 'Vote majoritaire : 2 contre 1.' },
  { k: 'exo', q: "Points 1, 2, 9, 10 avec centres initiaux 1 et 2 : quels centres après une itération des k-moyennes ?", a: '1 et 7', w: ['1,5 et 9,5', '1 et 2', '2 et 9', '1 et 10', '5,5 et 5,5'], e: '{1} et {2, 9, 10} de moyenne 7. Une itération de plus donne 1,5 et 9,5.' },
]);

AG.pool('bdd', {
  id: 'besoin', k: 'exo', q: 'Table Eleve(id, nom, classe, note). Quelle requête donne {k} ?',
  items: [
    ['le nombre d\'élèves', 'SELECT COUNT(*) FROM Eleve'],
    ['les noms des élèves de la classe A', "SELECT nom FROM Eleve WHERE classe = 'A'"],
    ['la moyenne des notes par classe', 'SELECT classe, AVG(note) FROM Eleve GROUP BY classe'],
    ['les classes dont la moyenne dépasse 12', 'SELECT classe FROM Eleve GROUP BY classe HAVING AVG(note) > 12'],
    ['les noms triés par note décroissante', 'SELECT nom FROM Eleve ORDER BY note DESC'],
    ['la liste des classes sans doublon', 'SELECT DISTINCT classe FROM Eleve'],
    ['la meilleure note', 'SELECT MAX(note) FROM Eleve'],
    ['le nombre d\'élèves par classe', 'SELECT classe, COUNT(*) FROM Eleve GROUP BY classe'],
    ['les trois meilleures notes', 'SELECT note FROM Eleve ORDER BY note DESC LIMIT 3'],
    ['les élèves au-dessus de la moyenne générale', 'SELECT nom FROM Eleve WHERE note > (SELECT AVG(note) FROM Eleve)'],
    ['les élèves dont la note n\'est pas renseignée', 'SELECT nom FROM Eleve WHERE note IS NULL'],
    ['les noms commençant par A', "SELECT nom FROM Eleve WHERE nom LIKE 'A%'"],
  ],
});

AG.hand('bdd', [
  { k: 'exo', q: "R a 3 lignes, S en a 4. Combien de lignes a R × S ?", a: '12', w: ['7', '3', '4', '1', '81'], e: 'Toutes les paires.' },
  { k: 'exo', q: "Employe(id, nom, dep) et Dep(id, ville). Quelle requête donne le nom de chaque employé avec la ville de son département ?", a: 'SELECT e.nom, d.ville FROM Employe e JOIN Dep d ON e.dep = d.id', w: ['SELECT nom, ville FROM Employe, Dep', 'SELECT e.nom, d.ville FROM Employe e JOIN Dep d ON e.id = d.id', 'SELECT nom FROM Employe WHERE ville IN Dep', 'SELECT e.nom, d.ville FROM Employe e, Dep d GROUP BY d.ville', 'SELECT * FROM Employe UNION Dep'], e: 'Sans condition de jointure, on obtiendrait le produit cartésien.' },
  { k: 'exo', q: "Quelle expression de l'algèbre relationnelle correspond à `SELECT nom FROM Eleve WHERE note > 10` ?", a: 'π_nom(σ_note>10(Eleve))', w: ['σ_nom(π_note>10(Eleve))', 'π_note>10(σ_nom(Eleve))', 'σ_note>10(Eleve) × nom', 'π_nom(Eleve) ⋈ note > 10', 'ρ_nom(Eleve)'], e: 'Sélection d\'abord, projection ensuite.' },
  { k: 'exo', q: "Combien de lignes renvoie `SELECT DISTINCT classe FROM Eleve` si les élèves sont en classes A, A, B, C, B ?", a: '3', w: ['5', '2', '1', '4', '0'], e: 'A, B, C.' },
  { k: 'exo', q: "Une table de 1 000 lignes est jointe à une table de 10 lignes sur une clé étrangère valide (chaque ligne de la grande table référence une ligne de la petite). Combien de lignes au résultat ?", a: '1 000', w: ['10', '10 000', '1 010', '100', '1'], e: 'Chaque ligne de la grande table trouve exactement une ligne associée.' },
]);

AG.hand('genie', [
  { k: 'exo', q: "Quelle est la plus faible précondition de `x := x + 3` pour la postcondition `x = 10` ?", a: 'x = 7', w: ['x = 10', 'x = 13', 'x > 7', 'vrai', 'x = 3'], e: 'On remplace x par x + 3 : x + 3 = 10.' },
  { k: 'exo', q: "Quelle est la plus faible précondition de `y := x * x` pour la postcondition `y > 4` ?", a: 'x > 2 ou x < −2', w: ['x > 2', 'y > 4', 'x > 4', 'x ≥ 2', 'vrai'], e: 'x² > 4.' },
  { k: 'exo', q: "Quel invariant permet de prouver ce programme ?\n~~~\ni := 0; s := 0;\nwhile i < n do i := i + 1; s := s + i done\n~~~ pour la postcondition s = n(n + 1)/2", a: 's = i(i + 1)/2 ∧ i ≤ n', w: ['s = n(n + 1)/2', 'i < n', 's > 0', 'i = n', 's = i'], e: 'Avec ¬(i < n) on obtient i = n puis la postcondition.' },
  { k: 'exo', q: "Pour la fonction `abs(x)`, combien de cas faut-il au minimum pour couvrir toutes les branches de `if x < 0 then -x else x` ?", a: '2', w: ['1', '3', '4', '0', 'Tous les entiers'], e: 'Un x négatif et un x positif ou nul.' },
  { k: 'exo', q: "Une fonction contient deux `if` indépendants à la suite. Combien de chemins d'exécution ?", a: '4', w: ['2', '3', '1', '8', '6'], e: '2 × 2.' },
  { k: 'exo', q: "Alice veut signer un message pour Bob. Avec quelle clé chiffre-t-elle l'empreinte ?", a: 'Sa clé privée', w: ['La clé publique de Bob', 'La clé privée de Bob', 'Sa clé publique', 'Une clé symétrique partagée en clair', 'Aucune'], e: 'Bob vérifie avec la clé publique d\'Alice.' },
  { k: 'exo', q: "Combien de clés faut-il pour que 10 personnes communiquent deux à deux en chiffrement symétrique ?", a: '45', w: ['10', '20', '90', '100', '2'], e: 'Une clé par paire : 10 × 9 / 2. En asymétrique : 10 paires de clés.' },
]);
