import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { memo, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUp, Camera, EyeOff, Heart, LogOut, MapPin, RotateCcw, SlidersHorizontal, X, Zap } from 'lucide-react'
import { dans, likesRestants, tartesRestantes } from '../lib/quota'
import { LIMITES } from '../offres'
import { Logo } from '../components/Logo'
import { Portrait } from '../components/Portrait'
import { Sheet } from '../components/Sheet'
import { Certif, Fraise } from '../components/icons'
import { FILTRES, PROFILS, presence, TYPE_PROFIL_LABEL, type Filtre, type Profil } from '../data/profiles'
import { compatibilite, RECHERCHE_TYPES } from '../lib/compat'
import { termeById } from '../data/lexique'
import { distanceKm } from '../lib/geo'
import { vibrer } from '../natif'
import { useApp } from '../store/useApp'

export const MOI = { lat: 45.76, lng: 4.835 } // position de démo : Lyon

type Dir = 'gauche' | 'droite' | 'haut'

/** Démo : profils dont le propriétaire a acheté un boost. Un classement payé est toujours signalé. */
export const estMisEnAvant = (p: Profil) => p.id.length % 5 === 0

const SwipeCard = memo(function SwipeCard({ p, top, onDecide, flou }: { p: Profil; top: boolean; onDecide: (d: Dir) => boolean; flou: boolean }) {
  const open = useApp((s) => s.open)
  const monProfil = useApp((s) => s.profil)
  const pr = presence(p.vu)
  const compat = compatibilite(monProfil, p)
  const [photo, setPhoto] = useState(0)
  const nbPhotos = Math.max(1, Math.min(p.photos, 5))
  const carte = useRef<HTMLElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-240, 240], [-14, 14])
  const likeO = useTransform(x, [30, 130], [0, 1])
  const nopeO = useTransform(x, [-130, -30], [1, 0])
  const tarteO = useTransform(y, [-130, -40], [1, 0])

  const onDragEnd = (_: unknown, i: PanInfo) => {
    const d: Dir | null = i.offset.y < -120 || i.velocity.y < -700 ? 'haut' : i.offset.x > 120 || i.velocity.x > 650 ? 'droite' : i.offset.x < -120 || i.velocity.x < -650 ? 'gauche' : null
    if (d && onDecide(d)) return
    // Geste refusé (limite gratuite atteinte) ou trop court : la carte revient au centre.
    animate(x, 0, { type: 'spring', stiffness: 500, damping: 32 })
    animate(y, 0, { type: 'spring', stiffness: 500, damping: 32 })
  }

  // Comme sur Tinder : toucher la moitié gauche ou droite de la photo fait défiler les photos.
  const onTap = (e: MouseEvent | TouchEvent | PointerEvent) => {
    const r = carte.current?.getBoundingClientRect()
    if (!r || !top) return
    const pt = 'clientX' in e ? e : e.changedTouches[0]
    if (pt.clientY - r.top > r.height * 0.62) return
    setPhoto((n) => (pt.clientX - r.left < r.width / 2 ? Math.max(0, n - 1) : Math.min(nbPhotos - 1, n + 1)))
    vibrer('leger')
  }

  const km = Math.max(1, Math.round(distanceKm(MOI, p)))
  const age = p.partenaires.map((a) => a.age).join(' · ')

  return (
    <motion.article
      ref={carte}
      aria-label={p.nom}
      className="on-dark carte-swipe"
      style={{ x, y, rotate, boxShadow: top ? '0 20px 50px rgba(0,0,0,.45)' : 'none', cursor: top ? 'grab' : 'default' }}
      initial={{ scale: 0.95, opacity: 0.6 }}
      animate={{ scale: top ? 1 : 0.95, opacity: 1 }}
      exit={'sortie'}
      variants={{
        sortie: (d: Dir) => ({
          x: d === 'droite' ? 520 : d === 'gauche' ? -520 : 0,
          y: d === 'haut' ? -760 : 40,
          rotate: d === 'droite' ? 18 : d === 'gauche' ? -18 : 0,
          transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
        }),
      }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      drag={top}
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={onDragEnd}
      onTap={onTap}
      whileDrag={{ cursor: 'grabbing' }}
    >
      <Portrait teinte={(p.teinte + photo * 28) % 360} personnes={p.partenaires.length} flou={flou} />
      <div className="carte-voile" />

      <div className="carte-segments" aria-hidden="true">
        {Array.from({ length: nbPhotos }).map((_, i) => <span key={i} data-actif={i === photo || undefined} />)}
      </div>
      <div style={{ position: 'absolute', top: 26, left: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {estMisEnAvant(p) && <span className="tag" style={{ background: 'rgba(124,77,255,.85)', color: '#fff' }}><Zap size={12} fill="currentColor" />Mis en avant</span>}
        {flou && <span className="tag" style={{ background: 'rgba(11,7,9,.6)', backdropFilter: 'blur(10px)' }}><EyeOff size={13} />Floutées</span>}
      </div>

      {/* Tampons de geste */}
      <motion.span className="tampon" style={{ opacity: likeO, left: 22, rotate: -14, borderColor: '#3ee0a0', color: '#3ee0a0' }}>ENVIE</motion.span>
      <motion.span className="tampon" style={{ opacity: nopeO, right: 22, rotate: 14, borderColor: '#ff4458', color: '#ff4458' }}>NON</motion.span>
      <motion.span style={{ opacity: tarteO, position: 'absolute', top: '34%', left: 0, right: 0, margin: '0 auto', width: 'max-content', padding: '8px 16px', borderRadius: 999, background: 'var(--velours)', color: '#fff', fontWeight: 800, display: 'flex', gap: 8, alignItems: 'center' }}><Fraise width={22} height={22} style={{ color: '#ff8a96' }} />Tarte aux fraises</motion.span>

      <div className="carte-infos">
        <div className="row" style={{ alignItems: 'flex-end', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="row" style={{ gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-.01em', lineHeight: 1.05 }}>{p.nom}</span>
              <span style={{ fontSize: 24, fontWeight: 400 }}>{age}</span>
              {p.certifications > 0 && <Certif width={22} height={22} style={{ alignSelf: 'center' }} />}
            </p>
            {pr.enLigne && <p className="row" style={{ gap: 6, marginTop: 6, fontSize: 14, fontWeight: 650 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: '#3ee0a0' }} />En ligne</p>}
            <p className="row" style={{ gap: 6, marginTop: 4, fontSize: 14.5, opacity: 0.9 }}>{TYPE_PROFIL_LABEL[p.type]}{compat !== null && <> · {compat} % compatibles</>}</p>
            <p className="row" style={{ gap: 6, marginTop: 4, fontSize: 14.5, opacity: 0.9 }}><MapPin size={14} />À {km} km · {p.ville}</p>
            <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
              {p.envies.slice(0, 3).map((e) => <span key={e} className="tag" style={{ background: 'rgba(255,255,255,.16)', color: '#fff' }}>{termeById(e)?.mot}</span>)}
            </span>
          </div>
          <button className="carte-info-btn" onClick={() => top && open({ kind: 'profil', id: p.id })} aria-label={`Voir le profil de ${p.nom}`}><ArrowUp size={20} /></button>
        </div>
      </div>
    </motion.article>
  )
})

export function Decouvrir() {
  const { likes, passes, bloques, premium, discret, like, pass, tarte, undo, notify, setDiscret, setPanique, open, quota, boost, lancerBoost } = useApp()
  const recherche = useApp((s) => s.profil.recherche)
  const [filtre, setFiltre] = useState<Filtre | 'pourvous'>(recherche.length ? 'pourvous' : 'tous')
  const [ceSoir, setCeSoir] = useState(false)
  const [filtres, setFiltres] = useState(false)
  const [dir, setDir] = useState<Dir>('droite')

  const pile = useMemo(() => {
    const types = filtre === 'pourvous' ? recherche.flatMap((r) => RECHERCHE_TYPES[r] ?? []) : FILTRES.find((f) => f.id === filtre)!.match
    return PROFILS.filter((p) => types.includes(p.type) && !likes.includes(p.id) && !passes.includes(p.id) && !bloques.includes(p.id) && (!ceSoir || p.ceSoir))
  }, [filtre, ceSoir, likes, passes, bloques, recherche])

  const decide = (d: Dir): boolean => {
    const p = pile[0]
    if (!p) return false
    setDir(d)
    if (d === 'droite' && !like(p.id)) { open({ kind: 'limite', quoi: 'likes' }); return false }
    if (d === 'haut' && !tarte(p.id)) { open({ kind: 'limite', quoi: 'tartes' }); return false }
    if (d === 'gauche') pass(p.id)
    if (d === 'haut') notify(`Tarte aux fraises envoyée à ${p.nom}`)
    vibrer(d === 'gauche' ? 'leger' : 'moyen')
    return true
  }
  const revenir = () => { if (!undo()) open({ kind: 'limite', quoi: 'retour' }) }
  const boostActif = Boolean(boost && boost.jusqua > Date.now())
  const booster = () => {
    const r = lancerBoost()
    if (r === 'premium') open({ kind: 'limite', quoi: 'boost' })
    else if (r === 'deja') notify(boostActif ? `Boost en cours : encore ${dans(boost!.jusqua - Date.now())}` : 'Votre boost du mois est déjà utilisé')
    else notify(`Boost lancé : ${LIMITES.premium.dureeBoost} min en tête, avec la mention « Mis en avant »`)
  }
  const sansPhoto = useApp((s) => s.photos.publiques.length === 0)
  const restants = likesRestants(quota, premium)
  const tartesDispo = tartesRestantes(quota, premium)
  const filtreActif = filtre !== (recherche.length ? 'pourvous' : 'tous') || ceSoir

  return (
    <div className="screen" style={{ paddingTop: 'var(--safe-t)' }}>
      <header className="row decouvrir-tete" style={{ justifyContent: 'space-between', height: 56, padding: '0 14px 0 18px', flex: 'none' }}>
        <Logo />
        <div className="row" style={{ gap: 4 }}>
          <button className="icone-entete" aria-label={discret ? 'Désactiver le mode discret' : 'Activer le mode discret'} aria-pressed={discret} onClick={() => { setDiscret(!discret); notify(discret ? 'Mode discret désactivé' : 'Mode discret : tout est flouté') }} style={discret ? { color: 'var(--velours-hi)' } : undefined}><EyeOff size={22} /></button>
          <button className="icone-entete" aria-label="Quitter vite" onClick={() => setPanique(true)}><LogOut size={22} /></button>
          <button className="icone-entete" aria-label="Filtres" onClick={() => setFiltres(true)} style={{ position: 'relative' }}>
            <SlidersHorizontal size={22} />
            {filtreActif && <span style={{ position: 'absolute', top: 9, right: 8, width: 8, height: 8, borderRadius: 4, background: 'var(--velours-hi)' }} />}
          </button>
        </div>
      </header>

      {sansPhoto && (
        <button className="decouvrir-tete row" onClick={() => open({ kind: 'monprofil' })} style={{ gap: 10, margin: '0 10px 8px', padding: '10px 14px', borderRadius: 14, background: 'rgba(196,30,58,.14)', border: '1px solid rgba(226,58,89,.45)', textAlign: 'left', fontSize: 13.5, fontWeight: 650 }}>
          <Camera size={18} color="var(--velours-hi)" />Ajoutez votre photo : sans elle, personne ne vous voit.
        </button>
      )}
      <div className="decouvrir-pile" style={{ position: 'relative', flex: 1, margin: '0 8px calc(var(--safe-b) + 66px)' }}>
        <AnimatePresence custom={dir}>
          {pile.slice(0, 2).reverse().map((p, i, arr) => (
            <SwipeCard key={p.id} p={p} top={i === arr.length - 1} onDecide={decide} flou={discret} />
          ))}
        </AnimatePresence>
        {pile.length === 0 && (
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', padding: 30 }}>
            <div>
              <p className="h2">Plus personne dans les parages… pour l’instant</p>
              <p className="muted" style={{ marginTop: 8 }}>Élargissez vos filtres, ou jetez un œil aux soirées de ce week-end.</p>
              <button className="btn btn-ghost" style={{ marginTop: 18 }} onClick={() => { setFiltre('tous'); setCeSoir(false); revenir() }}>Revoir le dernier profil</button>
            </div>
          </div>
        )}
        {pile.length > 0 && (
          <div className="barre-actions">
            <ActionBtn label="Revenir au profil précédent" taille={46} couleur="#f5b748" onClick={revenir}><RotateCcw size={20} strokeWidth={2.6} /></ActionBtn>
            <ActionBtn label="Non merci" taille={60} couleur="#ff4458" onClick={() => decide('gauche')}><X size={30} strokeWidth={3} /></ActionBtn>
            <ActionBtn label="Envoyer une tarte aux fraises" taille={46} couleur="#ff6b7d" onClick={() => decide('haut')}><Fraise width={24} height={24} /></ActionBtn>
            <ActionBtn label="J'ai envie" taille={60} couleur="#3ee0a0" onClick={() => decide('droite')}><Heart size={28} strokeWidth={2.6} fill="currentColor" /></ActionBtn>
            <ActionBtn label="Booster mon profil" taille={46} couleur="#a27bff" onClick={booster} actif={boostActif}><Zap size={21} strokeWidth={2.4} fill={boostActif ? 'currentColor' : 'none'} /></ActionBtn>
          </div>
        )}
      </div>

      {filtres && createPortal(
        <div className="couche" style={{ zIndex: 39 }}><Sheet onClose={() => setFiltres(false)} label="Filtres">
          <div className="pad" style={{ paddingBottom: 'calc(var(--safe-b) + 24px)' }}>
            <h2 className="h2" style={{ paddingRight: 48 }}>Je cherche</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
              {recherche.length > 0 && <button className="chip" aria-pressed={filtre === 'pourvous'} onClick={() => setFiltre('pourvous')}>Pour vous</button>}
              {FILTRES.map((f) => <button key={f.id} className="chip" aria-pressed={filtre === f.id} onClick={() => setFiltre(f.id)}>{f.label}</button>)}
            </div>
            <h2 className="h3" style={{ marginTop: 22 }}>Disponibilité</h2>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="chip" aria-pressed={ceSoir} onClick={() => setCeSoir(!ceSoir)}>Disponibles ce soir</button>
            </div>
            {!premium && (
              <div className="card" style={{ marginTop: 22, padding: 16 }}>
                <p style={{ fontWeight: 700 }}>Aujourd’hui : {restants} like{restants > 1 ? 's' : ''} et {tartesDispo} tarte{tartesDispo > 1 ? 's' : ''} aux fraises</p>
                <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>Vos likes reviennent chaque jour à minuit.</p>
                <button className="btn btn-or" style={{ width: '100%', marginTop: 14, height: 48 }} onClick={() => { setFiltres(false); open({ kind: 'premium' }) }}>Passer au Premium</button>
              </div>
            )}
            <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={() => setFiltres(false)}>Voir les profils</button>
          </div>
        </Sheet></div>,
        document.querySelector('.shell') ?? document.body,
      )}
    </div>
  )
}

function ActionBtn({ children, label, taille, couleur, onClick, actif }: { children: React.ReactNode; label: string; taille: number; couleur: string; onClick: () => void; actif?: boolean }) {
  return (
    <motion.button
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.86 }}
      transition={{ type: 'spring', stiffness: 600, damping: 20 }}
      className="bouton-action"
      style={{ width: taille, height: taille, color: couleur, borderColor: actif ? couleur : `${couleur}66`, background: actif ? `${couleur}26` : undefined }}
    >
      {children}
    </motion.button>
  )
}
