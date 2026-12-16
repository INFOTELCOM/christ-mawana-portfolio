# Christ MAWANA — Portfolio professionnel

<p align="center">
  <strong>Réseaux · Télécommunications · Systèmes · Maintenance IT · Cybersécurité</strong><br>
  Un portfolio personnel conçu pour présenter un parcours technique, des compétences et des expériences professionnelles.
</p>

<p align="center">
  <img alt="Responsive" src="https://img.shields.io/badge/Responsive-Desktop%20%7C%20Tablet%20%7C%20Mobile-2452df?style=for-the-badge">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-Structure-e34f26?style=for-the-badge&logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-Design-1572b6?style=for-the-badge&logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Interactions-f7df1e?style=for-the-badge&logo=javascript&logoColor=111">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/Deploy-GitHub%20Pages-222?style=for-the-badge&logo=github">
</p>

---

## Aperçu

Le site adopte une direction artistique bleu nuit, bleu électrique et jaune signature. L'interface associe une présentation éditoriale, une hiérarchie visuelle claire et des micro-interactions inspirées des expériences SaaS modernes.

**Objectifs**
- Présenter clairement le profil et le positionnement professionnel de Christ MAWANA.
- Mettre en valeur les expertises, le parcours et les formations.
- Donner une place importante aux photographies et aux expériences de terrain.
- Faciliter la prise de contact depuis ordinateur comme depuis mobile.

## Expérience & fonctionnalités

| Espace | Contenu |
|---|---|
| Accueil | Présentation, portrait, disponibilité et accès rapides |
| À propos | Profil, formation et indicateurs clés |
| Expertises | Réseaux & connectivité, maintenance informatique, sécurité |
| Parcours | Expérience professionnelle, événements et formations |
| Galerie | Carrousel photo, navigation et affichage grand format |
| Profil complémentaire | Langues, qualités et centres d'intérêt |
| Contact | Coordonnées directes et formulaire de message |

### Détails de l'interface
- Introduction cinématique indépendante du contenu principal, avec progression et bouton de passage.
- Révélations progressives des informations au défilement, avec décalage entre les éléments.
- Animations du hero, apparition du portrait et micro-interactions sur les cartes.
- Compteurs animés, barre de progression de lecture et navigation mobile.
- Effets de survol subtils, transitions fluides et états de focus.
- Mise en page responsive et prise en compte de `prefers-reduced-motion`.

## Technologies

- **HTML5** — structure sémantique et contenu.
- **CSS3** — design responsive, animations, transitions et effets visuels.
- **JavaScript natif** — navigation, animations au scroll, compteurs, galerie et lightbox.
- **Google Fonts** — Sora et DM Mono.
- **FormSubmit** — acheminement des messages du formulaire par email.
- **GitHub Pages / GitHub Actions** — publication du site statique.

Aucun framework front-end n'est nécessaire.

## Arborescence

```text
christ-mawana-portfolio/
├── index.html       # Structure et contenu du portfolio
├── style.css        # Identité visuelle, responsive et animations
├── script.js        # Interactions et comportements côté navigateur
├── assets/          # Portrait et photographies du portfolio
└── README.md        # Documentation du projet
```

## Lancer en local

Le site est statique. Il peut être ouvert directement avec `index.html`, ou servi depuis un petit serveur local pour reproduire un environnement web :

```bash
python -m http.server 8000
```

Puis ouvrir [http://localhost:8000](http://localhost:8000).

## Publication

Le dépôt utilise GitHub Actions pour publier le site sur GitHub Pages à chaque mise à jour de la branche `main`.

1. Ouvrir **Settings → Pages** dans le dépôt.
2. Sélectionner **GitHub Actions** comme source de publication si nécessaire.
3. Pousser les modifications sur `main`.
4. Consulter l'onglet **Actions** pour suivre le déploiement.

## Formulaire de contact

Le formulaire utilise FormSubmit et transmet les messages à **mawanac6@gmail.com**. Lors de la première utilisation, le propriétaire de l'adresse doit confirmer l'activation depuis l'email envoyé par le service.

Le formulaire dépend d'un service tiers : son fonctionnement nécessite une connexion internet.

## Personnalisation

- Modifier les textes et les informations dans `index.html`.
- Ajuster les couleurs, espacements et animations dans `style.css`.
- Adapter les interactions dans `script.js`.
- Remplacer les images dans `assets/` en conservant les chemins référencés dans le HTML.

## Accessibilité & bonnes pratiques

Les animations tiennent compte de la préférence système de réduction des mouvements. Les contrôles interactifs disposent de libellés, et les images principales possèdent des textes alternatifs. Il est recommandé de vérifier les contrastes et le parcours clavier après toute modification importante.

---

<p align="center">
  <strong>CHRIST MAWANA</strong><br>
  Réseaux · Systèmes · Cybersécurité<br>
  <a href="mailto:mawanac6@gmail.com">mawanac6@gmail.com</a>
</p>
