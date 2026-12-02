/**
 * Règles des notifications (push et bannières). L'appli n'envoie pas encore de push ;
 * tout futur envoi doit passer par ici.
 * Discrétion : aucun produit de la boutique, aucune marque ni photo ne figure jamais dans une notification,
 * car elle peut s'afficher sur un écran verrouillé.
 */
export type SujetNotification = 'match' | 'message' | 'soiree' | 'boutique'

export const peutNotifier = (sujet: SujetNotification) => sujet !== 'boutique'

/** Texte neutre affiché sur l'écran verrouillé, quel que soit le contenu réel. */
export const texteNeutre = (sujet: Exclude<SujetNotification, 'boutique'>) =>
  ({ match: 'Vous avez du nouveau sur QUTE', message: 'Nouveau message sur QUTE', soiree: 'Rappel QUTE' })[sujet]
