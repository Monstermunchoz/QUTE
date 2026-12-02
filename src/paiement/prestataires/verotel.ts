import type { PrestatairePaiement } from '../types'

/**
 * Verotel (https://www.verotel.com). FlexPay : page hébergée, prélèvements récurrents, société européenne (Pays-Bas), habituée aux contenus adultes.
 * Non branché : à compléter après signature du contrat marchand et feu vert explicite.
 * Variables à prévoir côté Vercel (jamais dans le code) : identifiants marchand, clé de signature du webhook.
 */
export const verotel: PrestatairePaiement = {
  id: 'verotel',
  nom: 'Verotel',
  disponible: false,
  async demarrer() {
    return { statut: 'indisponible', raison: 'Verotel n\'est pas encore branché.' }
  },
}
