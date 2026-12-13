/**
 * Modèle économique de QUTE, calqué sur Tinder : l'appli est gratuite avec des limites,
 * et un seul abonnement Premium lève ces limites.
 * Accueil, FAQ, fenêtre d'abonnement, appli et CGU lisent tous ce fichier : pour changer un prix
 * ou une limite, on ne touche qu'ici.
 */

export type Plan = 'premium'
export type Duree = '1m'

/** Prix facturé, en centimes, par mois, sans engagement. */
export const PRIX: Record<Plan, Record<Duree, number>> = { premium: { '1m': 999 } }

/** Premier mois offert à la première souscription. */
export const ESSAI_MOIS = 1
export const ESSAI_JOURS = 30


export const OFFRE = {
  nom: 'QUTE Premium',
  court: 'Premium',
  pour: 'Sans limites, et toujours un temps d’avance.',
}

/** Limites de la version gratuite, comme sur Tinder. */
export const LIMITES = {
  gratuit: {
    /** Likes par jour, remis à zéro à minuit. */
    likes: 30,
    tartesParJour: 1,
  },
  premium: {
    likes: Infinity,
    tartesParJour: 5,
    boostsParMois: 1,
    /** Durée d'un boost, en minutes. */
    dureeBoost: 30,
  },
} as const

/** Ce que tout le monde a, gratuitement : de quoi rencontrer, pas plus. */
export const GRATUIT: string[] = [
  `${LIMITES.gratuit.likes} likes par jour`,
  `${LIMITES.gratuit.tartesParJour} tarte aux fraises par jour`,
  'Messages illimités avec vos matchs',
  'Carte des lieux et agenda des soirées',
]

/** Ce que débloque le Premium : tout ce qui fait gagner du temps et des rencontres. */
export const PREMIUM: string[] = [
  'Likes illimités',
  'Voir qui vous a liké, et matcher tout de suite',
  `${LIMITES.premium.tartesParJour} tartes aux fraises par jour`,
  'Retour arrière sur un profil passé',
  `${LIMITES.premium.boostsParMois} boost par mois : ${LIMITES.premium.dureeBoost} min en tête de votre ville, signalé « Mis en avant »`,
  'Les sorties que vos matchs choisissent de vous montrer',
  'Mode fantôme : visible seulement par vos likes',
  'Photos privées et codes promo boutique',
]

/** Lignes du comparatif Gratuit / Premium (affiché dans l'appli). */
export const COMPARATIF: [string, string, string][] = [
  ['Likes', `${LIMITES.gratuit.likes} / jour`, 'Illimités'],
  ['Qui vous a liké', 'Flouté', 'En clair'],
  ['Tartes aux fraises', `${LIMITES.gratuit.tartesParJour} / jour`, `${LIMITES.premium.tartesParJour} / jour`],
  ['Retour arrière', '—', 'Oui'],
  ['Boost', '—', `${LIMITES.premium.boostsParMois} / mois`],
  ['Sorties partagées par vos matchs', '—', 'Oui'],
  ['Messages avec vos matchs', 'Oui', 'Oui'],
]

export const euros = (centimes: number) =>
  (centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: centimes % 100 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'

export const PRIX_MOIS = euros(PRIX.premium['1m'])

/**
 * Conditions du mois offert, affichées avant toute souscription (accueil, fenêtre d'abonnement, appli).
 * Dans l'appli des stores, le moyen de paiement est celui du compte Apple ou Google.
 */
export const CONDITIONS_ESSAI =
  `Un moyen de paiement est demandé à la souscription (carte bancaire, ou votre compte Apple ou Google dans l’appli). Rien n’est prélevé pendant le mois offert. Sans résiliation avant la fin de ce mois, l’abonnement devient payant : ${euros(PRIX.premium['1m'])} par mois, sans engagement. Nous vous prévenons quelques jours avant.`

/** Phrase de FAQ générée depuis la grille, pour ne jamais se contredire. */
export const resumeTarifs = () =>
  `Oui. QUTE est gratuit : ${LIMITES.gratuit.likes} likes par jour, ${LIMITES.gratuit.tartesParJour} tarte aux fraises par jour et des messages illimités avec vos matchs. ${OFFRE.nom} lève les limites pour ${PRIX_MOIS} par mois, sans engagement, et le premier mois est offert : un moyen de paiement est demandé, rien n’est prélevé pendant ce mois, puis l’abonnement devient payant sauf résiliation. Pour un couple, un seul abonnement suffit.`
