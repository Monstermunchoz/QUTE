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
    /** Likes disponibles par période de 12 heures. */
    likes: 50,
    fenetreHeures: 12,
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

/** Ce que tout le monde a, gratuitement. */
export const GRATUIT: string[] = [
  `${LIMITES.gratuit.likes} likes toutes les ${LIMITES.gratuit.fenetreHeures} heures`,
  `${LIMITES.gratuit.tartesParJour} tarte aux fraises par jour`,
  'Matchs et messagerie illimités avec vos matchs',
  'Compte couple partagé, matchs validés à deux',
  'Carte des clubs, saunas et bars, agenda des soirées',
  'Mode discret et bouton « Quitter vite »',
]

/** Ce que débloque le Premium. */
export const PREMIUM: string[] = [
  'Likes illimités',
  `${LIMITES.premium.tartesParJour} tartes aux fraises par jour`,
  'Voir qui vous a liké, avant de swiper',
  'Retour arrière illimité sur un profil passé',
  `${LIMITES.premium.boostsParMois} boost par mois : ${LIMITES.premium.dureeBoost} min en tête de votre ville`,
  'Mode fantôme : visible seulement par vos likes',
  'Qui sera au club ce soir',
  'Photos éphémères et albums privés',
  'Codes promo exclusifs sur la boutique',
]

/** Lignes du comparatif Gratuit / Premium (affiché dans l'appli et sur l'accueil). */
export const COMPARATIF: [string, string, string][] = [
  ['Likes', `${LIMITES.gratuit.likes} / ${LIMITES.gratuit.fenetreHeures} h`, 'Illimités'],
  ['Tartes aux fraises', `${LIMITES.gratuit.tartesParJour} / jour`, `${LIMITES.premium.tartesParJour} / jour`],
  ['Matchs et messages', 'Illimités', 'Illimités'],
  ['Qui vous a liké', 'Flouté', 'En clair'],
  ['Retour arrière', '—', 'Illimité'],
  ['Boost', '—', `${LIMITES.premium.boostsParMois} / mois`],
  ['Mode fantôme', '—', 'Inclus'],
]

export const euros = (centimes: number) =>
  (centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: centimes % 100 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'

export const PRIX_MOIS = euros(PRIX.premium['1m'])

/** Phrase de FAQ générée depuis la grille, pour ne jamais se contredire. */
export const resumeTarifs = () =>
  `Oui. QUTE est gratuit : ${LIMITES.gratuit.likes} likes toutes les ${LIMITES.gratuit.fenetreHeures} heures, ${LIMITES.gratuit.tartesParJour} tarte aux fraises par jour, matchs et messages illimités. ${OFFRE.nom} lève les limites pour ${PRIX_MOIS} par mois, sans engagement, et le premier mois est offert. Pour un couple, un seul abonnement suffit.`
