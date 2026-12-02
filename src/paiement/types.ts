import type { Duree, Plan } from '../offres'

/** Demande d'abonnement envoyée au prestataire. Aucune donnée bancaire ne transite par QUTE. */
export interface DemandeAbonnement {
  plan: Plan
  duree: Duree
  /** Montant facturé, en centimes d'euro (tiré de src/offres.ts). */
  montant: number
  /** Jours d'essai offerts avant le premier prélèvement. */
  essaiJours: number
  /** Identifiant interne du compte (couple ou solo) : jamais le nom ni l'e-mail. */
  compteId: string
}

export type ResultatPaiement =
  | { statut: 'redirection'; url: string } // page de paiement hébergée par le prestataire
  | { statut: 'actif'; reference: string } // abonnement confirmé (mode démo uniquement côté client)
  | { statut: 'indisponible'; raison: string }

/**
 * Contrat que doit remplir tout prestataire. Changer de prestataire = écrire un fichier
 * dans prestataires/ qui respecte ce contrat, puis le sélectionner dans index.ts.
 * La confirmation définitive d'un abonnement arrive toujours par le webhook serveur
 * (api/paiement/webhook.ts), jamais par le navigateur.
 */
export interface PrestatairePaiement {
  id: string
  nom: string
  /** Vrai seulement quand les identifiants marchand sont configurés et validés. */
  disponible: boolean
  demarrer(demande: DemandeAbonnement): Promise<ResultatPaiement>
  /** Lien vers l'espace client du prestataire pour résilier ou changer de carte. */
  urlGestion?(compteId: string): string
}
