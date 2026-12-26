BEGIN;

-- =========================================================
-- C31 PLATFORM - MIGRATION PEDAGOGIQUE
-- Migration additive : ne supprime aucune donnee existante.
-- =========================================================

-- 1. Etendre les formats des exercices existants
ALTER TABLE public.learning_exercises
  ADD COLUMN IF NOT EXISTS instructions text,
  ADD COLUMN IF NOT EXISTS expected_output text,
  ADD COLUMN IF NOT EXISTS evaluation_mode text NOT NULL DEFAULT 'automatic',
  ADD COLUMN IF NOT EXISTS rubric jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS max_score numeric(6,2),
  ADD COLUMN IF NOT EXISTS time_limit_minutes integer,
  ADD COLUMN IF NOT EXISTS allow_hints boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS hints jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Retirer uniquement l'ancienne contrainte portant sur exercise_type.
DO $$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.learning_exercises'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%exercise_type%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.learning_exercises DROP CONSTRAINT %I',
      c.conname
    );
  END LOOP;
END $$;

ALTER TABLE public.learning_exercises
  ADD CONSTRAINT learning_exercises_type_check
  CHECK (exercise_type IN (
    'multiple_choice',
    'short_answer',
    'output_prediction',
    'code_reading',
    'debugging',
    'guided_lab',
    'terminal_lab',
    'case_study',
    'project',
    'assessment'
  ));

ALTER TABLE public.learning_exercises
  ADD CONSTRAINT learning_exercises_evaluation_mode_check
  CHECK (evaluation_mode IN ('automatic', 'manual', 'rubric', 'hybrid'));

ALTER TABLE public.learning_exercises
  ADD CONSTRAINT learning_exercises_max_score_check
  CHECK (max_score IS NULL OR max_score >= 0);

ALTER TABLE public.learning_exercises
  ADD CONSTRAINT learning_exercises_time_limit_check
  CHECK (time_limit_minutes IS NULL OR time_limit_minutes > 0);

-- 2. Contenus pédagogiques : explications et démonstrations
-- Ils restent distincts des exercices évalués.
CREATE TABLE IF NOT EXISTS public.learning_content_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL
    REFERENCES public.learning_sections(id) ON DELETE CASCADE,
  position integer NOT NULL,
  block_type text NOT NULL
    CHECK (block_type IN ('explanation', 'demonstration')),
  title text NOT NULL,
  content text NOT NULL,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(section_id, position)
);

-- 3. Niveaux de maîtrise
CREATE TABLE IF NOT EXISTS public.learning_competency_levels (
  level smallint PRIMARY KEY CHECK (level BETWEEN 0 AND 4),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL
);

INSERT INTO public.learning_competency_levels
  (level, code, name, description)
VALUES
  (0, 'N0', 'Non évalué', 'Aucune preuve suffisante.'),
  (1, 'N1', 'Découverte', 'Reconnaît les notions et peut les expliquer simplement avec de l’aide.'),
  (2, 'N2', 'Application guidée', 'Applique une méthode connue avec des indications.'),
  (3, 'N3', 'Autonomie', 'Résout un problème courant sans aide directe.'),
  (4, 'N4', 'Maîtrise', 'Traite une situation nouvelle, justifie ses choix, diagnostique ses erreurs et vérifie son résultat.')
ON CONFLICT (level) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- 4. Référentiel des 65 compétences
CREATE TABLE IF NOT EXISTS public.learning_competencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  domain text NOT NULL
    CHECK (domain IN ('linux', 'git', 'c', 'networks', 'cybersecurity')),
  title text NOT NULL,
  description text NOT NULL,
  success_criteria jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.learning_competencies
  (code, domain, title, description, success_criteria)
VALUES
-- LINUX : 12
('LIN-01','linux','Comprendre le fonctionnement général d''un système d''exploitation.','Expliquer les rôles principaux d''un système d''exploitation et ses interactions avec les logiciels et le matériel.','["Décrire les fonctions essentielles du système.","Expliquer le rôle du système entre matériel et applications."]'),
('LIN-02','linux','Distinguer noyau, distribution, shell et terminal.','Identifier ces composants et expliquer leurs rôles respectifs.','["Définir correctement les quatre notions.","Expliquer leur relation lors de l''utilisation d''une commande."]'),
('LIN-03','linux','Naviguer dans une arborescence Linux.','Se repérer dans le système de fichiers avec des chemins absolus et relatifs.','["Naviguer avec pwd et cd.","Interpréter et construire des chemins absolus et relatifs."]'),
('LIN-04','linux','Créer, lire, copier, déplacer et supprimer des fichiers.','Manipuler fichiers et dossiers avec les commandes adaptées.','["Utiliser les commandes de manipulation adaptées.","Vérifier le résultat et éviter une suppression involontaire."]'),
('LIN-05','linux','Rechercher des fichiers et exploiter l''aide système.','Retrouver des ressources et consulter la documentation des commandes.','["Effectuer une recherche pertinente.","Utiliser man ou une aide équivalente pour comprendre une commande."]'),
('LIN-06','linux','Utiliser les redirections et les pipelines.','Combiner les flux d''entrée, de sortie et d''erreur pour traiter des données.','["Distinguer entrée, sortie standard et erreur standard.","Construire un pipeline et expliquer son résultat."]'),
('LIN-07','linux','Comprendre utilisateurs, groupes et identifiants.','Interpréter les comptes, groupes et identifiants utilisés par Linux.','["Identifier utilisateur et groupe propriétaires.","Expliquer UID, GID et appartenance à un groupe."]'),
('LIN-08','linux','Lire et modifier les permissions.','Interpréter et ajuster les droits d''accès aux fichiers et dossiers.','["Lire les permissions symboliques et numériques.","Modifier les droits et vérifier leur effet."]'),
('LIN-09','linux','Utiliser les privilèges administratifs avec prudence.','Comprendre les privilèges élevés et limiter leur usage aux opérations nécessaires.','["Expliquer le rôle de sudo.","Justifier une élévation de privilèges et en vérifier les conséquences."]'),
('LIN-10','linux','Identifier et gérer les processus.','Observer les processus et utiliser les commandes adaptées pour les gérer.','["Identifier un processus et son PID.","Choisir une action adaptée et expliquer ses effets."]'),
('LIN-11','linux','Comprendre et diagnostiquer les services système.','Examiner l''état d''un service et rechercher les causes d''un dysfonctionnement.','["Consulter l''état d''un service.","Formuler un diagnostic à partir des informations disponibles."]'),
('LIN-12','linux','Consulter et interpréter les journaux.','Rechercher des événements dans les journaux système et en tirer des conclusions.','["Retrouver les événements pertinents.","Relier les messages observés à un diagnostic argumenté."]'),

-- GIT : 13
('GIT-01','git','Expliquer le rôle du contrôle de version.','Expliquer comment le contrôle de version conserve et organise l''historique des modifications.','["Expliquer l''intérêt d''un historique.","Distinguer suivi des versions et simple sauvegarde de fichiers."]'),
('GIT-02','git','Comprendre dépôt, répertoire de travail, staging et historique.','Expliquer les zones principales de Git et le cheminement d''une modification.','["Distinguer les quatre notions.","Interpréter git status pour situer les modifications."]'),
('GIT-03','git','Initialiser et configurer un dépôt.','Créer un dépôt et configurer les informations nécessaires à son utilisation.','["Initialiser un dépôt correctement.","Vérifier la configuration utile."]'),
('GIT-04','git','Préparer et créer des commits pertinents.','Sélectionner les modifications et produire des commits compréhensibles.','["Préparer les changements avec git add.","Créer des messages de commit précis et cohérents."]'),
('GIT-05','git','Lire et comparer l''historique.','Consulter les commits et comparer les modifications entre versions.','["Utiliser git log pour retrouver un changement.","Interpréter une différence avec git diff."]'),
('GIT-06','git','Créer et gérer des branches.','Créer, nommer, changer et supprimer des branches de travail.','["Créer et sélectionner une branche.","Expliquer l''intérêt de séparer les travaux."]'),
('GIT-07','git','Fusionner des branches.','Intégrer les changements d''une branche dans une autre.','["Effectuer une fusion adaptée.","Vérifier l''historique et le résultat de la fusion."]'),
('GIT-08','git','Diagnostiquer et résoudre un conflit.','Identifier les conflits et choisir une résolution cohérente.','["Localiser les zones en conflit.","Résoudre, vérifier et finaliser la fusion."]'),
('GIT-09','git','Configurer et comprendre un dépôt distant.','Expliquer la relation entre dépôt local et dépôt distant.','["Identifier les dépôts distants configurés.","Vérifier les URL et les branches suivies."]'),
('GIT-10','git','Utiliser clone, fetch, pull et push.','Synchroniser les dépôts en comprenant les effets de chaque commande.','["Distinguer fetch, pull et push.","Synchroniser sans écraser involontairement le travail."]'),
('GIT-11','git','Créer et participer à une Pull Request.','Proposer une modification et présenter son intégration à une équipe.','["Créer une Pull Request compréhensible.","Présenter le contexte, les changements et les tests."]'),
('GIT-12','git','Examiner les modifications d''un autre développeur.','Lire un diff et formuler une revue de code utile et constructive.','["Repérer les changements et leurs conséquences.","Formuler des remarques précises et justifiées."]'),
('GIT-13','git','Appliquer un workflow collaboratif propre.','Organiser un travail collectif avec branches, commits, synchronisation et revue.','["Suivre un workflow cohérent.","Préserver un historique compréhensible et collaboratif."]'),

-- C : 16
('C-01','c','Expliquer le rôle du langage C et son environnement.','Présenter les caractéristiques du langage C et les outils nécessaires au développement.','["Expliquer le rôle du compilateur et du code source.","Identifier les outils de base de l''environnement C."]'),
('C-02','c','Comprendre les étapes de compilation et d''édition de liens.','Décrire les étapes transformant le code source en programme exécutable.','["Distinguer prétraitement, compilation, assemblage et édition de liens.","Interpréter les fichiers produits à chaque étape."]'),
('C-03','c','Compiler un programme avec GCC et des options strictes.','Compiler un programme en utilisant GCC et des options de contrôle adaptées.','["Construire une commande GCC correcte.","Interpréter et corriger les avertissements et erreurs."]'),
('C-04','c','Déclarer et initialiser des variables.','Déclarer des variables et leur attribuer des valeurs adaptées.','["Écrire des déclarations et initialisations valides.","Expliquer portée et durée de vie dans les cas étudiés."]'),
('C-05','c','Choisir et manipuler les types de données.','Choisir un type cohérent avec les valeurs et opérations attendues.','["Identifier les types adaptés.","Expliquer les conversions et leurs risques courants."]'),
('C-06','c','Utiliser les opérateurs et expressions.','Construire et interpréter des expressions en C.','["Choisir les opérateurs adaptés.","Expliquer priorité, associativité et résultat d''une expression."]'),
('C-07','c','Construire des conditions correctes.','Écrire des conditions qui dirigent correctement l''exécution.','["Construire des conditions pertinentes.","Tester les cas limites et les branches possibles."]'),
('C-08','c','Concevoir des boucles maîtrisées.','Répéter des opérations avec une condition d''arrêt correcte.','["Choisir une boucle adaptée.","Éviter les boucles infinies et vérifier les limites."]'),
('C-09','c','Déclarer et utiliser des fonctions.','Découper un programme en fonctions avec paramètres et valeurs de retour adaptés.','["Déclarer et appeler des fonctions correctement.","Expliquer paramètres, retour et responsabilités."]'),
('C-10','c','Manipuler des tableaux.','Déclarer, parcourir et modifier des tableaux en respectant leurs limites.','["Parcourir les éléments avec des indices valides.","Éviter les accès hors limites."]'),
('C-11','c','Manipuler des chaînes terminées par le caractère nul.','Manipuler des chaînes C en respectant leur terminaison et leur capacité mémoire.','["Expliquer le rôle de le caractère nul.","Manipuler une chaîne sans dépasser sa capacité."]'),
('C-12','c','Comprendre les adresses et les pointeurs.','Expliquer les adresses mémoire et utiliser des pointeurs dans des situations simples.','["Distinguer valeur et adresse.","Déclarer, initialiser et déréférencer un pointeur valide."]'),
('C-13','c','Utiliser correctement la mémoire.','Gérer la mémoire d''un programme en évitant les erreurs courantes.','["Expliquer allocation et libération de mémoire.","Éviter les fuites et accès invalides."]'),
('C-14','c','Détecter les erreurs et comportements indéfinis.','Identifier des situations dont le résultat n''est pas garanti par le langage.','["Repérer des constructions dangereuses.","Proposer une correction et expliquer pourquoi elle est nécessaire."]'),
('C-15','c','Organiser un programme en plusieurs fichiers.','Séparer déclarations et implémentations et construire un programme modulaire.','["Utiliser des fichiers source et en-tête correctement.","Compiler et lier plusieurs fichiers."]'),
('C-16','c','Tester et déboguer un programme.','Reproduire, localiser et corriger des erreurs à l''aide de tests et d''outils adaptés.','["Construire des tests pertinents.","Expliquer le diagnostic et vérifier la correction."]'),

-- RESEAUX : 12
('NET-01','networks','Expliquer les rôles des modèles OSI et TCP/IP.','Situer les fonctions réseau dans les couches des modèles de référence.','["Associer des protocoles à leurs couches.","Expliquer l''intérêt de la modélisation en couches."]'),
('NET-02','networks','Comprendre Ethernet, les adresses MAC et ARP.','Expliquer la communication locale et la résolution des adresses sur un réseau Ethernet.','["Distinguer adresse MAC et adresse IP.","Expliquer le rôle d''ARP dans un réseau local."]'),
('NET-03','networks','Comprendre IPv4 et IPv6.','Interpréter les adresses IP et distinguer les caractéristiques principales d''IPv4 et IPv6.','["Identifier les éléments d''une adresse IP.","Expliquer les différences fondamentales entre IPv4 et IPv6."]'),
('NET-04','networks','Calculer et interpréter un sous-réseau.','Déterminer les caractéristiques d''un sous-réseau à partir d''une adresse et d''un préfixe.','["Calculer réseau et plage d''adresses.","Justifier le préfixe et les résultats obtenus."]'),
('NET-05','networks','Expliquer DNS et DHCP.','Expliquer la résolution de noms et l''attribution automatique de paramètres réseau.','["Décrire une résolution DNS.","Expliquer le rôle de DHCP dans la configuration d''un client."]'),
('NET-06','networks','Distinguer TCP et UDP.','Comparer les deux protocoles de transport et leurs usages.','["Expliquer les différences de fonctionnement.","Choisir un protocole selon un besoin donné."]'),
('NET-07','networks','Comprendre HTTP, HTTPS et TLS.','Expliquer les échanges web et le rôle de TLS dans leur sécurisation.','["Distinguer HTTP et HTTPS.","Expliquer le rôle général de TLS et des certificats."]'),
('NET-08','networks','Comprendre le routage et la commutation.','Distinguer le rôle des commutateurs et des routeurs dans l''acheminement des données.','["Expliquer la commutation locale.","Interpréter le rôle d''une passerelle et d''une route."]'),
('NET-09','networks','Comprendre les VLAN et la segmentation.','Expliquer comment la segmentation logique organise et isole un réseau.','["Expliquer le rôle d''un VLAN.","Décrire les effets de la segmentation sur les communications."]'),
('NET-10','networks','Utiliser les outils de diagnostic réseau.','Choisir et interpréter des outils de diagnostic adaptés à un incident.','["Choisir une commande adaptée au symptôme.","Interpréter les résultats sans tirer de conclusion non démontrée."]'),
('NET-11','networks','Lire une capture réseau avec Wireshark.','Filtrer et interpréter les échanges visibles dans une capture autorisée.','["Appliquer un filtre pertinent.","Identifier les éléments utiles d''un échange réseau."]'),
('NET-12','networks','Diagnostiquer une panne réseau méthodiquement.','Appliquer une démarche structurée pour localiser une panne réseau.','["Formuler des hypothèses vérifiables.","Documenter les tests, résultats et corrections."]'),

-- CYBERSECURITE : 12
('CYB-01','cybersecurity','Expliquer les objectifs de confidentialité, intégrité et disponibilité.','Expliquer les trois objectifs fondamentaux de sécurité de l''information.','["Définir confidentialité, intégrité et disponibilité.","Associer des exemples concrets à chaque objectif."]'),
('CYB-02','cybersecurity','Distinguer menace, vulnérabilité, risque et impact.','Utiliser correctement ces notions dans une analyse de risque.','["Distinguer les quatre notions.","Justifier un scénario de risque et ses conséquences."]'),
('CYB-03','cybersecurity','Identifier les principales surfaces d''attaque.','Repérer les composants et interfaces susceptibles d''être exposés.','["Identifier les surfaces pertinentes d''un environnement.","Expliquer pourquoi elles peuvent présenter un risque."]'),
('CYB-04','cybersecurity','Comprendre authentification et contrôle d''accès.','Expliquer la vérification d''identité et l''attribution des droits.','["Distinguer authentification et autorisation.","Appliquer le principe du moindre privilège à un cas."]'),
('CYB-05','cybersecurity','Comprendre les principes fondamentaux de cryptographie.','Expliquer les objectifs et usages généraux du chiffrement, du hachage et des signatures.','["Distinguer chiffrement et hachage.","Expliquer les usages généraux des clés et signatures."]'),
('CYB-06','cybersecurity','Appliquer des mesures de durcissement système.','Appliquer des mesures défensives pour réduire l''exposition d''un système.','["Identifier des mesures de durcissement adaptées.","Vérifier leur application et documenter les effets."]'),
('CYB-07','cybersecurity','Comprendre les règles de filtrage réseau.','Expliquer et interpréter des règles de filtrage selon leur source, destination, protocole et port.','["Interpréter une règle de filtrage.","Justifier une règle selon le besoin et le principe du moindre privilège."]'),
('CYB-08','cybersecurity','Identifier des événements suspects dans des journaux.','Repérer des événements inhabituels et les replacer dans leur contexte.','["Identifier des indicateurs pertinents.","Distinguer fait observé, hypothèse et conclusion."]'),
('CYB-09','cybersecurity','Appliquer une démarche de diagnostic et de réponse à incident.','Suivre une démarche défensive structurée face à un incident simulé ou autorisé.','["Décrire les étapes de traitement d''un incident.","Documenter les actions et préserver les éléments utiles."]'),
('CYB-10','cybersecurity','Documenter une analyse technique.','Rédiger un rapport clair, reproductible et argumenté.','["Présenter contexte, méthode, observations et conclusions.","Séparer preuves, hypothèses et recommandations."]'),
('CYB-11','cybersecurity','Respecter le cadre légal et les autorisations.','Identifier les limites d''une intervention technique et agir dans un cadre autorisé.','["Vérifier le périmètre et les autorisations avant toute action.","Expliquer les limites légales et éthiques d''une intervention."]'),
('CYB-12','cybersecurity','Réaliser une analyse défensive dans un laboratoire autorisé.','Conduire une analyse défensive dans un environnement isolé et explicitement autorisé.','["Respecter le périmètre du laboratoire.","Produire des observations, conclusions et recommandations défensives."]')
ON CONFLICT (code) DO UPDATE SET
  domain = EXCLUDED.domain,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  success_criteria = EXCLUDED.success_criteria;

-- 5. Relier les activités aux compétences
CREATE TABLE IF NOT EXISTS public.learning_activity_competencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id uuid NOT NULL
    REFERENCES public.learning_exercises(id) ON DELETE CASCADE,
  competency_id uuid NOT NULL
    REFERENCES public.learning_competencies(id) ON DELETE CASCADE,
  target_level smallint NOT NULL DEFAULT 1
    CHECK (target_level BETWEEN 1 AND 4),
  weight numeric(5,2) NOT NULL DEFAULT 1
    CHECK (weight > 0),
  is_required boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(exercise_id, competency_id)
);

-- 6. Historique des preuves d'évaluation
CREATE TABLE IF NOT EXISTS public.learning_competency_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL
    REFERENCES public.profiles(id) ON DELETE CASCADE,
  competency_id uuid NOT NULL
    REFERENCES public.learning_competencies(id) ON DELETE CASCADE,
  demonstrated_level smallint NOT NULL
    CHECK (demonstrated_level BETWEEN 1 AND 4),
  evidence_type text NOT NULL
    CHECK (evidence_type IN (
      'multiple_choice',
      'short_answer',
      'practical',
      'project',
      'oral',
      'manual_assessment'
    )),
  source_exercise_id uuid
    REFERENCES public.learning_exercises(id) ON DELETE SET NULL,
  evidence_description text NOT NULL,
  evaluator_feedback text,
  assessed_by uuid
    REFERENCES public.profiles(id) ON DELETE SET NULL,
  assessed_at timestamptz NOT NULL DEFAULT now(),
  -- Un QCM seul ne peut pas démontrer N3 ou N4.
  CONSTRAINT learning_competency_evidence_qcm_limit
    CHECK (
      evidence_type <> 'multiple_choice'
      OR demonstrated_level <= 2
    )
);

-- 7. Niveau actuel par étudiant et compétence
CREATE TABLE IF NOT EXISTS public.learning_competency_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL
    REFERENCES public.profiles(id) ON DELETE CASCADE,
  competency_id uuid NOT NULL
    REFERENCES public.learning_competencies(id) ON DELETE CASCADE,
  current_level smallint NOT NULL DEFAULT 0
    CHECK (current_level BETWEEN 0 AND 4),
  last_evidence_id uuid
    REFERENCES public.learning_competency_evidence(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, competency_id)
);

-- 8. Index
CREATE INDEX IF NOT EXISTS idx_learning_competencies_domain
  ON public.learning_competencies(domain, status);

CREATE INDEX IF NOT EXISTS idx_learning_content_blocks_section
  ON public.learning_content_blocks(section_id, position);

CREATE INDEX IF NOT EXISTS idx_learning_activity_competencies_exercise
  ON public.learning_activity_competencies(exercise_id);

CREATE INDEX IF NOT EXISTS idx_learning_activity_competencies_competency
  ON public.learning_activity_competencies(competency_id);

CREATE INDEX IF NOT EXISTS idx_learning_competency_evidence_user
  ON public.learning_competency_evidence(user_id, assessed_at DESC);

CREATE INDEX IF NOT EXISTS idx_learning_competency_evidence_competency
  ON public.learning_competency_evidence(competency_id);

CREATE INDEX IF NOT EXISTS idx_learning_competency_progress_user
  ON public.learning_competency_progress(user_id);

-- 9. RLS
ALTER TABLE public.learning_content_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_competency_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_activity_competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_competency_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_competency_progress ENABLE ROW LEVEL SECURITY;

-- Contenus pédagogiques
DROP POLICY IF EXISTS "Published learning blocks are public"
  ON public.learning_content_blocks;
CREATE POLICY "Published learning blocks are public"
ON public.learning_content_blocks
FOR SELECT
USING (
  status = 'published'
  AND EXISTS (
    SELECT 1
    FROM public.learning_sections s
    JOIN public.learning_courses c ON c.id = s.course_id
    WHERE s.id = section_id
      AND c.status = 'published'
  )
);

DROP POLICY IF EXISTS "Admins manage learning blocks"
  ON public.learning_content_blocks;
CREATE POLICY "Admins manage learning blocks"
ON public.learning_content_blocks
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Niveaux
DROP POLICY IF EXISTS "Learning levels are public"
  ON public.learning_competency_levels;
CREATE POLICY "Learning levels are public"
ON public.learning_competency_levels
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage learning levels"
  ON public.learning_competency_levels;
CREATE POLICY "Admins manage learning levels"
ON public.learning_competency_levels
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Compétences
DROP POLICY IF EXISTS "Published competencies are public"
  ON public.learning_competencies;
CREATE POLICY "Published competencies are public"
ON public.learning_competencies
FOR SELECT
USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage competencies"
  ON public.learning_competencies;
CREATE POLICY "Admins manage competencies"
ON public.learning_competencies
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Relations entre activités et compétences
DROP POLICY IF EXISTS "Published activity competency links are public"
  ON public.learning_activity_competencies;
CREATE POLICY "Published activity competency links are public"
ON public.learning_activity_competencies
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.learning_exercises e
    JOIN public.learning_sections s ON s.id = e.section_id
    JOIN public.learning_courses c ON c.id = s.course_id
    JOIN public.learning_competencies co ON co.id = competency_id
    WHERE e.id = exercise_id
      AND e.status = 'published'
      AND c.status = 'published'
      AND co.status = 'published'
  )
);

DROP POLICY IF EXISTS "Admins manage activity competency links"
  ON public.learning_activity_competencies;
CREATE POLICY "Admins manage activity competency links"
ON public.learning_activity_competencies
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Preuves : étudiant = lecture de ses propres preuves ; administration = gestion.
DROP POLICY IF EXISTS "Users read own competency evidence"
  ON public.learning_competency_evidence;
CREATE POLICY "Users read own competency evidence"
ON public.learning_competency_evidence
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage competency evidence"
  ON public.learning_competency_evidence;
CREATE POLICY "Admins manage competency evidence"
ON public.learning_competency_evidence
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Progression : privée pour chaque étudiant.
DROP POLICY IF EXISTS "Users read own competency progress"
  ON public.learning_competency_progress;
CREATE POLICY "Users read own competency progress"
ON public.learning_competency_progress
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage competency progress"
  ON public.learning_competency_progress;
CREATE POLICY "Admins manage competency progress"
ON public.learning_competency_progress
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

COMMIT;