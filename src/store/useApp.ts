import { estReciproque } from '../data/attirances'
import { actualiser, likesRestants, quotaVide, tartesRestantes, type Quota } from '../lib/quota'
import { LIMITES } from '../offres'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Compte = 'couple' | 'femme' | 'homme' | 'trans'
export type Tab = 'decouvrir' | 'explorer' | 'likes' | 'messages' | 'moi'
export type VueExplorer = 'lieux' | 'soirees'
export type Overlay =
  | { kind: 'profil'; id: string }
  | { kind: 'lieu'; id: string }
  | { kind: 'soiree'; id: string }
  | { kind: 'chat'; id: string }
  | { kind: 'signaler'; id: string }
  | { kind: 'premium' }
  | { kind: 'boutique' }
  | { kind: 'match'; id: string }
  | { kind: 'limite'; quoi: 'likes' | 'tartes' | 'retour' | 'boost' | 'likesvous' }
  | { kind: 'lexique' }
  | { kind: 'charte' }
  | { kind: 'monprofil' }
  | { kind: 'confidentialite' }

export type Avis = 'oui' | 'peut' | 'non'
export type Partenaire = { role: 'Elle' | 'Lui' | 'Iel'; age: number | ''; orientation: string; silhouette: string; taille: string }
export type MonProfil = {
  partenaires: Partenaire[]
  bio: string
  recherche: string[]
  envies: Record<string, Avis>
  limites: string[]
  dispo: string[]
  ou: string[]
  experience: string
  ageMin: number
  ageMax: number
  distance: number
  afficherEnLigne: boolean
  fantome: boolean
}

const profilVide = (compte: Compte | null): MonProfil => ({
  partenaires: compte === 'couple'
    ? [{ role: 'Elle', age: '', orientation: '', silhouette: '', taille: '' }, { role: 'Lui', age: '', orientation: '', silhouette: '', taille: '' }]
    : [{ role: compte === 'homme' ? 'Lui' : compte === 'trans' ? 'Iel' : 'Elle', age: '', orientation: '', silhouette: '', taille: '' }],
  bio: '',
  recherche: [],
  envies: {},
  limites: [],
  dispo: [],
  ou: [],
  experience: '',
  ageMin: 25,
  ageMax: 60,
  distance: 50,
  afficherEnLigne: true,
  fantome: false,
})

type Consentements = { majeur: boolean; donneesSensibles: boolean; charte: boolean; cgu: boolean }

type State = {
  onboarded: boolean
  compte: Compte | null
  pseudo: string
  envies: string[]
  profil: MonProfil
  setProfil: (p: Partial<MonProfil>) => void
  consentements: Consentements
  /** Résultat de la vérification d'âge : seulement la méthode, la date et la preuve opaque du prestataire. */
  ageVerifie: { methode: string; date: string; preuves: string[] } | null
  premium: boolean
  /** Formule souscrite (null : aucune). */
  formule: 'premium' | null
  /** Compteurs de la version gratuite. */
  quota: Quota
  /** Boost Premium : dernier lancement et fin du boost en cours. */
  boost: { dernier: number; jusqua: number } | null
  discret: boolean
  floutage: boolean // photos sensibles floutées par défaut
  tab: Tab
  /** Onglet Explorer : la carte des lieux ou l'agenda des soirées. */
  explorer: VueExplorer
  setExplorer: (v: VueExplorer) => void
  /** Likes réciproques. */
  matchs: string[]
  /** Mes photos (images 3:4 compressées). L'album public doit en contenir au moins une. */
  photos: { publiques: string[]; privees: string[]; acces: string[] }
  ajouterPhoto: (album: 'publiques' | 'privees', img: string, index?: number) => void
  retirerPhoto: (album: 'publiques' | 'privees', index: number) => void
  photoPrincipale: (index: number) => void
  basculerAcces: (id: string) => void
  /** Demandes d'accès aux albums privés d'autres membres (démo). */
  demandesAlbum: string[]
  demanderAlbum: (id: string) => void
  overlays: Overlay[]
  likes: string[]
  passes: string[]
  tartes: string[]
  historique: { id: string; action: 'like' | 'pass' | 'tarte' }[]
  ceSoir: string[] // lieux où je vais
  /** Qui voit mes sorties : personne par défaut ; sinon seulement mes matchs. */
  partageSorties: 'personne' | 'matchs'
  setPartageSorties: (v: 'personne' | 'matchs') => void
  participe: string[] // soirées où je vais
  bloques: string[]
  validations: Record<string, 'oui' | 'non'> // validation à deux
  panique: boolean
  ville: string | null // filtre ville partagé (lieux, soirées)
  theme: 'nuit' | 'ivoire' | 'auto'
  toast: string | null

  finishOnboarding: (d: { compte: Compte; pseudo: string; envies: string[]; consentements: Consentements; ageVerifie: { methode: string; date: string; preuves: string[] } }) => void
  setTab: (t: Tab) => void
  open: (o: Overlay) => void
  close: () => void
  /** Renvoie false si la limite gratuite est atteinte. */
  like: (id: string) => boolean
  pass: (id: string) => void
  tarte: (id: string) => boolean
  /** Like réciproque : enregistre le match et ouvre l'écran « C'est un match ». */
  verifierMatch: (id: string) => void
  /** Retour arrière : réservé au Premium (renvoie false sinon). */
  undo: () => boolean
  toggleCeSoir: (id: string) => void
  toggleParticipe: (id: string) => void
  bloquer: (id: string) => void
  valider: (id: string, v: 'oui' | 'non') => void
  setPremium: (v: boolean) => void
  lancerBoost: () => 'ok' | 'premium' | 'deja'
  setDiscret: (v: boolean) => void
  setFloutage: (v: boolean) => void
  setPanique: (v: boolean) => void
  setVille: (v: string | null) => void
  setTheme: (t: 'nuit' | 'ivoire' | 'auto') => void
  notify: (m: string) => void
  reset: () => void
}

const initial = {
  onboarded: false,
  compte: null,
  pseudo: '',
  envies: [],
  profil: profilVide(null),
  consentements: { majeur: false, donneesSensibles: false, charte: false, cgu: false },
  ageVerifie: null,
  premium: false,
  formule: null,
  quota: quotaVide(),
  boost: null,
  discret: false,
  floutage: true,
  tab: 'decouvrir' as Tab,
  explorer: 'lieux' as VueExplorer,
  matchs: [] as string[],
  photos: { publiques: [] as string[], privees: [] as string[], acces: [] as string[] },
  demandesAlbum: [] as string[],
  overlays: [] as Overlay[],
  likes: [],
  passes: [],
  tartes: [],
  historique: [] as { id: string; action: 'like' | 'pass' | 'tarte' }[],
  ceSoir: [],
  partageSorties: 'personne' as 'personne' | 'matchs',
  participe: [] as string[],
  bloques: [],
  validations: {},
  panique: false,
  ville: null as string | null,
  theme: 'nuit' as 'nuit' | 'ivoire' | 'auto',
  toast: null,
}

let toastTimer: ReturnType<typeof setTimeout> | undefined

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      finishOnboarding: (d) => {
        const p = profilVide(d.compte)
        p.envies = Object.fromEntries(d.envies.map((e) => [e, 'oui' as Avis]))
        set({ ...d, profil: p, onboarded: true })
      },
      setProfil: (p) => set({ profil: { ...get().profil, ...p } }),
      setTab: (tab) => set({ tab, overlays: [] }),
      setExplorer: (explorer) => set({ explorer }),
      ajouterPhoto: (album, img, index) => {
        const ph = get().photos
        const l = [...ph[album]]
        if (index !== undefined && index < l.length) l[index] = img
        else l.push(img)
        set({ photos: { ...ph, [album]: l.slice(0, album === 'publiques' ? 6 : 9) } })
      },
      retirerPhoto: (album, index) => {
        const ph = get().photos
        // L'album public garde toujours au moins une photo.
        if (album === 'publiques' && ph.publiques.length <= 1) return
        set({ photos: { ...ph, [album]: ph[album].filter((_, i) => i !== index) } })
      },
      photoPrincipale: (index) => {
        const ph = get().photos
        const l = [...ph.publiques]
        const [p] = l.splice(index, 1)
        set({ photos: { ...ph, publiques: [p, ...l] } })
      },
      basculerAcces: (id) => {
        const ph = get().photos
        set({ photos: { ...ph, acces: ph.acces.includes(id) ? ph.acces.filter((x) => x !== id) : [...ph.acces, id] } })
      },
      demanderAlbum: (id) => set({ demandesAlbum: [...new Set([...get().demandesAlbum, id])] }),
      open: (o) => {
        history.pushState({ overlay: true }, '')
        set({ overlays: [...get().overlays, o] })
      },
      close: () => set({ overlays: get().overlays.slice(0, -1) }),
      like: (id) => {
        const { premium } = get()
        const q = actualiser(get().quota)
        if (likesRestants(q, premium) <= 0) { set({ quota: q }); return false }
        set({ quota: premium ? q : { ...q, debut: q.debut || Date.now(), likes: q.likes + 1 }, likes: [...get().likes, id], historique: [...get().historique, { id, action: 'like' }] })
        get().verifierMatch(id)
        return true
      },
      pass: (id) => set({ passes: [...get().passes, id], historique: [...get().historique, { id, action: 'pass' }] }),
      tarte: (id) => {
        const q = actualiser(get().quota)
        if (tartesRestantes(q, get().premium) <= 0) { set({ quota: q }); return false }
        set({ quota: { ...q, tartes: q.tartes + 1 }, tartes: [...get().tartes, id], likes: [...get().likes, id], historique: [...get().historique, { id, action: 'tarte' }] })
        get().verifierMatch(id)
        return true
      },
      undo: () => {
        if (!get().premium) return false
        const h = get().historique
        const last = h[h.length - 1]
        if (!last) return true
        const sans = (l: string[]) => l.filter((x) => x !== last.id)
        set({ historique: h.slice(0, -1), likes: sans(get().likes), passes: sans(get().passes), tartes: sans(get().tartes) })
        return true
      },
      setPartageSorties: (partageSorties) => set({ partageSorties }),
      toggleCeSoir: (id) => {
        const s = get().ceSoir
        set({ ceSoir: s.includes(id) ? s.filter((x) => x !== id) : [...s, id] })
      },
      toggleParticipe: (id) => {
        const s = get().participe
        set({ participe: s.includes(id) ? s.filter((x) => x !== id) : [...s, id] })
      },
      bloquer: (id) => set({ bloques: [...get().bloques, id], overlays: [] }),
      valider: (id, v) => set({ validations: { ...get().validations, [id]: v } }),
      setPremium: (premium) => set({ premium, formule: premium ? 'premium' : null }),
      verifierMatch: (id) => {
        if (!estReciproque(id) || get().matchs.includes(id)) return
        set({ matchs: [...get().matchs, id] })
        setTimeout(() => get().open({ kind: 'match', id }), 380)
      },
      lancerBoost: () => {
        const { premium, boost } = get()
        if (!premium) return 'premium'
        const mois = 30 * 24 * 3600_000
        if (boost && Date.now() - boost.dernier < mois) return 'deja'
        set({ boost: { dernier: Date.now(), jusqua: Date.now() + LIMITES.premium.dureeBoost * 60_000 } })
        return 'ok'
      },
      setDiscret: (discret) => set({ discret }),
      setFloutage: (floutage) => set({ floutage }),
      setPanique: (panique) => set({ panique }),
      setVille: (ville) => set({ ville }),
      setTheme: (theme) => set({ theme }),
      notify: (toast) => {
        clearTimeout(toastTimer)
        set({ toast })
        toastTimer = setTimeout(() => set({ toast: null }), 2600)
      },
      reset: () => {
        localStorage.removeItem('qute')
        set({ ...initial })
      },
    }),
    {
      name: 'qute',
      merge: (persisted, current) => {
        const p = persisted as Partial<State>
        const profil = { ...profilVide(p.compte ?? null), ...(p.profil ?? {}) }
        if (profil.ageMax <= profil.ageMin) profil.ageMax = Math.min(80, profil.ageMin + 10)
        // Anciennes formules payantes (L'Essentiel, Le Cercle) : toutes deviennent Premium.
        const formule = p.premium ? 'premium' as const : null
        // Anciens onglets Lieux et Soirées : regroupés dans Explorer.
        const tab = (['lieux', 'soirees'] as unknown[]).includes(p.tab) ? 'explorer' as const : p.tab
        return { ...current, ...p, profil, formule, tab: tab ?? 'decouvrir', quota: p.quota ?? quotaVide(), matchs: p.matchs ?? [], photos: p.photos ?? current.photos, demandesAlbum: p.demandesAlbum ?? [] }
      },
      partialize: (s) => {
        const { overlays: _o, toast: _t, panique: _p, ...rest } = s
        return rest
      },
    },
  ),
)
