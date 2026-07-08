# Cinetech

Cinetech is a web application where you can discover movies and TV series. You can search for titles, read their details, and save your favorites [The Site URL](https://cinetech-flax.vercel.app/).

The app uses data from [The Movie Database (TMDB)](https://www.themoviedb.org/) API.

---

## Features

- **Homepage** — you will a featured movie and two grids of top-rated movies and series.
- **Movies page** — Browse the full list of top-rated movies with pagination.
- **Series page** — Browse the full list of top-rated TV series with pagination.
- **Search** — Type in the search bar to find any movie or series in real time.
- **Detail page** — See the full information for a movie or series: rating, genres, director, synopsis, cast, and similar titles.
- **Favorites** — Save movies and series to your personal favorites list. The list is stored in your browser.
- **Comments** — Write comments and replies on any detail page. You can also read reviews from TMDB users.

---

## Technologies

 Tool ---> Purpose

 TypeScript ---> Main programming language
 Vite ---> Build tool and development server
 TMDB API v3 ---> Source of all movie and series data
 localStorage ---> Saves favorites and comments in the browser

The project uses **no JavaScript framework** (no React, no Vue). Everything is written in plain TypeScript.

---

## Project Structure

```
Cinetech/
├── src/
│   ├── components/       # Reusable UI pieces
│   │   ├── header.ts     # Navigation bar and search input
│   │   ├── mediaCard.ts  # Movie / series card
│   │   ├── pagination.ts # Page number buttons
│   │   └── comments.ts   # Comments section
│   ├── pages/            # One file per HTML page
│   │   ├── home.ts
│   │   ├── movies.ts
│   │   ├── series.ts
│   │   ├── detail.ts
│   │   └── favorites.ts
│   ├── services/
│   │   └── api.ts        # All TMDB API calls
│   ├── types/
│   │   └── tmdb.ts       # TypeScript interfaces
│   └── utils/
│       ├── router.ts     # URL helpers
│       └── storage.ts    # localStorage helpers
├── css/
│   └── style.css         # All styles
├── index.html
├── movies.html
├── series.html
├── detail.html
├── favorites.html
├── .env.example          # Template for the API key
└── vite.config.ts
```

---

## Getting Started

### 1. Get a TMDB API key

1. Create a free account on [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Settings → API** and copy your API key (v3).

### 2. Add your API key

Copy the example file and add your key:

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder with your real key:

```
VITE_TMDB_API_KEY=your_api_key_here
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open your browser at the address shown in the terminal (usually `http://localhost:5173`).

---

## Available Scripts

  Command ---> Description
 `npm run dev` ---> Start the local development server
 `npm run build` ---> Build the app for production

---

## How the App Works

### Data flow

1. The user opens a page.
2. The page script calls one or more functions from `src/services/api.ts`.
3. The API functions send requests to TMDB and return typed data.
4. The page renders the data using component functions (cards, pagination, etc.).

### Favorites and comments

Favorites and comments are saved directly in the browser using `localStorage`. This means:
- They are private to the user.
- They stay after the page is closed.
- They are lost if the browser data is cleared.

Two keys are used in localStorage:
- `cinetech_favorites` — list of saved movies and series.
- `cinetech_comments` — list of user comments and replies.

### Search

The search bar uses a technique called **debouncing**: it waits 350 ms after the user stops typing before sending a request. This avoids sending too many requests while the user is still typing.

Results are limited to 8 suggestions. Only movies and series are shown (not people).

---

## Notes

- All content from TMDB is displayed in **French** (`fr-FR`). Reviews are in English because TMDB has more English reviews.
- The app limits pagination to **500 pages** maximum. This is a TMDB API restriction.
- Comments are **local only**. Other users cannot see your comments.
