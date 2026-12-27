# MacroLink 18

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

- **Construire sa propre idée, puis la rejouer en challenge** (page Test, MacroLink 20, 27 décembre 2026) : `tools/own.js`, textes dans `tools/own.txt` (17 langues).
  - Cas : `tools/cases.json`, refait par `tools/candles.py`, chargé seulement quand la page s'ouvre (235 Ko compressés). Un cas à la fois par marché, 20 heures d'écart.
  - Hasard : le trade inverse au même moment, même stop, même coût. Le verdict devient plus exigeant à chaque combinaison essayée (5 % partagés entre les essais). Marge élargie pour les trades du même jour sur plusieurs marchés (`w`, mesuré).
  - Challenges : `tools/challenges.json`, refait par `python3 -I tools/challenges.py ../propradar` à chaque changement de règle, de prix ou de note sur PropRadar. Le script s'arrête si une règle a changé de texte.
  - Spread : `SPREAD` dans `tools/candles.py` (sources en commentaire), compté dans les idées, le jeu et la comparaison à pile ou face.
- **Idée de trade à tester** (page Test, MacroLink 18, 27 décembre 2026) : huit idées connues, comptées sur tout l'historique par `tools/setups.mjs`, avec les fonctions mêmes qui dessinent les repères du jeu.
  - Résultats dans `tools/setups.json`, dix graphiques par fichier dans `tools/candles/<idée>-NN.json`. Tout est refait par `tools/candles.py`.
  - Règle unique : entrée à la clôture d'une heure, stop à 1,5 bougie moyenne, objectif au double, 20 heures au plus, stop compté si une bougie touche les deux, frais non comptés.
  - Les textes disent « aucune ne se distingue du hasard » : `build.py` s'arrête si la marge d'une idée ne contient plus zéro.

- **Avant d'entrer** (adresse `#calculators`, MacroLink 17, 26 décembre 2026) : `tools/check.js`, textes dans `tools/check.txt`.
  - Contrôle d'un trade : fenêtres d'annonces des firmes choisies (règles de PropRadar, `TDATA.firms`), annonces pendant la durée prévue, fermeture du marché, stop comparé à une bougie ordinaire, doublons (corrélation d'au moins 0,5 sur 12 mois et hors du hasard). Le DAX n'a pas de corrélation : aucun message.
  - Une firme absente de la liste n'est jamais présentée comme sans limite. Une règle limitée au compte financé est dite telle.
  - Positions ouvertes gardées dans le navigateur. « Noter dans mon journal » ouvre `/trading-journal#trade=…` sur PropRadar (lu par `readDraft` dans `app/lib/journal.ts`) : publier PropRadar avant ou avec MacroLink.
- **Application** : `app.webmanifest`, `icon.svg` et ses images, `sw.js` (affiche les alertes sur téléphone, ne garde aucune page).
- **Votre journée** (page Aujourd'hui, MacroLink 16, 26 décembre 2026) : `tools/day.js`, textes en 17 langues dans `tools/day.txt`.
  - Marchés choisis par le visiteur (six au plus, gardés dans son navigateur), activité par demi-heure à son heure locale, annonces du jour et leur effet habituel, marchés fermés, jours fériés américains (`US16` et `UE16`, relevés sur nyse.com : à compléter pour 2028).
  - Effet des annonces : clé `x` de `tools/markets.json`, `[bougie de l'annonce ÷ bougie médiane à la même heure sans annonce connue, nombre d'annonces]`. Dates BCE et Banque d'Angleterre dans `candles.py`. Sous quatre annonces mesurées, rien n'est affiché.
  - Alerte dix minutes avant : dans la page seulement, aucun serveur. Agenda : fichier .ics fabriqué dans le navigateur.
- **Taille de position** (`tools/calc.js`) : yen, dollar canadien, indices, pétrole et Bitcoin ajoutés. Le cours ou la valeur du point est saisi par le visiteur, jamais supposé.
- **Jeu « Acheter, vendre ou attendre ? »** (page Test, MacroLink 15, 26 décembre 2026) : `tools/game.js`, textes dans `tools/arena.txt`, données fabriquées par `tools/candles.py`.
  - Le joueur choisit son marché (13, ou tous mélangés) : 940 situations en 94 fichiers de dix (`tools/candles/<MARCHÉ>-NN.json`, publiés en `/a/candles.<empreinte>-<MARCHÉ>-NN.json`, environ 25 Ko compressés). Une série en charge un seul (trois en mode mélangé) ; aucun appel de serveur.
  - Dans un fichier, et d'un fichier au suivant, les situations suivent l'ordre du temps : un graphique ne montre jamais la suite cachée d'un précédent. Exception : l'or, dont les fichiers de 2026 passent avant ceux de 2016 à 2020.
  - Portrait de chaque marché (`tools/markets.json`, refait par `candles.py`) : taille médiane des bougies par heure de New York, jour ordinaire, bougie des annonces, dépassements du plus haut et du plus bas de la veille. Mesuré sur les bougies du jeu, dates affichées.
  - Sources, à citer sous le jeu et dans `candle-licences.txt` : devises et or 2016-2020, [ejtraderLabs](https://github.com/ejtraderLabs/historical-data) (Apache 2.0) ; Bitcoin 2026, « Bitstamp BTC/USD minute data, github.com/ff137/bitstamp-btcusd-minute-data » (CC BY 4.0, seulement `data/updates`) ; indices, pétrole et or 2026, [GetData](https://github.com/getdata-finance) (échantillons gratuits de six mois, MIT). Ce sont des prix de CFD, pas l'indice officiel. Avant de reprendre un fichier GetData plus récent, le comparer à une clôture officielle : la semaine du 12 au 17 juillet 2026 du Nasdaq et tout le fichier de l'argent étaient faux. Jamais de bougies Kraken : leurs mèches EUR/USD étaient fausses.
  - 15 min, 1 h, 4 h et 1 jour sont additionnés depuis les mêmes bougies de 15 minutes, sauf les bougies quotidiennes des indices d'avant le 30 mars 2026 (fichier quotidien du même fournisseur). L'horloge est celle d'Europe de l'Est : la bougie du jour finit à la clôture de New York.
  - Dates des annonces : bls.gov (emploi, inflation) et federalreserve.gov (réunions prévues), recopiées dans `candles.py`.
  - Les situations sont choisies sans regarder la suite. Tout est calculé avec les seules bougies connues à l'instant de la décision (`view14(situation, unité, T)`) : ne jamais passer les bougies de la suite à un indicateur.
  - Ordre au marché ou en attente, stop et objectif déplaçables, moitié, pause, vitesse. Si une bougie touche l'entrée et le stop, ou le stop et l'objectif, le stop compte.
  - Gardé dans le navigateur, jamais envoyé : positions (`ML14tr`), marché choisi (`ML15mk`), séries jouées (`ML15pg`), série en cours (`ML15sv`, effacée si les données changent).
  - Refaire les données : `python3 -I tools/candles.py <dossier des CSV, des dépôts GetData et de week.json>` (même tirage à chaque fois), puis le build.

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
