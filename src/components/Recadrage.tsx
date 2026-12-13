import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { Sheet } from './Sheet'

/** Format des photos QUTE : portrait 3:4, comme les cartes à swiper. */
const SORTIE_L = 900
const SORTIE_H = 1200
const ZOOM_MAX = 4

/** Charge un fichier image (galerie, appareil photo) en URL utilisable. */
export function lireFichier(f: File): Promise<string> {
  return new Promise((ok, ko) => {
    const r = new FileReader()
    r.onload = () => ok(String(r.result))
    r.onerror = () => ko(r.error)
    r.readAsDataURL(f)
  })
}

/**
 * Outil de recadrage, comme sur Instagram ou Tinder : on glisse la photo pour la centrer,
 * on zoome au doigt (pincer), à la molette ou avec le curseur. Le résultat est une image 3:4
 * compressée, prête à être enregistrée.
 */
export function Recadrage({ src, titre = 'Recadrer la photo', onValider, onFermer }: { src: string; titre?: string; onValider: (dataUrl: string) => void; onFermer: () => void }) {
  const cadre = useRef<HTMLDivElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [taille, setTaille] = useState({ l: 300, h: 400 })
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const doigts = useRef(new Map<number, { x: number; y: number }>())
  const geste = useRef<{ d: number; zoom: number } | null>(null)

  useEffect(() => {
    const i = new Image()
    i.onload = () => setImg(i)
    i.src = src
  }, [src])

  useEffect(() => {
    const el = cadre.current
    if (!el) return
    const ro = new ResizeObserver(() => setTaille({ l: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Échelle minimale : la photo couvre toujours tout le cadre, sans bande vide.
  const base = img ? Math.max(taille.l / img.naturalWidth, taille.h / img.naturalHeight) : 1
  const echelle = base * zoom
  const lImg = (img?.naturalWidth ?? 0) * echelle
  const hImg = (img?.naturalHeight ?? 0) * echelle
  const borner = (p: { x: number; y: number }, z = zoom) => {
    const l = (img?.naturalWidth ?? 0) * base * z
    const h = (img?.naturalHeight ?? 0) * base * z
    const mx = Math.max(0, (l - taille.l) / 2)
    const my = Math.max(0, (h - taille.h) / 2)
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) }
  }
  const changerZoom = (z: number) => {
    const nz = Math.min(ZOOM_MAX, Math.max(1, z))
    setZoom(nz)
    setPos((p) => borner(p, nz))
  }

  const down = (e: React.PointerEvent) => {
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    doigts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (doigts.current.size === 2) {
      const [a, b] = [...doigts.current.values()]
      geste.current = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom }
    }
  }
  const move = (e: React.PointerEvent) => {
    const avant = doigts.current.get(e.pointerId)
    if (!avant) return
    doigts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (doigts.current.size === 2 && geste.current) {
      const [a, b] = [...doigts.current.values()]
      changerZoom((geste.current.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / geste.current.d)
    } else if (doigts.current.size === 1) {
      setPos((p) => borner({ x: p.x + e.clientX - avant.x, y: p.y + e.clientY - avant.y }))
    }
  }
  const up = (e: React.PointerEvent) => {
    doigts.current.delete(e.pointerId)
    if (doigts.current.size < 2) geste.current = null
  }

  const valider = () => {
    if (!img) return
    const c = document.createElement('canvas')
    c.width = SORTIE_L
    c.height = SORTIE_H
    const ctx = c.getContext('2d')!
    const k = SORTIE_L / taille.l
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, SORTIE_L, SORTIE_H)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, ((taille.l - lImg) / 2 + pos.x) * k, ((taille.h - hImg) / 2 + pos.y) * k, lImg * k, hImg * k)
    onValider(c.toDataURL('image/jpeg', 0.82))
  }

  return (
    <Sheet onClose={onFermer} label={titre}>
      <div className="pad" style={{ paddingBottom: 'calc(var(--safe-b) + 20px)' }}>
        <h2 className="h3" style={{ paddingRight: 48 }}>{titre}</h2>
        <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>Glissez pour centrer, pincez ou utilisez le curseur pour zoomer.</p>
        <div
          ref={cadre}
          className="recadrage"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onWheel={(e) => changerZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}
          role="img"
          aria-label="Aperçu du recadrage"
        >
          {img && (
            <img src={src} alt="" draggable={false} style={{ width: lImg, height: hImg, transform: `translate(${(taille.l - lImg) / 2 + pos.x}px, ${(taille.h - hImg) / 2 + pos.y}px)` }} />
          )}
          <span className="recadrage-grille" aria-hidden="true" />
        </div>
        <div className="row" style={{ gap: 10, marginTop: 14 }}>
          <button className="icon-btn" aria-label="Dézoomer" onClick={() => changerZoom(zoom / 1.2)}><Minus size={18} /></button>
          <label className="sr" htmlFor="zoom-photo">Zoom</label>
          <input id="zoom-photo" type="range" min={1} max={ZOOM_MAX} step={0.01} value={zoom} onChange={(e) => changerZoom(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--velours-hi)' }} />
          <button className="icon-btn" aria-label="Zoomer" onClick={() => changerZoom(zoom * 1.2)}><Plus size={18} /></button>
          <button className="icon-btn" aria-label="Recentrer" onClick={() => { setZoom(1); setPos({ x: 0, y: 0 }) }}><RotateCcw size={17} /></button>
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} disabled={!img} onClick={valider}>Valider la photo</button>
      </div>
    </Sheet>
  )
}
