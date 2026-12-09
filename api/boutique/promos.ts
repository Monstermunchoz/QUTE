import { baseBranchee, json } from '../_lib/base.js'
import { lireCatalogue } from '../_lib/catalogue.js'
import { estPremium } from '../_lib/abonnement.js'

/** GET /api/boutique/promos : codes promo des marchands, réservés aux membres Premium. */
export async function GET(req: Request): Promise<Response> {
  if (!(await estPremium(req))) return json({ erreur: 'Réservé aux membres Premium' }, 403)
  if (!baseBranchee()) return json({ codes: [] })
  const c = await lireCatalogue()
  return json({ codes: c.marchands.filter((m) => m.codePromo).map((m) => ({ marchandId: m.id, marchand: m.nom, code: m.codePromo, detail: m.detailPromo ?? '' })) })
}
