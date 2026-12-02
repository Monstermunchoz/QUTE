import type { PrestatairePaiement } from '../types'

/** Mode démo : aucun paiement, l'abonnement est simplement activé dans l'appli. */
export const demo: PrestatairePaiement = {
  id: 'demo',
  nom: 'Démo (aucun paiement)',
  disponible: false,
  async demarrer() {
    return { statut: 'actif', reference: `demo-${Date.now()}` }
  },
}
