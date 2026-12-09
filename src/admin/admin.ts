import './admin.css'
import { logoSvg } from '../brand'
import { RAYONS } from '../boutique/client'

interface Marchand { id: string; nom: string; codePromo?: string; detailPromo?: string }
interface Produit { id: string; nom: string; marque: string; prix: number; image: string; url: string; rayon: string; marchandId: string; actif: boolean }
interface Donnees { catalogue: { marchands: Marchand[]; produits: Produit[] }; clics: { produit: Record<string, number>; rayon: Record<string, number>; marchand: Record<string, number> } }

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s))
const e = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const euros = (c: number) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
const NOM_RAYON = Object.fromEntries(RAYONS.map((r) => [r.id, r.nom])) as Record<string, string>

$$('[data-logo]').forEach((el) => (el.innerHTML = logoSvg(13)))

let mdp = sessionStorage.getItem('qute-admin') ?? ''
let d: Donnees | null = null

async function api(method: 'GET' | 'POST', corps?: unknown) {
  const r = await fetch('/api/admin', {
    method,
    headers: { Authorization: `Bearer ${mdp}`, 'Content-Type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  })
  const j = await r.json().catch(() => ({ erreur: `Erreur ${r.status}` }))
  if (!r.ok) throw new Error(j.erreur ?? `Erreur ${r.status}`)
  return j
}

async function charger() {
  d = (await api('GET')) as Donnees
  $('[data-connexion]').hidden = true
  $('[data-espace]').hidden = false
  $('[data-deconnexion]').hidden = false
  rendre()
}

function rendre() {
  if (!d) return
  const { marchands, produits } = d.catalogue
  const nomMarchand = (id: string) => marchands.find((m) => m.id === id)?.nom ?? '?'
  $<HTMLSelectElement>('[data-form-produit] [name=rayon]').innerHTML = RAYONS.map((r) => `<option value="${r.id}">${r.nom}</option>`).join('')
  $<HTMLSelectElement>('[data-form-produit] [name=marchandId]').innerHTML = marchands.length
    ? marchands.map((m) => `<option value="${e(m.id)}">${e(m.nom)}</option>`).join('')
    : '<option value="">Ajoutez d’abord un marchand</option>'

  $('[data-liste-produits]').innerHTML = produits.length
    ? produits.map((p) => `
      <article class="adm-ligne${p.actif ? '' : ' adm-off'}">
        <img src="${e(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" />
        <div><strong>${e(p.nom)}</strong><span>${e(p.marque)} · ${euros(p.prix)} · ${NOM_RAYON[p.rayon]} · ${e(nomMarchand(p.marchandId))}${p.actif ? '' : ' · masqué'}</span></div>
        <b class="adm-clics">${d!.clics.produit[p.id] ?? 0} clics</b>
        <button class="adm-btn adm-discret" data-modifier-produit="${e(p.id)}">Modifier</button>
        <button class="adm-btn adm-danger" data-retirer-produit="${e(p.id)}">Retirer</button>
      </article>`).join('')
    : '<p class="adm-vide">Aucun produit. Un rayon sans produit est masqué sur le site.</p>'

  $('[data-liste-marchands]').innerHTML = marchands.length
    ? marchands.map((m) => `
      <article class="adm-ligne">
        <div><strong>${e(m.nom)}</strong><span>${m.codePromo ? `Code Premium : <code>${e(m.codePromo)}</code>${m.detailPromo ? ' · ' + e(m.detailPromo) : ''}` : 'Pas de code promo'} · ${produits.filter((p) => p.marchandId === m.id).length} produit(s)</span></div>
        <b class="adm-clics">${d!.clics.marchand[m.id] ?? 0} clics</b>
        <button class="adm-btn adm-discret" data-modifier-marchand="${e(m.id)}">Modifier</button>
        <button class="adm-btn adm-danger" data-retirer-marchand="${e(m.id)}">Retirer</button>
      </article>`).join('')
    : '<p class="adm-vide">Aucun marchand.</p>'

  const tableau = (titre: string, lignes: [string, number][]) => `
    <div class="adm-carte"><h2>${titre}</h2>${lignes.length ? `<table><tbody>${lignes.sort((a, b) => b[1] - a[1]).map(([n, v]) => `<tr><td>${e(n)}</td><td>${v}</td></tr>`).join('')}</tbody></table>` : '<p class="adm-vide">Aucun clic pour l’instant.</p>'}</div>`
  const total = Object.values(d.clics.produit).reduce((a, b) => a + b, 0)
  $('[data-stats]').innerHTML = `<p class="adm-total"><b>${total}</b> clics vers les marchands depuis le début</p>` +
    tableau('Par rayon', RAYONS.map((r) => [r.nom, d!.clics.rayon[r.id] ?? 0] as [string, number])) +
    tableau('Par marchand', marchands.map((m) => [m.nom, d!.clics.marchand[m.id] ?? 0] as [string, number])) +
    tableau('Par produit', produits.map((p) => [`${p.nom} (${p.marque})`, d!.clics.produit[p.id] ?? 0] as [string, number]))
}

const message = (sel: string, t: string, ok = false) => { const m = $(sel); m.textContent = t; m.classList.toggle('adm-ok', ok) }

$('[data-connexion]').addEventListener('submit', async (ev) => {
  ev.preventDefault()
  mdp = String(new FormData(ev.target as HTMLFormElement).get('mdp') ?? '')
  try { await charger(); sessionStorage.setItem('qute-admin', mdp) } catch (err) { message('[data-msg-connexion]', (err as Error).message) }
})
$('[data-deconnexion]').addEventListener('click', () => { sessionStorage.removeItem('qute-admin'); location.reload() })

$$('[data-onglet]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-onglet]').forEach((x) => x.setAttribute('aria-selected', String(x === b)))
  $$('[data-panneau]').forEach((p) => (p.hidden = p.dataset.panneau !== b.dataset.onglet))
}))

const formP = $<HTMLFormElement>('[data-form-produit]')
formP.addEventListener('submit', async (ev) => {
  ev.preventDefault()
  const f = new FormData(formP)
  const produit = {
    id: String(f.get('id') || '') || undefined,
    nom: String(f.get('nom')), marque: String(f.get('marque')),
    prix: Math.round(parseFloat(String(f.get('prix')).replace(',', '.').replace(/[^\d.]/g, '')) * 100),
    image: String(f.get('image')).trim(), url: String(f.get('url')).trim(),
    rayon: String(f.get('rayon')), marchandId: String(f.get('marchandId')), actif: f.get('actif') === 'on',
  }
  try { d!.catalogue = (await api('POST', { action: 'produit', produit })).catalogue; formP.reset(); $('[data-titre-produit]').textContent = 'Ajouter un produit'; message('[data-msg-produit]', 'Produit enregistré.', true); rendre() }
  catch (err) { message('[data-msg-produit]', (err as Error).message) }
})
formP.addEventListener('reset', () => { (formP.elements.namedItem('id') as HTMLInputElement).value = ''; $('[data-titre-produit]').textContent = 'Ajouter un produit' })

const formM = $<HTMLFormElement>('[data-form-marchand]')
formM.addEventListener('submit', async (ev) => {
  ev.preventDefault()
  const f = new FormData(formM)
  const marchand = { id: String(f.get('id') || '') || undefined, nom: String(f.get('nom')), codePromo: String(f.get('codePromo')), detailPromo: String(f.get('detailPromo')) }
  try { d!.catalogue = (await api('POST', { action: 'marchand', marchand })).catalogue; formM.reset(); message('[data-msg-marchand]', 'Marchand enregistré.', true); rendre() }
  catch (err) { message('[data-msg-marchand]', (err as Error).message) }
})
formM.addEventListener('reset', () => { (formM.elements.namedItem('id') as HTMLInputElement).value = ''; $('[data-titre-marchand]').textContent = 'Ajouter un marchand' })

document.addEventListener('click', async (ev) => {
  const b = (ev.target as HTMLElement).closest<HTMLElement>('button')
  if (!b || !d) return
  const champ = (form: HTMLFormElement, n: string, v: string | boolean) => {
    const el = form.elements.namedItem(n) as HTMLInputElement
    if (el.type === 'checkbox') el.checked = Boolean(v); else el.value = String(v ?? '')
  }
  if (b.dataset.modifierProduit) {
    const p = d.catalogue.produits.find((x) => x.id === b.dataset.modifierProduit)!
    Object.entries({ ...p, prix: (p.prix / 100).toFixed(2).replace('.', ',') }).forEach(([k, v]) => champ(formP, k, v as string))
    $('[data-titre-produit]').textContent = 'Modifier le produit'
    formP.scrollIntoView({ behavior: 'smooth' })
  } else if (b.dataset.modifierMarchand) {
    const m = d.catalogue.marchands.find((x) => x.id === b.dataset.modifierMarchand)!
    ;(['id', 'nom', 'codePromo', 'detailPromo'] as const).forEach((k) => champ(formM, k, m[k] ?? ''))
    $('[data-titre-marchand]').textContent = 'Modifier le marchand'
    formM.scrollIntoView({ behavior: 'smooth' })
  } else if (b.dataset.retirerProduit || b.dataset.retirerMarchand) {
    const produit = Boolean(b.dataset.retirerProduit)
    if (!confirm(produit ? 'Retirer ce produit de la boutique ?' : 'Retirer ce marchand ?')) return
    try {
      d.catalogue = (await api('POST', produit ? { action: 'supprimerProduit', id: b.dataset.retirerProduit } : { action: 'supprimerMarchand', id: b.dataset.retirerMarchand })).catalogue
      rendre()
    } catch (err) { alert((err as Error).message) }
  }
})

if (mdp) charger().catch(() => sessionStorage.removeItem('qute-admin'))
