import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ExternalLink, Gem, Shirt, Sparkles, Tag, Heart } from 'lucide-react'
import { Page } from '../components/Sheet'
import { chargerCatalogue, chargerCodes, MENTION_PARTENAIRE, ouvrirChezLeMarchand, parRayon, prix, RAYONS, type CataloguePublic, type CodePromo, type Rayon } from '../boutique/client'
import { useApp } from '../store/useApp'

const ICONE: Record<Rayon, typeof Shirt> = { tenues: Shirt, lingerie: Heart, accessoires: Gem, sextoys: Sparkles }

/** Boutique partenaire dans l'appli. En mode discret, aucune photo : des vignettes neutres. */
export function Boutique() {
  const { discret, formule, open } = useApp()
  const [cat, setCat] = useState<CataloguePublic | null>(null)
  const [codes, setCodes] = useState<CodePromo[]>([])
  const [rayon, setRayon] = useState<Rayon | 'tout'>('tout')

  useEffect(() => { void chargerCatalogue().then(setCat) }, [])
  useEffect(() => { void chargerCodes(formule).then(setCodes) }, [formule])

  const rayons = useMemo(() => (cat ? parRayon(cat) : []), [cat])
  const produits = rayons.filter((r) => rayon === 'tout' || r.id === rayon).flatMap((r) => r.produits)
  const codeDe = (marchandId: string) => codes.find((c) => c.marchandId === marchandId)

  return (
    <Page label="La boutique">
      <div className="scroll" style={{ paddingBottom: 'calc(var(--safe-b) + 30px)' }}>
        <header className="pad" style={{ paddingTop: 'calc(var(--safe-t) + 14px)' }}>
          <button className="icon-btn" aria-label="Retour" onClick={() => history.back()}><ArrowLeft size={20} /></button>
          <p className="eyebrow" style={{ marginTop: 18 }}>Marques partenaires</p>
          <h1 className="h1" style={{ marginTop: 6 }}>La boutique</h1>
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>{MENTION_PARTENAIRE}</p>
        </header>

        {formule === 'premium' && codes.length > 0 && (
          <section className="pad" style={{ marginTop: 18 }}>
            <div className="card" style={{ padding: 16, background: 'rgba(196,30,58,.1)', borderColor: 'rgba(226,58,89,.4)' }}>
              <p className="row" style={{ gap: 8, fontWeight: 750 }}><Tag size={16} color="var(--rose)" />Vos codes Premium</p>
              <ul style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {codes.map((c) => (
                  <li key={c.marchandId} className="row" style={{ justifyContent: 'space-between', gap: 10, fontSize: 14 }}>
                    <span style={{ minWidth: 0 }}><b>{c.marchand}</b>{c.detail && <span className="muted"> · {c.detail}</span>}</span>
                    <button className="tag" onClick={() => void navigator.clipboard?.writeText(c.code)} style={{ fontFamily: 'monospace', fontWeight: 800 }}>{c.code}</button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        {formule !== 'premium' && cat && cat.marchands.some((m) => m.aUnCode) && (
          <button className="pad row" onClick={() => open({ kind: 'premium' })} style={{ marginTop: 14, gap: 8, fontSize: 13.5, color: 'var(--rose)', fontWeight: 650 }}>
            <Tag size={15} />Codes promo réservés aux membres Premium
          </button>
        )}

        {rayons.length > 1 && (
          <div className="chips" role="group" aria-label="Rayon" style={{ marginTop: 16 }}>
            <button className="chip" aria-pressed={rayon === 'tout'} onClick={() => setRayon('tout')}>Tout</button>
            {rayons.map((r) => <button key={r.id} className="chip" aria-pressed={rayon === r.id} onClick={() => setRayon(r.id)}>{r.nom}</button>)}
          </div>
        )}

        {cat && produits.length === 0 && <p className="muted pad" style={{ marginTop: 24 }}>Aucun produit à afficher.</p>}

        <div className="pad" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 16 }}>
          {produits.map((p) => {
            const I = ICONE[p.rayon]
            return (
              <article key={p.id} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}>
                <div style={{ aspectRatio: '4 / 5', background: 'var(--surface-2)', display: 'grid', placeItems: 'center' }}>
                  {discret
                    ? <I size={30} color="var(--faint)" aria-label={RAYONS.find((r) => r.id === p.rayon)?.nom} />
                    : <img src={p.image} alt={p.nom} loading="lazy" referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--rose)' }}>{p.marque}</span>
                  <span style={{ fontWeight: 700, fontSize: 14, marginTop: 4, lineHeight: 1.3 }}>{discret ? RAYONS.find((r) => r.id === p.rayon)?.nom : p.nom}</span>
                  <span style={{ fontWeight: 800, marginTop: 6, marginBottom: 12 }}>{prix(p.prix)}</span>
                  {codeDe(p.marchandId) && <span style={{ fontSize: 12, color: 'var(--ok)', fontWeight: 700, marginTop: -8, marginBottom: 12 }}>Code {codeDe(p.marchandId)!.code}</span>}
                  <button className="btn btn-primary" onClick={() => ouvrirChezLeMarchand(p.id)} style={{ marginTop: 'auto', height: 'auto', minHeight: 40, fontSize: 13, padding: '9px 10px', gap: 6, lineHeight: 1.2, whiteSpace: 'normal' }}>
                    <span>Voir chez {p.marchand}</span><ExternalLink size={14} style={{ flex: 'none' }} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
        <p className="faint pad" style={{ fontSize: 12, marginTop: 22, lineHeight: 1.5 }}>{MENTION_PARTENAIRE} Le paiement, la livraison et les retours se font chez le marchand.</p>
      </div>
    </Page>
  )
}
