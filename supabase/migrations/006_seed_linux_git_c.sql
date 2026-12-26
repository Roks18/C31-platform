BEGIN;

WITH q(id, section_id, position, title, prompt, options, answer, explanation) AS (
VALUES
-- LINUX
('c3100601-0000-4000-8000-000000000001','c3100001-0000-4000-8000-000000000011',4,'Compter les erreurs dans un fichier','Que retourne grep -c "error" app.log ?','["Le nombre de lignes contenant error","Le nombre total de mots","Le nombre de fichiers","Le contenu des lignes correspondantes"]','Le nombre de lignes contenant error','grep -c compte les lignes qui correspondent au motif, pas le nombre total de correspondances.'),
('c3100601-0000-4000-8000-000000000002','c3100001-0000-4000-8000-000000000012',4,'Comprendre chmod 640','Que signifient les permissions 640 ?','["Propriétaire lecture et écriture, groupe lecture, autres aucun droit","Propriétaire tous les droits, groupe lecture, autres aucun droit","Propriétaire lecture seule, groupe écriture, autres lecture","Tout le monde lecture et écriture"]','Propriétaire lecture et écriture, groupe lecture, autres aucun droit','6 correspond à lecture et écriture, 4 à lecture seule et 0 à aucun droit.'),
('c3100601-0000-4000-8000-000000000003','c3100001-0000-4000-8000-000000000013',4,'Observer les processus','Quelle commande affiche une liste détaillée des processus en cours ?','["ps aux","pwd","chmod","mkdir"]','ps aux','ps aux affiche les processus avec leurs utilisateurs et plusieurs informations utiles.'),
('c3100601-0000-4000-8000-000000000004','c3100001-0000-4000-8000-000000000013',5,'Arrêter proprement un processus','Quelle commande envoie un signal de terminaison à un processus identifié par son PID ?','["kill -TERM PID","rm PID","chmod PID","cd PID"]','kill -TERM PID','SIGTERM demande au processus de terminer proprement. Il peut effectuer son nettoyage avant de quitter.'),

-- GIT
('c3100602-0000-4000-8000-000000000001','c3100002-0000-4000-8000-000000000011',4,'Vérifier son dépôt','Quelle commande permet de voir les fichiers modifiés et leur état dans Git ?','["git status","git log","git init","git clone"]','git status','git status affiche les changements non suivis, modifiés ou préparés pour le prochain commit.'),
('c3100602-0000-4000-8000-000000000002','c3100002-0000-4000-8000-000000000012',4,'Préparer une partie des changements','À quoi sert git add -p ?','["Choisir interactivement les parties à ajouter à l index","Supprimer les commits précédents","Fusionner deux branches","Envoyer les changements sur GitHub"]','Choisir interactivement les parties à ajouter à l index','git add -p permet de sélectionner précisément les portions de modifications à préparer.'),
('c3100602-0000-4000-8000-000000000003','c3100002-0000-4000-8000-000000000013',4,'Résoudre un conflit','Que signifient les marqueurs <<<<<<< et ======= dans un fichier en conflit ?','["Ils délimitent les versions concurrentes à examiner","Ils indiquent une erreur de compilation","Ils marquent le début et la fin du dépôt","Ils indiquent un fichier supprimé"]','Ils délimitent les versions concurrentes à examiner','Ces marqueurs délimitent les changements concurrents. Il faut choisir ou combiner le contenu puis supprimer les marqueurs.'),
('c3100602-0000-4000-8000-000000000004','c3100002-0000-4000-8000-000000000013',5,'Annuler un commit partagé','Quelle commande annule les effets d un commit en créant un nouveau commit ?','["git revert","git reset --hard","git clean -fd","git branch -D"]','git revert','git revert crée un nouveau commit qui inverse les changements du commit ciblé, sans réécrire l historique partagé.'),

-- C
('c3100603-0000-4000-8000-000000000001','c3100003-0000-4000-8000-000000000011',4,'Accéder à un tableau','Quel est le premier indice valide d un tableau int tab[5] en C ?','["0","1","-1","5"]','0','Les indices des tableaux en C commencent à zéro. Pour cinq éléments, les indices valides vont de 0 à 4.'),
('c3100603-0000-4000-8000-000000000002','c3100003-0000-4000-8000-000000000012',4,'Comprendre sizeof','Dans la fonction où int tab[10] est déclaré, que représente sizeof(tab) ?','["La taille totale du tableau en octets","Le nombre de cases du tableau","La taille du premier élément uniquement","La taille de son adresse mémoire"]','La taille totale du tableau en octets','Dans la portée où le tableau est réellement déclaré, sizeof donne sa taille totale en octets.'),
('c3100603-0000-4000-8000-000000000003','c3100003-0000-4000-8000-000000000013',4,'Lire un pointeur','Si int x = 7 et int *p = &x, que vaut *p ?','["7","L adresse de x","La valeur de p en octets","0"]','7','p contient l adresse de x. L opérateur * permet d accéder à la valeur stockée à cette adresse.'),
('c3100603-0000-4000-8000-000000000004','c3100003-0000-4000-8000-000000000014',4,'Libérer une allocation','Quelle fonction permet de libérer une zone mémoire obtenue avec malloc ?','["free","delete","remove","clear"]','free','free libère une allocation dynamique obtenue avec malloc, calloc ou realloc.')
)
INSERT INTO public.learning_exercises
(id, section_id, position, exercise_type, title, prompt, options, status, evaluation_mode, max_score, allow_hints, hints, rubric, metadata)
SELECT id::uuid, section_id::uuid, position, 'multiple_choice', title, prompt,
       options::jsonb, 'published', 'automatic', 1, true, '[]'::jsonb, '[]'::jsonb, '{}'::jsonb
FROM q
ON CONFLICT (id) DO UPDATE SET
  section_id = EXCLUDED.section_id,
  position = EXCLUDED.position,
  title = EXCLUDED.title,
  prompt = EXCLUDED.prompt,
  options = EXCLUDED.options,
  status = EXCLUDED.status,
  evaluation_mode = EXCLUDED.evaluation_mode,
  max_score = EXCLUDED.max_score;

WITH q(id, answer, explanation) AS (
VALUES
('c3100601-0000-4000-8000-000000000001','Le nombre de lignes contenant error','grep -c compte les lignes qui correspondent au motif, pas le nombre total de correspondances.'),
('c3100601-0000-4000-8000-000000000002','Propriétaire lecture et écriture, groupe lecture, autres aucun droit','6 correspond à lecture et écriture, 4 à lecture seule et 0 à aucun droit.'),
('c3100601-0000-4000-8000-000000000003','ps aux','ps aux affiche les processus avec leurs utilisateurs et plusieurs informations utiles.'),
('c3100601-0000-4000-8000-000000000004','kill -TERM PID','SIGTERM demande au processus de terminer proprement.'),
('c3100602-0000-4000-8000-000000000001','git status','git status affiche les changements non suivis, modifiés ou préparés pour le prochain commit.'),
('c3100602-0000-4000-8000-000000000002','Choisir interactivement les parties à ajouter à l index','git add -p permet de sélectionner précisément les portions de modifications à préparer.'),
('c3100602-0000-4000-8000-000000000003','Ils délimitent les versions concurrentes à examiner','Ces marqueurs délimitent les changements concurrents. Il faut résoudre le conflit et supprimer les marqueurs.'),
('c3100602-0000-4000-8000-000000000004','git revert','git revert crée un nouveau commit qui inverse les changements du commit ciblé.'),
('c3100603-0000-4000-8000-000000000001','0','Les indices des tableaux en C commencent à zéro.'),
('c3100603-0000-4000-8000-000000000002','La taille totale du tableau en octets','Dans la portée où le tableau est déclaré, sizeof donne sa taille totale en octets.'),
('c3100603-0000-4000-8000-000000000003','7','p contient l adresse de x. *p permet de lire la valeur stockée à cette adresse.'),
('c3100603-0000-4000-8000-000000000004','free','free libère une allocation dynamique obtenue avec malloc, calloc ou realloc.')
)
INSERT INTO public.learning_exercise_answers (exercise_id, correct_answer, explanation)
SELECT id::uuid, to_jsonb(answer::text), explanation
FROM q
ON CONFLICT (exercise_id) DO UPDATE SET
  correct_answer = EXCLUDED.correct_answer,
  explanation = EXCLUDED.explanation;

COMMIT;
