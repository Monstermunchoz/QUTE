import { motion } from 'motion/react'
import { Compass, Flame, MessageCircle, Sparkles, UserRound } from 'lucide-react'
import { useApp, type Tab } from '../store/useApp'

/** Barre du bas façon Tinder : cinq icônes, sans texte, l'onglet actif en rouge QUTE. */
const TABS: { id: Tab; label: string; Icon: typeof Flame }[] = [
  { id: 'decouvrir', label: 'Découvrir', Icon: Flame },
  { id: 'explorer', label: 'Explorer les lieux et les soirées', Icon: Compass },
  { id: 'likes', label: 'Ils vous ont liké', Icon: Sparkles },
  { id: 'messages', label: 'Messages', Icon: MessageCircle },
  { id: 'moi', label: 'Mon profil', Icon: UserRound },
]

export function TabBar({ nonLus, likes }: { nonLus: number; likes: number }) {
  const tab = useApp((s) => s.tab)
  const setTab = useApp((s) => s.setTab)
  const badge: Partial<Record<Tab, number>> = { messages: nonLus, likes }
  return (
    <nav className="tabbar" aria-label="Navigation principale">
      {TABS.map(({ id, label, Icon }) => {
        const actif = tab === id
        return (
          <motion.button key={id} className="tab" aria-label={label} aria-current={actif ? 'page' : undefined} onClick={() => setTab(id)} whileTap={{ scale: 0.86 }}>
            <Icon size={27} strokeWidth={actif ? 2.4 : 1.9} fill={actif && id === 'decouvrir' ? 'currentColor' : 'none'} />
            {(badge[id] ?? 0) > 0 && <span className={`badge${id === 'likes' ? ' badge-or' : ''}`}>{badge[id]! > 99 ? '99+' : badge[id]}</span>}
          </motion.button>
        )
      })}
    </nav>
  )
}
