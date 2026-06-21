# 📚 Projet de synthèse : Gestion des Cours de Soutien

**Gestion des Cours de Soutien** est un projet de synthèse conçu pour les **stagiaires de première année en développement web (JavaScript) à l'OFPPT**. Il permet de mettre en pratique les concepts fondamentaux du développement Front-end moderne et de l'interaction avec une API simulée.

L'objectif est de gérer la rémunération des professeurs d'un centre de soutien scolaire, calculée automatiquement selon le nombre d'élèves et la durée de chaque séance. Tout le code est volontairement **simple, commenté et accessible aux débutants**.

---

## 🚀 Objectifs Pédagogiques

Ce projet met en pratique les compétences suivantes :

* **Manipulation du DOM :** Création dynamique d'interfaces pour l'affichage des séances et des statistiques.
* **Objets JavaScript :** Modélisation des données (Professeurs, Séances) et gestion de la logique métier.
* **Appels Asynchrones (Fetch / Promise) :** Communication avec une API REST simulée pour lire et persister les données.
* **Gestion des Événements :** Interactivité utilisateur (formulaires, filtres, validation).
* **Logique Algorithmique :** Calculs de tarif horaire selon la taille du groupe (Numbers).
* **Gestion des droits :** Différenciation Admin / Professeur pour l'accès aux fonctionnalités.

---

## 🚀 Fonctionnalités Principales

### 🔐 Authentification & Sécurité

* **Système d'authentification** complet géré côté client via `localStorage` (session, nom, id, rôle).
* **Hachage des mots de passe** des utilisateurs via `crypto.subtle` (**SHA-256**).
* **Redirection automatique** (`conntectedUser.js`) : toute page interne est inaccessible si l'utilisateur n'est pas connecté → renvoi immédiat vers `index.html`.
* **Contrôle des droits Admin / Professeur** sur toutes les pages : un professeur ne voit que ses propres séances, l'Admin voit et gère tout.

### 📊 Tableau de bord

* Statistiques globales : nombre total de séances, séances en attente, séances validées, montant total validé.
* Liste des dernières séances déclarées.
* Classement des professeurs (heures validées et montants par professeur).

### 📅 Gestion des séances

* CRUD complet (ajout, modification, suppression) avec formulaire et validation des champs.
* Filtres dynamiques : par statut, par professeur (Admin), par matière (recherche).
* Une séance modifiable uniquement si elle est encore **"En attente"** — une séance **"Validée"** est verrouillée.

### 💰 Calcul automatique de la rémunération

* Moteur de calcul basé sur le **nombre d'élèves** de chaque séance (voir Règle Métier ci-dessous).
* Récapitulatif filtrable par professeur / statut, avec total général des séances validées.

### 👨‍🏫 Gestion des professeurs (Admin uniquement)

* Vue d'ensemble : nombre de séances, heures validées et montant validé par professeur.
* Suppression d'un professeur (impossible de se supprimer soi-même).

---

## 🛠️ Règle Métier (Logique de Rémunération)

L'application intègre un moteur de calcul basé sur le nombre d'élèves de chaque séance :

| Condition | Tarif appliqué |
| --- | --- |
| **Groupe ≤ 5 élèves** | Tarif de base : **100 DH / heure** |
| **Groupe > 5 élèves** | 100 DH + **20 DH par élève supplémentaire** (au-delà de 5), par heure |

> **Exemple :** Une séance de 2h avec 8 élèves → tarif horaire = 100 + (8-5) × 20 = **160 DH/h** → montant = 160 × 2 = **320 DH**.

> **Validation hebdomadaire :** Chaque séance déclarée par un professeur est créée avec le statut **"En attente"**. Seul l'**Admin** peut la faire passer au statut **"Validée"**. Seules les séances validées sont comptées dans le total à payer (page Paiements) et dans les statistiques du tableau de bord.

---

## 📂 Structure des Données

Le projet utilise un fichier `db.json` à la racine faisant office de base de données :

* **`users`** : `id`, `name`, `email`, `password` (hashé SHA-256), `is_admin`.
* **`seances`** : `id`, `profId`, `matiere`, `date`, `nbEleves`, `dureeHeures`, `statut` (`En attente` / `Validée`).

---

## 🗂️ Structure du Projet

```
gestion_cours_soutien/
├── assets/
│   ├── css/        → bootstrap, icônes, styles.css
│   └── js/          → jquery, bootstrap bundle
├── pages/
│   ├── dashbord.html       → Tableau de bord (statistiques)
│   ├── seances.html        → Gestion des séances (CRUD + validation)
│   ├── paiements.html      → Calcul des rémunérations
│   └── professeurs.html    → Gestion des professeurs (admin only)
├── scripts/
│   ├── index.js            → Connexion / Inscription
│   ├── conntectedUser.js   → Gestion de session
│   ├── dashbord.js         → Logique tableau de bord
│   ├── seances.js          → Logique gestion séances
│   ├── paiements.js        → Logique calcul rémunérations
│   └── professeurs.js      → Logique gestion professeurs
├── db.json                 → Base de données simulée
├── index.html              → Page d'accueil / Authentification
└── readme.md
```

---

## ⚙️ Installation rapide

1. Installer [Node.js](https://nodejs.org/) puis `json-server` :
   ```bash
   npm install -g json-server
   ```
2. À la racine du projet, lancer l'API :
   ```bash
   json-server --watch db.json --port 3000
   ```
3. Ouvrir `index.html` avec l'extension **Live Server** de VS Code (clic droit → *Open with Live Server*).

> ⚠️ Le terminal `json-server` doit rester ouvert tant que vous travaillez sur l'application.

---

## 🧭 Fonctionnement de l'application — Comment naviguer et tester

### 1. Page d'accueil (`index.html`)

C'est la **seule page accessible sans être connecté**. Elle présente le projet et donne accès à la modale d'authentification via les boutons **"Créer un compte"** ou **"Se connecter"**.

* **Créer un compte** → onglet *Inscription* : un nouveau professeur est créé (toujours avec `is_admin: false`). Une fois inscrit, on bascule automatiquement vers l'onglet *Connexion*.
* **Se connecter** → onglet *Connexion* : l'email et le mot de passe sont vérifiés auprès de l'API. Si valides, l'utilisateur est redirigé vers `pages/dashbord.html`.

> 🔑 Utilisez les **comptes de test** ci-dessous pour explorer rapidement les deux rôles.

### 2. Une fois connecté

La barre de navigation en haut donne accès à 4 pages : **Tableau de bord**, **Séances**, **Paiements**, **Professeurs**. Le nom de l'utilisateur connecté s'affiche en haut à droite, avec un menu **"Se déconnecter"**.

> Si vous tentez d'accéder à une page interne sans être connecté (en tapant l'URL directement), vous serez automatiquement redirigé vers `index.html`.

### 3. Selon le rôle, l'expérience change

* **En tant que Professeur (compte Assya)** :
  * Sur *Séances*, vous ne voyez que **vos propres séances**.
  * Vous pouvez déclarer une nouvelle séance (*Nouvelle séance*) : matière, date, nombre d'élèves, durée. Elle est créée au statut **"En attente"**.
  * Vous pouvez modifier ou supprimer une séance tant qu'elle est "En attente" ; une fois "Validée", elle est verrouillée (icône cadenas).
  * Sur *Paiements*, vous voyez uniquement votre propre rémunération (filtre pré-sélectionné et désactivé).
  * La page *Professeurs* vous est inaccessible (message "réservée à l'administrateur").

* **En tant qu'Admin (compte Maryem)** :
  * Sur *Séances*, vous voyez **toutes les séances** de tous les professeurs, avec un filtre supplémentaire par professeur.
  * Vous pouvez **valider** une séance "En attente" (bouton coche verte) — c'est cette action qui la fait compter dans les paiements.
  * Vous pouvez créer une séance pour n'importe quel professeur (champ "Professeur" visible dans le formulaire).
  * Sur *Paiements*, vous voyez le récapitulatif de tous les professeurs et pouvez filtrer par professeur/statut.
  * La page *Professeurs* vous donne une vue d'ensemble (séances, heures et montants validés par professeur) et permet de supprimer un professeur.

### 4. Tester le calcul de rémunération

1. Connectez-vous en tant que professeur, déclarez une séance avec plus de 5 élèves (ex: 8 élèves, 2h).
2. Connectez-vous en tant qu'Admin, allez sur *Séances*, cliquez sur la coche verte pour **valider** cette séance.
3. Allez sur *Paiements* : le montant s'affiche automatiquement avec le bonus de groupe appliqué (100 + (8-5)×20 = 160 DH/h × 2h = 320 DH).
4. Le *Tableau de bord* et la page *Professeurs* se mettent à jour avec ce nouveau montant validé.

---

## 🔐 Comptes de test

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| **Administrateur** | nedraissemaryem@gmail.com | 100900 |
| **Professeur** | assyaatmani@gmail.com | 100900 |

---

## ✅ Fonctionnalités réalisées

* [x] Authentification (connexion / inscription) avec hash SHA-256
* [x] Gestion de session (localStorage) et redirection automatique
* [x] Tableau de bord avec statistiques et classement des professeurs
* [x] Gestion des séances — affichage, ajout, modification, suppression
* [x] Filtres sur les séances (statut, professeur, recherche par matière)
* [x] Calcul automatique du tarif horaire et du montant selon le nombre d'élèves
* [x] Bonus de groupe automatique (+20 DH/élève au-delà de 5)
* [x] Validation hebdomadaire des séances par l'Admin
* [x] Gestion des professeurs — vue d'ensemble séances/heures/montants (admin uniquement)
* [x] Contrôle des droits Admin / Professeur sur toutes les pages

---

**Développé dans le cadre du module JavaScript — Formation Développement Web · OFPPT**
