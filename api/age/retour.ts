/**
 * Retour du prestataire de vérification d'âge. Non branché : répond 503.
 * Au branchement : vérifier la signature de la réponse avec AGE_SECRET, n'enregistrer que
 * « majeur : oui / non » et la date, puis rediriger vers /app/?age=ok (ou ?age=refus).
 */
export function GET(): Response {
  if (!process.env.AGE_SECRET) return Response.json({ erreur: 'Vérification d’âge non branchée' }, { status: 503 })
  return Response.json({ erreur: 'Prestataire configuré mais intégration non écrite' }, { status: 501 })
}
