"""Génère les pages légales de QUTE depuis content/legal/*.md.

Sorties : <slug>/index.html à la racine (confidentialite, charte-du-consentement, mentions-legales, cgu).
Les tarifs des CGU sont lus dans src/offres.ts pour rester identiques au reste du site.
Lancer : python3 scripts/legal.py   (puis npm run build)
"""
import html
import re
from pathlib import Path

import markdown

import blog

RACINE = Path(__file__).resolve().parent.parent
PAGES = ['mentions-legales', 'confidentialite', 'charte-du-consentement', 'cgu']
MAJ = '9 décembre 2026'


def tarifs() -> tuple[str, str]:
    """Lit src/offres.ts : prix du Premium et limites de la version gratuite."""
    src = (RACINE / 'src/offres.ts').read_text()
    prix = int(re.search(r"premium: \{ '1m': (\d+) \}", src).group(1))
    e = f"{prix / 100:.2f}".replace('.', ',') + '\u00a0€'
    g = re.search(r"gratuit: \{\s*/\*\*[^*]*\*/\s*likes: (\d+),\s*fenetreHeures: (\d+),\s*tartesParJour: (\d+)", src)
    t = re.search(r"premium: \{\s*likes: Infinity,\s*tartesParJour: (\d+)", src)
    lignes = ['| | Gratuit | QUTE Premium |', '|---|---|---|',
              f'| Prix | 0\u00a0€ | {e} par mois, 1er mois offert |',
              f'| Likes | {g.group(1)} toutes les {g.group(2)} heures | Illimités |',
              f'| Tartes aux fraises | {g.group(3)} par jour | {t.group(1)} par jour |',
              '| Matchs et messages | Illimités | Illimités |',
              '| Qui vous a liké, retour arrière, boost, mode fantôme | Non | Oui |']
    limites = f"{g.group(1)} likes toutes les {g.group(2)} heures et {g.group(3)} tarte aux fraises par jour. Les matchs et les messages sont illimités."
    return '\n'.join(lignes), limites


def main():
    t, limites = tarifs()
    for slug in PAGES:
        tete, corps = (RACINE / f'content/legal/{slug}.md').read_text().split('\n---\n', 1)
        meta = dict(l.split(': ', 1) for l in tete.strip().splitlines())
        corps = corps.replace('{{TARIFS}}', t).replace('{{LIMITES}}', limites)
        contenu = markdown.markdown(corps, extensions=['tables'])
        liens = ''.join(f'<a href="/{s}/"{" aria-current=\"page\"" if s == slug else ""}>{n}</a>' for s, n in
                        [('mentions-legales', 'Mentions légales'), ('confidentialite', 'Confidentialité'), ('charte-du-consentement', 'Charte'), ('cgu', 'CGU / CGV')])
        page = f'''      <div class="wrap legal">
        <article class="post">
          <nav class="fil" aria-label="Fil d'Ariane"><ol><li><a href="/">Accueil</a></li><li aria-current="page">{html.escape(meta['titre'])}</li></ol></nav>
          <p class="legal-alerte" role="note"><strong>Texte provisoire</strong> : à faire valider par un avocat avant la mise en service. Les mentions entre crochets restent à compléter.</p>
          <h1 class="post-titre">{html.escape(meta['titre'])}</h1>
          <p class="post-meta">Dernière mise à jour : {MAJ}</p>
          <div class="post-corps">
{contenu}
          </div>
          <nav class="legal-liens" aria-label="Pages légales">{liens}</nav>
        </article>
      </div>'''
        sortie = RACINE / slug / 'index.html'
        sortie.parent.mkdir(exist_ok=True)
        sortie.write_text(blog.page(f"{meta['titre']} · QUTE", meta['description'], f'/{slug}/', page, robots='noindex'))
        print(slug)


if __name__ == '__main__':
    main()
