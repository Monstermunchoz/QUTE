/**
 * Point d'entrée unique du paiement. Le reste de l'appli n'importe que ce fichier :
 * changer de prestataire ne touche aucun écran.
 *
 * Choix du prestataire : variable VITE_PAIEMENT (demo, ccbill, verotel, segpay, stores). Par défaut : demo.
 * Dans l'appli des stores, ce sera obligatoirement « stores » (achats intégrés Apple et Google).
 * Stripe n'est pas proposé : ses conditions excluent les services de rencontre pour adultes.
 * Rien n'est réellement branché tant que le propriétaire du projet n'a pas donné son feu vert.
 */
import { ESSAI_JOURS, PRIX, type Duree, type Plan } from '../offres'
import { ccbill } from './prestataires/ccbill'
import { demo } from './prestataires/demo'
import { segpay } from './prestataires/segpay'
import { stores } from './prestataires/stores'
import { verotel } from './prestataires/verotel'
import type { PrestatairePaiement, ResultatPaiement } from './types'

const PRESTATAIRES: Record<string, PrestatairePaiement> = { demo, ccbill, verotel, segpay, stores }

export const prestataire: PrestatairePaiement = PRESTATAIRES[import.meta.env.VITE_PAIEMENT ?? 'demo'] ?? demo

/** Le vrai paiement est-il ouvert ? Tant que non, les écrans affichent « Le paiement arrive bientôt ». */
export const paiementOuvert = prestataire.disponible

export function sAbonner(plan: Plan, duree: Duree, compteId: string): Promise<ResultatPaiement> {
  return prestataire.demarrer({ plan, duree, montant: PRIX[plan][duree], essaiJours: ESSAI_JOURS, compteId })
}

export type { ResultatPaiement } from './types'
