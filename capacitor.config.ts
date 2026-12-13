import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Appli native QUTE (App Store et Google Play), construite à partir de l'appli web.
 * 1. npm run build:natif     → dist-natif/ (l'appli en un fichier, sans le site vitrine)
 * 2. npx cap add ios | android   (une seule fois ; iOS demande un Mac avec Xcode, ou Codemagic)
 * 3. npx cap sync            → copie dist-natif/ dans les projets natifs
 */
const config: CapacitorConfig = {
  appId: 'fr.qute.app',
  appName: 'QUTE',
  webDir: 'dist-natif',
  backgroundColor: '#0b0709',
  ios: { contentInset: 'never', scheme: 'QUTE' },
  android: { allowMixedContent: false },
  plugins: {
    SplashScreen: { launchShowDuration: 600, backgroundColor: '#0b0709', showSpinner: false },
    StatusBar: { overlaysWebView: true, style: 'DARK' },
  },
}

export default config
