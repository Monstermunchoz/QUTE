/**
 * Réception des notifications du prestataire de paiement (abonnement créé, renouvelé, résilié, remboursé).
 * C'est la seule source de vérité sur l'état d'un abonnement.
 * Non branché : répond 503 tant qu'aucun prestataire n'est configuré (variable PAIEMENT_PRESTATAIRE).
 * À faire au branchement : vérifier la signature du prestataire, puis enregistrer plan, durée et échéance du compte.
 */
export function POST(): Response {
  if (!process.env.PAIEMENT_PRESTATAIRE) return Response.json({ erreur: 'Paiement non branché' }, { status: 503 })
  return Response.json({ erreur: 'Prestataire configuré mais intégration non écrite' }, { status: 501 })
}
