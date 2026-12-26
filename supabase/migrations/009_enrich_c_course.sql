BEGIN;

DO $$
DECLARE
    r RECORD;
    v_position INTEGER;
BEGIN
    FOR r IN
        SELECT * FROM (VALUES
            (
                'c3100003-0000-4000-8000-000000000011'::uuid,
                'TP C : compiler et exécuter un programme',
                'Tu dois créer un programme C qui affiche le message Bonjour C !',
                'Crée un fichier main.c. Ajoute les directives nécessaires et une fonction main qui affiche Bonjour C ! avec printf. Compile avec gcc -Wall -Werror -Wextra -pedantic -std=gnu89 main.c -o main puis exécute le programme.',
                'Le programme compile sans erreur et affiche Bonjour C !',
                '["La fonction principale s’appelle main.","La fonction printf permet d’afficher du texte.","N’oublie pas le point-virgule."]'::jsonb,
                '[{"criterion":"Structure correcte du programme","points":3},{"criterion":"Compilation sans erreur","points":4},{"criterion":"Affichage attendu","points":3}]'::jsonb,
                'guided_lab'
            ),
            (
                'c3100003-0000-4000-8000-000000000012'::uuid,
                'TP C : manipuler les variables et les types',
                'Tu dois écrire un programme qui stocke un âge et une moyenne, puis affiche leurs valeurs.',
                'Déclare une variable entière pour l’âge et une variable de type double pour la moyenne. Donne-leur des valeurs, puis affiche-les avec printf en utilisant les bons spécificateurs de format.',
                'Le programme affiche correctement les deux valeurs sans avertissement de compilation.',
                '["Utilise int pour un entier.","Utilise double pour un nombre décimal.","Les spécificateurs de format doivent correspondre aux types."]'::jsonb,
                '[{"criterion":"Déclaration des types adaptés","points":3},{"criterion":"Affectation des valeurs","points":2},{"criterion":"Affichage et compilation","points":5}]'::jsonb,
                'guided_lab'
            ),
            (
                'c3100003-0000-4000-8000-000000000013'::uuid,
                'TP C : utiliser les conditions et les boucles',
                'Tu dois afficher les nombres de 1 à 10 et indiquer si chacun est pair ou impair.',
                'Écris une boucle for allant de 1 à 10. À chaque tour, utilise une condition avec l’opérateur modulo % pour déterminer si le nombre est pair ou impair.',
                'Les dix nombres sont affichés et chacun est correctement identifié comme pair ou impair.',
                '["Une boucle for permet de répéter une instruction.","Un nombre est pair si nombre % 2 vaut 0."]'::jsonb,
                '[{"criterion":"Boucle correctement construite","points":3},{"criterion":"Condition pair ou impair correcte","points":4},{"criterion":"Affichage des dix résultats","points":3}]'::jsonb,
                'guided_lab'
            ),
            (
                'c3100003-0000-4000-8000-000000000013'::uuid,
                'Lecture de code : comprendre une fonction',
                'Analyse un programme qui utilise une fonction pour additionner deux entiers.',
                'Écris une fonction addition qui reçoit deux entiers et retourne leur somme. Appelle cette fonction depuis main et affiche le résultat. Explique le rôle des paramètres et de la valeur retournée.',
                'La fonction retourne correctement la somme des deux entiers et son résultat est affiché dans main.',
                '["Une fonction possède un type de retour.","return renvoie une valeur à l’appelant."]'::jsonb,
                '[{"criterion":"Prototype ou définition correcte","points":3},{"criterion":"Paramètres et retour adaptés","points":3},{"criterion":"Appel et résultat corrects","points":4}]'::jsonb,
                'code_reading'
            ),
            (
                'c3100003-0000-4000-8000-000000000014'::uuid,
                'TP C : parcourir un tableau',
                'Tu dois calculer la somme de cinq nombres stockés dans un tableau.',
                'Déclare un tableau de cinq entiers. Initialise-le avec cinq valeurs. Parcours le tableau avec une boucle for et calcule la somme de ses éléments. Affiche le résultat.',
                'Le programme affiche la somme exacte des cinq éléments du tableau.',
                '["Les indices d’un tableau de cinq éléments vont de 0 à 4.","Initialise la somme à zéro avant la boucle."]'::jsonb,
                '[{"criterion":"Déclaration et initialisation du tableau","points":3},{"criterion":"Parcours avec les bons indices","points":3},{"criterion":"Calcul et affichage de la somme","points":4}]'::jsonb,
                'guided_lab'
            ),
            (
                'c3100003-0000-4000-8000-000000000014'::uuid,
                'TP C : manipuler une chaîne de caractères',
                'Tu dois écrire un programme qui affiche la longueur d’une chaîne sans utiliser strlen.',
                'Déclare une chaîne de caractères terminée par le caractère nul. Parcours-la avec une boucle jusqu’à rencontrer le caractère nul. Compte le nombre de caractères puis affiche le résultat.',
                'Le programme affiche le nombre de caractères de la chaîne, sans compter le caractère nul final.',
                '["Une chaîne C se termine par le caractère nul \\0.","Tu peux utiliser un compteur qui augmente à chaque caractère."]'::jsonb,
                '[{"criterion":"Chaîne correctement déclarée","points":2},{"criterion":"Condition d’arrêt correcte","points":4},{"criterion":"Comptage et affichage corrects","points":4}]'::jsonb,
                'debugging'
            ),
            (
                'c3100003-0000-4000-8000-000000000014'::uuid,
                'TP C : comprendre les pointeurs',
                'Tu dois afficher la valeur et l’adresse mémoire d’une variable entière à travers un pointeur.',
                'Déclare un entier puis un pointeur vers cet entier. Affecte au pointeur l’adresse de la variable avec l’opérateur &. Affiche la valeur de la variable, son adresse et la valeur obtenue par déréférencement du pointeur.',
                'La valeur lue directement et celle obtenue par déréférencement sont identiques.',
                '["Un pointeur stocke une adresse mémoire.","& récupère une adresse et * permet de déréférencer un pointeur."]'::jsonb,
                '[{"criterion":"Déclaration correcte du pointeur","points":3},{"criterion":"Affectation de l’adresse","points":3},{"criterion":"Affichage et compréhension du déréférencement","points":4}]'::jsonb,
                'guided_lab'
            ),
            (
                'c3100003-0000-4000-8000-000000000014'::uuid,
                'Débogage C : corriger un accès mémoire',
                'Un programme utilise un pointeur sans lui avoir donné une adresse valide. Tu dois identifier et corriger le problème.',
                'Écris un petit programme qui déclare un entier et un pointeur vers cet entier. Initialise correctement le pointeur avant de lire ou modifier la valeur pointée. Explique pourquoi un pointeur non initialisé est dangereux.',
                'Le programme utilise une adresse valide et affiche la valeur attendue sans comportement indéfini.',
                '["Un pointeur non initialisé ne désigne pas nécessairement une zone mémoire valide.","Initialise le pointeur avec l’adresse d’une variable existante."]'::jsonb,
                '[{"criterion":"Identification du risque","points":3},{"criterion":"Initialisation correcte","points":4},{"criterion":"Explication du problème","points":3}]'::jsonb,
                'debugging'
            )
        ) AS activities(section_id, title, prompt, instructions, expected_output, hints, rubric, exercise_type)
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
                r.exercise_type,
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
                jsonb_build_object('source', 'C31 Platform', 'activity', 'practical', 'domain', 'C')
            );
        END IF;
    END LOOP;
END $$;

COMMIT;
