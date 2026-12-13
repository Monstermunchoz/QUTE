/** Compteurs de la version gratuite (likes et tartes par jour), comme sur Tinder. */
import { LIMITES } from '../offres'

export interface Quota {
  /** Début de la période de likes en cours (0 : aucune période ouverte). */
  debut: number
  likes: number
  /** Jour local des tartes, au format AAAA-MM-JJ. */
  jour: string
  tartes: number
}

export const jourLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const quotaVide = (): Quota => ({ debut: 0, likes: 0, jour: jourLocal(), tartes: 0 })

/** Remet les compteurs à zéro quand la période ou le jour est passé. */
export function actualiser(q: Quota, maintenant = Date.now()): Quota {
  // Nouveau jour : likes et tartes repartent à zéro.
  const j = jourLocal(new Date(maintenant))
  return q.jour === j ? q : { debut: 0, likes: 0, jour: j, tartes: 0 }
}

export const likesRestants = (q: Quota, premium: boolean) => (premium ? Infinity : Math.max(0, LIMITES.gratuit.likes - actualiser(q).likes))
export const tartesRestantes = (q: Quota, premium: boolean) =>
  Math.max(0, (premium ? LIMITES.premium.tartesParJour : LIMITES.gratuit.tartesParJour) - actualiser(q).tartes)

/** Les likes et les tartes reviennent à minuit. */
export const minuit = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() }

/** « 3 h 12 », « 25 min ». */
export function dans(ms: number) {
  const m = Math.max(1, Math.ceil(ms / 60_000))
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`
}
