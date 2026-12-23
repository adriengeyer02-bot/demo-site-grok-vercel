# MacroLink 7

Un fichier `index.html` autonome, deux fonctions Vercel et deux polices. Aucune compilation.

- `api/markets.js` : relit les cours publics (BCE, FRED, Bitstamp, Kraken) et recalcule les corrélations au plus deux fois par jour
  (cache CDN de 12 h). En cas de panne d'une source, la page garde la copie intégrée à `index.html`.
- `api/_engine.js` : calcul (Pearson sur variations quotidiennes, 6 périodes, volatilité, corrélation glissante sur 60 séances).
- `api/calendar.js` : dates officielles (`api/_baseline.json`), derniers chiffres américains (CSV publics de FRED, sans clé), fenêtres d'annonces de PropRadar.
- `tools/` : sources de la page (textes en 17 langues, style, code) et script d'assemblage.

Les réactions affichées sont des moyennes historiques (corrélation × volatilités), pas des prévisions ni des conseils.
Ne jamais automatiser des commits de données : chaque commit redéploie le site.
