import { baseBranchee, json } from '../_lib/base.js'
import { lireCatalogue } from '../_lib/catalogue.js'
import { estAbonnePlus } from '../_lib/abonnement.js'

/** GET /api/boutique/promos : codes promo des marchands, réservés aux abonnés QUTE+. */
export async function GET(req: Request): Promise<Response> {
  if (!(await estAbonnePlus(req))) return json({ erreur: 'Réservé aux abonnés QUTE+' }, 403)
  if (!baseBranchee()) return json({ codes: [] })
  const c = await lireCatalogue()
  return json({ codes: c.marchands.filter((m) => m.codePromo).map((m) => ({ marchandId: m.id, marchand: m.nom, code: m.codePromo, detail: m.detailPromo ?? '' })) })
}
