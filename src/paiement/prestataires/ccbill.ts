import type { PrestatairePaiement } from '../types'

/**
 * CCBill (https://ccbill.com). FlexForms : page de paiement hébergée, abonnements récurrents, accepte les sites de rencontre adultes.
 * Non branché : à compléter après signature du contrat marchand et feu vert explicite.
 * Variables à prévoir côté Vercel (jamais dans le code) : identifiants marchand, clé de signature du webhook.
 */
export const ccbill: PrestatairePaiement = {
  id: 'ccbill',
  nom: 'CCBill',
  disponible: false,
  async demarrer() {
    return { statut: 'indisponible', raison: 'CCBill n\'est pas encore branché.' }
  },
}
