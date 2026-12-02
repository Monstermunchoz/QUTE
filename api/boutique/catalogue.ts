import { baseBranchee, json } from '../_lib/base.js'
import { cataloguePublic, lireCatalogue } from '../_lib/catalogue.js'

/** GET /api/boutique/catalogue : produits visibles, sans codes promo. */
export async function GET(): Promise<Response> {
  if (!baseBranchee()) return json({ marchands: [], produits: [] }, 200, 'public, s-maxage=60')
  try {
    return json(cataloguePublic(await lireCatalogue()), 200, 'public, s-maxage=60, stale-while-revalidate=300')
  } catch {
    return json({ marchands: [], produits: [] }, 200, 'no-store')
  }
}
