import { Portrait } from './Portrait'
import { useApp } from '../store/useApp'

/** Ma photo principale (album public), ou une silhouette tant qu'il n'y en a pas. */
export function MaPhoto() {
  const { photos, compte, discret } = useApp()
  const src = photos.publiques[0]
  if (!src) return <Portrait teinte={350} personnes={compte === 'couple' ? 2 : 1} flou={discret} />
  return <img src={src} alt="Ma photo principale" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: discret ? 'blur(14px)' : undefined }} />
}
