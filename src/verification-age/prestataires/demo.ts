import type { PrestataireAge } from '../types'

/** Démo : simule une vérification réussie. Aucune donnée n'est envoyée nulle part. */
export const demo: PrestataireAge = {
  id: 'demo',
  nom: 'Démonstration',
  disponible: false,
  methodes: ['estimation-faciale', 'piece-identite', 'carte-bancaire'],
  async verifier() {
    await new Promise((r) => setTimeout(r, 1200))
    return { statut: 'verifie', preuve: `demo-${Date.now()}` }
  },
}
