# MacroLink 13

Une page `index.html` légère, deux fichiers de code (`/a/data.*.js`, `/a/app.*.js`), une fiche par annonce et par langue (`/fr/cpi`…), une fonction Vercel et deux polices. Aucune compilation chez Vercel.

**Ne jamais remettre le code dans `index.html`** : à 646 Ko, la page restait parfois noire à la première visite jusqu'à un rechargement (25 décembre 2026).
Ordre de fabrication, en local : `tools/build.py`, puis `tools/split.py index.html`, puis `tools/releases.py`, puis `python3 -I tools/homes.py`. Les noms des fichiers `/a/` changent avec leur contenu ; les navigateurs les gardent un an.
Une adresse d'accueil par langue depuis le 25 décembre 2026 : `/` en anglais, `/fr`, `/de`… (`tools/homes.py`). `/` s'affiche toujours dans la langue du visiteur ; `/fr` reste en français. L'ancien `/?lang=fr` marche encore. Seul `main` se déploie (`vercel.json`).

- **Corrélations** : tableau figé, calculé une fois par an (décision de Geyer, 23 décembre 2026) et daté sur la page. Rien n'est relu en ligne.
  Mise à jour : `tools/engine.js` + `tools/snapshot.js`, puis `tools/build.py`. Vérifier avant les droits sur les séries (S&P, Nasdaq, Nikkei, Cboe, ICE BofA).
- **Annonces** : `api/_baseline.json` contient les dates officielles jusqu'à fin 2027. Le compte à rebours marche sans serveur.
  À revoir chaque décembre. `u: 1` = heure ou date habituelle, pas encore confirmée par la source (inscriptions au chômage, compte rendu de la Fed).
- `api/calendar.js` : derniers chiffres NFP, CPI et PPI (BLS, sans clé) et fenêtres d'annonces de PropRadar. Deux appels par jour environ.
  Un chiffre dépassé par une publication plus récente est masqué, jamais affiché comme le dernier.
- `tools/` : sources de la page (textes en 17 langues, style, code) et script d'assemblage.

- **Jeu « Acheter, vendre ou attendre ? »** (page Test, 26 décembre 2026) : `tools/game.js`, textes dans `tools/arena.txt`. Vraies bougies de 1 h et 4 h : Bitcoin, Ether, or (jeton PAXG), EUR/USD et GBP/USD,
  lues dans les données publiques de Kraken et figées dans `tools/candles.json`. Le fichier `/a/candles.*.json` (environ 30 Ko compressé) n'est demandé qu'à l'ouverture du jeu : aucun appel de serveur.
  Pour rafraîchir : enregistrer `https://api.kraken.com/0/public/OHLC?pair=…&interval=60|240`, puis `python3 -I tools/candles.py tools/candles.json <fichiers>`. Week-ends retirés pour les devises et l'or, bougies isolées écartées (`thin14`).
  Pas d'indices boursiers : leurs cours intraday ne sont pas libres de droits.
  Version MacroLink 13 : trois unités de temps (1 h, 4 h, 1 j), EMA 20/50, RSI 14, repères SMC (BOS, CHoCH, order blocks, FVG, EQH/EQL, PDH/PDL), supports et résistances, tendance de chaque unité, autres marchés sur 5 séances,
  stop et objectif placés par le joueur. Tout est calculé avec les seules bougies connues à l'instant de la décision (`view14(marché, unité, T)`) : ne jamais passer les bougies de la suite à un indicateur.
  Le sens de la suite est tiré à pile ou face avant de choisir chaque graphique (`make14`) : la période a surtout baissé, et sans cela toujours vendre suffirait à gagner. Il reste un léger avantage à la vente (environ +0,14 fois le risque par trade) : il faudrait un historique plus long, avec une vraie hausse.
  Le bilan juge les décisions (tendance, ratio, place du stop) séparément du résultat.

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

## Tests (MacroLink 11, 25 December 2026)

- `tools/arena.js`, texts in `tools/arena.txt` (17 languages, same placeholders on every line). Three doors on the Test page.
- **Challenge of the day**: one real past week, the same for everybody (picked from the date). The reader deforms the map with five sliders, then sees the real week. The score compares positions, not only direction.
- **Fast challenge**: 20 real past sessions, a fictitious 100,000 dollar account, +8% target, 5% a day and 10% total limits. Close to close, no fees or spread: the page says so.
- "Luck or method?" replays the same sessions 2,000 times with the reader's sizes and random directions. It says how often chance alone passes; it does not predict gains.
- Nothing is sent: scores stay in the reader's browser.

## Contrôle SEO

`node tools/seo-check.mjs --static . --base http://127.0.0.1:4300` : codes, canoniques, langues, plan du site, liens. Réglages propres à MacroLink dans `tools/seo-check.config.json`. À lancer avant chaque publication ; 0 erreur attendu.
