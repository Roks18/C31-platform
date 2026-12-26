BEGIN;

DO $$
DECLARE
    r RECORD;
    v_position INTEGER;
BEGIN
    FOR r IN
        SELECT * FROM (VALUES
            (
                'c3100004-0000-4000-8000-000000000011'::uuid,
                'TP Réseaux : analyser un échange réseau',
                'Tu dois expliquer le trajet d’une requête entre un ordinateur et un serveur web.',
                'Présente les étapes principales : connexion locale, résolution DNS, transport TCP ou UDP selon le service, puis communication applicative. Associe chaque étape à une couche du modèle TCP/IP et à une couche OSI.',
                'Ton analyse distingue correctement les rôles du DNS, du transport et du protocole applicatif.',
                '["Le DNS traduit un nom de domaine en adresse IP.","HTTP et HTTPS sont des protocoles applicatifs.","TCP intervient au niveau transport."]'::jsonb,
                '[{"criterion":"Identification des étapes","points":4},{"criterion":"Association aux couches","points":3},{"criterion":"Explication claire du trajet","points":3}]'::jsonb
            ),
            (
                'c3100004-0000-4000-8000-000000000012'::uuid,
                'TP Réseaux : calculer un sous-réseau IPv4',
                'Une équipe dispose du réseau 192.168.10.0/24 et doit créer quatre sous-réseaux de taille identique.',
                'Détermine le nouveau préfixe, le masque, le nombre d’adresses par sous-réseau, les adresses réseau et les plages d’adresses utilisables. Indique également les adresses de broadcast.',
                'Quatre sous-réseaux de 64 adresses chacun sont obtenus avec un préfixe /26. Chaque sous-réseau possède 62 adresses utilisables.',
                '["Il faut emprunter deux bits pour obtenir quatre sous-réseaux.","Un /26 correspond au masque 255.255.255.192.","Chaque bloc contient 64 adresses."]'::jsonb,
                '[{"criterion":"Calcul du préfixe et du masque","points":3},{"criterion":"Identification des quatre réseaux","points":4},{"criterion":"Plages utilisables et broadcast","points":3}]'::jsonb
            ),
            (
                'c3100004-0000-4000-8000-000000000013'::uuid,
                'TP Réseaux : identifier les ports et services',
                'Un poste ne parvient pas à accéder à un site web alors que sa connexion réseau semble active.',
                'Explique comment vérifier la résolution DNS, la connectivité IP et l’accès au service web. Identifie les ports habituels de DNS, HTTP et HTTPS. Propose des commandes de diagnostic adaptées à ton système.',
                'Le diagnostic distingue un problème DNS, un problème de connectivité et un problème de service web.',
                '["DNS utilise généralement le port 53.","HTTP utilise généralement le port 80 et HTTPS le port 443.","Tu peux utiliser nslookup, ping et curl."]'::jsonb,
                '[{"criterion":"Identification des ports","points":3},{"criterion":"Choix des commandes","points":3},{"criterion":"Interprétation du diagnostic","points":4}]'::jsonb
            ),
            (
                'c3100004-0000-4000-8000-000000000014'::uuid,
                'TP Réseaux : diagnostiquer une panne de routage',
                'Un ordinateur accède aux équipements de son réseau local mais ne parvient pas à joindre un serveur distant.',
                'Établis une démarche de diagnostic : vérification de l’adresse IP et du masque, passerelle par défaut, table de routage, puis chemin vers la destination. Explique à quoi servent ip route, ping et traceroute ou tracert.',
                'La démarche permet de distinguer un problème local, une passerelle incorrecte et une difficulté sur le chemin distant.',
                '["Commence par vérifier la configuration IP.","La passerelle par défaut permet de joindre les réseaux extérieurs.","traceroute ou tracert aide à observer le chemin réseau."]'::jsonb,
                '[{"criterion":"Vérification de la configuration locale","points":3},{"criterion":"Compréhension de la passerelle et du routage","points":4},{"criterion":"Démarche de diagnostic cohérente","points":3}]'::jsonb
            ),
            (
                'c3100005-0000-4000-8000-000000000011'::uuid,
                'TP Cybersécurité : construire une analyse de risques',
                'Une petite entreprise stocke des données clients sur un serveur accessible à plusieurs employés.',
                'Identifie trois actifs importants, les menaces possibles, les vulnérabilités et les conséquences. Classe les risques selon leur vraisemblance et leur impact. Propose une mesure de réduction pour chaque risque.',
                'L’analyse distingue correctement actifs, menaces, vulnérabilités, impacts et mesures de traitement.',
                '["Un actif est une ressource ayant de la valeur.","Une vulnérabilité est une faiblesse exploitable.","Un risque associe vraisemblance et impact."]'::jsonb,
                '[{"criterion":"Identification des actifs et menaces","points":3},{"criterion":"Analyse des risques","points":4},{"criterion":"Mesures de réduction adaptées","points":3}]'::jsonb
            ),
            (
                'c3100005-0000-4000-8000-000000000012'::uuid,
                'TP Cybersécurité : analyser un email suspect',
                'Un employé reçoit un email urgent lui demandant de confirmer son mot de passe via un lien.',
                'Analyse les indices de phishing : expéditeur, domaine, formulation, urgence, lien et demande d’informations sensibles. Rédige une procédure de signalement et les mesures à prendre si le lien a déjà été ouvert.',
                'La réponse identifie les indices de phishing et propose une réaction adaptée sans cliquer sur le lien.',
                '["Vérifie le domaine réel de l’expéditeur et du lien sans l’ouvrir.","Une demande urgente de mot de passe est un signal d’alerte.","Signale le message au service informatique."]'::jsonb,
                '[{"criterion":"Identification des signaux suspects","points":4},{"criterion":"Réaction immédiate adaptée","points":3},{"criterion":"Procédure de signalement","points":3}]'::jsonb
            ),
            (
                'c3100005-0000-4000-8000-000000000013'::uuid,
                'TP Cybersécurité : renforcer les accès utilisateurs',
                'Une entreprise utilise encore des mots de passe réutilisés et ne dispose pas de double authentification.',
                'Propose une politique d’accès : mots de passe uniques, gestionnaire de mots de passe, authentification multifacteur, moindre privilège et procédure de récupération sécurisée.',
                'La proposition réduit les risques liés au vol d’identifiants et aux accès excessifs.',
                '["L’authentification multifacteur ajoute une preuve supplémentaire.","Le moindre privilège limite les droits au besoin réel.","Un gestionnaire aide à utiliser des mots de passe uniques."]'::jsonb,
                '[{"criterion":"Politique de mots de passe","points":3},{"criterion":"Authentification multifacteur","points":3},{"criterion":"Gestion des privilèges et récupération","points":4}]'::jsonb
            ),
            (
                'c3100005-0000-4000-8000-000000000014'::uuid,
                'TP Cybersécurité : préparer une réponse à incident',
                'Plusieurs postes d’une entreprise affichent un message inhabituel et des fichiers deviennent inaccessibles.',
                'Décris les premières actions de réponse à incident : alerte, isolement des systèmes concernés selon la procédure interne, préservation des éléments utiles, information des responsables, investigation et restauration contrôlée.',
                'La procédure limite la propagation, préserve les éléments nécessaires à l’analyse et prévoit une reprise maîtrisée.',
                '["Ne détruis pas les preuves potentielles.","Applique la procédure interne et préviens les responsables.","La restauration doit s’appuyer sur des sauvegardes vérifiées."]'::jsonb,
                '[{"criterion":"Alerte et limitation de la propagation","points":3},{"criterion":"Préservation et investigation","points":3},{"criterion":"Restauration et retour d’expérience","points":4}]'::jsonb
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
                'guided_lab',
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
                jsonb_build_object(
                    'source', 'C31 Platform',
                    'activity', 'practical',
                    'domain', CASE
                        WHEN r.section_id::text LIKE 'c3100004-%' THEN 'networks'
                        ELSE 'cybersecurity'
                    END
                )
            );
        END IF;
    END LOOP;
END $$;

COMMIT;
