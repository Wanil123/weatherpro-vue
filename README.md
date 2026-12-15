# WeatherPro

Application météo en Vue 3. Démo en ligne : [wanil123.github.io/weatherpro-vue](https://wanil123.github.io/weatherpro-vue/).

English: a Vue 3 weather app on Open-Meteo. Favourites stay in the browser. If `VITE_API_URL` is set, the same calls go through a small Laravel API that caches the forecast and stores favourites. Docker Compose runs the front, the API and MySQL. GitHub Pages does not need the API.

## Ce que ça fait

- Recherche d’une ville. `Paris, FR` et `Montréal, CA` marchent.
- Si la géolocalisation est refusée, Montréal s’affiche quand même.
- Prévisions sur 5 jours, favoris, historique.
- Français et anglais. Changer de langue ne relance pas une recherche cassée.
- Page Décision, en Quasar : quelques villes côte à côte, avec un score pour « est-ce agréable de sortir ».

Les données viennent d’[Open-Meteo](https://open-meteo.com/). Il n’y a pas de clé API.

## Stack

| | |
| --- | --- |
| Front | Vue 3, Vite, Pinia, Vue Router, Tailwind |
| Page Décision | Quasar (chargé seulement sur cette page) |
| API | Laravel, dans `api/` |
| Base | MySQL 8 avec Docker, SQLite pour les tests PHP |
| Tests | Vitest, PHPUnit |
| CI | GitHub Actions : lint, tests, build |

## Front seul

Node 20 ou plus.

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000/weatherpro-vue/

```bash
npm test
npm run lint
npm run build
```

Copier `.env.example` vers `.env` seulement si tu veux pointer vers l’API :

```bash
VITE_API_URL=http://localhost:8000
```

Laisser la variable vide pour GitHub Pages. Le front appelle alors Open-Meteo directement.

## Avec Docker

```bash
docker compose up --build
```

- Front : http://localhost:3000/weatherpro-vue/
- API : http://localhost:8000
- MySQL : port 3306, base `weatherpro`, utilisateur `weather`, mot de passe `weather`

Le conteneur front a `VITE_API_URL=http://localhost:8000`. Les favoris sont aussi envoyés à l’API. L’identifiant est un id au hasard dans `localStorage`, envoyé dans `X-Client-Id`. Ce n’est pas un compte.

## API Laravel

Sans Docker :

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan test
php artisan serve
```

Le `.env` d’exemple utilise SQLite. Docker passe sur MySQL.

| Méthode | Chemin | |
| --- | --- | --- |
| GET | `/api/weather?q=Paris,FR&lang=fr` | météo, gardée 10 minutes |
| GET | `/api/weather?lat=45.5&lon=-73.6` | pareil, par coordonnées |
| GET | `/api/favorites` | liste du navigateur |
| POST | `/api/favorites` | `{ "name": "Paris, FR" }` |
| DELETE | `/api/favorites/{id}` | retire une ville |
| DELETE | `/api/favorites` | vide la liste |

Les routes de favoris attendent le header `X-Client-Id`.

## GitHub Pages

`vite.config.js` a `base: '/weatherpro-vue/'`. La démo est servie depuis la branche `gh-pages`. Ne pas définir `VITE_API_URL` au moment du build, sinon le site en ligne chercherait une API qui n’est pas là.

## Captures

Accueil, Montréal chargé sans géolocalisation.

![Accueil WeatherPro](docs/accueil.png)

Page Décision.

![Page Décision](docs/decision.png)

Vue téléphone.

![WeatherPro sur mobile](docs/mobile.png)
