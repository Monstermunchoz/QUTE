# Publier QUTE sur l'App Store et Google Play

Ce document regroupe tout ce qu'il faut pour soumettre l'appli. Les textes sont prêts à copier ; ce qui reste à faire est coché « À faire ».

## 1. Construire l'appli native

```bash
npm run build:natif        # l'appli en un fichier dans dist-natif/
npx cap add ios            # une seule fois (Mac avec Xcode, ou Codemagic)
npx cap add android        # une seule fois (Android Studio)
npx cap sync               # à chaque nouvelle version
```

- Identifiant : `fr.qute.app` · Nom : QUTE (réglés dans `capacitor.config.ts`).
- Icônes et écran de lancement : générer depuis le logo avec `npx @capacitor/assets generate` (fond `#0b0709`, symbole rouge `#C41E3A`).
- Fonctions du téléphone (vibration, bouton retour Android, liens externes, barre d'état) : `src/natif/index.ts`.
- Compilation iPhone sans Mac : Codemagic, 500 minutes gratuites par mois.

## 2. Fiche du store

**Nom** : QUTE – Rencontres libertines
**Sous-titre (App Store, 30 caractères)** : Couples, célibertins, soirées
**Description courte (Google Play, 80 caractères)** : Rencontres entre adultes libertins, clubs et soirées près de chez vous.

**Description**

QUTE est l'appli de rencontre des libertins : couples, célibertines et célibertins, femmes, hommes, personnes trans, gays et lesbiennes.

- Swipez, likez, envoyez une tarte aux fraises à ceux qui vous plaisent.
- Matchez à deux : dans un couple, chaque partenaire valide.
- Discutez avec vos matchs, en toute discrétion : mode discret, photos floutées, bouton « Quitter vite ».
- Trouvez les clubs, saunas et bars libertins de France sur la carte, et l'agenda de leurs soirées.
- Le consentement d'abord : charte signée par chaque membre, signalement et blocage en deux gestes, modération humaine.

QUTE est gratuit. QUTE Premium (9,99 € par mois, premier mois offert) débloque les likes illimités, voir qui vous a liké, le retour arrière et un boost par mois.

Réservé aux personnes majeures. Aucun contenu pornographique.

**Mots-clés (App Store, 100 caractères)** : rencontre,libertin,couple,échangisme,club,sauna,célibertin,soirée,mélangisme,dating

**Catégorie** : Style de vie (App Store) · Rencontres (Google Play)

## 3. Classification et règles

| Point | Réglage |
|---|---|
| App Store : classification | 18+ (thèmes adultes fréquents, rencontres) |
| Google Play : questionnaire IARC | Contenu sexuel suggestif, sans nudité ; rencontres entre adultes → PEGI 18 |
| Google Play : public cible | 18 ans et plus uniquement |
| Apple 1.1.4 (applis de « plan cul ») | Aucun contenu pornographique, aucune nudité dans les profils ; prostitution interdite par la charte et signalable |
| Apple 1.2 (contenu publié par les membres) | Filtrage, signalement, blocage et modération : présents (bouton Signaler sur chaque profil et conversation, réponse sous 24 h) |
| Apple 3.1.1 (achats intégrés) | Le Premium passe par les achats intégrés (`src/paiement/prestataires/stores.ts`). Aucun lien vers un autre moyen de paiement dans l'appli |
| Boutique partenaire | Produits physiques : liens externes autorisés, mention « Lien partenaire » affichée |
| Apple 5.1.1(v) (suppression du compte) | Bouton « Supprimer mon compte » dans Profil |
| Vérification d'âge | Déclaration à l'inscription + signaux d'âge Apple et Google (`src/verification-age/prestataires/stores.ts`) |

## 4. Données collectées (« Confidentialité de l'app » chez Apple, « Sécurité des données » chez Google)

| Donnée | Usage | Liée à l'identité | Suivi publicitaire |
|---|---|---|---|
| Pseudo, âge, orientation, envies, photos | Fonctionnement de l'appli (profil) | Oui | Non |
| Messages | Fonctionnement de l'appli | Oui | Non |
| Position approximative (ville) | Lieux et profils proches | Oui | Non |
| Achats (abonnement Premium) | Fonctionnement de l'appli | Oui | Non |
| Diagnostics (plantages) | Correction de bugs | Non | Non |

Aucun suivi publicitaire, aucune revente. Données de vie sexuelle traitées avec consentement explicite (RGPD, article 9). Politique de confidentialité : https://qute.fr/confidentialite/

## 5. Notes pour les vérificateurs (App Review, Google Play)

> QUTE is a dating app for consenting adults in the libertine/swinger community in France. No nudity or pornographic content is allowed; profile photos are moderated and private photos are blurred until the recipient accepts. Users must confirm they are 18+, accept a consent charter, and can report or block any member from every profile and conversation. Reports are reviewed by humans within 24 hours.
>
> Demo account: à créer (identifiant et mot de passe fournis ici au moment de la soumission).
>
> Premium is an auto-renewable subscription sold through in-app purchase (9.99 €/month, first month free).

## 6. À faire avant la soumission

- [ ] Comptes Apple Developer (99 €/an) et Google Play (25 $ une fois), au nom de la société.
- [ ] Débloquer Vercel (forfait Pro) : l'appli native appelle l'API de qute.fr.
- [ ] Brancher les achats intégrés (RevenueCat) et créer l'abonnement dans les deux consoles.
- [ ] Vraies photos et vrais comptes (base de données, connexion) à la place des profils de démo.
- [ ] Notifications push (Firebase Cloud Messaging, gratuit), avec des textes neutres (`src/lib/notifications.ts`).
- [ ] Captures d'écran du store (6,7 pouces iPhone, téléphone Android), sans nudité.
- [ ] Validation des CGU et de la politique de confidentialité par un avocat.
