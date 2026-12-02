/**
 * Grille tarifaire unique de QUTE : accueil, FAQ, fenêtre d'abonnement et appli lisent tous ce fichier.
 * Pour changer un prix, on ne touche qu'ici.
 */

export type Plan = 'qute' | 'plus'
export type Duree = '1m' | '3m' | '12m'

export const DUREES: Duree[] = ['1m', '3m', '12m']
export const LIBELLE_DUREE: Record<Duree, string> = { '1m': '1 mois', '3m': '3 mois', '12m': '12 mois' }
const MOIS: Record<Duree, number> = { '1m': 1, '3m': 3, '12m': 12 }

/** Prix facturés, en centimes, par formule et par durée. */
export const PRIX: Record<Plan, Record<Duree, number>> = {
  qute: { '1m': 1999, '3m': 4499, '12m': 11999 },
  plus: { '1m': 2999, '3m': 7499, '12m': 19999 },
}

export const OFFRES: Record<Plan, { nom: string; titre: string; complet: string; pour: string }> = {
  qute: { nom: 'QUTE', titre: "L'Essentiel", complet: "QUTE · L'Essentiel", pour: 'Pour rencontrer, sortir et oser.' },
  plus: { nom: 'QUTE+', titre: 'Le Cercle', complet: 'QUTE+ · Le Cercle', pour: 'Pour recevoir, organiser et faire la soirée.' },
}

/** Ce que comprend chaque formule. QUTE+ comprend tout QUTE, plus sa propre liste. */
export const INCLUS: Record<Plan, string[]> = {
  qute: [
    'Profils et photos en clair',
    'Messages illimités et albums privés',
    'Compte couple partagé, matchs validés à deux',
    'Agenda des soirées libertines, ville par ville',
    'Qui sera au club ce soir',
    'Tartes aux fraises illimitées',
    'Mode fantôme : visible seulement par vos matchs',
  ],
  plus: [
    'Organisez vos soirées et événements privés, chez vous',
    'Participez aux événements privés, réservés au Cercle',
    'Gérez les invitations et validez les participants',
    'Créez des salons privés ou publics',
    'Codes promo exclusifs sur la boutique QUTE',
    'Badge Organisateur sur votre profil',
  ],
}

export const euros = (centimes: number) =>
  (centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: centimes % 100 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'

/** Prix ramené au mois, facture, économie par rapport au mois sans engagement. */
export function tarif(plan: Plan, duree: Duree) {
  const total = PRIX[plan][duree]
  const parMois = Math.round(total / MOIS[duree])
  const eco = Math.round((1 - parMois / PRIX[plan]['1m']) * 100)
  return {
    total,
    mois: euros(parMois),
    facture: duree === '1m' ? 'Sans engagement' : `Facturé ${euros(total)} ${duree === '3m' ? 'tous les 3 mois' : 'par an'}`,
    eco: eco > 0 ? `Vous économisez ${eco} %` : '',
  }
}

/** Phrase de FAQ générée depuis la grille, pour ne jamais se contredire. */
export const resumeTarifs = () =>
  (['qute', 'plus'] as Plan[])
    .map((p) => `${OFFRES[p].complet} : ${euros(PRIX[p]['1m'])} par mois, ${euros(PRIX[p]['3m'])} pour 3 mois ou ${euros(PRIX[p]['12m'])} par an`)
    .join(' ; ')

export const ESSAI_JOURS = 7
