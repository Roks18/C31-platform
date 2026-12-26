BEGIN;

-- GUIDES
INSERT INTO public.guides
(title, slug, description, content, category, difficulty, reading_time, status)
VALUES
('Diagnostiquer un problème sous Linux','diagnostiquer-probleme-linux','Identifier et résoudre un problème Linux.',$guide$# Diagnostiquer un problème Linux

1. Lire le message d'erreur.
2. Vérifier le répertoire avec pwd.
3. Vérifier les fichiers avec ls -la.
4. Vérifier l'utilisateur avec whoami et id.
5. Identifier la cause avant de corriger.$guide$,'Linux','débutant',10,'published'),

('Comprendre les branches et conflits Git','comprendre-branches-conflits-git','Comprendre les branches et résoudre les conflits.',$guide$# Branches et conflits Git

Une branche permet de travailler indépendamment.

Commandes utiles :
- git branch
- git switch -c nouvelle-branche
- git switch main

En cas de conflit :
1. Ouvrir le fichier concerné.
2. Repérer les marqueurs de conflit.
3. Choisir les bonnes modifications.
4. Supprimer les marqueurs.
5. Ajouter le fichier et terminer la fusion.$guide$,'Git','débutant',12,'published'),

('Comprendre la mémoire en C','comprendre-memoire-langage-c','Comprendre les variables, pointeurs et allocations mémoire.',$guide$# Comprendre la mémoire en C

Une variable possède un type, une valeur et une adresse mémoire.

Un pointeur stocke une adresse mémoire.

Exemple :
int number = 42;
int *pointer = &number;

& permet d'obtenir une adresse.
* permet d'accéder à la valeur pointée.

malloc réserve de la mémoire.
free libère la mémoire.$guide$,'C','débutant',12,'published'),

('Comprendre les bases des réseaux','comprendre-bases-reseaux','Découvrir les principaux concepts réseau.',$guide$# Les bases des réseaux

Une adresse IP identifie une interface réseau.

DNS traduit les noms de domaine en adresses IP.

DHCP attribue automatiquement les paramètres réseau.

TCP fournit une communication fiable.
UDP fonctionne sans connexion.

Commandes utiles :
- ping
- ip addr
- ip route
- nslookup.$guide$,'Réseaux','débutant',10,'published'),

('Analyser une vulnérabilité web','analyser-vulnerabilite-web','Identifier les risques courants des applications web.',$guide$# Analyser une vulnérabilité web

Méthode :
1. Identifier la fonctionnalité.
2. Observer les données reçues.
3. Examiner les contrôles de sécurité.
4. Évaluer les risques.
5. Proposer une correction.

Risques fréquents :
- Injection SQL
- XSS
- Authentification insuffisante
- Contrôle d'accès défaillant

Toujours effectuer les tests avec autorisation.$guide$,'Cybersécurité','intermédiaire',15,'published')
ON CONFLICT (slug) DO UPDATE SET
 title = EXCLUDED.title,
 description = EXCLUDED.description,
 content = EXCLUDED.content,
 category = EXCLUDED.category,
 difficulty = EXCLUDED.difficulty,
 reading_time = EXCLUDED.reading_time,
 status = EXCLUDED.status;

-- GLOSSAIRE
INSERT INTO public.glossary_terms
(term, slug, definition, category, status)
VALUES
('Adresse IP','adresse-ip','Adresse qui identifie une interface sur un réseau.','Réseaux','published'),
('Masque de sous-réseau','masque-sous-reseau','Sépare la partie réseau et la partie hôte d’une adresse IP.','Réseaux','published'),
('Passerelle','passerelle-reseau','Équipement permettant de joindre d’autres réseaux.','Réseaux','published'),
('DNS','dns','Service qui traduit les noms de domaine en adresses IP.','Réseaux','published'),
('DHCP','dhcp','Protocole qui attribue automatiquement les paramètres réseau.','Réseaux','published'),
('TCP','tcp','Protocole de transport fiable orienté connexion.','Réseaux','published'),
('UDP','udp','Protocole de transport sans connexion.','Réseaux','published'),
('Port réseau','port-reseau','Numéro qui identifie un service réseau.','Réseaux','published'),
('Pare-feu','pare-feu','Système qui filtre les communications réseau.','Cybersécurité','published'),
('VPN','vpn','Tunnel sécurisé pour transporter des communications.','Réseaux','published'),
('Authentification','authentification','Vérification de l’identité d’un utilisateur.','Cybersécurité','published'),
('Autorisation','autorisation','Détermine les actions permises à un utilisateur.','Cybersécurité','published'),
('Chiffrement','chiffrement','Transformation de données pour les rendre illisibles sans clé.','Cybersécurité','published'),
('Hachage','hachage','Transformation produisant une empreinte de données.','Cybersécurité','published'),
('Phishing','phishing','Tentative de tromper une personne pour obtenir des informations.','Cybersécurité','published'),
('Injection SQL','injection-sql','Vulnérabilité liée à des entrées intégrées dangereusement dans une requête SQL.','Cybersécurité','published'),
('XSS','xss','Vulnérabilité permettant l’exécution de scripts non fiables dans un navigateur.','Cybersécurité','published'),
('Pointeur','pointeur','Variable contenant une adresse mémoire.','C','published'),
('Allocation dynamique','allocation-dynamique','Réservation de mémoire pendant l’exécution.','C','published'),
('Segmentation fault','segmentation-fault','Erreur causée par un accès mémoire invalide.','C','published'),
('Commit','commit-git','Enregistrement de modifications dans Git.','Git','published'),
('Branche Git','branche-git','Ligne de développement indépendante.','Git','published'),
('Merge','merge-git','Fusion des modifications de plusieurs branches.','Git','published'),
('Pull Request','pull-request','Proposition de fusion accompagnée d’une revue.','Git','published'),
('Shell','shell','Interpréteur permettant d’exécuter des commandes.','Linux','published')
ON CONFLICT (slug) DO UPDATE SET
 term = EXCLUDED.term,
 definition = EXCLUDED.definition,
 category = EXCLUDED.category,
 status = EXCLUDED.status;

-- BIBLIOTHEQUE
INSERT INTO public.library_items
(title, description, item_type, url, difficulty, status)
SELECT v.title, v.description, v.item_type, v.url, v.difficulty, 'published'
FROM (VALUES
('Documentation Linux','Documentation officielle du noyau Linux.','documentation','https://www.kernel.org/doc/html/latest/','intermédiaire'),
('Manuel Bash','Référence officielle du shell Bash.','documentation','https://www.gnu.org/software/bash/manual/','intermédiaire'),
('The Linux Command Line','Livre pour apprendre le terminal Linux.','book','https://linuxcommand.org/tlcl.php','débutant'),
('Documentation Git','Documentation officielle de Git.','documentation','https://git-scm.com/doc','débutant'),
('Pro Git Book','Livre complet sur Git.','book','https://git-scm.com/book/fr/v2','débutant'),
('Documentation C','Référence du langage C.','documentation','https://en.cppreference.com/w/c','intermédiaire'),
('Beej Guide C','Guide pédagogique de programmation en C.','book','https://beej.us/guide/bgc/','débutant'),
('MDN Web Docs','Documentation des technologies Web.','documentation','https://developer.mozilla.org/fr/','débutant'),
('OWASP Top 10','Principaux risques de sécurité Web.','documentation','https://owasp.org/www-project-top-ten/','intermédiaire'),
('OWASP Cheat Sheets','Fiches pratiques de sécurité applicative.','documentation','https://cheatsheetseries.owasp.org/','intermédiaire'),
('ANSSI Publications','Guides et bonnes pratiques de cybersécurité.','documentation','https://cyber.gouv.fr/publications','intermédiaire'),
('Cisco Networking Academy','Ressources pour apprendre les réseaux.','course','https://www.netacad.com/','débutant')
) AS v(title, description, item_type, url, difficulty)
WHERE NOT EXISTS (
 SELECT 1 FROM public.library_items li WHERE li.url = v.url
);

-- OUTILS
INSERT INTO public.tools
(name, description, url, tool_type, status)
SELECT v.name, v.description, v.url, v.tool_type, 'published'
FROM (VALUES
('ShellCheck','Analyse les scripts shell.','https://www.shellcheck.net/','online'),
('ExplainShell','Explique les commandes shell.','https://explainshell.com/','online'),
('Compiler Explorer','Observe la compilation du code.','https://godbolt.org/','online'),
('Regex101','Teste les expressions régulières.','https://regex101.com/','online'),
('CyberChef','Analyse et transforme des données.','https://gchq.github.io/CyberChef/','online'),
('Wireshark','Analyse les communications réseau.','https://www.wireshark.org/','installable'),
('PortSwigger Academy','Laboratoires de sécurité Web.','https://portswigger.net/web-security','online'),
('OWASP Juice Shop','Application vulnérable pour apprendre la sécurité.','https://owasp.org/www-project-juice-shop/','installable')
) AS v(name, description, url, tool_type)
WHERE NOT EXISTS (
 SELECT 1 FROM public.tools t WHERE t.url = v.url
);

COMMIT;
