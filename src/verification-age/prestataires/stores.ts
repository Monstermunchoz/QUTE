import type { PrestataireAge } from '../types'

/**
 * Signaux d'âge fournis gratuitement par le téléphone :
 *  - iPhone : Declared Age Range (iOS 26 et plus) ;
 *  - Android : Play Age Signals.
 * Ils ne renvoient qu'une tranche d'âge (« 18 ans ou plus »), jamais la date de naissance ni l'identité.
 * Non branché : nécessite l'appli native et un petit plugin Capacitor qui appelle ces deux API.
 * En complément, l'appli européenne de vérification d'âge (gratuite, anonyme) passera par prestataires/tiers.ts.
 */
export const stores: PrestataireAge = {
  id: 'stores',
  nom: 'Âge déclaré au téléphone (Apple, Google)',
  disponible: false,
  methodes: ['estimation-faciale'],
  async verifier() {
    return { statut: 'indisponible', raison: 'Disponible seulement dans l’appli native.' }
  },
}
