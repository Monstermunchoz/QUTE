/**
 * Pont vers les fonctions du téléphone. Le web et les applis natives (Capacitor, iOS et Android)
 * passent tous par ici : les écrans n'appellent jamais directement une API du téléphone.
 * Les plugins Capacitor ne sont chargés que dans l'appli native, pour ne rien alourdir sur le web.
 */
import { Capacitor } from '@capacitor/core'

/** Vrai dans l'appli publiée sur l'App Store ou Google Play. */
export const estNatif = () => Capacitor.isNativePlatform()
export const plateforme = () => Capacitor.getPlatform() as 'ios' | 'android' | 'web'

/** Petite vibration au swipe, au match… */
export function vibrer(force: 'leger' | 'moyen' | 'fort' = 'leger') {
  if (estNatif()) {
    void import('@capacitor/haptics').then(({ Haptics, ImpactStyle }) =>
      Haptics.impact({ style: force === 'leger' ? ImpactStyle.Light : force === 'moyen' ? ImpactStyle.Medium : ImpactStyle.Heavy }),
    )
    return
  }
  navigator.vibrate?.(force === 'leger' ? 6 : force === 'moyen' ? 12 : 24)
}

/**
 * Ouvre un lien dans le navigateur du téléphone (Safari, Chrome), jamais dans une vue intégrée :
 * indispensable pour les liens d'affiliation (cookie de suivi) et les sites des clubs.
 */
export function ouvrirExterne(url: string) {
  if (estNatif()) {
    void import('@capacitor/app-launcher').then(({ AppLauncher }) => AppLauncher.openUrl({ url }))
    return
  }
  const w = window.open(url, '_blank', 'noopener,noreferrer')
  if (!w) location.href = url
}

/**
 * Bouton « retour » d'Android : ferme la fenêtre ouverte (profil, lieu…) ;
 * s'il n'y en a pas, met l'appli en arrière-plan au lieu de la quitter.
 */
export function ecouterRetourAndroid(fermer: () => boolean): () => void {
  if (!estNatif() || plateforme() !== 'android') return () => undefined
  let retirer: (() => void) | undefined
  void import('@capacitor/app').then(async ({ App }) => {
    const h = await App.addListener('backButton', () => { if (!fermer()) void App.minimizeApp() })
    retirer = () => void h.remove()
  })
  return () => retirer?.()
}

/** Barre d'état et écran de lancement assortis au thème. */
export function preparerNatif(sombre: boolean) {
  if (!estNatif()) return
  void import('@capacitor/status-bar').then(({ StatusBar, Style }) => StatusBar.setStyle({ style: sombre ? Style.Dark : Style.Light }))
  void import('@capacitor/splash-screen').then(({ SplashScreen }) => SplashScreen.hide())
}
