import type { PrestataireAge } from '../types'

/**
 * Prestataire tiers certifié (estimation faciale, pièce d'identité ou carte bancaire, en double anonymat).
 * Non branché. Au branchement : URL de départ du parcours dans VITE_AGE_URL (fournie par le prestataire),
 * secret de vérification des réponses dans la variable serveur AGE_SECRET, réponse reçue sur /api/age/retour.
 */
const URL_DEPART = import.meta.env.VITE_AGE_URL as string | undefined

export const tiers: PrestataireAge = {
  id: 'tiers',
  nom: 'Prestataire de vérification',
  disponible: Boolean(URL_DEPART),
  methodes: ['estimation-faciale', 'piece-identite', 'carte-bancaire'],
  async verifier(methode) {
    if (!URL_DEPART) return { statut: 'indisponible', raison: 'Vérification non branchée.' }
    const retour = `${location.origin}/api/age/retour`
    return { statut: 'redirection', url: `${URL_DEPART}?methode=${methode}&retour=${encodeURIComponent(retour)}` }
  },
}
