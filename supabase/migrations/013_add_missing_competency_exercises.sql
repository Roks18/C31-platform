BEGIN;

WITH nouveaux_exercices (
  id, section_id, title, prompt, instructions,
  expected_output, hints, rubric, competency_id
) AS (
  VALUES
  (
    '01300001-0000-4000-8000-000000000001'::uuid,
    'c3100003-0000-4000-8000-000000000014'::uuid,
    'TP C : organiser un programme en plusieurs fichiers',
    'Tu dois organiser un petit programme C en plusieurs fichiers afin de séparer les déclarations, les fonctions et le programme principal.',
    'Crée trois fichiers : main.c, operations.c et operations.h. Déclare dans le fichier header une fonction additionnant deux entiers. Implémente cette fonction dans operations.c et appelle-la depuis main.c. Compile les trois fichiers ensemble.',
    'Le programme compile sans erreur et affiche le résultat attendu de l''addition.',
    '["Un fichier .h contient les déclarations.","Un fichier .c contient les implémentations.","Utilise #include pour importer le header."]'::jsonb,
    '[{"criterion":"Séparation correcte des fichiers","points":3},{"criterion":"Déclaration et implémentation cohérentes","points":3},{"criterion":"Compilation et exécution correctes","points":4}]'::jsonb,
    '7466c29b-88cf-45e1-ac5a-4751d4624c3f'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000002'::uuid,
    'c3100005-0000-4000-8000-000000000014'::uuid,
    'TP Cybersécurité : concevoir des règles de filtrage réseau',
    'Une petite entreprise souhaite limiter les communications autorisées sur son réseau. Propose des règles de filtrage adaptées à ses besoins.',
    'À partir des besoins suivants, rédige une politique de filtrage : autoriser HTTPS vers le serveur web, autoriser SSH uniquement depuis le réseau d''administration, bloquer les connexions entrantes non sollicitées et documenter chaque règle. Ne configure pas de pare-feu sur une machine réelle.',
    'Une politique lisible qui précise la source, la destination, le protocole, le port, l''action et la justification de chaque règle.',
    '["Applique le principe du moindre privilège.","Distingue les flux entrants et sortants.","Une règle doit être justifiée."]'::jsonb,
    '[{"criterion":"Règles cohérentes avec les besoins","points":4},{"criterion":"Principe du moindre privilège","points":3},{"criterion":"Documentation et justification","points":3}]'::jsonb,
    'c7c9d0fb-4b3c-4ece-9b33-16576d56e808'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000003'::uuid,
    'c3100005-0000-4000-8000-000000000014'::uuid,
    'TP Cybersécurité : analyser des journaux de sécurité',
    'Tu disposes d''extraits fictifs de journaux. Identifie les événements qui pourraient révéler une activité suspecte.',
    'Analyse les événements suivants : plusieurs échecs de connexion pour un même compte, une connexion réussie depuis une adresse inhabituelle, puis une élévation de privilèges. Classe les événements, relève les indices et propose les vérifications à effectuer.',
    'Un rapport qui distingue les événements normaux des signaux suspects et propose des actions de vérification.',
    '["Regarde la fréquence des événements.","Compare les comptes, les adresses et les heures.","Un événement isolé ne prouve pas une compromission."]'::jsonb,
    '[{"criterion":"Repérage des événements suspects","points":4},{"criterion":"Analyse et corrélation des indices","points":3},{"criterion":"Pertinence des vérifications proposées","points":3}]'::jsonb,
    'b895dbe0-f794-4b98-bd14-18751a3d2a95'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000004'::uuid,
    'c3100002-0000-4000-8000-000000000012'::uuid,
    'TP Git : lire et comparer l''historique',
    'Tu rejoins un projet dont tu dois comprendre les dernières modifications avant de contribuer.',
    'Dans un dépôt de test, réalise plusieurs commits. Utilise git log pour consulter l''historique, git show pour examiner un commit et git diff pour comparer deux états. Présente les changements observés.',
    'Un historique lisible et une explication claire des différences entre les versions.',
    '["git log affiche les commits.","git show détaille un commit.","git diff compare des modifications."]'::jsonb,
    '[{"criterion":"Utilisation correcte de git log","points":3},{"criterion":"Inspection pertinente avec git show","points":3},{"criterion":"Comparaison correcte avec git diff","points":4}]'::jsonb,
    '29654eae-f2d9-420f-a2e6-5c786464c45b'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000005'::uuid,
    'c3100002-0000-4000-8000-000000000012'::uuid,
    'TP Git : créer et gérer des branches',
    'Tu dois développer une fonctionnalité sans modifier directement la branche principale.',
    'Crée une branche nommée feature/documentation. Effectue une modification et un commit sur cette branche. Reviens sur la branche principale et vérifie que la modification n''y apparaît pas avant fusion.',
    'Une branche dédiée contenant le commit de la fonctionnalité, sans modification accidentelle de la branche principale.',
    '["Utilise git branch pour consulter les branches.","Utilise git switch pour changer de branche.","Vérifie le résultat avec git log."]'::jsonb,
    '[{"criterion":"Création correcte de la branche","points":3},{"criterion":"Travail isolé sur la branche","points":3},{"criterion":"Vérification de l''historique et des branches","points":4}]'::jsonb,
    '781f076c-7daa-4ebe-b802-037e17908efb'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000006'::uuid,
    'c3100002-0000-4000-8000-000000000013'::uuid,
    'TP Git : configurer un dépôt distant',
    'Tu dois relier un dépôt Git local à un dépôt distant et vérifier sa configuration.',
    'Sur un dépôt de test, configure un dépôt distant nommé origin avec une URL fictive ou un dépôt personnel de test. Utilise git remote -v et explique la différence entre le dépôt local et le dépôt distant.',
    'Le dépôt distant origin est correctement enregistré et ses URL sont identifiables.',
    '["git remote -v affiche les dépôts distants.","git remote add ajoute un dépôt distant.","Ne publie aucun secret dans une URL."]'::jsonb,
    '[{"criterion":"Configuration correcte du dépôt distant","points":4},{"criterion":"Vérification des URL","points":3},{"criterion":"Explication du fonctionnement","points":3}]'::jsonb,
    '192f76af-0a6d-45e0-9d8b-60748c5fa419'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000007'::uuid,
    'c3100002-0000-4000-8000-000000000013'::uuid,
    'TP Git : utiliser clone, fetch, pull et push',
    'Tu dois récupérer un projet distant, synchroniser ton dépôt local et publier une modification.',
    'Sur un dépôt distant de test, réalise un clone. Explique ce que récupère git fetch, synchronise ta branche avec git pull, puis publie un commit avec git push. Vérifie l''état final du dépôt.',
    'Le dépôt local est synchronisé et le commit attendu est présent sur le dépôt distant.',
    '["clone crée une copie locale du dépôt.","fetch récupère les informations distantes sans fusion automatique.","pull récupère et intègre les changements.","push envoie les commits locaux."]'::jsonb,
    '[{"criterion":"Clonage correct du dépôt","points":2},{"criterion":"Différence fetch et pull comprise","points":3},{"criterion":"Publication correcte avec push","points":3},{"criterion":"Vérification finale","points":2}]'::jsonb,
    'e9cee542-a1f8-4d2d-9555-83964c220e45'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000008'::uuid,
    'c3100001-0000-4000-8000-000000000011'::uuid,
    'TP Linux : comprendre le fonctionnement d''un système',
    'Tu dois identifier les principaux composants d''un système Linux et expliquer leur rôle.',
    'À l''aide des commandes uname, ps, free et df, recueille des informations sur le noyau, les processus, la mémoire et l''espace disque. Présente le rôle de chaque composant et explique la différence entre noyau et shell.',
    'Un compte rendu qui identifie correctement le noyau, le shell, les processus, la mémoire et les systèmes de fichiers.',
    '["uname affiche des informations sur le système.","ps permet d''observer les processus.","free affiche l''utilisation de la mémoire.","df présente l''espace disque."]'::jsonb,
    '[{"criterion":"Identification des composants","points":4},{"criterion":"Utilisation pertinente des commandes","points":3},{"criterion":"Explications correctes","points":3}]'::jsonb,
    '52984a0f-6545-4ce2-80ff-77a829048e22'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000009'::uuid,
    'c3100001-0000-4000-8000-000000000013'::uuid,
    'TP Linux : gérer utilisateurs, groupes et identifiants',
    'Tu dois comprendre comment Linux identifie les utilisateurs et organise leurs appartenances aux groupes.',
    'Dans un environnement de test autorisé, consulte id, whoami, getent passwd et getent group. Identifie l''UID, le GID principal et les groupes secondaires d''un utilisateur. Explique l''intérêt de cette organisation.',
    'Un compte rendu qui distingue correctement utilisateur, UID, groupe, GID et groupes secondaires.',
    '["id affiche les identifiants et groupes.","whoami indique l''utilisateur courant.","Les UID et GID sont des identifiants numériques."]'::jsonb,
    '[{"criterion":"Lecture correcte des identifiants","points":4},{"criterion":"Compréhension des groupes","points":3},{"criterion":"Explication des permissions associées","points":3}]'::jsonb,
    '9c3fd955-2d79-4485-95e9-62f56130c130'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000010'::uuid,
    'c3100001-0000-4000-8000-000000000015'::uuid,
    'TP Linux : consulter et interpréter les journaux',
    'Un service Linux semble rencontrer des erreurs. Tu dois examiner les journaux pour identifier les événements utiles au diagnostic.',
    'Sur une machine de test, utilise journalctl pour consulter les événements récents. Filtre les messages liés à un service disponible et identifie les erreurs, avertissements et événements informatifs. Ne modifie pas les journaux.',
    'Un compte rendu chronologique qui cite les événements importants et propose une piste de diagnostic justifiée.',
    '["journalctl consulte les journaux du système.","Utilise -u pour filtrer un service.","Utilise --since pour limiter la période."]'::jsonb,
    '[{"criterion":"Consultation correcte des journaux","points":3},{"criterion":"Identification et interprétation des événements","points":4},{"criterion":"Diagnostic argumenté","points":3}]'::jsonb,
    'fe5c962e-1f84-49ff-8ff8-543033133f24'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000011'::uuid,
    'c3100004-0000-4000-8000-000000000011'::uuid,
    'TP Réseaux : comprendre VLAN et segmentation',
    'Une organisation souhaite séparer son réseau administratif, son réseau informatique et son réseau invité.',
    'Propose un plan de segmentation logique avec trois VLAN. Pour chacun, indique un identifiant, un nom, son usage et les communications qui doivent être autorisées ou interdites entre les VLAN. Justifie les règles proposées.',
    'Un schéma ou tableau de segmentation cohérent qui explique les frontières entre les réseaux.',
    '["Un VLAN crée un domaine logique distinct.","La segmentation limite les communications inutiles.","Prévois les règles de communication inter-VLAN."]'::jsonb,
    '[{"criterion":"Définition cohérente des VLAN","points":3},{"criterion":"Segmentation adaptée aux usages","points":3},{"criterion":"Règles inter-VLAN et justification","points":4}]'::jsonb,
    '1e8a5fca-ad62-47af-a946-7666eedbe464'::uuid
  ),
  (
    '01300001-0000-4000-8000-000000000012'::uuid,
    'c3100004-0000-4000-8000-000000000013'::uuid,
    'TP Réseaux : analyser une capture avec Wireshark',
    'Tu dois examiner une capture réseau de laboratoire pour identifier les protocoles et comprendre les échanges.',
    'Ouvre une capture de démonstration ou un fichier PCAP fourni dans un environnement de formation. Identifie les adresses source et destination, les protocoles utilisés et quelques échanges DNS ou TCP. Utilise des filtres d''affichage adaptés et explique tes observations.',
    'Un rapport qui identifie correctement plusieurs échanges et explique les filtres utilisés.',
    '["Commence par observer la liste des paquets.","Utilise dns ou tcp comme filtres d''affichage.","Distingue les adresses IP et les ports."]'::jsonb,
    '[{"criterion":"Identification des protocoles et adresses","points":3},{"criterion":"Utilisation pertinente des filtres","points":3},{"criterion":"Interprétation des échanges","points":4}]'::jsonb,
    'e1418a3a-ae53-48ff-81c2-4291450d90e2'::uuid
  )
),
insertion AS (
  INSERT INTO public.learning_exercises (
    id, section_id, position, exercise_type, title, prompt,
    options, status, instructions, expected_output,
    evaluation_mode, rubric, max_score, time_limit_minutes,
    allow_hints, hints, metadata
  )
  SELECT
    n.id,
    n.section_id,
    COALESCE((
      SELECT MAX(e.position)
      FROM public.learning_exercises e
      WHERE e.section_id = n.section_id
    ), 0) + ROW_NUMBER() OVER (
      PARTITION BY n.section_id ORDER BY n.id
    ),
    'guided_lab',
    n.title,
    n.prompt,
    '[]'::jsonb,
    'published',
    n.instructions,
    n.expected_output,
    'manual',
    n.rubric,
    10,
    25,
    true,
    n.hints,
    jsonb_build_object('competency_id', n.competency_id, 'source', 'migration_013')
  FROM nouveaux_exercices n
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.learning_exercises e
    WHERE e.id = n.id
  )
  RETURNING id
)
INSERT INTO public.learning_activity_competencies (
  exercise_id, competency_id, target_level, weight, is_required
)
SELECT
  n.id,
  n.competency_id,
  2,
  1.0,
  true
FROM nouveaux_exercices n
WHERE EXISTS (
  SELECT 1
  FROM public.learning_exercises e
  WHERE e.id = n.id
)
AND NOT EXISTS (
  SELECT 1
  FROM public.learning_activity_competencies lac
  WHERE lac.exercise_id = n.id
    AND lac.competency_id = n.competency_id
);

COMMIT;
