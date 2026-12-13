import { defineConfig } from 'vite'
import { resolve, relative } from 'node:path'
import { readdirSync } from 'node:fs'

// Toutes les pages du blog générées par scripts/blog.py
const pagesBlog = (readdirSync(resolve(__dirname, 'blog'), { recursive: true }) as string[])
  .filter((f) => f.endsWith('index.html'))
  .map((f) => resolve(__dirname, 'blog', f))
const entreesBlog = Object.fromEntries(pagesBlog.map((p) => [relative(__dirname, p).replace(/\/index\.html$/, '').replace(/\//g, '-'), p]))
// Pages légales générées par scripts/legal.py
const entreesLegales = Object.fromEntries(['mentions-legales', 'confidentialite', 'charte-du-consentement', 'cgu'].map((s) => [s, resolve(__dirname, s, 'index.html')]))
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { VitePWA } from 'vite-plugin-pwa'

// Deux pages : la page d'accueil (/) et l'appli (/app/).
// `vite build --mode single` produit l'appli seule en un fichier HTML (aperçu partageable) ;
// `--mode single-accueil` fait de même pour la page d'accueil.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === 'single' || mode === 'single-accueil'
      ? viteSingleFile()
      : VitePWA({
          registerType: 'autoUpdate',
          manifest: {
            name: 'QUTE',
            short_name: 'QUTE',
            description: 'Le réseau libertin, en toute confiance.',
            lang: 'fr',
            id: '/app/',
            start_url: '/app/',
            scope: '/',
            theme_color: '#0b0709',
            background_color: '#0b0709',
            display: 'standalone',
            orientation: 'portrait',
            icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
          },
          // Les pages HTML passent toujours par le réseau d'abord : une nouvelle version
          // s'affiche dès qu'elle est en ligne. Le reste (JS, CSS, polices) est mis en cache.
          workbox: {
            globPatterns: ['**/*.{js,css,svg,woff2,webmanifest}'],
            navigateFallback: null,
            skipWaiting: true,
            clientsClaim: true,
            cleanupOutdatedCaches: true,
            runtimeCaching: [
              {
                // Les liens /api (redirections vers les marchands, admin) ne passent jamais par le cache.
                urlPattern: ({ request, url }) => request.mode === 'navigate' && !url.pathname.startsWith('/api/') && !url.pathname.startsWith('/admin'),
                handler: 'NetworkFirst',
                options: { cacheName: 'pages', networkTimeoutSeconds: 4 },
              },
            ],
          },
        }),
  ],
  build: {
    target: 'es2022',
    cssCodeSplit: !mode.startsWith('single'),
    outDir: mode === 'single' ? 'dist-single' : mode === 'single-accueil' ? 'dist-single-accueil' : 'dist',
    rollupOptions: {
      input: mode === 'single' ? resolve(__dirname, 'app/index.html') : mode === 'single-accueil' ? resolve(__dirname, 'index.html') : { accueil: resolve(__dirname, 'index.html'), app: resolve(__dirname, 'app/index.html'), boutique: resolve(__dirname, 'boutique/index.html'), admin: resolve(__dirname, 'admin/index.html'), ...entreesLegales, ...entreesBlog },
    },
  },
}))
