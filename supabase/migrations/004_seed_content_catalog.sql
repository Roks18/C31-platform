-- C31 PLATFORM - Catalogue initial
-- Insertion sans doublons

INSERT INTO public.guides
(title, slug, description, content, category, difficulty, reading_time, status)
VALUES
('Bien utiliser le terminal Linux','bien-utiliser-terminal-linux','Comprendre le terminal et les commandes Linux.',$$# Terminal Linux

Le terminal permet de communiquer avec le système à l'aide de commandes.

Commandes essentielles :
- pwd : affiche le répertoire actuel.
- ls : liste les fichiers.
- cd : change de répertoire.
- mkdir : crée un dossier.
- touch : crée un fichier.
- cp : copie.
- mv : déplace ou renomme.
- rm : supprime.

Un chemin absolu commence à la racine /. Un chemin relatif dépend du répertoire actuel.

Pour obtenir de l’aide : man commande ou commande --help.

Vérifie toujours le répertoire avant une commande qui modifie ou supprime des fichiers.$$,'Linux','débutant',10,'published'),

('Comprendre les permissions Linux','comprendre-permissions-linux','Lire et modifier les droits des fichiers.',$$# Permissions Linux

Linux distingue trois catégories : propriétaire, groupe et autres.

Les trois permissions :
- r : lecture.
- w : écriture.
- x : exécution.

Exemple : -rwxr-xr--

chmod 755 script.sh donne tous les droits au propriétaire et lecture/exécution aux autres.

chmod u+x script.sh ajoute le droit d’exécution au propriétaire.

Évite chmod 777 : cette commande accorde tous les droits à tout le monde.$$,'Linux','débutant',12,'published'),

('Comprendre Git et les commits','comprendre-git-commits','Découvrir le suivi des modifications et les commits.',$$# Git et les commits

Git est un système distribué de gestion de versions.

Les trois zones :
1. Répertoire de travail : les fichiers modifiés.
2. Zone de préparation : les changements sélectionnés avec git add.
3. Dépôt : les changements enregistrés avec git commit.

Commandes principales :
- git status : état du dépôt.
- git diff : changements non préparés.
- git add fichier : prépare un fichier.
- git commit -m "Message" : crée un commit.
- git log : consulte l’historique.

Un commit doit représenter un changement cohérent.$$,'Git','débutant',10,'published'),

('Compiler un programme en C','compiler-programme-c','Comprendre les étapes de compilation avec GCC.',$$# Compiler en C

Un compilateur transforme le code source en programme exécutable.

Exemple :

#include <stdio.h>

int main(void)
{
    printf("Bonjour C31 !\n");
    return (0);
}

Compilation :
gcc -Wall -Werror -Wextra -pedantic -std=gnu89 main.c -o programme

Exécution :
./programme

Les étapes de compilation :
1. Prétraitement.
2. Compilation.
3. Assemblage.
4. Édition de liens.

Les avertissements du compilateur aident à repérer les erreurs.$$,'C','débutant',12,'published'),

('Comprendre les pointeurs en C','comprendre-pointeurs-c','Découvrir les adresses mémoire et les pointeurs.',$$# Les pointeurs en C

Une variable possède une valeur et une adresse mémoire.

Un pointeur stocke une adresse.

Exemple :

int nombre = 42;
int *pointeur = &nombre;

- &nombre récupère l’adresse de nombre.
- pointeur stocke cette adresse.
- *pointeur accède à la valeur située à cette adresse.

Les pointeurs permettent notamment de modifier une variable depuis une fonction et de parcourir des tableaux.

Un pointeur doit être initialisé avant d’être déréférencé.$$,'C','intermédiaire',15,'published'),

('Bases des réseaux informatiques','bases-reseaux-informatiques','Comprendre les notions fondamentales des réseaux.',$$# Bases des réseaux

Un réseau permet à plusieurs équipements de communiquer.

Notions importantes :
- Adresse IP : identifie une interface réseau.
- Masque : détermine la partie réseau et la partie hôte.
- Passerelle : permet de joindre d’autres réseaux.
- DNS : traduit un nom de domaine en informations réseau.
- DHCP : attribue une configuration réseau.
- TCP : transport fiable.
- UDP : transport sans connexion.

Commandes utiles :
- ip addr
- ping
- traceroute
- nslookup

La sécurité réseau repose aussi sur le filtrage, la segmentation et la surveillance.$$,'Réseaux','débutant',12,'published'),

('Premiers réflexes en cybersécurité','premiers-reflexes-cybersecurite','Identifier les risques et adopter de bonnes pratiques.',$$# Premiers réflexes en cybersécurité

La cybersécurité vise à protéger les systèmes, les réseaux et les données.

Les trois objectifs :
- Confidentialité : accès réservé aux personnes autorisées.
- Intégrité : protection contre les modifications non autorisées.
- Disponibilité : maintien de l’accès aux services.

Bonnes pratiques :
- Utiliser des mots de passe uniques.
- Activer l’authentification multifacteur.
- Installer les mises à jour.
- Vérifier les liens et pièces jointes.
- Effectuer des sauvegardes.
- Limiter les privilèges.

Ne teste jamais une vulnérabilité sur un système sans autorisation.$$,'Cybersécurité','débutant',10,'published'),

('Découvrir les vulnérabilités web','decouvrir-vulnerabilites-web','Comprendre les principales familles de vulnérabilités web.',$$# Vulnérabilités web

Une vulnérabilité est une faiblesse exploitable dans un système.

Exemples :
- Injection : des données sont interprétées comme une commande.
- XSS : du contenu malveillant est exécuté dans le navigateur.
- Contrôle d’accès défaillant : un utilisateur accède à une ressource non autorisée.
- Mauvaise configuration : un service expose des informations ou fonctions inutiles.

Prévention :
- Valider les entrées.
- Utiliser des requêtes paramétrées.
- Contrôler les accès côté serveur.
- Maintenir les composants à jour.

Utilise uniquement des laboratoires et systèmes pour lesquels tu as une autorisation.$$,'Cybersécurité','intermédiaire',15,'published')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.glossary_terms (term,slug,definition,category,status)
VALUES
('Terminal','terminal','Interface permettant de saisir des commandes.','Linux','published'),
('Shell','shell','Programme qui interprète les commandes.','Linux','published'),
('Répertoire','repertoire','Dossier contenant des fichiers et des sous-dossiers.','Linux','published'),
('Chemin absolu','chemin-absolu','Chemin indiqué depuis la racine du système.','Linux','published'),
('Chemin relatif','chemin-relatif','Chemin interprété depuis le répertoire courant.','Linux','published'),
('Permission','permission','Droit de lire, modifier ou exécuter une ressource.','Linux','published'),
('Processus','processus','Programme en cours d’exécution.','Linux','published'),
('PID','pid','Identifiant numérique attribué à un processus.','Linux','published'),
('Noyau','noyau','Partie centrale du système d’exploitation.','Linux','published'),
('Distribution','distribution-linux','Système basé sur Linux avec ses outils et logiciels.','Linux','published'),
('Git','git','Système distribué de gestion de versions.','Git','published'),
('Dépôt','depot-git','Espace où Git conserve les fichiers et leur historique.','Git','published'),
('Commit','commit','Enregistrement d’un ensemble de modifications.','Git','published'),
('Branche','branche-git','Ligne de développement indépendante.','Git','published'),
('Merge','merge','Opération qui intègre une branche dans une autre.','Git','published'),
('Conflit','conflit-git','Situation où Git ne peut pas fusionner automatiquement des changements.','Git','published'),
('Pull Request','pull-request','Proposition de fusion accompagnée éventuellement d’une revue de code.','Git','published'),
('Compilateur','compilateur','Programme qui traduit du code source.','C','published'),
('Variable','variable','Zone mémoire associée à un nom et à un type.','C','published'),
('Pointeur','pointeur','Variable qui contient une adresse mémoire.','C','published'),
('Adresse mémoire','adresse-memoire','Position permettant de localiser une donnée en mémoire.','C','published'),
('Tableau','tableau-c','Ensemble d’éléments de même type stockés de manière contiguë.','C','published'),
('Segmentation fault','segmentation-fault','Erreur liée à un accès mémoire invalide.','C','published'),
('Fonction','fonction-c','Bloc de code qui réalise une tâche.','C','published'),
('Adresse IP','adresse-ip','Adresse logique identifiant une interface réseau.','Réseaux','published'),
('DNS','dns','Système qui traduit les noms de domaine.','Réseaux','published'),
('DHCP','dhcp','Protocole qui attribue automatiquement une configuration IP.','Réseaux','published'),
('TCP','tcp','Protocole de transport fiable orienté connexion.','Réseaux','published'),
('UDP','udp','Protocole de transport sans connexion.','Réseaux','published'),
('HTTP','http','Protocole utilisé pour échanger des ressources sur le Web.','Réseaux','published'),
('Pare-feu','pare-feu','Mécanisme qui filtre les communications réseau.','Cybersécurité','published'),
('Phishing','phishing','Fraude visant à obtenir des informations ou provoquer une action.','Cybersécurité','published'),
('Vulnérabilité','vulnerabilite','Faiblesse exploitable dans un système.','Cybersécurité','published'),
('Authentification','authentification','Vérification de l’identité d’un utilisateur.','Cybersécurité','published'),
('Chiffrement','chiffrement','Transformation de données pour les rendre illisibles sans clé.','Cybersécurité','published')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.library_items (title,description,item_type,url,difficulty,status)
SELECT v.title,v.description,v.item_type,v.url,v.difficulty,'published'
FROM (VALUES
('Documentation officielle Linux','Documentation du noyau Linux.','documentation','https://www.kernel.org/doc/html/latest/','intermédiaire'),
('GNU Bash Reference Manual','Référence du shell Bash.','documentation','https://www.gnu.org/software/bash/manual/','intermédiaire'),
('Pro Git','Livre gratuit pour apprendre Git.','livre','https://git-scm.com/book/fr/v2','débutant'),
('Documentation Git','Référence officielle des commandes Git.','documentation','https://git-scm.com/docs','débutant'),
('GNU C Library Reference','Documentation de la bibliothèque C.','documentation','https://www.gnu.org/software/libc/manual/','avancé'),
('cppreference C','Référence du langage C.','documentation','https://en.cppreference.com/w/c','intermédiaire'),
('MDN Web Docs','Documentation des technologies Web.','documentation','https://developer.mozilla.org/fr/','débutant'),
('OWASP Top 10','Principaux risques de sécurité Web.','guide','https://owasp.org/www-project-top-ten/','intermédiaire'),
('ANSSI - Publications','Guides et recommandations de sécurité informatique.','documentation','https://cyber.gouv.fr/publications','intermédiaire'),
('Cisco Networking Basics','Ressources pour découvrir les réseaux.','cours','https://skillsforall.com/','débutant')
) AS v(title,description,item_type,url,difficulty)
WHERE NOT EXISTS (SELECT 1 FROM public.library_items x WHERE x.url = v.url);

INSERT INTO public.tools (name,description,url,tool_type,status)
SELECT v.name,v.description,v.url,v.tool_type,'published'
FROM (VALUES
('Visual Studio Code','Éditeur de code extensible.','https://code.visualstudio.com/','éditeur'),
('GCC','Compilateur pour les programmes en C.','https://gcc.gnu.org/','compilateur'),
('Git','Outil de gestion de versions.','https://git-scm.com/','développement'),
('GitHub','Hébergement de dépôts et collaboration.','https://github.com/','collaboration'),
('Linux Journey','Parcours pour découvrir Linux.','https://linuxjourney.com/','apprentissage'),
('OverTheWire Bandit','Laboratoire ludique Linux et sécurité.','https://overthewire.org/wargames/bandit/','laboratoire'),
('Wireshark','Analyseur de protocoles réseau.','https://www.wireshark.org/','réseau'),
('Nmap','Outil d’exploration réseau dans un cadre autorisé.','https://nmap.org/','réseau'),
('OWASP Juice Shop','Application volontairement vulnérable pour apprendre.','https://owasp.org/www-project-juice-shop/','laboratoire'),
('CyberChef','Outil Web pour analyser et transformer des données.','https://gchq.github.io/CyberChef/','analyse')
) AS v(name,description,url,tool_type)
WHERE NOT EXISTS (SELECT 1 FROM public.tools x WHERE x.url = v.url);
