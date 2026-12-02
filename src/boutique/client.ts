/** Côté navigateur : lecture du catalogue public de la boutique et liens partenaires. */

export const RAYONS = [
  { id: 'tenues', nom: 'Tenues de soirée' },
  { id: 'lingerie', nom: 'Lingerie' },
  { id: 'accessoires', nom: 'Accessoires' },
  { id: 'sextoys', nom: 'Sex toys' },
] as const
export type Rayon = (typeof RAYONS)[number]['id']

export interface ProduitPublic {
  id: string
  nom: string
  marque: string
  prix: number
  image: string
  rayon: Rayon
  marchandId: string
  marchand: string
}
export interface CataloguePublic {
  marchands: { id: string; nom: string; aUnCode: boolean }[]
  produits: ProduitPublic[]
}
export interface CodePromo { marchandId: string; marchand: string; code: string; detail: string }

export const MENTION_PARTENAIRE = 'Lien partenaire : QUTE peut percevoir une commission, sans surcoût pour vous.'

export async function chargerCatalogue(): Promise<CataloguePublic> {
  try {
    const r = await fetch('/api/boutique/catalogue', { headers: { Accept: 'application/json' } })
    if (!r.ok) throw new Error()
    return (await r.json()) as CataloguePublic
  } catch {
    return { marchands: [], produits: [] }
  }
}

/** Codes promo, réservés aux abonnés QUTE+ (le serveur vérifie l'abonnement). */
export async function chargerCodes(formule: 'qute' | 'plus' | null): Promise<CodePromo[]> {
  if (formule !== 'plus') return []
  try {
    const r = await fetch('/api/boutique/promos', { headers: { 'x-qute-formule': formule } })
    return r.ok ? ((await r.json()) as { codes: CodePromo[] }).codes : []
  } catch {
    return []
  }
}

/** Le lien passe par /api/boutique/go, qui compte le clic puis redirige vers le marchand. */
export const lienProduit = (id: string) => `/api/boutique/go?p=${encodeURIComponent(id)}`

/**
 * Ouvre le marchand dans le navigateur du téléphone, jamais dans une vue intégrée :
 * le cookie d'affiliation doit être déposé dans le vrai navigateur.
 */
export function ouvrirChezLeMarchand(id: string) {
  const w = window.open(lienProduit(id), '_blank', 'noopener,noreferrer')
  if (!w) location.href = lienProduit(id)
}

export const prix = (centimes: number) =>
  (centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: centimes % 100 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'

export const parRayon = (c: CataloguePublic) =>
  RAYONS.map((r) => ({ ...r, produits: c.produits.filter((p) => p.rayon === r.id) })).filter((r) => r.produits.length > 0)
