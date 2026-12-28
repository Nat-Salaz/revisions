/* Bases de données (SQL, algèbre relationnelle) ★ */
AG.pool('bdd', {
  id: 'vocab', q: 'Que désigne en bases de données : {k} ?', rq: 'Quel terme correspond à : {k}',
  items: [
    ['une clé primaire', 'Un attribut ou groupe d\'attributs qui identifie chaque ligne de façon unique'],
    ['une clé étrangère', 'Un attribut qui fait référence à la clé primaire d\'une autre table'],
    ['la projection π', 'L\'opération qui ne garde que certaines colonnes'],
    ['la sélection σ', 'L\'opération qui ne garde que les lignes vérifiant une condition'],
    ['la jointure ⋈', 'L\'opération qui associe les lignes de deux tables vérifiant une condition'],
    ['le produit cartésien ×', 'L\'opération qui associe chaque ligne d\'une table à chaque ligne de l\'autre'],
    ['le renommage ρ', 'L\'opération qui change le nom d\'un attribut ou d\'une relation'],
    ['la division ÷', 'L\'opération qui donne les valeurs associées à toutes les valeurs d\'une autre relation'],
    ['une contrainte d\'intégrité référentielle', 'La règle qui impose que toute clé étrangère corresponde à une ligne existante'],
    ['un schéma de relation', 'Le nom d\'une relation avec la liste de ses attributs et leurs domaines'],
    ['une fonction d\'agrégation', 'Une fonction comme COUNT, SUM, AVG, MIN ou MAX qui résume plusieurs lignes'],
    ['le calcul relationnel', 'Un langage de requêtes déclaratif fondé sur la logique du premier ordre'],
    ['le théorème de Codd', 'L\'équivalence d\'expressivité entre algèbre relationnelle et calcul relationnel sûr'],
  ],
});

AG.pool('bdd', {
  id: 'sql', q: 'Quel mot-clé SQL sert à : {k} ?', rq: 'À quoi sert le mot-clé SQL {k} ?',
  items: [
    ['filtrer les lignes avant regroupement', 'WHERE'], ['filtrer les groupes après regroupement', 'HAVING'], ['regrouper les lignes', 'GROUP BY'],
    ['trier le résultat', 'ORDER BY'], ['supprimer les doublons du résultat', 'DISTINCT'], ['limiter le nombre de lignes renvoyées', 'LIMIT'],
    ['créer une table', 'CREATE TABLE'], ['supprimer une table', 'DROP TABLE'], ['ajouter des lignes', 'INSERT INTO'],
    ['modifier des lignes', 'UPDATE'], ['supprimer des lignes', 'DELETE FROM'], ['réunir les résultats de deux requêtes', 'UNION'],
    ['garder les lignes communes à deux requêtes', 'INTERSECT'], ['retirer les lignes d\'une requête présentes dans une autre', 'EXCEPT'],
    ['combiner deux tables selon une condition', 'JOIN … ON'], ['renommer une colonne ou une table', 'AS'],
  ],
});

const T_ELEVES = { type: 'table', cap: 'Table Eleve', head: ['id', 'nom', 'classe', 'note'], rows: [[1, 'Ada', 'A', 15], [2, 'Alan', 'B', 12], [3, 'Grace', 'A', 18], [4, 'Edsger', 'B', 9], [5, 'Barbara', 'A', 11]] };
AG.hand('bdd', [
  { q: "Combien de lignes renvoie `SELECT nom FROM Eleve WHERE note >= 12` ?", s: T_ELEVES, a: '3', w: ['2', '4', '5', '1', '0'], e: 'Ada (15), Alan (12), Grace (18).', k: 'exo' },
  { q: "Que renvoie `SELECT classe, COUNT(*) FROM Eleve GROUP BY classe` ?", s: T_ELEVES, a: '(A, 3) et (B, 2)', w: ['(A, 2) et (B, 3)', '5', '(A, 44) et (B, 21)', '(A, 3)', 'Une erreur'], e: 'Un groupe par classe, compté.', k: 'exo' },
  { q: "Que renvoie `SELECT classe, AVG(note) FROM Eleve GROUP BY classe HAVING AVG(note) > 12` ?", s: T_ELEVES, a: '(A, 14.67)', w: ['(B, 10.5)', '(A, 14.67) et (B, 10.5)', 'Rien', '(A, 44)', 'Une erreur'], e: 'A : (15 + 18 + 11) / 3 ≈ 14,67 ; B : 10,5, filtré par HAVING.', k: 'exo' },
  { q: "Que renvoie `SELECT MAX(note) FROM Eleve WHERE classe = 'B'` ?", s: T_ELEVES, a: '12', w: ['18', '9', '21', '10.5', '2'], e: 'Classe B : 12 et 9.', k: 'exo' },
  { q: "Que renvoie `SELECT nom FROM Eleve ORDER BY note DESC LIMIT 2` ?", s: T_ELEVES, a: 'Grace puis Ada', w: ['Ada puis Grace', 'Edsger puis Barbara', 'Grace puis Alan', 'Ada puis Alan', 'Grace seulement'], e: 'Tri décroissant : 18, 15, 12…', k: 'exo' },
  { q: "Quelle requête donne les élèves dont la note dépasse la moyenne générale ?", s: T_ELEVES, a: 'SELECT nom FROM Eleve WHERE note > (SELECT AVG(note) FROM Eleve)', w: ['SELECT nom FROM Eleve WHERE note > AVG(note)', 'SELECT nom FROM Eleve HAVING note > AVG(note)', 'SELECT nom, AVG(note) FROM Eleve', 'SELECT nom FROM Eleve GROUP BY note > AVG(note)', 'SELECT AVG(nom) FROM Eleve'], e: 'Un agrégat ne peut pas apparaître dans WHERE : on utilise une sous-requête.' },
  { q: "Quelle est la différence entre WHERE et HAVING ?", a: 'WHERE filtre les lignes avant GROUP BY, HAVING filtre les groupes après', w: ['Aucune', 'HAVING s\'utilise sans GROUP BY uniquement', 'WHERE filtre les groupes', 'HAVING est plus rapide', 'WHERE ne s\'utilise qu\'avec des jointures'], e: 'HAVING peut porter sur des agrégats.' },
  { q: "Quelle opération de l'algèbre relationnelle correspond à la clause WHERE ?", a: 'La sélection σ', w: ['La projection π', 'La jointure ⋈', 'Le renommage ρ', 'La division', 'Le produit ×'], e: 'SELECT correspond (piège classique) à la projection.' },
  { q: "Quelle opération de l'algèbre relationnelle correspond à la liste après SELECT ?", a: 'La projection π', w: ['La sélection σ', 'La jointure ⋈', 'L\'union', 'La différence', 'Le produit ×'], e: 'π garde certaines colonnes.' },
  { q: "Quelle optimisation classique de l'algèbre relationnelle réduit le coût d'une jointure ?", a: 'Pousser les sélections avant la jointure', w: ['Faire le produit cartésien d\'abord', 'Projeter après la jointure seulement', 'Remplacer la jointure par une union', 'Trier les deux tables par ordre décroissant', 'Dupliquer les tables'], e: 'σ_c(R ⋈ S) = σ_c(R) ⋈ S si c ne porte que sur R : moins de lignes à joindre.' },
  { q: "À quoi équivaut une jointure R ⋈_c S en algèbre relationnelle ?", a: 'σ_c(R × S)', w: ['π_c(R × S)', 'R ∪ S', 'σ_c(R) ∪ σ_c(S)', 'R − S', 'ρ_c(R × S)'], e: 'Sélection sur le produit cartésien.' },
  { q: "Combien de lignes a R × S si R a 4 lignes et S en a 5 ?", a: '20', w: ['9', '5', '4', '1', '45'], e: 'Toutes les paires.', k: 'exo' },
  { q: "Que fait `DELETE FROM Eleve` sans WHERE ?", a: 'Supprime toutes les lignes, la table reste', w: ['Supprime la table', 'Ne fait rien', 'Provoque une erreur', 'Supprime la première ligne', 'Supprime les doublons'], e: 'DROP TABLE supprime la table elle-même.' },
  { q: "Que renvoie `COUNT(colonne)` par rapport à `COUNT(*)` ?", a: 'COUNT(colonne) ignore les valeurs NULL', w: ['Ils sont toujours égaux', 'COUNT(colonne) compte les valeurs distinctes', 'COUNT(*) ignore les NULL', 'COUNT(colonne) renvoie la somme', 'COUNT(*) est interdit'], e: 'COUNT(DISTINCT c) compte les valeurs distinctes non nulles.' },
  { q: "Quel est le résultat de `NULL = NULL` en SQL ?", a: 'Inconnu (NULL), donc la ligne n\'est pas retenue par WHERE', w: ['Vrai', 'Faux', 'Une erreur', '0', '1'], e: 'Logique à trois valeurs : on teste avec IS NULL.' },
]);

AG.facts('bdd', {
  vrai: [
    'Une clé primaire ne peut pas contenir de valeur NULL.',
    'La sélection et la jointure commutent sous condition : on peut pousser σ vers les feuilles.',
    'Une table peut avoir plusieurs clés étrangères.',
    'L\'algèbre relationnelle et le calcul relationnel sûr ont le même pouvoir d\'expression (Codd).',
    'Le résultat d\'une requête est lui-même une relation.',
    'GROUP BY s\'exécute après WHERE et avant HAVING.',
    'La projection peut faire apparaître des doublons en SQL sans DISTINCT.',
    'Une jointure est une sélection appliquée à un produit cartésien.',
  ],
  faux: [
    ['SELECT correspond à la sélection σ de l\'algèbre relationnelle.', 'Il correspond à la projection ; WHERE correspond à σ.'],
    ['On peut écrire `WHERE COUNT(*) > 2`.', 'Un agrégat se filtre avec HAVING.'],
    ['Une clé étrangère doit être unique dans sa table.', 'Plusieurs lignes peuvent référencer la même ligne.'],
    ['`NULL = NULL` vaut vrai.', 'Le résultat est inconnu ; on utilise IS NULL.'],
    ['DELETE FROM T supprime le schéma de la table.', 'Il vide la table ; DROP TABLE la supprime.'],
    ['La jointure est toujours plus coûteuse que le produit cartésien.', 'Le produit cartésien est le pire cas de la jointure.'],
    ['ORDER BY s\'applique avant WHERE.', 'Le tri se fait à la fin.'],
    ['Une table SQL ne peut pas avoir de clé primaire composée de plusieurs attributs.', 'Une clé peut être composite.'],
  ],
});
