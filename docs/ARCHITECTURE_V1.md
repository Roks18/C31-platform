# C31 — Architecture fonctionnelle V1

## 1. Objectif
Créer une plateforme communautaire d'apprentissage destinée à la cohorte Holberton C31.
La plateforme doit être accessible publiquement, avec un compte facultatif.

## 2. Principes non négociables
- Le contenu original Holberton est conservé sans réécriture.
- Les contenus pédagogiques créés pour C31 sont séparés du programme original.
- Les données officielles, l'auto-évaluation et la progression personnelle sont distinctes.
- La progression et les informations personnelles sont privées par défaut.
- Tous les étudiants peuvent proposer des contributions.
- Les contributions sont vérifiées avant publication.
- La V1 doit rester simple, sécurisée, rapide et évolutive.

## 3. Modules de la plateforme

### Accueil
Présentation générale pour les visiteurs.
Contenu personnalisé lorsque l'utilisateur est connecté.

### Programme Holberton
Catalogue original organisé en cinq catégories :
1. Holberton Tools
2. S.E.I.P. - Trimester 1
3. S.E.I.P. - AI introduction
4. S.E.I.P. - Integration Projects
5. S.E.I.P. - Advanced Topics

Chaque projet conserve son identifiant, son titre original, son URL,
ses tâches, ses ressources et son état de récupération.

### Apprendre
Cours pédagogiques créés pour faciliter la compréhension.
Ces cours peuvent être reliés aux projets Holberton, sans remplacer leur contenu.

### Bibliothèque
Collections de ressources : livres, PDF, vidéos, documentation
et ressources informatiques classées par thème et difficulté.

### Explorer
Glossaire, acronymes, outils informatiques et laboratoires en ligne.

### Comprendre
Explications, notions et guides complémentaires.

### Entraide
Liens vers les serveurs et salons Discord de la cohorte.
Pas de forum interne en V1.

### Contributions
Propositions de ressources, corrections et contenus étudiants.
Publication après modération.

### Mon espace
Favoris, historique, progression personnelle et contributions.
Compte facultatif pour utiliser ces fonctions.

## 4. Architecture technique
- Frontend : React + TypeScript + Vite.
- Navigation : React Router.
- Interface : Tailwind CSS et Lucide.
- Backend envisagé : Supabase.
- Base de données : PostgreSQL via Supabase.
- Hébergement envisagé : Cloudflare Pages.
- Dépôt et suivi du code : GitHub.

Le backend et l'authentification seront configurés après validation
des modèles de données et des besoins d'accès.

## 5. Modèle de données à préparer
- categories : catégories du programme.
- projects : projets Holberton originaux.
- tasks : tâches Holberton originales.
- resources : ressources récupérées.
- learning_courses : cours pédagogiques C31.
- learning_sections : chapitres et leçons.
- library_items : ressources de la bibliothèque.
- glossary_terms : définitions et acronymes.
- tools : outils et laboratoires.
- profiles : profils utilisateurs.
- progress : progression personnelle.
- favorites : favoris.
- contributions : propositions étudiantes.
- contribution_reviews : modération.

Les associations non vérifiées ne doivent pas être inventées.

## 6. Règles d'accès V1
- Visiteur : consultation des contenus publics.
- Utilisateur connecté : favoris, historique, progression et contributions.
- Administrateur : gestion de la plateforme et modération.
- Progression privée par défaut.
- Aucun contenu étudiant publié sans validation.

## 7. Ordre de réalisation
1. Architecture et règles fonctionnelles.
2. Audit et normalisation des données.
3. Modèle de données et relations.
4. Navigation et structure des pages.
5. Fonctionnalités principales.
6. Authentification et sécurité.
7. Design de l'interface.
8. Tests, corrections et déploiement.

## 8. Hors périmètre V1
- Forum interne.
- Notifications.
- Personnalisation libre du tableau de bord.
- Traduction automatique du contenu Holberton.
- Recherche sémantique avancée.
