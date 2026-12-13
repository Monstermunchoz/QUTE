/**
 * Point d'entrée unique de la vérification d'âge. L'inscription n'importe que ce fichier :
 * changer de prestataire ne touche pas les écrans.
 * Choix : VITE_AGE (demo, tiers ou stores). Par défaut : demo.
 */
import { demo } from './prestataires/demo'
import { stores } from './prestataires/stores'
import { tiers } from './prestataires/tiers'
import type { MethodeAge, PrestataireAge } from './types'

const PRESTATAIRES: Record<string, PrestataireAge> = { demo, tiers, stores }
export const verificateur: PrestataireAge = PRESTATAIRES[import.meta.env.VITE_AGE ?? 'demo'] ?? demo
export const verificationReelle = verificateur.disponible

export const METHODES: Record<MethodeAge, { titre: string; detail: string }> = {
  'estimation-faciale': { titre: 'Estimation de l’âge par selfie', detail: 'Quelques secondes, aucune photo conservée' },
  'piece-identite': { titre: 'Pièce d’identité', detail: 'Lue par le prestataire, jamais transmise à QUTE' },
  'carte-bancaire': { titre: 'Carte bancaire', detail: 'Contrôle sans aucun débit' },
}

export type { MethodeAge, ResultatAge } from './types'
