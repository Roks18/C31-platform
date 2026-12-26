BEGIN;

-- 1. Ajouter une quatrième leçon Linux
INSERT INTO public.learning_sections (id, course_id, position, title, content)
VALUES (
    'c3100001-0000-4000-8000-000000000015',
    'c3100001-0000-4000-8000-000000000001',
    4,
    '4. Automatiser et diagnostiquer avec Linux',
    E'# Automatiser et diagnostiquer avec Linux\n\n## Objectifs\n- Enchaîner plusieurs commandes.\n- Rechercher des informations dans les fichiers.\n- Comprendre les processus et les services.\n- Écrire un petit script Bash.\n\n## 1. Enchaîner les commandes\nLe caractère `&&` exécute la seconde commande uniquement si la première réussit. Le caractère `|` transmet la sortie d’une commande à une autre.\n\n## 2. Rechercher dans les fichiers\n`grep` recherche un texte dans un fichier. `find` recherche des fichiers selon leur nom ou leurs caractéristiques.\n\n## 3. Diagnostiquer\n`ps` affiche les processus. `df -h` affiche l’espace disque. `free -h` affiche l’utilisation de la mémoire.\n\n## 4. Premiers scripts Bash\nUn script Bash contient des commandes exécutées dans l’ordre. La première ligne peut être `#!/bin/bash`. On peut le rendre exécutable avec `chmod +x script.sh`.\n\n## À retenir\nToujours vérifier le répertoire courant, les droits et les messages d’erreur avant de lancer une commande.'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Ajouter une quatrième leçon Git
INSERT INTO public.learning_sections (id, course_id, position, title, content)
VALUES (
    'c3100002-0000-4000-8000-000000000014',
    'c3100002-0000-4000-8000-000000000001',
    4,
    '4. Résoudre les conflits et sécuriser son workflow',
    E'# Résoudre les conflits et sécuriser son workflow\n\n## Objectifs\n- Comprendre pourquoi un conflit apparaît.\n- Résoudre un conflit simplement.\n- Vérifier les changements avant un commit.\n- Utiliser un workflow de collaboration fiable.\n\n## 1. Pourquoi un conflit ?\nUn conflit apparaît lorsque Git ne peut pas fusionner automatiquement des modifications incompatibles.\n\n## 2. Identifier un conflit\n`git status` indique les fichiers concernés. Ouvre le fichier et repère les marqueurs `<<<<<<<`, `=======` et `>>>>>>>`.\n\n## 3. Résoudre le conflit\nChoisis le contenu à conserver, supprime les marqueurs, puis vérifie le résultat. Utilise `git add` et termine la fusion avec un commit si nécessaire.\n\n## 4. Prévenir les problèmes\nRécupère régulièrement les changements distants, travaille sur une branche dédiée et fais des commits clairs.\n\n## À retenir\nNe supprime jamais un conflit sans comprendre les modifications des deux côtés.'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Ajouter des travaux pratiques Linux et Git
DO $$
DECLARE
    r RECORD;
    v_exercise_id UUID;
    v_position INTEGER;
BEGIN
    FOR r IN
        SELECT * FROM (VALUES
            (
                'c3100001-0000-4000-8000-000000000011'::uuid,
                'TP Linux : explorer et identifier des fichiers',
                'Tu dois retrouver un fichier nommé rapport.txt dans ton dossier personnel et vérifier son contenu.',
                '1. Affiche ton répertoire actuel avec pwd. 2. Liste les fichiers avec ls -la. 3. Recherche rapport.txt avec find. 4. Affiche son contenu avec cat.',
                'Le fichier rapport.txt est localisé et son contenu est affiché.',
                '["Utiliser pwd pour connaître le point de départ.","find permet de rechercher dans une arborescence."]'::jsonb,
                '[{"criterion":"Commandes adaptées","points":4},{"criterion":"Recherche correcte","points":3},{"criterion":"Vérification du résultat","points":3}]'::jsonb
            ),
            (
                'c3100001-0000-4000-8000-000000000012'::uuid,
                'TP Linux : organiser une sauvegarde',
                'Tu dois créer un dossier sauvegarde et y copier le fichier notes.txt.',
                '1. Crée le dossier sauvegarde. 2. Copie notes.txt dans ce dossier. 3. Vérifie que la copie existe. 4. Compare les deux fichiers.',
                'Le dossier sauvegarde contient une copie de notes.txt.',
                '["mkdir crée un dossier.","cp copie un fichier."]'::jsonb,
                '[{"criterion":"Création du dossier","points":3},{"criterion":"Copie du fichier","points":4},{"criterion":"Vérification de la copie","points":3}]'::jsonb
            ),
            (
                'c3100001-0000-4000-8000-000000000013'::uuid,
                'TP Linux : diagnostiquer un problème de permissions',
                'Un utilisateur ne peut pas lire un fichier. Tu dois examiner ses permissions et expliquer le problème.',
                '1. Crée un fichier test.txt. 2. Affiche ses permissions avec ls -l. 3. Modifie les droits avec chmod pour autoriser la lecture au propriétaire. 4. Vérifie le résultat.',
                'Les permissions affichent le droit de lecture pour le propriétaire.',
                '["ls -l affiche les permissions.","chmod modifie les permissions."]'::jsonb,
                '[{"criterion":"Lecture correcte des droits","points":3},{"criterion":"Utilisation adaptée de chmod","points":4},{"criterion":"Vérification finale","points":3}]'::jsonb
            ),
            (
                'c3100001-0000-4000-8000-000000000015'::uuid,
                'TP Linux : créer un script de diagnostic',
                'Tu dois créer un script Bash qui affiche le répertoire courant, l’identité de l’utilisateur et l’espace disque disponible.',
                'Crée un fichier diagnostic.sh contenant les commandes pwd, whoami et df -h. Rends-le exécutable puis lance-le.',
                'Le script affiche le répertoire courant, le nom de l’utilisateur et les informations sur l’espace disque.',
                '["Un script Bash peut contenir plusieurs commandes.","chmod +x rend le script exécutable."]'::jsonb,
                '[{"criterion":"Script correctement écrit","points":4},{"criterion":"Droits d’exécution corrects","points":2},{"criterion":"Résultat conforme","points":4}]'::jsonb
            ),
            (
                'c3100002-0000-4000-8000-000000000011'::uuid,
                'TP Git : initialiser un dépôt',
                'Tu démarres un petit projet local et tu dois suivre ses modifications avec Git.',
                'Crée un dossier projet-demo, initialise un dépôt Git, crée README.md, puis affiche son état.',
                'Le dépôt est initialisé et README.md apparaît comme fichier non suivi.',
                '["git init initialise un dépôt.","git status affiche son état."]'::jsonb,
                '[{"criterion":"Initialisation du dépôt","points":4},{"criterion":"Création du fichier","points":2},{"criterion":"Vérification avec git status","points":4}]'::jsonb
            ),
            (
                'c3100002-0000-4000-8000-000000000012'::uuid,
                'TP Git : créer un commit propre',
                'Tu dois enregistrer une modification dans l’historique du projet.',
                'Modifie README.md, affiche git status, ajoute le fichier avec git add, crée un commit avec un message explicite puis consulte git log.',
                'Un nouveau commit apparaît dans l’historique avec le message choisi.',
                '["git add prépare les changements.","git log affiche les commits."]'::jsonb,
                '[{"criterion":"Préparation des changements","points":3},{"criterion":"Message de commit explicite","points":3},{"criterion":"Vérification de l’historique","points":4}]'::jsonb
            ),
            (
                'c3100002-0000-4000-8000-000000000013'::uuid,
                'TP GitHub : préparer une Pull Request',
                'Tu dois proposer une modification sans travailler directement sur la branche principale.',
                'Crée une branche feature-documentation, modifie README.md, crée un commit puis prépare les étapes nécessaires pour publier la branche et ouvrir une Pull Request.',
                'Une branche dédiée contient un commit prêt à être proposé dans une Pull Request.',
                '["git switch -c crée et active une branche.","Une Pull Request propose des changements à intégrer."]'::jsonb,
                '[{"criterion":"Création de la branche","points":3},{"criterion":"Commit de la modification","points":3},{"criterion":"Compréhension de la Pull Request","points":4}]'::jsonb
            ),
            (
                'c3100002-0000-4000-8000-000000000014'::uuid,
                'TP Git : résoudre un conflit de fusion',
                'Deux branches ont modifié la même ligne d’un fichier. Tu dois résoudre le conflit.',
                'Crée une branche, modifie une ligne et crée un commit. Reviens sur la branche principale, modifie la même ligne et crée un commit. Fusionne ensuite la branche et résous le conflit si Git en signale un.',
                'Le conflit est résolu, les marqueurs ont disparu et le dépôt ne signale plus de fusion en cours.',
                '["git status indique les fichiers en conflit.","Après résolution, ajoute le fichier avec git add."]'::jsonb,
                '[{"criterion":"Identification du conflit","points":3},{"criterion":"Résolution cohérente","points":4},{"criterion":"Finalisation et vérification","points":3}]'::jsonb
            )
        ) AS activities(section_id, title, prompt, instructions, expected_output, hints, rubric)
    LOOP
        IF NOT EXISTS (
            SELECT 1
            FROM public.learning_exercises
            WHERE section_id = r.section_id
              AND title = r.title
        ) THEN
            SELECT COALESCE(MAX(position), 0) + 1
            INTO v_position
            FROM public.learning_exercises
            WHERE section_id = r.section_id;

            INSERT INTO public.learning_exercises (
                section_id,
                position,
                exercise_type,
                title,
                prompt,
                options,
                status,
                evaluation_mode,
                rubric,
                instructions,
                expected_output,
                max_score,
                allow_hints,
                hints,
                metadata
            )
            VALUES (
                r.section_id,
                v_position,
                CASE
                    WHEN r.section_id::text LIKE 'c3100001-%' THEN 'terminal_lab'
                    ELSE 'guided_lab'
                END,
                r.title,
                r.prompt,
                '[]'::jsonb,
                'published',
                'manual',
                r.rubric,
                r.instructions,
                r.expected_output,
                10,
                true,
                r.hints,
                jsonb_build_object('source', 'C31 Platform', 'activity', 'practical')
            );
        END IF;
    END LOOP;
END $$;

COMMIT;
