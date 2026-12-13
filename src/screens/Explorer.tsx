import { Lieux } from './Lieux'
import { Soirees } from './Soirees'
import { useApp } from '../store/useApp'

/** Onglet Explorer : la carte des lieux et l'agenda des soirées, sous un même toit. */
export function Explorer() {
  const vue = useApp((s) => s.explorer)
  const setVue = useApp((s) => s.setExplorer)
  return (
    <div className="screen">
      <div className="segment-explorer" role="tablist" aria-label="Explorer">
        {([['lieux', 'Les lieux'], ['soirees', 'Les soirées']] as const).map(([k, n]) => (
          <button key={k} role="tab" aria-selected={vue === k} onClick={() => setVue(k)}>{n}</button>
        ))}
      </div>
      <div style={{ position: 'relative', flex: 1 }}>{vue === 'lieux' ? <Lieux /> : <Soirees />}</div>
    </div>
  )
}
