// Prépare dist-natif/ pour Capacitor : l'appli en un seul fichier + les icônes.
import { cpSync, mkdirSync, rmSync } from 'node:fs'

rmSync('dist-natif', { recursive: true, force: true })
mkdirSync('dist-natif')
cpSync('dist-single/app/index.html', 'dist-natif/index.html')
for (const f of ['favicon.svg', 'apple-touch-icon.png', 'symbole.svg', 'dentelle.svg']) {
  try { cpSync(`public/${f}`, `dist-natif/${f}`) } catch { /* facultatif */ }
}
console.log('dist-natif prêt. Ensuite : npx cap sync')
