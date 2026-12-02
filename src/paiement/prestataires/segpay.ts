import type { PrestatairePaiement } from '../types'

/**
 * Segpay (https://segpay.com). Page hébergée et abonnements, spécialisée dans les services adultes et les rencontres.
 * Non branché : à compléter après signature du contrat marchand et feu vert explicite.
 * Variables à prévoir côté Vercel (jamais dans le code) : identifiants marchand, clé de signature du webhook.
 */
export const segpay: PrestatairePaiement = {
  id: 'segpay',
  nom: 'Segpay',
  disponible: false,
  async demarrer() {
    return { statut: 'indisponible', raison: 'Segpay n\'est pas encore branché.' }
  },
}
