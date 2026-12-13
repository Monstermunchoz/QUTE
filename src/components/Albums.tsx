import { useRef, useState } from 'react'
import { Crop, Lock, Plus, Star, Trash2, Users } from 'lucide-react'
import { lireFichier, Recadrage } from './Recadrage'
import { Portrait } from './Portrait'
import { profilById } from '../data/profiles'
import { useApp } from '../store/useApp'

type Album = 'publiques' | 'privees'
type Edition = { album: Album; src: string; index?: number }

/** Grille d'un album : ajout depuis la galerie, recadrage, photo principale, suppression. */
function Grille({ album, max, onEditer }: { album: Album; max: number; onEditer: (e: Edition) => void }) {
  const { photos, retirerPhoto, photoPrincipale, notify } = useApp()
  const liste = photos[album]
  const entree = useRef<HTMLInputElement>(null)
  const [menu, setMenu] = useState<number | null>(null)

  const choisir = async (f?: File | null) => {
    if (!f) return
    if (!f.type.startsWith('image/')) { notify('Choisissez une photo'); return }
    onEditer({ album, src: await lireFichier(f) })
  }

  return (
    <>
      <input ref={entree} type="file" accept="image/*" hidden onChange={(e) => { void choisir(e.target.files?.[0]); e.target.value = '' }} />
      <div className="album-grille">
        {liste.map((src, i) => (
          <div key={i} className="album-case">
            <button className="album-photo" onClick={() => setMenu(menu === i ? null : i)} aria-label={`Photo ${i + 1} : options`}>
              <img src={src} alt="" />
              {album === 'publiques' && i === 0 && <span className="album-badge">Principale</span>}
              {album === 'privees' && <span className="album-badge album-badge-prive"><Lock size={11} />Privée</span>}
            </button>
            {menu === i && (
              <div className="album-menu" role="menu">
                <button role="menuitem" onClick={() => { setMenu(null); onEditer({ album, src, index: i }) }}><Crop size={15} />Recadrer</button>
                {album === 'publiques' && i > 0 && <button role="menuitem" onClick={() => { setMenu(null); photoPrincipale(i) }}><Star size={15} />Principale</button>}
                <button role="menuitem" disabled={album === 'publiques' && liste.length <= 1} onClick={() => { setMenu(null); retirerPhoto(album, i) }}><Trash2 size={15} />Retirer</button>
              </div>
            )}
          </div>
        ))}
        {liste.length < max && (
          <button className="album-ajout" onClick={() => entree.current?.click()} aria-label={album === 'publiques' ? 'Ajouter une photo publique' : 'Ajouter une photo privée'}>
            <span><Plus size={22} /></span>
          </button>
        )}
      </div>
    </>
  )
}

/** L'album public (obligatoire, au moins une photo). */
export function AlbumPublic({ intro = true }: { intro?: boolean }) {
  const { photos, ajouterPhoto } = useApp()
  const [edition, setEdition] = useState<Edition | null>(null)
  return (
    <div>
      {intro && <p className="muted" style={{ fontSize: 13.5 }}>Visible par tous les membres. Au moins une photo est obligatoire ; la première est votre photo principale. Pas de nudité.</p>}
      {photos.publiques.length === 0 && <p style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--velours-hi)', marginTop: 8 }}>Ajoutez au moins une photo pour être visible.</p>}
      <div style={{ marginTop: 12 }}><Grille album="publiques" max={6} onEditer={setEdition} /></div>
      {edition && <Recadrage src={edition.src} titre="Recadrer la photo" onFermer={() => setEdition(null)} onValider={(img) => { ajouterPhoto('publiques', img, edition.index); setEdition(null) }} />}
    </div>
  )
}

/** L'album privé : ouvert seulement aux membres que l'on choisit, parmi ses matchs. */
export function AlbumPrive() {
  const { photos, ajouterPhoto, basculerAcces, matchs, discret } = useApp()
  const [edition, setEdition] = useState<Edition | null>(null)
  const membres = matchs.map((id) => profilById(id)).filter((p): p is NonNullable<typeof p> => Boolean(p))
  return (
    <div>
      <p className="muted" style={{ fontSize: 13.5 }}>Fermé par défaut. Vous choisissez qui peut l’ouvrir, et vous pouvez retirer l’accès à tout moment. Une capture d’écran reste toujours possible.</p>
      <div style={{ marginTop: 12 }}><Grille album="privees" max={9} onEditer={setEdition} /></div>
      <p className="row" style={{ gap: 6, fontWeight: 700, fontSize: 14.5, marginTop: 18 }}><Users size={16} />Qui peut l’ouvrir ?</p>
      {membres.length === 0 ? (
        <p className="faint" style={{ fontSize: 13, marginTop: 6 }}>Personne pour l’instant. Vous pourrez l’ouvrir à vos matchs.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {membres.map((p) => {
            const ok = photos.acces.includes(p.id)
            return (
              <li key={p.id} className="row" style={{ gap: 10, justifyContent: 'space-between' }}>
                <span className="row" style={{ gap: 10, minWidth: 0 }}>
                  <span style={{ position: 'relative', width: 36, height: 36, borderRadius: 18, overflow: 'hidden', flex: 'none' }}><Portrait teinte={p.teinte} personnes={p.partenaires.length} flou={discret} /></span>
                  <span style={{ fontWeight: 650, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nom}</span>
                </span>
                <button className="switch" role="switch" aria-checked={ok} aria-label={`Ouvrir mon album privé à ${p.nom}`} onClick={() => basculerAcces(p.id)} />
              </li>
            )
          })}
        </ul>
      )}
      {edition && <Recadrage src={edition.src} titre="Recadrer la photo privée" onFermer={() => setEdition(null)} onValider={(img) => { ajouterPhoto('privees', img, edition.index); setEdition(null) }} />}
    </div>
  )
}
