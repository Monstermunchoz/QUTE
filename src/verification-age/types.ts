/** Méthodes qu'un prestataire peut proposer. */
export type MethodeAge = 'estimation-faciale' | 'piece-identite' | 'carte-bancaire'

export type ResultatAge =
  | { statut: 'verifie'; preuve: string } // jeton opaque signé par le prestataire : « majeur », rien d'autre
  | { statut: 'redirection'; url: string } // parcours hébergé chez le prestataire, retour sur /api/age/retour
  | { statut: 'refuse' }
  | { statut: 'indisponible'; raison: string }

/**
 * Contrat d'un prestataire de vérification d'âge.
 * Principe du double anonymat (référentiel Arcom, recommandations CNIL) : le prestataire ne sait pas
 * pour quel site il vérifie, et QUTE ne reçoit que « majeur » ou « non majeur », jamais l'identité.
 */
export interface PrestataireAge {
  id: string
  nom: string
  disponible: boolean
  methodes: MethodeAge[]
  verifier(methode: MethodeAge): Promise<ResultatAge>
}
