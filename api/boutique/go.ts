import { baseBranchee, json, redis } from '../_lib/base.js'
import { CLICS, lireCatalogue } from '../_lib/catalogue.js'

/**
 * GET /api/boutique/go?p=<produit> : compte le clic (produit, rayon, marchand) puis redirige
 * vers le lien d'affiliation. La redirection se fait dans le navigateur de l'utilisateur,
 * pour que le cookie de suivi du marchand soit bien déposé. Aucun identifiant de membre n'est transmis.
 */
export async function GET(req: Request): Promise<Response> {
  const id = new URL(req.url).searchParams.get('p')
  if (!id || !baseBranchee()) return json({ erreur: 'Produit introuvable' }, 404)
  const c = await lireCatalogue()
  const p = c.produits.find((x) => x.id === id && x.actif)
  if (!p || !/^https:\/\//.test(p.url)) return json({ erreur: 'Produit introuvable' }, 404)
  await Promise.all([
    redis('HINCRBY', CLICS.produit, p.id, 1),
    redis('HINCRBY', CLICS.rayon, p.rayon, 1),
    redis('HINCRBY', CLICS.marchand, p.marchandId, 1),
  ]).catch(() => undefined)
  return new Response(null, { status: 302, headers: { Location: p.url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' } })
}
