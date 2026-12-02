import { chargerCatalogue, lienProduit, parRayon, prix, type ProduitPublic } from '../boutique/client'

const e = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const ficheProduit = (p: ProduitPublic) => `
  <article class="produit">
    <div class="produit-photo"><img src="${e(p.image)}" alt="${e(p.nom)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" /></div>
    <div class="produit-infos">
      <p class="produit-marque">${e(p.marque)}</p>
      <h4 class="produit-nom">${e(p.nom)}</h4>
      <p class="produit-prix">${prix(p.prix)}</p>
      <a class="btn btn-primary produit-cta" href="${lienProduit(p.id)}" target="_blank" rel="sponsored noopener noreferrer">Voir chez ${e(p.marchand)}</a>
    </div>
  </article>`

/**
 * Remplit les rayons de la page : un rayon sans produit reste masqué.
 * [data-rayon] : carte d'univers (compteur + aperçu) ; [data-rayon-produits] : grille complète.
 */
export async function brancherCatalogue() {
  const rayons = parRayon(await chargerCatalogue())
  const presents = new Set(rayons.map((r) => r.id))
  document.querySelectorAll<HTMLElement>('[data-rayon]').forEach((el) => {
    const r = rayons.find((x) => x.id === el.dataset.rayon)
    el.hidden = !r
    const n = el.querySelector('[data-nb]')
    if (r && n) n.textContent = `${r.produits.length} produit${r.produits.length > 1 ? 's' : ''}`
  })
  document.querySelectorAll<HTMLElement>('[data-rayon-produits]').forEach((el) => {
    const r = rayons.find((x) => x.id === el.dataset.rayonProduits)
    el.hidden = !r
    const grille = el.querySelector('[data-grille]')
    if (r && grille) grille.innerHTML = r.produits.map(ficheProduit).join('')
  })
  document.querySelectorAll<HTMLElement>('[data-si-catalogue]').forEach((el) => (el.hidden = presents.size === 0))
}
