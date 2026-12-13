/**
 * Démo : qui vous a liké, et donc avec qui un like devient un match.
 * Avec un vrai serveur, cette liste viendra de l'API ; les écrans n'en savent rien.
 */
import { PROFILS } from './profiles'

const ONT_LIKE = new Set(PROFILS.filter((_, i) => i % 3 !== 0).map((p) => p.id))

/** Profils qui vous ont déjà liké et que vous n'avez pas encore traités. */
export const ilsVousOntLike = (vus: string[], bloques: string[]) => PROFILS.filter((p) => ONT_LIKE.has(p.id) && !vus.includes(p.id) && !bloques.includes(p.id))

/** Vrai si ce profil vous a liké : votre like crée alors un match. */
export const estReciproque = (id: string) => ONT_LIKE.has(id)
