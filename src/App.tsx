import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { TabBar } from './components/TabBar'
import { Toast } from './components/Toast'
import { Chat } from './screens/Chat'
import { Decouvrir } from './screens/Decouvrir'
import { LieuSheet } from './screens/LieuSheet'
import { Messages, nonLus } from './screens/Messages'
import { Moi } from './screens/Moi'
import { Onboarding } from './screens/Onboarding'
import { Charte, Confidentialite, Lexique, Panique, Premium, LimiteSheet } from './screens/Pages'
import { ProfilPage } from './screens/ProfilPage'
import { MonProfilPage } from './screens/MonProfil'
import { Boutique } from './screens/Boutique'
import { PanneauBureau } from './components/PanneauBureau'
import { Explorer } from './screens/Explorer'
import { Likes } from './screens/Likes'
import { MatchEcran } from './screens/MatchEcran'
import { ilsVousOntLike } from './data/attirances'
import { SignalerSheet } from './screens/SignalerSheet'
import { SoireeSheet } from './screens/SoireeSheet'
import { useApp, type Overlay, type Tab } from './store/useApp'
import { ecouterRetourAndroid, preparerNatif } from './natif'

const ECRANS: Record<Tab, () => React.JSX.Element> = { decouvrir: Decouvrir, explorer: Explorer, likes: Likes, messages: Messages, moi: Moi }

function useTheme() {
  const theme = useApp((s) => s.theme)
  const [systemeClair, setSystemeClair] = useState(() => matchMedia('(prefers-color-scheme: light)').matches)
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)')
    const f = () => setSystemeClair(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  const clair = theme === 'ivoire' || (theme === 'auto' && systemeClair)
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = clair ? 'ivoire' : 'nuit'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', clair ? '#f4ece4' : '#0b0709')
  }, [clair])
}

function OverlayView({ o }: { o: Overlay }) {
  switch (o.kind) {
    case 'profil': return <ProfilPage id={o.id} />
    case 'lieu': return <LieuSheet id={o.id} />
    case 'soiree': return <SoireeSheet id={o.id} />
    case 'chat': return <Chat id={o.id} />
    case 'signaler': return <SignalerSheet id={o.id} />
    case 'premium': return <Premium />
    case 'lexique': return <Lexique />
    case 'boutique': return <Boutique />
    case 'limite': return <LimiteSheet quoi={o.quoi} />
    case 'match': return <MatchEcran id={o.id} />
    case 'charte': return <Charte />
    case 'monprofil': return <MonProfilPage />
    case 'confidentialite': return <Confidentialite />
  }
}

export function App() {
  useTheme()
  const { onboarded, tab, overlays, close, panique, premium, likes, passes, bloques } = useApp()

  // Appli native : bouton retour d'Android, barre d'état, écran de lancement.
  useEffect(() => ecouterRetourAndroid(() => { if (!useApp.getState().overlays.length) return false; history.back(); return true }), [])
  useEffect(() => preparerNatif(true), [])

  // Le bouton « retour » du téléphone ferme la dernière fenêtre ouverte.
  useEffect(() => {
    const onPop = () => { if (useApp.getState().overlays.length) close() }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [close])

  // Mode discret automatique quand l'appli passe en arrière-plan (aperçu du multitâche).
  useEffect(() => {
    const f = () => document.documentElement.classList.toggle('cache', document.hidden)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  const bureau = useBureau()
  // Sur grand écran, les messages vivent dans le panneau de gauche : l'onglet Messages montre le swipe.
  const Ecran = ECRANS[bureau && tab === 'messages' ? 'decouvrir' : tab]
  const nbLikes = premium ? 0 : ilsVousOntLike([...likes, ...passes], bloques).length

  const coque = (
    <div className="shell">
      {!onboarded ? (
        <Onboarding />
      ) : (
        <>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={tab} className="screen" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
              <Ecran />
            </motion.div>
          </AnimatePresence>
          {!bureau && <TabBar nonLus={nonLus()} likes={nbLikes} />}
          <AnimatePresence>
            {overlays.map((o, i) => (
              <div key={`${o.kind}-${'id' in o ? o.id : ''}-${i}`} className="couche" style={{ zIndex: 40 + i }}><OverlayView o={o} /></div>
            ))}
          </AnimatePresence>
        </>
      )}
      <Toast />
      {panique && <Panique />}
    </div>
  )

  return bureau && onboarded ? (
    <div className="bureau" data-tab={tab}>
      <PanneauBureau likes={nbLikes} />
      {coque}
    </div>
  ) : coque
}

/** Vrai sur un écran d'ordinateur (au moins 1024 px de large). */
function useBureau() {
  const q = '(min-width: 1024px)'
  const [b, setB] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q)
    const f = () => setB(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return b
}
