# MacroLink 9

Un fichier `index.html` autonome, deux fonctions Vercel et deux polices. Aucune compilation.

- `api/markets.js` : relit les cours publics (BCE, FRED, Bitstamp, Kraken) et recalcule les corrélations au plus deux fois par jour
  (cache CDN de 12 h). En cas de panne d'une source, la page garde la copie intégrée à `index.html`.
- `api/_engine.js` : calcul (Pearson sur variations quotidiennes, 6 périodes, volatilité, corrélation glissante sur 60 séances).
- `api/calendar.js` : dates officielles (`api/_baseline.json`), derniers chiffres américains (CSV publics de FRED, sans clé), fenêtres d'annonces de PropRadar.
- `tools/` : sources de la page (textes en 17 langues, style, code) et script d'assemblage.

Les réactions affichées sont des moyennes historiques (corrélation × volatilités), pas des prévisions ni des conseils.
Ne jamais automatiser des commits de données : chaque commit redéploie le site.

## Correlation method (MacroLink 9, 23 December 2026)

- Markets that close together are compared session by session. Markets that do not (Tokyo, ECB fixing, noon New York, New York evening) are compared over 5 overlapping sessions; the observation count is then the number of whole weeks, and one month is shown as insufficient. Day-by-day figures were arithmetically right but misleading: Nasdaq x Nikkei over 5 years is 0.19 by day and 0.61 with this method.
- A link is shown as clear only when |r| is at least 2 / sqrt(independent observations). Others are greyed out and ignored by the simulator.
- "When it really happened" and "worst 5 sessions" are real moves of the past year (`days` in the snapshot), not estimates.


## Home surface (MacroLink 9)

- `#gl7` is a WebGL sheet: height is the move of each market in normal days (or normal weeks in the replay), green up, red down. Links and labels are drawn above it (`#ov7`).
- "Replay the year" uses the real 5-session moves in `SNAP.days`; a click on a week of the table below jumps to it.
- Without WebGL only links and labels are drawn. With reduced motion nothing animates by itself. Slow machines get fewer pixels (`slow7`).
