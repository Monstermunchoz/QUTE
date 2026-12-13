import { Compass, Crown, Flame, Sparkles } from 'lucide-react'
import { Portrait } from './Portrait'
import { Messages } from '../screens/Messages'
import { useApp, type Tab } from '../store/useApp'

/**
 * Grand écran, façon Tinder sur ordinateur : un panneau fixe à gauche avec le profil,
 * les raccourcis, les nouveaux matchs et les conversations. Le swipe reste au centre.
 */
export function PanneauBureau({ likes }: { likes: number }) {
  const { tab, setTab, open, pseudo, compte, discret, premium } = useApp()
  const raccourcis: { id: Tab; label: string; Icon: typeof Flame; badge?: number }[] = [
    { id: 'decouvrir', label: 'Découvrir', Icon: Flame },
    { id: 'explorer', label: 'Lieux et soirées', Icon: Compass },
    { id: 'likes', label: 'Ils vous ont liké', Icon: Sparkles, badge: likes },
  ]
  return (
    <aside className="panneau" aria-label="Mon espace">
      <header className="panneau-tete">
        <button className="panneau-moi" onClick={() => setTab('moi')} aria-current={tab === 'moi' ? 'page' : undefined}>
          <span className="panneau-avatar"><Portrait teinte={350} personnes={compte === 'couple' ? 2 : 1} flou={discret} /></span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontWeight: 800, fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pseudo || 'Mon profil'}</span>
            <span style={{ display: 'block', fontSize: 12.5, opacity: 0.85 }}>{premium ? 'Premium' : 'Voir mon profil'}</span>
          </span>
        </button>
        <nav className="row" style={{ gap: 6 }} aria-label="Raccourcis">
          {raccourcis.map(({ id, label, Icon, badge }) => (
            <button key={id} className="panneau-icone" aria-label={label} title={label} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
              <Icon size={20} fill={id === 'decouvrir' && tab === id ? 'currentColor' : 'none'} />
              {(badge ?? 0) > 0 && <span className="badge badge-or" style={{ top: -2, left: 'auto', right: -4 }}>{badge}</span>}
            </button>
          ))}
          {!premium && <button className="panneau-icone" aria-label="Passer au Premium" title="Passer au Premium" onClick={() => open({ kind: 'premium' })}><Crown size={19} /></button>}
        </nav>
      </header>
      <div style={{ position: 'relative', flex: 1 }}><Messages /></div>
    </aside>
  )
}
