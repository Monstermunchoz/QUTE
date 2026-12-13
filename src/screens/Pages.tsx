import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Heart, RotateCcw, Search, X, Zap } from 'lucide-react'
import { Page, Sheet } from '../components/Sheet'
import { Logo } from '../components/Logo'
import { Fraise } from '../components/icons'
import { LEXIQUE, type Terme } from '../data/lexique'
import { useApp } from '../store/useApp'
import { COMPARATIF, CONDITIONS_ESSAI, LIMITES, OFFRE, PREMIUM, PRIX_MOIS } from '../offres'
import { dans, minuit } from '../lib/quota'
import { paiementOuvert, sAbonner } from '../paiement'

function Entete({ titre, sur }: { titre: string; sur?: string }) {
  return (
    <header className="pad" style={{ paddingTop: 'calc(var(--safe-t) + 14px)' }}>
      <button className="icon-btn" aria-label="Retour" onClick={() => history.back()}><ArrowLeft size={20} /></button>
      {sur && <p className="eyebrow" style={{ marginTop: 18 }}>{sur}</p>}
      <h1 className="h1" style={{ marginTop: sur ? 6 : 18 }}>{titre}</h1>
    </header>
  )
}

/* ——— Abonnement ——— */
export function Premium() {
  const { setPremium, notify, premium } = useApp()
  const [attente, setAttente] = useState(false)

  const continuer = async () => {
    setAttente(true)
    const r = await sAbonner('premium', '1m', 'demo')
    setAttente(false)
    if (r.statut === 'redirection') { window.open(r.url, '_blank', 'noopener'); return }
    if (r.statut === 'indisponible') { notify(r.raison); return }
    setPremium(true)
    notify(`Bienvenue dans ${OFFRE.nom}`)
    history.back()
  }

  return (
    <Page label={OFFRE.nom}>
      <div className="scroll" style={{ paddingBottom: 30 }}>
        <div style={{ position: 'relative', padding: 'calc(var(--safe-t) + 14px) 20px 26px', background: 'radial-gradient(120% 90% at 80% 0%, #6d0d20 0%, #2a0b12 45%, var(--bg) 100%)', color: '#f6ede8' }}>
          <button className="icon-btn" aria-label="Fermer" onClick={() => history.back()}><X size={20} /></button>
          <div className="row" style={{ marginTop: 22, gap: 8 }}><Logo size={13} color="#f6ede8" /><span style={{ fontWeight: 800, fontSize: 13, letterSpacing: '.12em', textTransform: 'uppercase' }}>Premium</span></div>
          <h1 className="display" style={{ fontSize: 38, marginTop: 14 }}>Sans limites.<br />Sans attendre.</h1>
          <p style={{ marginTop: 10, opacity: 0.85, fontSize: 15 }}>QUTE reste gratuit. Le Premium lève les limites et vous donne un temps d’avance. Un seul abonnement pour un couple.</p>
        </div>

        <div className="pad" style={{ marginTop: 4 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="row" style={{ padding: '12px 14px', fontSize: 12, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}>
              <span style={{ flex: 1 }} /><span style={{ width: 78, textAlign: 'center' }}>Gratuit</span><span style={{ width: 84, textAlign: 'center', color: 'var(--rose)' }}>Premium</span>
            </div>
            {COMPARATIF.map(([n, g, p]) => (
              <div key={n} className="row" style={{ padding: '12px 14px', fontSize: 14, borderBottom: '1px solid var(--line)', gap: 6 }}>
                <span style={{ flex: 1, minWidth: 0, fontWeight: 600 }}>{n}</span>
                <span className="muted" style={{ width: 78, textAlign: 'center', fontSize: 13 }}>{g}</span>
                <span style={{ width: 84, textAlign: 'center', fontSize: 13, fontWeight: 750 }}>{p}</span>
              </div>
            ))}
          </div>
        </div>

        <ul className="pad" style={{ listStyle: 'none', margin: '22px 0 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {PREMIUM.map((t) => (
            <li key={t} className="row" style={{ gap: 12, fontWeight: 550, alignItems: 'flex-start' }}>
              <span style={{ width: 24, height: 24, borderRadius: 12, background: 'rgba(196,30,58,.18)', display: 'grid', placeItems: 'center', flex: 'none' }}><Check size={14} color="var(--velours-hi)" /></span>
              {t}
            </li>
          ))}
        </ul>

        <div className="pad" style={{ marginTop: 24 }}>
          <div className="card" style={{ padding: '16px 18px', borderColor: 'var(--velours-hi)', borderWidth: 1.5, background: 'rgba(196,30,58,.1)' }}>
            <span className="row" style={{ justifyContent: 'space-between', gap: 10 }}>
              <span><span style={{ display: 'block', fontWeight: 800, fontSize: 17 }}>{OFFRE.nom}</span><span className="muted" style={{ fontSize: 13 }}>Sans engagement</span></span>
              <span style={{ textAlign: 'right' }}><span style={{ fontWeight: 800, fontSize: 20 }}>{PRIX_MOIS}</span><span className="muted" style={{ fontSize: 12 }}> /mois</span></span>
            </span>
            <span style={{ display: 'inline-flex', marginTop: 10, padding: '4px 10px', borderRadius: 999, background: 'rgba(111,211,160,.14)', color: '#9fe6c1', fontSize: 12.5, fontWeight: 750 }}>1er mois offert</span>
          </div>
          {premium ? (
            <p style={{ textAlign: 'center', fontWeight: 700, marginTop: 18 }}>Vous êtes Premium. Merci !</p>
          ) : (
            <>
              {!paiementOuvert && <p style={{ textAlign: 'center', fontWeight: 650, fontSize: 14, margin: '16px 0 0' }}>Le paiement arrive bientôt.</p>}
              <button className="btn btn-primary btn-block" style={{ marginTop: 12 }} disabled={attente} onClick={continuer}>{paiementOuvert ? 'Essayer 1 mois gratuitement' : 'Essayer le Premium en démo'}</button>
            </>
          )}
          <p className="faint" style={{ fontSize: 12, marginTop: 12, lineHeight: 1.5 }}>{CONDITIONS_ESSAI} Libellé neutre sur le relevé. {paiementOuvert ? '' : 'Démo : aucun paiement n’est effectué.'}</p>
        </div>
      </div>
    </Page>
  )
}

const TEXTES_LIMITE = {
  likes: { titre: 'Vous avez donné tous vos likes du jour', texte: `Vos ${LIMITES.gratuit.likes} likes reviennent demain.`, avantage: 'Likes illimités avec le Premium' },
  tartes: { titre: 'Plus de tarte aux fraises aujourd’hui', texte: 'Votre tarte gratuite revient demain.', avantage: `${LIMITES.premium.tartesParJour} tartes par jour avec le Premium` },
  retour: { titre: 'Un profil vous a échappé ?', texte: 'Le retour arrière vous permet de revoir le dernier profil passé.', avantage: 'Retour arrière illimité avec le Premium' },
  boost: { titre: 'Passez en tête de votre ville', texte: `Un boost vous montre en premier pendant ${LIMITES.premium.dureeBoost} minutes, avec la mention « Mis en avant » visible par les autres membres.`, avantage: `${LIMITES.premium.boostsParMois} boost offert chaque mois avec le Premium` },
  likesvous: { titre: 'Ils vous ont déjà liké', texte: 'Découvrez qui, et matchez tout de suite.', avantage: 'Voir qui vous a liké avec le Premium' },
} as const

/** Fenêtre affichée quand une limite gratuite est atteinte, comme sur Tinder. */
export function LimiteSheet({ quoi }: { quoi: keyof typeof TEXTES_LIMITE }) {
  const { open, quota } = useApp()
  const t = TEXTES_LIMITE[quoi]
  const attente = quoi === 'likes' || quoi === 'tartes' ? minuit() - Date.now() : 0
  void quota
  return (
    <Sheet onClose={() => history.back()} label={t.titre}>
      <div className="pad" style={{ textAlign: 'center', paddingTop: 8, paddingBottom: 'calc(var(--safe-b) + 24px)' }}>
        <span style={{ width: 72, height: 72, borderRadius: 36, margin: '0 auto', display: 'grid', placeItems: 'center', background: 'rgba(196,30,58,.16)' }}>
          {quoi === 'tartes' ? <Fraise width={34} height={34} style={{ color: '#ff5d6c' }} /> : quoi === 'boost' ? <Zap size={32} color="#b28cff" /> : quoi === 'retour' ? <RotateCcw size={30} color="var(--rose)" /> : <Heart size={32} color="var(--rose)" fill="currentColor" />}
        </span>
        <h1 className="h2" style={{ marginTop: 16 }}>{t.titre}</h1>
        <p className="muted" style={{ marginTop: 8, fontSize: 15 }}>{t.texte}</p>
        {attente > 0 && <p style={{ marginTop: 14, fontWeight: 750 }}>De retour dans {dans(attente)}</p>}
        <div className="card" style={{ marginTop: 20, padding: '14px 16px', textAlign: 'left', borderColor: 'rgba(226,58,89,.45)', background: 'rgba(196,30,58,.08)' }}>
          <p style={{ fontWeight: 750 }}>{t.avantage}</p>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>1er mois offert, puis {PRIX_MOIS} par mois sauf résiliation. Sans engagement.</p>
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={() => { history.back(); setTimeout(() => open({ kind: 'premium' }), 60) }}>Découvrir le Premium</button>
        <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={() => history.back()}>{attente > 0 ? 'J’attendrai' : 'Plus tard'}</button>
      </div>
    </Sheet>
  )
}

/* ——— Lexique ——— */
const FAMILLES: (Terme['famille'] | 'Tout')[] = ['Tout', 'Pratiques', 'Profils', 'Codes & culture', 'Consentement']

export function Lexique() {
  const [fam, setFam] = useState<(typeof FAMILLES)[number]>('Tout')
  const [q, setQ] = useState('')
  const liste = useMemo(() => {
    const s = q.trim().toLowerCase()
    return LEXIQUE.filter((t) => (fam === 'Tout' || t.famille === fam) && (!s || `${t.mot} ${t.definition}`.toLowerCase().includes(s)))
  }, [fam, q])
  return (
    <Page label="Le lexique libertin">
      <Entete titre="Le lexique" sur="Dictionnaire communautaire" />
      <div className="pad" style={{ marginTop: 14 }}>
        <label className="row" style={{ height: 50, padding: '0 16px', borderRadius: 25, background: 'var(--surface)', border: '1px solid var(--line-2)', gap: 10 }}>
          <Search size={18} color="var(--muted)" />
          <span className="sr">Rechercher un mot</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Candaulisme, licorne, soft…" style={{ flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none' }} />
        </label>
      </div>
      <div className="chips" role="tablist" style={{ marginTop: 12 }}>
        {FAMILLES.map((f) => <button key={f} role="tab" aria-selected={fam === f} className="chip" aria-pressed={fam === f} onClick={() => setFam(f)}>{f}</button>)}
      </div>
      <ul className="scroll pad" style={{ listStyle: 'none', margin: '14px 0 0', paddingBottom: 30, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {liste.map((t) => (
          <motion.li key={t.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: '16px 18px' }}>
            <div className="row" style={{ justifyContent: 'space-between', gap: 10 }}>
              <h2 style={{ fontWeight: 700, fontSize: 17 }} className="row">{t.id === 'tarte' && <Fraise width={20} height={20} style={{ color: '#ff5d6c', marginRight: 6 }} />}{t.mot}</h2>
              <span className="faint" style={{ fontSize: 11.5, fontWeight: 600 }}>{t.famille}</span>
            </div>
            <p className="muted" style={{ marginTop: 6, fontSize: 14.5, lineHeight: 1.5 }}>{t.definition}</p>
          </motion.li>
        ))}
      </ul>
    </Page>
  )
}

/* ——— Charte ——— */
const REGLES = [
  ['Non, c’est non', 'Un refus n’a pas à être justifié. Dans l’appli comme en club, on n’insiste jamais.'],
  ['Le consentement se donne à chaque fois', 'Dire oui à un verre n’est pas dire oui à la suite. Chaque étape se demande et peut s’arrêter à tout moment.'],
  ['À deux, c’est à deux', 'Dans un couple, chaque partenaire valide. Un oui de l’un ne vaut pas pour l’autre.'],
  ['Pas de photo intime sans accord', 'On demande avant d’envoyer. Les photos reçues restent floutées tant que vous ne choisissez pas de les voir.'],
  ['Rien ne sort de QUTE', 'Capture, enregistrement ou partage d’une photo ou d’une conversation : exclusion immédiate, et c’est puni par la loi.'],
  ['Discrétion', 'Ce qui se vit entre libertins reste entre libertins. On ne révèle jamais l’identité de quelqu’un, même croisé dans la vraie vie. QUTE vous donne des outils de discrétion, mais ne peut pas empêcher une capture d’écran : soyez prudents.'],
  ['Respect de tous les profils', 'Couples, célibertins, trans, gays, lesbiennes, débutants : aucun mépris, aucune fétichisation.'],
  ['Majeurs uniquement', 'QUTE est strictement réservé aux personnes de 18 ans et plus. Tout doute est signalé et vérifié.'],
]

export function Charte() {
  return (
    <Page label="Charte du consentement">
      <Entete titre="Charte du consentement" sur="Nos règles" />
      <ol className="scroll pad" style={{ listStyle: 'none', margin: '18px 0 0', paddingBottom: 30, display: 'flex', flexDirection: 'column', gap: 10, counterReset: 'r' }}>
        {REGLES.map(([t, d], i) => (
          <li key={t} className="card row" style={{ padding: '16px 18px', alignItems: 'flex-start', gap: 14 }}>
            <span className="display" style={{ fontSize: 22, color: 'var(--velours-hi)', width: 26, flex: 'none' }}>{i + 1}</span>
            <span><span style={{ display: 'block', fontWeight: 700, fontSize: 16 }}>{t}</span><span className="muted" style={{ display: 'block', marginTop: 4, fontSize: 14, lineHeight: 1.5 }}>{d}</span></span>
          </li>
        ))}
      </ol>
    </Page>
  )
}

/* ——— Confidentialité ——— */
export function Confidentialite() {
  const { consentements, notify } = useApp()
  const items = [
    ['Majeur·e (18 ans et plus)', consentements.majeur],
    ['Traitement des données sur la vie sexuelle', consentements.donneesSensibles],
    ['Charte du consentement', consentements.charte],
    ['Conditions d’utilisation', consentements.cgu],
  ] as const
  return (
    <Page label="Confidentialité">
      <Entete titre="Vos données, vos règles" sur="Confidentialité" />
      <div className="scroll pad" style={{ paddingBottom: 30, marginTop: 18, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          {items.map(([l, v]) => (
            <div key={l} className="row" style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
              <span style={{ flex: 1, fontWeight: 600, fontSize: 14.5 }}>{l}</span>
              <span style={{ fontSize: 13, fontWeight: 650, color: v ? 'var(--ok)' : 'var(--faint)' }}>{v ? 'Accordé' : 'Non accordé'}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-ghost btn-block" onClick={() => notify('Accord retiré : vos envies sont masquées')}>Retirer mon accord sur les données sensibles</button>
        {[
          ['Ce que nous gardons', 'Votre profil, vos envies, vos messages et vos photos, uniquement pour faire fonctionner QUTE. Rien n’est vendu, rien ne sert à la publicité.'],
          ['Ce que nous ne faisons jamais', 'Partager vos données avec un tiers à des fins commerciales, vous localiser au mètre près, ou montrer votre profil à vos contacts téléphoniques.'],
          ['Vos droits (RGPD)', 'Accès, rectification, export et suppression à tout moment depuis l’onglet Moi. Un compte supprimé est effacé, photos et messages compris.'],
          ['Sécurité', 'Connexions chiffrées, photos privées sur demande uniquement, modération humaine des signalements. Une capture d’écran reste toujours possible.'],
        ].map(([t, d]) => (
          <section key={t}><h2 style={{ fontWeight: 700, fontSize: 16 }}>{t}</h2><p className="muted" style={{ marginTop: 6, fontSize: 14, lineHeight: 1.55 }}>{d}</p></section>
        ))}
      </div>
    </Page>
  )
}

/* ——— Écran « quitter vite » ——— */
export function Panique() {
  const setPanique = useApp((s) => s.setPanique)
  const [n, setN] = useState(0)
  return (
    <div className="screen" style={{ background: '#fbfaf8', color: '#222', zIndex: 100, padding: 'calc(var(--safe-t) + 30px) 24px' }} onClick={() => (n >= 2 ? setPanique(false) : setN(n + 1))}>
      <h1 style={{ fontSize: 30, fontWeight: 700, fontFamily: 'system-ui' }}>Liste de courses</h1>
      <ul style={{ marginTop: 20, lineHeight: 2.1, fontFamily: 'system-ui', fontSize: 17, paddingLeft: 20 }}>
        <li>Pain</li><li>Tomates</li><li>Lait</li><li>Café</li><li>Fraises</li>
      </ul>
      <p style={{ position: 'absolute', bottom: 'calc(var(--safe-b) + 20px)', left: 0, right: 0, textAlign: 'center', fontSize: 11, color: '#bbb' }}>Touchez trois fois pour revenir</p>
    </div>
  )
}
