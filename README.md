# QUTE — le réseau libertin

Application web installable (PWA) de rencontres libertines : couples, célibertins, licornes,
personnes trans, gays et lesbiennes. Swipe, profils couple, validation à deux, carte des clubs
et saunas par région et par ville, agenda des soirées, lexique communautaire.

## Pages

- `/` : la page d'accueil (présentation, installation de l'appli, QR code)
- `/app/` : l'appli elle-même (installable sur l'écran d'accueil)

## Lancer

```bash
npm install
npm run dev          # développement
npm run build        # PWA installable (dossier dist/)
npm run build:single # un seul fichier HTML (dossier dist-single/), pratique pour une démo
```

## Pile technique

- React 19 + TypeScript + Vite
- Motion pour les gestes et animations (swipe, feuilles, transitions)
- Zustand (état persistant en local)
- vite-plugin-pwa (installation sur l'écran d'accueil, hors-ligne)
- Polices auto-hébergées (Syncopate pour le logo, Syne, Plus Jakarta Sans)

## Structure

```
src/
  landing/             page d'accueil (HTML léger, sans React)
  brand.ts             le symbole du logo, partagé par l'accueil et l'appli
  App.tsx              coque, onglets, fenêtres, thème clair/sombre/auto
  components/          Logo, CityPicker, Sheet, TabBar, Portrait, icônes
  screens/             Onboarding, Découvrir, Profil, Lieux, Soirées, Messages, Chat, Moi, pages
  data/                lieux, régions, lexique, profils et soirées de démonstration
  store/useApp.ts      état de l'appli
  styles/global.css    jetons de couleurs, thèmes, composants
```

## Règles et conformité intégrées

- Accès réservé aux 18 ans et plus, accord explicite pour les données sur la vie sexuelle (RGPD, art. 9)
- Charte du consentement, signalement et blocage, validation à deux pour les couples
- Photos privées floutées jusqu'à accord, mode discret, écran « quitter vite », flou dans le multitâche
- Export et suppression des données depuis l'onglet Moi

## À brancher avant la mise en ligne

- **Backend** : comptes, profils, messages, photos, modération (l'ancienne version du dépôt
  utilisait Supabase : voir la branche `ancienne-version`).
- **Vérification d'âge** par un prestataire conforme.
- **Paiement** par un prestataire qui accepte les services adultes (prix laissés en `[PRIX]`).
- **Annuaire** : les fiches de `src/data/venues.ts` sont à vérifier une par une ; les coordonnées
  sont approximatives. Les profils et soirées sont fictifs.
- **Logo** : symbole vectorisé depuis l'image fournie, à remplacer par le SVG du graphiste
  (`src/components/Logo.tsx`).

## Boutique, admin, paiement, vérification d'âge

### À configurer dans Vercel (Settings > Environment Variables / Storage)

| Variable | Rôle |
|---|---|
| Upstash Redis (Storage > Create > Upstash) | Crée `KV_REST_API_URL` et `KV_REST_API_TOKEN` : catalogue et compteurs de clics |
| `ADMIN_MOT_DE_PASSE` | Mot de passe de l'espace admin `/admin/` (10 caractères minimum) |
| `PROMOS_DEMO=1` | Facultatif : montre les codes promo aux comptes Premium de démo, tant que le paiement n'est pas branché |
| `VITE_PAIEMENT` | `demo` (défaut). `ccbill`, `verotel`, `segpay` : préparés, non branchés |
| `PAIEMENT_PRESTATAIRE` | Côté serveur, active le webhook `/api/paiement/webhook` (non écrit) |
| `VITE_AGE`, `VITE_AGE_URL`, `AGE_SECRET` | Vérification d'âge par un prestataire tiers (non branchée) |

### Où est quoi

- `src/offres.ts` : prix et limites, source unique (accueil, FAQ, fenêtre, appli, CGU).
- `api/` : fonctions Vercel. `boutique/catalogue` (public, sans codes), `boutique/go` (compte le clic puis redirige vers le lien d'affiliation), `boutique/promos` (QUTE+ seulement), `admin` (protégé).
- `admin/` + `src/admin/` : ajouter ou retirer produits et marchands, codes promo, clics par produit, rayon et marchand.
- `src/paiement/` : contrat `PrestatairePaiement` et un fichier par prestataire. Rien n'est branché.
- `src/verification-age/` : contrat `PrestataireAge`, mode démo et adaptateur tiers en double anonymat.
- `content/legal/*.md` → `python3 scripts/legal.py` : pages légales provisoires, à faire valider par un avocat.
- `src/lib/notifications.ts` : aucune notification ne mentionne la boutique.

## Modèle gratuit + Premium (comme Tinder)

- Gratuit : 50 likes toutes les 12 h, 1 tarte aux fraises par jour, matchs et messages illimités, carte et soirées.
- QUTE Premium, 9,99 €/mois, 1er mois offert : likes illimités, 5 tartes par jour, qui vous a liké, retour arrière, 1 boost par mois, mode fantôme, qui sera au club ce soir, photos privées, codes promo boutique.
- Limites et prix : `src/offres.ts`. Compteurs : `src/lib/quota.ts` (stockés sur le téléphone en démo ; à recompter côté serveur quand les comptes existeront).
