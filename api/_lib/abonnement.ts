/**
 * Vérifie qu'une requête vient d'un membre Premium.
 *
 * Tant que le paiement n'est pas branché, il n'existe aucun vrai abonné : cette fonction répond
 * toujours non, sauf si PROMOS_DEMO=1 est défini dans Vercel (démonstration), auquel cas
 * l'appli en mode démo Premium peut lire les codes.
 * Au branchement du paiement : vérifier ici le jeton de session signé du membre et son abonnement
 * enregistré par le webhook (api/paiement/webhook.ts).
 */
export async function estPremium(req: Request): Promise<boolean> {
  if (process.env.PROMOS_DEMO === '1') return req.headers.get('x-qute-formule') === 'premium'
  return false
}
