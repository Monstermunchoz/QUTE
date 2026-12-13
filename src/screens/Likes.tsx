import { Lock, Sparkles } from 'lucide-react'
import { Portrait } from '../components/Portrait'
import { ilsVousOntLike } from '../data/attirances'
import { TYPE_PROFIL_LABEL } from '../data/profiles'
import { useApp } from '../store/useApp'

/** Onglet « Likes », comme chez Tinder : flouté en gratuit, en clair et cliquable en Premium. */
export function Likes() {
  const { likes, passes, bloques, premium, discret, open } = useApp()
  const liste = ilsVousOntLike([...likes, ...passes], bloques)

  return (
    <div className="screen" style={{ paddingTop: 'calc(var(--safe-t) + 14px)' }}>
      <div className="scroll" style={{ paddingBottom: 'calc(var(--safe-b) + 150px)' }}>
        <header className="pad">
          <h1 className="h1">{liste.length} like{liste.length > 1 ? 's' : ''}</h1>
          <p className="muted" style={{ marginTop: 6, fontSize: 14.5 }}>
            {premium ? 'Ils vous ont liké. Likez en retour : c’est un match immédiat.' : 'Ces profils vous ont déjà liké. Passez au Premium pour les voir et matcher tout de suite.'}
          </p>
        </header>

        {liste.length === 0 ? (
          <p className="muted pad" style={{ marginTop: 30, textAlign: 'center' }}>Pas de nouveau like pour l’instant. Complétez votre profil pour en recevoir plus.</p>
        ) : (
          <div className="pad likes-grille" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 18 }}>
            {liste.map((p) => (
              <button key={p.id} onClick={() => (premium ? open({ kind: 'profil', id: p.id }) : open({ kind: 'limite', quoi: 'likesvous' }))}
                aria-label={premium ? `Voir le profil de ${p.nom}` : 'Profil masqué : réservé au Premium'}
                className="on-dark" style={{ position: 'relative', aspectRatio: '3 / 4', borderRadius: 18, overflow: 'hidden', textAlign: 'left' }}>
                <Portrait teinte={p.teinte} personnes={p.partenaires.length} flou={!premium || discret} />
                <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(11,7,9,.85))' }} />
                <span style={{ position: 'absolute', left: 12, right: 12, bottom: 10 }}>
                  {premium ? (
                    <>
                      <span style={{ display: 'block', fontWeight: 800, fontSize: 17 }}>{p.nom}</span>
                      <span style={{ display: 'block', fontSize: 12.5, opacity: 0.8 }}>{TYPE_PROFIL_LABEL[p.type]}</span>
                    </>
                  ) : (
                    <span className="row" style={{ gap: 6, fontSize: 13, fontWeight: 700, opacity: 0.9 }}><Lock size={14} />Masqué</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {!premium && liste.length > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(var(--safe-b) + 74px)', padding: '0 20px', display: 'flex', justifyContent: 'center' }}>
          <button className="btn btn-or" onClick={() => open({ kind: 'premium' })} style={{ width: '100%', maxWidth: 380, gap: 8 }}>
            <Sparkles size={18} />Voir qui vous a liké
          </button>
        </div>
      )}
    </div>
  )
}
