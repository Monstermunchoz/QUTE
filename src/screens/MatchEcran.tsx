import { motion } from 'motion/react'
import { useState } from 'react'
import { Send } from 'lucide-react'
import { Portrait } from '../components/Portrait'
import { profilById } from '../data/profiles'
import { useApp } from '../store/useApp'

/** « C'est un match ! » plein écran, comme chez Tinder, avec un premier message possible tout de suite. */
export function MatchEcran({ id }: { id: string }) {
  const p = profilById(id)!
  const { compte, discret, notify, open, tartes } = useApp()
  const [mot, setMot] = useState('')
  const continuer = () => history.back()
  const envoyer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!mot.trim()) return
    notify(`Message envoyé à ${p.nom}`)
    history.back()
    setTimeout(() => open({ kind: 'chat', id }), 80)
  }

  return (
    <motion.div className="match-ecran on-dark" role="dialog" aria-modal="true" aria-label={`C'est un match avec ${p.nom}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.p className="match-titre" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}>
        C’est un match !
      </motion.p>
      <p className="match-sous">{p.nom} {tartes.includes(id) ? 'a craqué pour votre tarte aux fraises' : 'vous a liké aussi'}.</p>
      <div className="match-photos">
        <motion.span initial={{ x: -80, rotate: -14, opacity: 0 }} animate={{ x: 0, rotate: -8, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.2 }}>
          <Portrait teinte={350} personnes={compte === 'couple' ? 2 : 1} flou={discret} />
        </motion.span>
        <motion.span initial={{ x: 80, rotate: 14, opacity: 0 }} animate={{ x: 0, rotate: 8, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.3 }}>
          <Portrait teinte={p.teinte} personnes={p.partenaires.length} flou={discret} />
        </motion.span>
      </div>
      <form className="match-form" onSubmit={envoyer}>
        <label className="sr" htmlFor="match-mot">Premier message à {p.nom}</label>
        <input id="match-mot" value={mot} onChange={(e) => setMot(e.target.value)} placeholder={`Dites bonsoir à ${p.nom}…`} enterKeyHint="send" />
        <button type="submit" aria-label="Envoyer" disabled={!mot.trim()}><Send size={18} /></button>
      </form>
      <button className="match-continuer" onClick={continuer}>Continuer à swiper</button>
    </motion.div>
  )
}
