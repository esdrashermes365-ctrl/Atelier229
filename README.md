# Atelier 229 — boutique de vêtements en ligne

Boutique en ligne fictive pour **Atelier 229**, une marque de prêt-à-porter basée à Cotonou (le nom référence le +229, indicatif téléphonique du Bénin). Projet de démonstration front-end — pas une vraie marque.

**[Voir la boutique en ligne](#)** ← à remplacer une fois déployé

## À propos

Réalisé pour mon portfolio afin de démontrer un domaine très demandé en freelance : l'e-commerce front-end. Plutôt qu'un panier classique avec un faux système de paiement, j'ai choisi un pattern réellement utilisé par le petit commerce en Afrique de l'Ouest : **la commande via WhatsApp**. Le panier génère un message pré-rempli avec le détail de la commande, prêt à être envoyé — pas besoin de passerelle de paiement pour vendre en ligne.

Les visuels produits utilisent des photos de démonstration chargées depuis Unsplash. Le dossier `images/` est prévu pour remplacer ces URLs par les photos locales des articles.

## Fonctionnalités

- Catalogue filtrable par catégorie (chips collants au-dessus de la grille)
- Panneau de filtres complet : tri, **gamme de prix à double curseur**, tailles (multi-sélection), couleurs (multi-sélection, pastilles dédupliquées automatiquement) — avec état brouillon (Réinitialiser / Appliquer), comme une vraie app e-commerce
- Badge de filtres actifs sur l'icône filtre
- Recherche en direct
- Vue rapide produit (modale) avec sélection de taille et quantité
- Panier persistant (`localStorage`), tiroir coulissant, quantités modifiables
- Liste de favoris avec vue dédiée
- **Commande via WhatsApp** — génère un lien `wa.me` avec le récapitulatif de commande pré-rempli
- **Barre d'onglets façon app mobile** (Boutique / Recherche / Favoris / Panier) sur petits écrans, en plus de la navigation classique sur desktop
- Interface entièrement responsive

## Stack technique

- **HTML5** sémantique
- **CSS3** — Grid, Flexbox, textures générées en CSS, double curseur de prix fait main (deux `<input type="range">` superposés), animations de tiroirs et de panneaux
- **JavaScript vanilla (ES6+)** — gestion d'état combinée (catégorie + recherche + prix + tailles + couleurs + tri), pattern brouillon/application pour le panneau de filtres, `localStorage`, génération de lien `wa.me`
- Aucun framework, aucun backend, aucune dépendance

## Structure du projet

```
atelier229/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── images/
└── README.md
```

## Lancer le projet en local

```bash
git clone https://github.com/<ton-pseudo>/atelier229.git
cd atelier229
npx serve .
```

## Déploiement

Site 100% statique — déployable en un clic sur [Vercel](https://vercel.com) ou [Netlify](https://netlify.com).

⚠️ Avant mise en ligne réelle : remplacer le numéro WhatsApp de démonstration dans `js/app.js` (`WHATSAPP_NUMBER`) par un vrai numéro.

---

Réalisé par **GNANHOUELE Hermes Esdras** — [portfolio](#) · [contact](mailto:esdrashermes365@gmail.com)
