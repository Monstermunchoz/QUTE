import { estNatif } from '../natif'

/** Vrai si l'appli est installée : appli des stores, ou appli web ajoutée à l'écran d'accueil. */
export const estInstallee = () =>
  estNatif() || matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
