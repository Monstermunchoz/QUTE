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
MAJ = '2 décembre 2026'


def tarifs() -> tuple[str, str]:
    src = (RACINE / 'src/offres.ts').read_text()
    prix = {p: dict(re.findall(r"'(\d+m)': (\d+)", re.search(p + r": \{([^}]*)\}", src).group(1))) for p in ('qute', 'plus')}
    noms = {'qute': "QUTE · L'Essentiel", 'plus': 'QUTE+ · Le Cercle'}
    e = lambda c: (f"{int(c) / 100:.2f}".replace('.', ',').replace(',00', '')) + '\u00a0€'
    lignes = ['| Formule | 1 mois | 3 mois | 12 mois |', '|---|---|---|---|']
    lignes += [f"| {noms[p]} | {e(prix[p]['1m'])} | {e(prix[p]['3m'])} | {e(prix[p]['12m'])} |" for p in ('qute', 'plus')]
    essai = re.search(r'ESSAI_JOURS = (\d+)', src).group(1)
    return '\n'.join(lignes), essai


def main():
    t, essai = tarifs()
    for slug in PAGES:
        tete, corps = (RACINE / f'content/legal/{slug}.md').read_text().split('\n---\n', 1)
        meta = dict(l.split(': ', 1) for l in tete.strip().splitlines())
        corps = corps.replace('{{TARIFS}}', t).replace('{{ESSAI}}', essai)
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
