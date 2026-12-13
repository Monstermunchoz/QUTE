import type { PrestatairePaiement } from '../types'

/**
 * Achats intégrés de l'App Store et de Google Play, via RevenueCat (gratuit jusqu'à 2 500 $ de revenus par mois).
 * Obligatoire dans les applis des stores pour un abonnement numérique comme le Premium
 * (règle 3.1.1 d'Apple, règles de facturation de Google Play).
 * Non branché. Au branchement :
 *  - créer l'abonnement « premium_mensuel » (9,99 €, 1 mois offert) dans App Store Connect et la Play Console ;
 *  - installer @revenuecat/purchases-capacitor, clés publiques dans VITE_RC_IOS et VITE_RC_ANDROID ;
 *  - demarrer() appelle Purchases.purchaseStoreProduct(), puis le webhook RevenueCat met à jour le compte.
 */
export const stores: PrestatairePaiement = {
  id: 'stores',
  nom: 'App Store / Google Play',
  disponible: false,
  async demarrer() {
    return { statut: 'indisponible', raison: 'Les achats intégrés ne sont pas encore branchés.' }
  },
}
