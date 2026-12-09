import { redis } from './base.js'

export const RAYONS = ['tenues', 'lingerie', 'accessoires', 'sextoys'] as const
export type Rayon = (typeof RAYONS)[number]

export interface Marchand {
  id: string
  nom: string
  /** Code promo réservé aux membres Premium (jamais envoyé au catalogue public). */
  codePromo?: string
  /** Détail du code : « -15 % dès 50 € », date de fin… */
  detailPromo?: string
}

export interface Produit {
  id: string
  nom: string
  marque: string
  /** Prix en centimes d'euro. */
  prix: number
  image: string
  /** Lien d'affiliation complet fourni par la plateforme ou le marchand. */
  url: string
  rayon: Rayon
  marchandId: string
  actif: boolean
}

export interface Catalogue {
  marchands: Marchand[]
  produits: Produit[]
}

const CLE = 'boutique:catalogue'
export const CLICS = { produit: 'boutique:clics:produit', rayon: 'boutique:clics:rayon', marchand: 'boutique:clics:marchand' } as const

export async function lireCatalogue(): Promise<Catalogue> {
  const brut = await redis<string | null>('GET', CLE)
  return brut ? (JSON.parse(brut) as Catalogue) : { marchands: [], produits: [] }
}

export const ecrireCatalogue = (c: Catalogue) => redis('SET', CLE, JSON.stringify(c))

/** Version publique : produits actifs dont le marchand existe, sans aucun code promo ni lien d'affiliation brut. */
export function cataloguePublic(c: Catalogue) {
  const marchands = new Map(c.marchands.map((m) => [m.id, m]))
  return {
    marchands: c.marchands.map(({ id, nom, codePromo }) => ({ id, nom, aUnCode: Boolean(codePromo) })),
    produits: c.produits
      .filter((p) => p.actif && marchands.has(p.marchandId))
      .map(({ id, nom, marque, prix, image, rayon, marchandId }) => ({ id, nom, marque, prix, image, rayon, marchandId, marchand: marchands.get(marchandId)!.nom })),
  }
}

/** Lit un hash de compteurs Redis (HGETALL renvoie [clé, valeur, clé, valeur…]). */
export async function compteurs(cle: string): Promise<Record<string, number>> {
  const r = await redis<string[]>('HGETALL', cle)
  const o: Record<string, number> = {}
  for (let i = 0; i < r.length; i += 2) o[r[i]] = Number(r[i + 1])
  return o
}
