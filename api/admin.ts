import { timingSafeEqual } from 'node:crypto'
import { baseBranchee, json } from './_lib/base.js'
import { CLICS, compteurs, ecrireCatalogue, lireCatalogue, RAYONS, type Marchand, type Produit } from './_lib/catalogue.js'

/**
 * /api/admin : espace d'administration de la boutique.
 * Protégé par le mot de passe ADMIN_MOT_DE_PASSE (variable Vercel), envoyé en « Authorization: Bearer … ».
 */
function autorise(req: Request) {
  const attendu = process.env.ADMIN_MOT_DE_PASSE
  const recu = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '')
  if (!attendu || attendu.length < 10 || !recu) return false
  const a = Buffer.from(attendu), b = Buffer.from(recu)
  return a.length === b.length && timingSafeEqual(a, b)
}

const idDe = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || Math.random().toString(36).slice(2, 8)

export async function GET(req: Request): Promise<Response> {
  if (!process.env.ADMIN_MOT_DE_PASSE) return json({ erreur: 'Définissez ADMIN_MOT_DE_PASSE dans Vercel (10 caractères minimum).' }, 503)
  if (!autorise(req)) return json({ erreur: 'Mot de passe incorrect' }, 401)
  if (!baseBranchee()) return json({ erreur: 'Base de données non branchée : ajoutez Upstash dans Vercel > Storage.' }, 503)
  const [catalogue, produit, rayon, marchand] = await Promise.all([lireCatalogue(), compteurs(CLICS.produit), compteurs(CLICS.rayon), compteurs(CLICS.marchand)])
  return json({ catalogue, clics: { produit, rayon, marchand }, rayons: RAYONS })
}

type Action =
  | { action: 'marchand'; marchand: Partial<Marchand> & { nom: string } }
  | { action: 'supprimerMarchand'; id: string }
  | { action: 'produit'; produit: Partial<Produit> & { nom: string } }
  | { action: 'supprimerProduit'; id: string }

export async function POST(req: Request): Promise<Response> {
  if (!autorise(req)) return json({ erreur: 'Mot de passe incorrect' }, 401)
  if (!baseBranchee()) return json({ erreur: 'Base de données non branchée' }, 503)
  let a: Action
  try { a = (await req.json()) as Action } catch { return json({ erreur: 'Requête illisible' }, 400) }
  const c = await lireCatalogue()

  if (a.action === 'marchand') {
    const m = a.marchand
    if (!m.nom?.trim()) return json({ erreur: 'Nom du marchand obligatoire' }, 400)
    const id = m.id || idDe(m.nom)
    const propre: Marchand = { id, nom: m.nom.trim(), codePromo: m.codePromo?.trim() || undefined, detailPromo: m.detailPromo?.trim() || undefined }
    c.marchands = [...c.marchands.filter((x) => x.id !== id), propre]
  } else if (a.action === 'supprimerMarchand') {
    if (c.produits.some((p) => p.marchandId === a.id)) return json({ erreur: 'Retirez d’abord les produits de ce marchand' }, 409)
    c.marchands = c.marchands.filter((x) => x.id !== a.id)
  } else if (a.action === 'produit') {
    const p = a.produit
    const prix = Math.round(Number(p.prix))
    if (!p.nom?.trim() || !p.marque?.trim()) return json({ erreur: 'Nom et marque obligatoires' }, 400)
    if (!Number.isFinite(prix) || prix <= 0) return json({ erreur: 'Prix invalide' }, 400)
    if (!/^https:\/\//.test(p.url ?? '') || !/^https:\/\//.test(p.image ?? '')) return json({ erreur: 'Lien et image doivent commencer par https://' }, 400)
    if (!RAYONS.includes(p.rayon as never)) return json({ erreur: 'Rayon inconnu' }, 400)
    if (!c.marchands.some((m) => m.id === p.marchandId)) return json({ erreur: 'Marchand inconnu' }, 400)
    const id = p.id || `${idDe(p.nom)}-${Math.random().toString(36).slice(2, 6)}`
    const propre: Produit = { id, nom: p.nom.trim(), marque: p.marque.trim(), prix, image: p.image!, url: p.url!, rayon: p.rayon as Produit['rayon'], marchandId: p.marchandId!, actif: p.actif !== false }
    c.produits = [...c.produits.filter((x) => x.id !== id), propre]
  } else if (a.action === 'supprimerProduit') {
    c.produits = c.produits.filter((x) => x.id !== a.id)
  } else return json({ erreur: 'Action inconnue' }, 400)

  await ecrireCatalogue(c)
  return json({ ok: true, catalogue: c })
}
