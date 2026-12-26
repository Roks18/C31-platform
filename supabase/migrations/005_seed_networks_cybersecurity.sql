BEGIN;

-- =========================================================
-- COURS : RESEAUX INFORMATIQUES
-- =========================================================

INSERT INTO public.learning_courses
(id, title, description, difficulty, status)
VALUES
(
 'c3100004-0000-4000-8000-000000000001',
 'Réseaux informatiques',
 'Comprendre, configurer et diagnostiquer les réseaux : modèles, adressage, protocoles, services et routage.',
 'beginner',
 'published'
)
ON CONFLICT (id) DO UPDATE SET
 title = EXCLUDED.title,
 description = EXCLUDED.description,
 difficulty = EXCLUDED.difficulty,
 status = EXCLUDED.status;

-- =========================================================
-- COURS : CYBERSECURITE
-- =========================================================

INSERT INTO public.learning_courses
(id, title, description, difficulty, status)
VALUES
(
 'c3100005-0000-4000-8000-000000000001',
 'Fondamentaux de la cybersécurité',
 'Acquérir les bases de la sécurité informatique : risques, menaces, vulnérabilités, protection, sécurité réseau et web, réponse aux incidents.',
 'beginner',
 'published'
)
ON CONFLICT (id) DO UPDATE SET
 title = EXCLUDED.title,
 description = EXCLUDED.description,
 difficulty = EXCLUDED.difficulty,
 status = EXCLUDED.status;

-- =========================================================
-- LEÇONS RESEAUX
-- =========================================================

INSERT INTO public.learning_sections
(id, course_id, position, title, content)
VALUES

(
 'c3100004-0000-4000-8000-000000000011',
 'c3100004-0000-4000-8000-000000000001',
 1,
 'Comprendre les réseaux et les modèles OSI / TCP-IP',
 $lesson$
# 1. Comprendre les réseaux informatiques

## Objectifs
À la fin de cette leçon, tu dois pouvoir :
- expliquer ce qu'est un réseau informatique ;
- distinguer LAN, WAN et Internet ;
- comprendre les modèles OSI et TCP/IP ;
- identifier le rôle des principaux équipements réseau.

## 1. Qu'est-ce qu'un réseau ?

Un réseau informatique est un ensemble d'équipements capables d'échanger des données. Ces équipements peuvent être des ordinateurs, des serveurs, des téléphones, des imprimantes ou des objets connectés.

Un réseau permet notamment :
- le partage de fichiers ;
- l'accès à Internet ;
- la communication entre applications ;
- l'accès à des ressources distantes ;
- l'administration centralisée des systèmes.

Un réseau local (LAN) couvre une zone limitée, comme une maison, une entreprise ou un campus. Un réseau étendu (WAN) relie des réseaux sur de grandes distances. Internet est un ensemble mondial de réseaux interconnectés.

## 2. Les équipements essentiels

- **Carte réseau** : permet à un appareil de communiquer sur un réseau.
- **Switch (commutateur)** : relie plusieurs équipements dans un réseau local et transmet les trames selon les adresses MAC.
- **Routeur** : relie plusieurs réseaux et fait circuler les paquets IP entre eux.
- **Point d'accès Wi-Fi** : permet aux appareils sans fil de rejoindre un réseau.
- **Pare-feu** : contrôle les communications selon des règles de sécurité.
- **Modem** : adapte le signal au support fourni par l'opérateur.

Attention : un switch et un routeur n'ont pas le même rôle. Le switch travaille principalement dans le réseau local ; le routeur permet de relier des réseaux différents.

## 3. Le modèle OSI

Le modèle OSI décompose la communication en sept couches :

| Couche | Nom | Rôle |
|---|---|---|
| 7 | Application | Services utilisés par les applications |
| 6 | Présentation | Format et représentation des données |
| 5 | Session | Gestion des sessions |
| 4 | Transport | Communication entre processus |
| 3 | Réseau | Adressage logique et routage |
| 2 | Liaison | Communication sur le lien local |
| 1 | Physique | Transmission des bits |

Exemples :
- Ethernet intervient principalement en couche 2.
- IP intervient en couche 3.
- TCP et UDP interviennent en couche 4.
- HTTP intervient en couche 7.

Le modèle OSI est un outil pédagogique : il aide à comprendre et diagnostiquer les communications.

## 4. Le modèle TCP/IP

Le modèle TCP/IP est plus directement utilisé dans les réseaux réels. On le présente généralement en quatre couches :

1. Application : HTTP, DNS, SMTP, SSH.
2. Transport : TCP et UDP.
3. Internet : IP et routage.
4. Accès réseau : Ethernet, Wi-Fi.

Une communication utilise plusieurs protocoles. Par exemple, consulter un site web peut impliquer DNS pour trouver l'adresse IP, TCP pour établir une communication, TLS pour sécuriser les échanges et HTTP pour demander la page.

## 5. Encapsulation

Lorsqu'une application envoie des données, chaque couche ajoute des informations nécessaires à la communication.

- Les données applicatives sont préparées.
- La couche transport ajoute ses informations TCP ou UDP.
- La couche réseau ajoute les informations IP.
- La couche liaison ajoute les informations de trame.

À la réception, les couches retirent et interprètent ces informations. Ce mécanisme est appelé encapsulation puis désencapsulation.

## 6. Méthode de diagnostic

Quand une communication échoue, avance progressivement :
1. Vérifier le câble ou la connexion Wi-Fi.
2. Vérifier que l'interface réseau est active.
3. Vérifier l'adresse IP.
4. Vérifier la passerelle.
5. Tester une adresse IP distante.
6. Tester la résolution DNS.
7. Vérifier le service et le pare-feu.

Sous Linux :
- `ip link` affiche les interfaces.
- `ip addr` affiche les adresses.
- `ip route` affiche les routes.
- `ping` teste la connectivité IP.
- `getent hosts example.com` teste la résolution de nom.

## À retenir

Un réseau permet à plusieurs équipements d'échanger des données. Le modèle OSI explique la communication en sept couches, tandis que TCP/IP représente l'architecture pratique d'Internet. Pour diagnostiquer un problème, il faut progresser de la connexion physique vers les services applicatifs.

## Erreurs fréquentes
- Confondre une adresse MAC et une adresse IP.
- Confondre un switch et un routeur.
- Penser qu'un ping réussi garantit le bon fonctionnement d'un site web.
- Confondre absence de réseau et panne DNS.

## Mise en pratique

Sur une machine Linux, exécute `ip link`, `ip addr` et `ip route`. Identifie l'interface active, son adresse IP et la passerelle par défaut.
$lesson$
),

(
 'c3100004-0000-4000-8000-000000000012',
 'c3100004-0000-4000-8000-000000000001',
 2,
 'Adresses IPv4, masques et sous-réseaux',
 $lesson$
# 2. Adressage IPv4 et sous-réseaux

## Objectifs
- Lire une adresse IPv4.
- Comprendre un masque et une notation CIDR.
- Distinguer adresse réseau, adresse hôte et broadcast.
- Calculer les plages d'adresses simples.

## 1. Adresse IPv4

Une adresse IPv4 identifie une interface réseau dans un réseau IP. Elle contient 32 bits, présentés sous la forme de quatre nombres décimaux séparés par des points.

Exemple : `192.168.1.25`

Chaque nombre représente un octet et varie de 0 à 255.

Une adresse IP ne doit pas être confondue avec une adresse MAC. L'adresse MAC identifie une interface au niveau de la liaison locale ; l'adresse IP permet l'adressage logique et le routage.

## 2. Masque de sous-réseau

Le masque indique quelle partie de l'adresse correspond au réseau et quelle partie correspond aux hôtes.

Exemple :
- Adresse : `192.168.1.25`
- Masque : `255.255.255.0`
- Notation CIDR : `/24`

`/24` signifie que les 24 premiers bits identifient le réseau. Les 8 bits restants identifient les hôtes.

Pour ce réseau :
- Adresse réseau : `192.168.1.0`
- Première adresse hôte habituelle : `192.168.1.1`
- Dernière adresse hôte habituelle : `192.168.1.254`
- Broadcast : `192.168.1.255`

Il existe des exceptions, notamment pour certains réseaux `/31` et `/32`.

## 3. Calculer le nombre d'adresses

Pour un réseau IPv4 classique, le nombre de bits hôtes est :

`32 - préfixe CIDR`

Le nombre total d'adresses est :

`2 puissance nombre de bits hôtes`

Pour un `/24` :
- 8 bits hôtes ;
- 256 adresses au total ;
- généralement 254 adresses utilisables pour les hôtes.

Pour un `/26` :
- 6 bits hôtes ;
- 64 adresses au total ;
- généralement 62 adresses utilisables.

## 4. Réseaux privés

Les plages IPv4 privées sont :
- `10.0.0.0/8`
- `172.16.0.0/12`
- `192.168.0.0/16`

Elles sont utilisées dans les réseaux internes et ne sont pas directement routées sur Internet. Un mécanisme comme le NAT permet souvent à plusieurs appareils privés de partager une adresse publique.

## 5. Passerelle par défaut

La passerelle par défaut est le routeur auquel une machine transmet les paquets destinés à d'autres réseaux.

Une machine peut communiquer avec des équipements de son réseau local sans passer par la passerelle. Pour joindre un réseau distant, elle utilise généralement sa route par défaut.

Sous Linux :
- `ip addr` : consulter les adresses ;
- `ip route` : consulter les routes ;
- `ip route get 1.1.1.1` : observer la route choisie vers une destination.

## 6. Méthode de calcul

Pour déterminer un sous-réseau :
1. Identifier le préfixe.
2. Calculer le nombre de bits réservés aux hôtes.
3. Déterminer la taille du bloc.
4. Identifier l'adresse réseau.
5. Identifier le broadcast.
6. Déduire la plage d'adresses utilisables.

Exemple : `192.168.1.70/26`

Un `/26` correspond à des blocs de 64 adresses dans le dernier octet : 0 à 63, 64 à 127, 128 à 191, 192 à 255.

L'adresse `192.168.1.70` appartient donc au réseau `192.168.1.64/26`. Le broadcast est `192.168.1.127`, et la plage classique d'hôtes va de `.65` à `.126`.

## À retenir

Une adresse IPv4 contient 32 bits. Le préfixe CIDR définit la taille du réseau. Le masque permet de distinguer la partie réseau de la partie hôte. La passerelle permet de joindre d'autres réseaux.

## Erreurs fréquentes
- Penser que `/24` signifie 24 machines.
- Confondre adresse réseau et première adresse hôte.
- Utiliser une adresse de broadcast pour un ordinateur.
- Croire qu'une adresse privée est directement accessible depuis Internet.

## Mise en pratique

Analyse `192.168.10.130/26`. Détermine le réseau, le broadcast et la plage d'hôtes habituelle. Explique chaque étape de ton calcul.
$lesson$
),

(
 'c3100004-0000-4000-8000-000000000013',
 'c3100004-0000-4000-8000-000000000001',
 3,
 'Protocoles, ports et services réseau',
 $lesson$
# 3. Protocoles, ports et services

## Objectifs
- Comprendre la différence entre TCP et UDP.
- Reconnaître les principaux protocoles.
- Lire un numéro de port.
- Identifier les services réseau courants.

## 1. Qu'est-ce qu'un protocole ?

Un protocole définit des règles de communication : format des messages, échanges, erreurs et comportement attendu.

Les protocoles permettent à des systèmes différents de communiquer de manière cohérente.

## 2. TCP et UDP

**TCP** fournit une communication orientée connexion :
- établissement d'une connexion ;
- numérotation des données ;
- accusés de réception ;
- retransmission de données perdues ;
- remise en ordre des données.

Il est utilisé notamment par HTTPS, SSH et de nombreux services applicatifs.

**UDP** transmet des datagrammes sans établir une connexion équivalente à TCP :
- faible surcharge ;
- pas de garantie native de livraison ;
- pas de remise en ordre native ;
- utile lorsque la rapidité ou la simplicité est importante.

DNS utilise souvent UDP, mais peut également utiliser TCP dans certains cas. Les usages de TCP et UDP dépendent du protocole et de son fonctionnement.

## 3. Les ports

Une adresse IP identifie une interface réseau. Un port identifie un point de communication associé à un service ou à une application.

Exemples de ports connus :
- 22 : SSH ;
- 53 : DNS ;
- 80 : HTTP ;
- 443 : HTTPS ;
- 25 : SMTP ;
- 110 : POP3 ;
- 143 : IMAP ;
- 3389 : RDP.

Un port ouvert ne signifie pas automatiquement qu'un service est vulnérable. Il faut identifier le service, sa version, sa configuration et son exposition.

## 4. DNS

DNS traduit des noms de domaine en informations réseau, notamment des adresses IP.

Exemple : un navigateur demande l'adresse associée à `example.com`.

Commandes :
- `nslookup example.com`
- `dig example.com`
- `getent hosts example.com`

Si une adresse IP est joignable mais qu'un nom de domaine ne fonctionne pas, la résolution DNS est une piste de diagnostic.

## 5. DHCP

DHCP attribue automatiquement des paramètres réseau aux clients :
- adresse IP ;
- masque ;
- passerelle ;
- serveurs DNS ;
- durée du bail.

Le processus classique est souvent décrit par DORA :
1. Discover : le client recherche un serveur.
2. Offer : un serveur propose une configuration.
3. Request : le client demande cette configuration.
4. Acknowledge : le serveur confirme l'attribution.

## 6. HTTP et HTTPS

HTTP est un protocole applicatif utilisé pour les échanges web. HTTPS protège ces échanges en utilisant TLS.

TLS apporte notamment :
- confidentialité ;
- intégrité ;
- authentification du serveur selon le certificat et la validation effectuée.

HTTPS ne garantit pas qu'un site soit honnête ou sans danger. Il protège la communication avec le site, pas la fiabilité de son contenu.

## 7. SSH

SSH permet d'administrer une machine à distance de manière chiffrée.

Exemple :
`ssh utilisateur@192.168.1.20`

Il est préférable d'utiliser des clés SSH correctement protégées, de limiter les comptes autorisés et de maintenir le service à jour.

## À retenir

TCP et UDP sont des protocoles de transport. Les ports permettent d'identifier les services. DNS résout les noms, DHCP fournit une configuration IP, HTTP permet les échanges web et SSH l'administration distante.

## Erreurs fréquentes
- Confondre port et adresse IP.
- Penser que DNS attribue les adresses IP aux machines.
- Croire que HTTPS certifie la fiabilité commerciale d'un site.
- Supposer que tous les services utilisent TCP.

## Mise en pratique

Utilise `ss -tulpen` sous Linux pour observer les sockets en écoute. Identifie les ports, les protocoles et les processus lorsque les permissions le permettent.
$lesson$
),

(
 'c3100004-0000-4000-8000-000000000014',
 'c3100004-0000-4000-8000-000000000001',
 4,
 'Routage et diagnostic réseau',
 $lesson$
# 4. Routage et diagnostic réseau

## Objectifs
- Comprendre le rôle d'une table de routage.
- Lire une route par défaut.
- Utiliser des outils de diagnostic.
- Construire une méthode de résolution structurée.

## 1. Le routage

Le routage consiste à déterminer le chemin utilisé pour transmettre un paquet vers un réseau de destination.

Un routeur utilise une table de routage. Celle-ci contient des préfixes de destination, des interfaces et éventuellement des passerelles.

Une route par défaut est utilisée lorsqu'aucune route plus spécifique ne correspond à la destination.

Sous Linux :
`ip route`

Exemple de sortie :
`default via 192.168.1.1 dev eth0`

Cela signifie que le trafic destiné à des réseaux non couverts par une route plus spécifique est envoyé vers la passerelle `192.168.1.1` via `eth0`.

## 2. NAT

Le NAT modifie des informations d'adressage lors du passage des paquets. Dans les réseaux domestiques, le NAT avec traduction de ports permet souvent à plusieurs appareils privés de partager une adresse IPv4 publique.

Le NAT n'est pas à lui seul un pare-feu. Il ne remplace pas une politique de filtrage et de sécurité.

## 3. Outils de diagnostic

- `ping` : tester la réponse ICMP d'une destination.
- `traceroute` ou `tracepath` : observer les sauts réseau lorsque les réponses sont disponibles.
- `ip addr` : inspecter les adresses.
- `ip route` : consulter les routes.
- `ss -tulpen` : observer les sockets.
- `dig` : tester DNS.
- `curl -I https://example.com` : examiner les en-têtes HTTP d'une réponse.

Un échec de ping ne prouve pas forcément qu'une machine est hors ligne : ICMP peut être filtré.

## 4. Méthode de diagnostic structurée

**Étape 1 : lien réseau**

Vérifie le câble, le Wi-Fi et l'état de l'interface.

**Étape 2 : configuration IP**

Vérifie l'adresse, le masque et la passerelle.

**Étape 3 : réseau local**

Teste la passerelle si elle autorise les réponses ICMP.

**Étape 4 : réseau distant**

Teste une destination IP connue.

**Étape 5 : DNS**

Compare la résolution du nom avec l'accès direct à une adresse IP.

**Étape 6 : application**

Vérifie le service, le port, le pare-feu, le proxy et les journaux.

## 5. Exemple de diagnostic

Un utilisateur indique que le site `example.com` ne fonctionne plus.

- Si l'interface est désactivée, le problème est local.
- Si l'adresse IP est absente, DHCP peut être en cause.
- Si la passerelle est inaccessible, examine le réseau local.
- Si une IP distante fonctionne mais pas le nom, examine DNS.
- Si DNS fonctionne mais que HTTPS échoue, examine le service, TLS, le proxy ou le filtrage.

Il faut formuler une hypothèse, effectuer un test ciblé et interpréter le résultat avant de modifier la configuration.

## À retenir

Le routage détermine le chemin des paquets. Les outils de diagnostic fournissent des indices, mais aucun résultat isolé ne suffit toujours à identifier une panne. Une méthode par couches évite les changements inutiles.

## Erreurs fréquentes
- Modifier les DNS avant de vérifier l'interface.
- Confondre NAT et pare-feu.
- Considérer un ping comme un test complet d'application.
- Modifier plusieurs paramètres en même temps sans mesurer l'effet.

## Mise en pratique

Sur une machine Linux, collecte `ip addr`, `ip route`, `getent hosts example.com` et `ss -tulpen`. Rédige un diagnostic synthétique à partir des résultats.
$lesson$
),

-- =========================================================
-- LEÇONS CYBERSECURITE
-- =========================================================

(
 'c3100005-0000-4000-8000-000000000011',
 'c3100005-0000-4000-8000-000000000001',
 1,
 'Fondamentaux : risques, menaces et vulnérabilités',
 $lesson$
# 1. Comprendre la cybersécurité

## Objectifs
- Définir la cybersécurité.
- Comprendre confidentialité, intégrité et disponibilité.
- Distinguer menace, vulnérabilité et risque.
- Identifier les actifs à protéger.

## 1. Définition

La cybersécurité regroupe les méthodes, les technologies et les pratiques destinées à protéger les systèmes, les réseaux, les applications et les données contre les incidents et les usages malveillants.

Elle ne concerne pas uniquement les grandes entreprises. Un particulier, une association ou une petite entreprise possède aussi des données et des équipements à protéger.

## 2. Le triptyque CIA

La sécurité de l'information repose souvent sur trois objectifs :

**Confidentialité** : seules les personnes autorisées peuvent consulter les informations.

Exemple : un dossier RH ne doit pas être accessible à tous les salariés.

**Intégrité** : les informations ne doivent pas être modifiées de manière non autorisée ou indétectable.

Exemple : un relevé de notes doit conserver des résultats exacts.

**Disponibilité** : les systèmes et données doivent rester accessibles lorsque les utilisateurs autorisés en ont besoin.

Exemple : un service de paiement doit rester opérationnel.

Une mesure de sécurité peut améliorer un objectif tout en compliquant un autre. Il faut rechercher un équilibre adapté au contexte.

## 3. Actifs, menaces et vulnérabilités

Un **actif** est un élément ayant de la valeur : données, serveur, compte, application, réseau ou réputation.

Une **menace** est une cause potentielle de dommage : fraude, malware, erreur humaine, panne, incendie ou attaque.

Une **vulnérabilité** est une faiblesse exploitable : logiciel non corrigé, mot de passe faible, mauvaise configuration ou contrôle d'accès insuffisant.

Un **risque** associe la possibilité qu'un événement survienne et ses conséquences.

Exemple :
- Actif : base de données clients.
- Menace : vol d'identifiants.
- Vulnérabilité : absence de MFA et mot de passe réutilisé.
- Impact : accès non autorisé aux données.
- Mesures : MFA, gestionnaire de mots de passe, surveillance et limitation des accès.

## 4. Défense en profondeur

La défense en profondeur consiste à multiplier les mesures complémentaires :
- sécurité physique ;
- gestion des identités ;
- mises à jour ;
- segmentation réseau ;
- pare-feu ;
- protection des postes ;
- sauvegardes ;
- journalisation ;
- sensibilisation ;
- procédures de réponse aux incidents.

Une seule mesure ne suffit pas. Si une protection échoue, d'autres contrôles peuvent limiter les conséquences.

## 5. Principe du moindre privilège

Un utilisateur ou un service ne doit disposer que des droits nécessaires à sa mission.

Exemple : un compte utilisé pour consulter des rapports ne devrait pas avoir le droit d'administrer les serveurs.

Les comptes administrateurs doivent être limités, protégés et utilisés uniquement lorsque nécessaire.

## 6. Gestion des risques

Une démarche simple :
1. Identifier les actifs.
2. Identifier les menaces.
3. Rechercher les vulnérabilités.
4. Évaluer vraisemblance et impact.
5. Définir les mesures de traitement.
6. Suivre les risques résiduels.

Les risques peuvent être évités, réduits, transférés ou acceptés de manière documentée.

## À retenir

La cybersécurité protège la confidentialité, l'intégrité et la disponibilité. Une analyse sérieuse distingue actifs, menaces, vulnérabilités, impacts et risques. La défense en profondeur et le moindre privilège réduisent l'exposition.

## Erreurs fréquentes
- Appeler toute menace une vulnérabilité.
- Penser qu'un antivirus suffit à sécuriser un poste.
- Donner des droits administrateur par facilité.
- Confondre risque faible et risque inexistant.

## Mise en pratique

Choisis un service informatique fictif. Identifie trois actifs, trois menaces, trois vulnérabilités et propose une mesure de protection pour chaque risque.
$lesson$
),

(
 'c3100005-0000-4000-8000-000000000012',
 'c3100005-0000-4000-8000-000000000001',
 2,
 'Menaces, malwares et ingénierie sociale',
 $lesson$
# 2. Menaces et techniques d'attaque

## Objectifs
- Reconnaître les principales familles de menaces.
- Comprendre le phishing et l'ingénierie sociale.
- Identifier les signes d'un malware.
- Adopter une réaction adaptée face à un message suspect.

## 1. Les malwares

Un malware est un logiciel conçu pour effectuer une action nuisible ou non autorisée.

Principales familles :
- **Virus** : s'attache à un fichier ou programme et peut se propager lorsque celui-ci est exécuté.
- **Ver** : peut se propager entre systèmes sans nécessiter la même interaction qu'un virus classique.
- **Cheval de Troie** : se présente comme un logiciel légitime mais réalise des actions cachées.
- **Rançongiciel** : bloque l'accès aux données ou systèmes et réclame généralement une rançon.
- **Spyware** : collecte des informations à l'insu de l'utilisateur.
- **Rootkit** : cherche à dissimuler des activités ou à maintenir un accès privilégié.

Les catégories peuvent se recouper. Un malware peut combiner plusieurs comportements.

## 2. Phishing

Le phishing, ou hameçonnage, cherche à tromper une personne pour obtenir des informations, déclencher un paiement ou lui faire exécuter une action.

Signes d'alerte :
- urgence artificielle ;
- demande de mot de passe ou de code ;
- adresse d'expéditeur incohérente ;
- domaine ressemblant à un domaine officiel ;
- pièce jointe inattendue ;
- lien qui ne correspond pas au service annoncé ;
- fautes ou formulation inhabituelle.

Un message bien rédigé peut être frauduleux. L'absence de fautes ne prouve pas sa légitimité.

## 3. Ingénierie sociale

L'ingénierie sociale exploite la confiance, la peur, la curiosité, l'autorité ou la pression temporelle.

Exemples :
- faux support informatique ;
- faux responsable demandant un virement ;
- faux message de livraison ;
- usurpation d'identité ;
- demande urgente de code MFA.

La meilleure défense est de vérifier la demande par un canal indépendant et connu, plutôt que de répondre directement au message suspect.

## 4. Règles de protection

- Ne jamais communiquer un mot de passe ou un code MFA à un interlocuteur.
- Vérifier le domaine avant de saisir des identifiants.
- Ne pas ouvrir une pièce jointe inattendue.
- Utiliser MFA et des mots de passe uniques.
- Maintenir les logiciels à jour.
- Signaler rapidement les messages suspects.

## 5. Que faire en cas de suspicion ?

1. Ne pas cliquer davantage.
2. Ne pas supprimer les preuves si un incident est suspecté.
3. Prévenir le support ou le responsable sécurité par un canal officiel.
4. Suivre la procédure interne.
5. Si des identifiants ont été saisis, le signaler immédiatement et appliquer la procédure de sécurisation du compte.
6. Si un fichier suspect a été exécuté, éviter de poursuivre les manipulations et demander une prise en charge technique.

Ne tente pas d'analyser un fichier suspect sur ton poste personnel. Utilise un environnement isolé et autorisé.

## À retenir

Les attaques ciblent souvent les personnes autant que les technologies. La vérification indépendante, la MFA, les mises à jour et le signalement rapide réduisent les risques.

## Erreurs fréquentes
- Se fier uniquement au nom affiché de l'expéditeur.
- Cliquer pour vérifier si un lien est frauduleux.
- Répondre à une demande urgente sans validation.
- Penser qu'un message provenant d'un contact connu est forcément légitime.

## Mise en pratique

Analyse un exemple fictif de courriel de livraison demandant de payer immédiatement des frais via un lien. Identifie les indices suspects et explique comment vérifier la demande sans utiliser le lien.
$lesson$
),

(
 'c3100005-0000-4000-8000-000000000013',
 'c3100005-0000-4000-8000-000000000001',
 3,
 'Identités, authentification et chiffrement',
 $lesson$
# 3. Identités, authentification et chiffrement

## Objectifs
- Distinguer identification, authentification et autorisation.
- Comprendre MFA.
- Différencier chiffrement et hachage.
- Appliquer de bonnes pratiques de gestion des comptes.

## 1. Identification et authentification

L'identification consiste à annoncer qui l'on prétend être. Exemple : saisir un nom d'utilisateur.

L'authentification consiste à prouver cette identité. Exemple : saisir un mot de passe ou présenter une clé de sécurité.

L'autorisation détermine les actions permises après l'authentification. Un utilisateur authentifié n'a pas automatiquement accès à toutes les ressources.

## 2. Facteurs d'authentification

Les facteurs sont généralement classés en trois familles :
- connaissance : mot de passe ou code mémorisé ;
- possession : téléphone, clé matérielle ;
- inhérence : caractéristique biométrique.

La MFA combine plusieurs facteurs distincts. Deux mots de passe ne constituent pas une MFA robuste, car ils reposent sur le même type de facteur.

Les clés de sécurité et les mécanismes résistants au phishing sont préférables lorsque disponibles.

## 3. Mots de passe

Bonnes pratiques :
- utiliser un mot de passe unique par service ;
- privilégier des mots de passe longs ;
- utiliser un gestionnaire de mots de passe ;
- activer la MFA ;
- ne jamais partager les secrets ;
- changer un mot de passe lorsqu'une compromission est suspectée ou confirmée.

Éviter les mots de passe prévisibles, les réutilisations et les secrets stockés en clair.

## 4. Chiffrement et hachage

Le chiffrement transforme des données afin qu'elles soient lisibles uniquement par les personnes disposant de la clé appropriée.

Le hachage produit une empreinte à partir de données. Il est conçu pour ne pas permettre de retrouver directement les données initiales.

Pour stocker des mots de passe, on utilise une fonction de dérivation adaptée, avec sel et paramètres de coût, comme Argon2id, scrypt ou bcrypt.

Un simple SHA-256 sans mécanisme adapté n'est pas une solution suffisante pour stocker des mots de passe.

## 5. Chiffrement symétrique et asymétrique

**Symétrique** : la même clé secrète sert au chiffrement et au déchiffrement. Il est efficace pour traiter de grandes quantités de données.

**Asymétrique** : une paire de clés est utilisée. Une clé publique peut être partagée, tandis que la clé privée doit rester protégée.

Les systèmes modernes combinent souvent ces approches : l'asymétrique contribue à établir des secrets ou authentifier, puis le symétrique protège les échanges.

## 6. Certificats et TLS

TLS protège les échanges réseau. Les certificats permettent notamment d'associer une identité à une clé publique selon une chaîne de confiance.

Il faut vérifier :
- la validité du certificat ;
- le nom de domaine ;
- la chaîne de certification ;
- les dates et paramètres de sécurité.

Une alerte de certificat ne doit pas être ignorée sans comprendre sa cause.

## À retenir

Identification, authentification et autorisation sont trois notions différentes. La MFA renforce l'authentification. Le chiffrement protège la confidentialité ; le hachage produit une empreinte. Les mots de passe doivent être stockés avec des fonctions adaptées.

## Erreurs fréquentes
- Confondre chiffrement et hachage.
- Stocker des mots de passe en clair.
- Utiliser le même mot de passe partout.
- Croire que HTTPS rend automatiquement un site digne de confiance.

## Mise en pratique

Propose une politique d'authentification pour une petite entreprise : comptes utilisateurs, comptes administrateurs, MFA, récupération de compte et stockage des mots de passe.
$lesson$
),

(
 'c3100005-0000-4000-8000-000000000014',
 'c3100005-0000-4000-8000-000000000001',
 4,
 'Sécurité réseau, web et réponse aux incidents',
 $lesson$
# 4. Sécurité réseau, web et réponse aux incidents

## Objectifs
- Comprendre le rôle du pare-feu et de la segmentation.
- Identifier les risques courants d'une application web.
- Connaître les étapes générales de réponse à incident.
- Comprendre l'importance des journaux et sauvegardes.

## 1. Sécurité réseau

La sécurité réseau vise à limiter les communications non autorisées et à détecter les comportements anormaux.

Mesures courantes :
- pare-feu ;
- segmentation réseau ;
- filtrage des flux ;
- VPN lorsque nécessaire ;
- mises à jour des équipements ;
- supervision ;
- gestion des accès administratifs.

La segmentation limite les déplacements possibles d'un attaquant entre différents systèmes.

Un réseau invité ne devrait pas accéder librement aux serveurs internes.

## 2. Pare-feu

Un pare-feu applique des règles aux communications. Ces règles peuvent dépendre des adresses, ports, protocoles, interfaces ou états de connexion.

Une politique restrictive autorise uniquement les flux nécessaires et documentés.

Il faut vérifier régulièrement les règles, supprimer celles qui ne sont plus utiles et journaliser les événements pertinents sans saturer les systèmes.

## 3. Sécurité des applications web

Une application web doit notamment protéger :
- les entrées utilisateur ;
- les sessions ;
- les comptes ;
- les données ;
- les interfaces d'administration ;
- les API.

Quelques risques importants :

**Injection SQL** : des entrées sont interprétées comme une partie d'une requête SQL. Les requêtes paramétrées sont une protection essentielle.

**Cross-Site Scripting (XSS)** : du contenu non fiable est exécuté dans le navigateur. L'encodage contextuel et une gestion correcte du contenu réduisent ce risque.

**Contrôle d'accès défaillant** : un utilisateur peut consulter ou modifier des ressources qui ne lui appartiennent pas. Il faut vérifier les autorisations côté serveur.

**Mauvaise configuration** : secrets exposés, services inutiles, erreurs détaillées en production ou règles trop permissives.

## 4. Journalisation et surveillance

Les journaux permettent de comprendre ce qui s'est passé :
- connexions et échecs d'authentification ;
- changements de privilèges ;
- actions administratives ;
- accès aux ressources sensibles ;
- erreurs et événements réseau.

Les journaux doivent être protégés contre la modification et l'accès non autorisé. Il faut limiter les données personnelles enregistrées et définir une durée de conservation adaptée.

## 5. Sauvegardes

Une sauvegarde doit être :
- régulière ;
- protégée ;
- séparée des systèmes principaux ;
- testée par des restaurations ;
- documentée.

Une sauvegarde non testée peut être inutilisable le jour d'un incident.

La stratégie 3-2-1 est un repère courant : plusieurs copies, sur différents supports, avec une copie hors site. Elle doit être adaptée au contexte.

## 6. Réponse à incident

Une démarche générale comprend :
1. Préparation.
2. Détection et analyse.
3. Confinement.
4. Éradication.
5. Restauration.
6. Retour d'expérience.

Le confinement vise à limiter la propagation et les conséquences. Il doit être effectué selon une procédure autorisée et en préservant les éléments utiles à l'investigation.

Ne pas improviser une suppression de fichiers ou un redémarrage qui pourrait détruire des preuves.

## 7. Méthode d'analyse

Pour chaque incident, consigner :
- ce qui a été observé ;
- les systèmes concernés ;
- les heures et événements connus ;
- les actions déjà réalisées ;
- les personnes informées ;
- les mesures prises ;
- les points restant à vérifier.

Une chronologie fiable facilite la compréhension et la coordination.

## À retenir

La sécurité réseau repose sur le filtrage, la segmentation et la surveillance. La sécurité web exige une validation des entrées et des contrôles d'accès côté serveur. La réponse à incident suit une démarche structurée et documentée.

## Erreurs fréquentes
- Croire qu'un pare-feu suffit à sécuriser un réseau.
- Faire confiance à une autorisation uniquement contrôlée dans le navigateur.
- Oublier de tester les restaurations.
- Effacer les traces avant d'avoir évalué l'incident.

## Mise en pratique

Une entreprise détecte une connexion inhabituelle à un compte administrateur. Décris les premières vérifications, les mesures de protection, les éléments à préserver et les personnes à prévenir.
$lesson$
)

ON CONFLICT (id) DO UPDATE SET
 course_id = EXCLUDED.course_id,
 position = EXCLUDED.position,
 title = EXCLUDED.title,
 content = EXCLUDED.content;

-- =========================================================
-- EXERCICES : 3 QCM PAR LEÇON (24)
-- =========================================================

WITH q AS (
 SELECT *
 FROM (VALUES

 -- RESEAUX - LEÇON 1
 ('c3100401-0000-4000-8000-000000000001','c3100004-0000-4000-8000-000000000011',1,'Rôle du routeur','Quel équipement permet principalement de relier plusieurs réseaux IP ?',
 ARRAY['Un switch de niveau 2','Un routeur','Une carte graphique','Un clavier'],'Un routeur','Le routeur transmet les paquets entre réseaux selon sa table de routage.'),
 ('c3100401-0000-4000-8000-000000000002','c3100004-0000-4000-8000-000000000011',2,'Couche IP','Dans le modèle OSI, à quelle couche se situe principalement IP ?',
 ARRAY['Couche 1 - Physique','Couche 2 - Liaison','Couche 3 - Réseau','Couche 7 - Application'],'Couche 3 - Réseau','IP assure l adressage logique et le routage, fonctions de la couche réseau.'),
 ('c3100401-0000-4000-8000-000000000003','c3100004-0000-4000-8000-000000000011',3,'Encapsulation','Que se passe-t-il lors de l encapsulation ?',
 ARRAY['Chaque couche ajoute des informations utiles à la transmission','Le système supprime toutes les adresses','Le routeur chiffre obligatoirement les données','Le DNS attribue un port'],'Chaque couche ajoute des informations utiles à la transmission','Les couches ajoutent leurs informations de contrôle autour des données à transmettre.'),

 -- RESEAUX - LEÇON 2
 ('c3100401-0000-4000-8000-000000000004','c3100004-0000-4000-8000-000000000012',1,'Préfixe CIDR','Que signifie le préfixe /24 dans une adresse IPv4 ?',
 ARRAY['24 machines maximum','24 bits réservés à la partie réseau','24 octets de données','24 routeurs'],'24 bits réservés à la partie réseau','Un préfixe /24 indique que les 24 premiers bits identifient le réseau.'),
 ('c3100401-0000-4000-8000-000000000005','c3100004-0000-4000-8000-000000000012',2,'Adresse réseau','Quelle est l adresse réseau de 192.168.1.70/26 ?',
 ARRAY['192.168.1.0','192.168.1.64','192.168.1.70','192.168.1.127'],'192.168.1.64','Un /26 forme des blocs de 64 adresses. 70 appartient au bloc 64 à 127.'),
 ('c3100401-0000-4000-8000-000000000006','c3100004-0000-4000-8000-000000000012',3,'Adresse privée','Laquelle de ces adresses appartient à une plage IPv4 privée ?',
 ARRAY['8.8.8.8','172.20.5.4','1.1.1.1','200.10.10.10'],'172.20.5.4','La plage privée 172.16.0.0 à 172.31.255.255 est réservée aux réseaux privés.'),

 -- RESEAUX - LEÇON 3
 ('c3100401-0000-4000-8000-000000000007','c3100004-0000-4000-8000-000000000013',1,'TCP','Quelle propriété caractérise TCP ?',
 ARRAY['Il garantit toujours le chiffrement','Il assure notamment la remise en ordre et la retransmission','Il attribue les adresses IP','Il remplace DNS'],'Il assure notamment la remise en ordre et la retransmission','TCP fournit une communication fiable avec séquencement et retransmission.'),
 ('c3100401-0000-4000-8000-000000000008','c3100004-0000-4000-8000-000000000013',2,'DNS','Quel est le rôle principal de DNS ?',
 ARRAY['Attribuer les mots de passe','Traduire les noms en informations réseau','Chiffrer les disques','Distribuer les adresses MAC'],'Traduire les noms en informations réseau','DNS permet notamment de retrouver les adresses IP associées aux noms de domaine.'),
 ('c3100401-0000-4000-8000-000000000009','c3100004-0000-4000-8000-000000000013',3,'Port HTTPS','Quel port est classiquement associé à HTTPS ?',
 ARRAY['22','53','80','443'],'443','Le port TCP 443 est le port standard couramment utilisé par HTTPS.'),

 -- RESEAUX - LEÇON 4
 ('c3100401-0000-4000-8000-000000000010','c3100004-0000-4000-8000-000000000014',1,'Route par défaut','À quoi sert une route par défaut ?',
 ARRAY['À supprimer les routes locales','À traiter les destinations sans route plus spécifique','À attribuer les adresses MAC','À remplacer le DNS'],'À traiter les destinations sans route plus spécifique','La route par défaut sert lorsque la table ne contient pas de route plus spécifique correspondante.'),
 ('c3100401-0000-4000-8000-000000000011','c3100004-0000-4000-8000-000000000014',2,'Diagnostic DNS','Une adresse IP distante répond mais le nom de domaine ne se résout pas. Quelle piste est prioritaire ?',
 ARRAY['La carte graphique','La résolution DNS','Le clavier','La mémoire vive'],'La résolution DNS','La connectivité IP semble fonctionner ; il faut examiner la résolution de noms.'),
 ('c3100401-0000-4000-8000-000000000012','c3100004-0000-4000-8000-000000000014',3,'NAT','Quelle affirmation sur le NAT est correcte ?',
 ARRAY['Le NAT remplace toutes les règles de pare-feu','Le NAT traduit des informations d adressage','Le NAT chiffre systématiquement les données','Le NAT supprime les ports'],'Le NAT traduit des informations d adressage','Le NAT modifie des informations d adressage. Il ne remplace pas une politique de filtrage.'),

 -- CYBER - LEÇON 1
 ('c3100501-0000-4000-8000-000000000001','c3100005-0000-4000-8000-000000000011',1,'Confidentialité','Quel objectif de sécurité empêche les personnes non autorisées de lire une information ?',
 ARRAY['Disponibilité','Confidentialité','Intégrité','Traçabilité'],'Confidentialité','La confidentialité limite l accès aux personnes autorisées.'),
 ('c3100501-0000-4000-8000-000000000002','c3100005-0000-4000-8000-000000000011',2,'Vulnérabilité','Un logiciel non corrigé présentant une faiblesse exploitable est un exemple de :',
 ARRAY['Actif','Vulnérabilité','Sauvegarde','Certificat'],'Vulnérabilité','Une vulnérabilité est une faiblesse pouvant être exploitée dans certaines conditions.'),
 ('c3100501-0000-4000-8000-000000000003','c3100005-0000-4000-8000-000000000011',3,'Moindre privilège','Que signifie le principe du moindre privilège ?',
 ARRAY['Tous les utilisateurs sont administrateurs','Chaque compte reçoit uniquement les droits nécessaires','Les mots de passe sont partagés','Les comptes ne sont jamais désactivés'],'Chaque compte reçoit uniquement les droits nécessaires','Le moindre privilège limite les droits à ceux qui sont nécessaires à la mission.'),

 -- CYBER - LEÇON 2
 ('c3100501-0000-4000-8000-000000000004','c3100005-0000-4000-8000-000000000012',1,'Phishing','Quel est l objectif fréquent du phishing ?',
 ARRAY['Améliorer la disponibilité','Tromper une personne pour obtenir des informations ou déclencher une action','Réparer un serveur','Attribuer une adresse IP'],'Tromper une personne pour obtenir des informations ou déclencher une action','Le phishing utilise la tromperie pour obtenir des informations ou provoquer une action.'),
 ('c3100501-0000-4000-8000-000000000005','c3100005-0000-4000-8000-000000000012',2,'Ingénierie sociale','Un interlocuteur prétend être le support et demande un code MFA urgent. Quelle réaction est la plus sûre ?',
 ARRAY['Donner le code','Vérifier la demande par un canal officiel indépendant','Envoyer une capture du compte','Désactiver la MFA'],'Vérifier la demande par un canal officiel indépendant','Une demande de code doit être vérifiée par un canal connu. Un code MFA ne doit pas être communiqué.'),
 ('c3100501-0000-4000-8000-000000000006','c3100005-0000-4000-8000-000000000012',3,'Rançongiciel','Quel comportement caractérise principalement un rançongiciel ?',
 ARRAY['Il attribue des adresses IP','Il bloque ou chiffre des données et réclame généralement une rançon','Il accélère le réseau','Il crée des sauvegardes'],'Il bloque ou chiffre des données et réclame généralement une rançon','Un rançongiciel cherche généralement à rendre les données ou systèmes indisponibles contre une rançon.'),

 -- CYBER - LEÇON 3
 ('c3100501-0000-4000-8000-000000000007','c3100005-0000-4000-8000-000000000013',1,'Authentification','Quelle différence entre authentification et autorisation ?',
 ARRAY['Aucune différence','L authentification prouve une identité ; l autorisation définit les droits','L autorisation chiffre les mots de passe','L authentification attribue les adresses IP'],'L authentification prouve une identité ; l autorisation définit les droits','L authentification vérifie l identité, tandis que l autorisation détermine les actions permises.'),
 ('c3100501-0000-4000-8000-000000000008','c3100005-0000-4000-8000-000000000013',2,'Hachage','Quelle affirmation sur le hachage est correcte ?',
 ARRAY['Il permet toujours de retrouver le texte original','Il produit une empreinte à sens unique','Il remplace la sauvegarde','Il est identique au chiffrement réversible'],'Il produit une empreinte à sens unique','Une fonction de hachage produit une empreinte et ne sert pas à retrouver directement le contenu initial.'),
 ('c3100501-0000-4000-8000-000000000009','c3100005-0000-4000-8000-000000000013',3,'MFA','Laquelle constitue une authentification multifacteur ?',
 ARRAY['Deux mots de passe','Un mot de passe et une clé de sécurité physique','Deux noms d utilisateur','Un mot de passe saisi deux fois'],'Un mot de passe et une clé de sécurité physique','La MFA combine des facteurs de catégories différentes, ici connaissance et possession.'),

 -- CYBER - LEÇON 4
 ('c3100501-0000-4000-8000-000000000010','c3100005-0000-4000-8000-000000000014',1,'Injection SQL','Quelle mesure protège principalement contre les injections SQL ?',
 ARRAY['Désactiver les sauvegardes','Utiliser des requêtes paramétrées','Masquer le logo du site','Augmenter la résolution écran'],'Utiliser des requêtes paramétrées','Les requêtes paramétrées séparent les données utilisateur de la structure SQL.'),
 ('c3100501-0000-4000-8000-000000000011','c3100005-0000-4000-8000-000000000014',2,'Sauvegardes','Pourquoi faut-il tester régulièrement les restaurations ?',
 ARRAY['Pour supprimer les journaux','Pour vérifier que les sauvegardes sont réellement utilisables','Pour désactiver les comptes','Pour accélérer DNS'],'Pour vérifier que les sauvegardes sont réellement utilisables','Une sauvegarde non testée peut être incomplète ou impossible à restaurer.'),
 ('c3100501-0000-4000-8000-000000000012','c3100005-0000-4000-8000-000000000014',3,'Incident','Quelle étape vise à limiter la propagation d un incident ?',
 ARRAY['Confinement','Publication','Archivage','Traduction'],'Confinement','Le confinement limite l extension de l incident avant les opérations d éradication et de restauration.')

 ) AS v(id, section_id, position, title, prompt, options, answer, explanation)
)

INSERT INTO public.learning_exercises
(id, section_id, position, exercise_type, title, prompt, options, status, evaluation_mode, max_score, allow_hints, hints, metadata)
SELECT
 id::uuid,
 section_id::uuid,
 position,
 'multiple_choice',
 title,
 prompt,
 to_jsonb(options),
 'published',
 'automatic',
 1,
 true,
 '[]'::jsonb,
 jsonb_build_object('source','C31 Platform','level','N2','topic','Réseaux et cybersécurité')
FROM q
ON CONFLICT (id) DO UPDATE SET
 section_id = EXCLUDED.section_id,
 position = EXCLUDED.position,
 exercise_type = EXCLUDED.exercise_type,
 title = EXCLUDED.title,
 prompt = EXCLUDED.prompt,
 options = EXCLUDED.options,
 status = EXCLUDED.status,
 evaluation_mode = EXCLUDED.evaluation_mode,
 max_score = EXCLUDED.max_score,
 allow_hints = EXCLUDED.allow_hints,
 hints = EXCLUDED.hints,
 metadata = EXCLUDED.metadata;

-- Corrigés privés : séparés des énoncés publics
WITH a AS (
 SELECT *
 FROM (VALUES
 ('c3100401-0000-4000-8000-000000000001','Un routeur','Le routeur transmet les paquets entre réseaux selon sa table de routage.'),
 ('c3100401-0000-4000-8000-000000000002','Couche 3 - Réseau','IP assure l adressage logique et le routage, fonctions de la couche réseau.'),
 ('c3100401-0000-4000-8000-000000000003','Chaque couche ajoute des informations utiles à la transmission','Les couches ajoutent leurs informations de contrôle autour des données à transmettre.'),
 ('c3100401-0000-4000-8000-000000000004','24 bits réservés à la partie réseau','Un préfixe /24 indique que les 24 premiers bits identifient le réseau.'),
 ('c3100401-0000-4000-8000-000000000005','192.168.1.64','Un /26 forme des blocs de 64 adresses. 70 appartient au bloc 64 à 127.'),
 ('c3100401-0000-4000-8000-000000000006','172.20.5.4','La plage privée 172.16.0.0 à 172.31.255.255 est réservée aux réseaux privés.'),
 ('c3100401-0000-4000-8000-000000000007','Il assure notamment la remise en ordre et la retransmission','TCP fournit une communication fiable avec séquencement et retransmission.'),
 ('c3100401-0000-4000-8000-000000000008','Traduire les noms en informations réseau','DNS permet notamment de retrouver les adresses IP associées aux noms de domaine.'),
 ('c3100401-0000-4000-8000-000000000009','443','Le port TCP 443 est le port standard couramment utilisé par HTTPS.'),
 ('c3100401-0000-4000-8000-000000000010','À traiter les destinations sans route plus spécifique','La route par défaut sert lorsque la table ne contient pas de route plus spécifique correspondante.'),
 ('c3100401-0000-4000-8000-000000000011','La résolution DNS','La connectivité IP semble fonctionner ; il faut examiner la résolution de noms.'),
 ('c3100401-0000-4000-8000-000000000012','Le NAT traduit des informations d adressage','Le NAT modifie des informations d adressage. Il ne remplace pas une politique de filtrage.'),
 ('c3100501-0000-4000-8000-000000000001','Confidentialité','La confidentialité limite l accès aux personnes autorisées.'),
 ('c3100501-0000-4000-8000-000000000002','Vulnérabilité','Une vulnérabilité est une faiblesse pouvant être exploitée dans certaines conditions.'),
 ('c3100501-0000-4000-8000-000000000003','Chaque compte reçoit uniquement les droits nécessaires','Le moindre privilège limite les droits à ceux qui sont nécessaires à la mission.'),
 ('c3100501-0000-4000-8000-000000000004','Tromper une personne pour obtenir des informations ou déclencher une action','Le phishing utilise la tromperie pour obtenir des informations ou provoquer une action.'),
 ('c3100501-0000-4000-8000-000000000005','Vérifier la demande par un canal officiel indépendant','Une demande de code doit être vérifiée par un canal connu. Un code MFA ne doit pas être communiqué.'),
 ('c3100501-0000-4000-8000-000000000006','Il bloque ou chiffre des données et réclame généralement une rançon','Un rançongiciel cherche généralement à rendre les données ou systèmes indisponibles contre une rançon.'),
 ('c3100501-0000-4000-8000-000000000007','L authentification prouve une identité ; l autorisation définit les droits','L authentification vérifie l identité, tandis que l autorisation détermine les actions permises.'),
 ('c3100501-0000-4000-8000-000000000008','Il produit une empreinte à sens unique','Une fonction de hachage produit une empreinte et ne sert pas à retrouver directement le contenu initial.'),
 ('c3100501-0000-4000-8000-000000000009','Un mot de passe et une clé de sécurité physique','La MFA combine des facteurs de catégories différentes, ici connaissance et possession.'),
 ('c3100501-0000-4000-8000-000000000010','Utiliser des requêtes paramétrées','Les requêtes paramétrées séparent les données utilisateur de la structure SQL.'),
 ('c3100501-0000-4000-8000-000000000011','Pour vérifier que les sauvegardes sont réellement utilisables','Une sauvegarde non testée peut être incomplète ou impossible à restaurer.'),
 ('c3100501-0000-4000-8000-000000000012','Confinement','Le confinement limite l extension de l incident avant les opérations d éradication et de restauration.')
 ) AS v(id, answer, explanation)
)
INSERT INTO public.learning_exercise_answers (exercise_id, correct_answer, explanation)
SELECT id::uuid, to_jsonb(answer::text), explanation
FROM a
ON CONFLICT (exercise_id) DO UPDATE SET
 correct_answer = EXCLUDED.correct_answer,
 explanation = EXCLUDED.explanation;

-- =========================================================
-- 8 TRAVAUX PRATIQUES A CORRECTION MANUELLE
-- =========================================================

WITH labs AS (
 SELECT *
 FROM (VALUES
 ('c3100402-0000-4000-8000-000000000001','c3100004-0000-4000-8000-000000000011',4,'Cartographier un réseau local','Réalise une petite cartographie d un réseau local fictif. Identifie les postes, le switch, le routeur, le point d accès et le pare-feu. Explique le rôle de chaque équipement.','Produis un schéma textuel ou une description structurée. Indique les flux nécessaires et les équipements qui les autorisent.'),
 ('c3100402-0000-4000-8000-000000000002','c3100004-0000-4000-8000-000000000012',4,'Calculer un sous-réseau','Une entreprise dispose du réseau 192.168.20.0/24 et veut créer quatre sous-réseaux de taille identique. Détermine le nouveau préfixe et les plages obtenues.','Présente pour chaque sous-réseau son adresse réseau, sa plage d hôtes et son broadcast. Justifie le calcul.'),
 ('c3100402-0000-4000-8000-000000000003','c3100004-0000-4000-8000-000000000013',4,'Analyser les services réseau','Sur une machine Linux de test autorisée, utilise ss -tulpen et identifie les services en écoute.','Présente le protocole, le port, le processus lorsqu il est visible et explique si le service doit être exposé. Ne publie aucune information sensible.'),
 ('c3100402-0000-4000-8000-000000000004','c3100004-0000-4000-8000-000000000014',4,'Résoudre une panne réseau','Un poste possède une adresse IP mais ne peut pas accéder à un site web. Construis une procédure de diagnostic progressive.','Décris les commandes à utiliser, les résultats possibles et les conclusions associées. Ne modifie pas plusieurs paramètres simultanément.'),
 ('c3100502-0000-4000-8000-000000000001','c3100005-0000-4000-8000-000000000011',4,'Réaliser une analyse de risques','Une petite entreprise stocke des données clients sur un serveur partagé. Identifie les actifs, menaces, vulnérabilités et impacts possibles.','Présente au moins trois risques et propose des mesures de réduction adaptées.'),
 ('c3100502-0000-4000-8000-000000000002','c3100005-0000-4000-8000-000000000012',4,'Analyser un message suspect','Analyse un exemple fictif de courriel demandant de réinitialiser immédiatement un compte via un lien.','Identifie les indices suspects, les vérifications indépendantes et la procédure de signalement. N ouvre aucun lien réel suspect.'),
 ('c3100502-0000-4000-8000-000000000003','c3100005-0000-4000-8000-000000000013',4,'Concevoir une politique d accès','Une équipe de dix personnes utilise une application interne. Propose une politique de comptes, de rôles, de MFA et de récupération d accès.','Distingue utilisateurs, administrateurs et comptes de service. Applique le moindre privilège et explique la gestion des départs.'),
 ('c3100502-0000-4000-8000-000000000004','c3100005-0000-4000-8000-000000000014',4,'Construire un plan de réponse à incident','Une connexion suspecte est détectée sur un compte privilégié. Rédige un plan de réponse à incident adapté à une petite organisation.','Décris détection, analyse, confinement, préservation des éléments, éradication, restauration et retour d expérience.')
 ) AS v(id, section_id, position, title, prompt, instructions)
)
INSERT INTO public.learning_exercises
(id, section_id, position, exercise_type, title, prompt, options, instructions, expected_output, evaluation_mode, rubric, max_score, allow_hints, hints, metadata, status)
SELECT
 id::uuid,
 section_id::uuid,
 position,
 'case_study',
 title,
 prompt,
 '[]'::jsonb,
 instructions,
 'Une réponse structurée, argumentée et justifiée.',
 'rubric',
 '[{"criterion":"Compréhension technique","points":4},{"criterion":"Méthode et justification","points":3},{"criterion":"Précision et clarté","points":2},{"criterion":"Sécurité et bonnes pratiques","points":1}]'::jsonb,
 10,
 true,
 '["Commence par identifier le problème ou les objectifs.","Justifie les choix avec les notions du cours.","Présente une démarche structurée."]'::jsonb,
 jsonb_build_object('source','C31 Platform','level','N2-N3','manual_review',true),
 'published'
FROM labs
ON CONFLICT (id) DO UPDATE SET
 section_id = EXCLUDED.section_id,
 position = EXCLUDED.position,
 exercise_type = EXCLUDED.exercise_type,
 title = EXCLUDED.title,
 prompt = EXCLUDED.prompt,
 options = EXCLUDED.options,
 instructions = EXCLUDED.instructions,
 expected_output = EXCLUDED.expected_output,
 evaluation_mode = EXCLUDED.evaluation_mode,
 rubric = EXCLUDED.rubric,
 max_score = EXCLUDED.max_score,
 allow_hints = EXCLUDED.allow_hints,
 hints = EXCLUDED.hints,
 metadata = EXCLUDED.metadata,
 status = EXCLUDED.status;

-- Corrigé de référence pour les exercices pratiques :
-- Il reste privé et sert de consigne générale au moteur de correction manuelle.
WITH lab_answers AS (
 SELECT *
 FROM (VALUES
 ('c3100402-0000-4000-8000-000000000001','Le travail doit identifier les équipements et leurs rôles, distinguer commutation et routage, et décrire les flux autorisés.'),
 ('c3100402-0000-4000-8000-000000000002','Quatre sous-réseaux de taille identique nécessitent quatre bits supplémentaires : /26. Les réseaux sont .0, .64, .128 et .192.'),
 ('c3100402-0000-4000-8000-000000000003','Le travail doit identifier les sockets en écoute, associer ports et protocoles, et discuter de la nécessité d exposition.'),
 ('c3100402-0000-4000-8000-000000000004','La démarche doit vérifier lien, interface, adresse, passerelle, connectivité distante, DNS puis application.'),
 ('c3100502-0000-4000-8000-000000000001','Le travail doit identifier actifs, menaces, vulnérabilités, impacts et mesures de traitement proportionnées.'),
 ('c3100502-0000-4000-8000-000000000002','Le travail doit identifier urgence, domaine, lien et demande inhabituelle, puis proposer une vérification par canal indépendant.'),
 ('c3100502-0000-4000-8000-000000000003','Le travail doit séparer rôles et privilèges, appliquer MFA et prévoir une procédure de récupération sûre.'),
 ('c3100502-0000-4000-8000-000000000004','Le travail doit documenter détection, analyse, confinement, conservation des preuves, éradication, restauration et retour d expérience.')
 ) AS v(id, answer)
)
INSERT INTO public.learning_exercise_answers (exercise_id, correct_answer, explanation)
SELECT id::uuid, to_jsonb(answer::text), 'Référence indicative pour la correction manuelle. Évaluer la démarche, la justification, la précision et le respect des bonnes pratiques.'
FROM lab_answers
ON CONFLICT (exercise_id) DO UPDATE SET
 correct_answer = EXCLUDED.correct_answer,
 explanation = EXCLUDED.explanation;

COMMIT;
