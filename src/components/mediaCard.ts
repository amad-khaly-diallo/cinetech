// This component creates the visual cards used to display movies and series.
// There are three types of cards: movie cards, series cards, and favorite cards.

import type { Movie, Serie, FavoriteItem, MediaType } from "../types/tmdb";
import { getPosterUrl } from "../services/api";
import { isFavorite, toggleFavorite } from "../utils/storage";
import { buildDetailUrl } from "../utils/router";

// Formats a date string (e.g. "2023-07-21") into a short readable format (e.g. "juil. 2023").
function formatDate(date: string): string {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
  });
}

// Creates a FavoriteItem object from individual fields.
// This is a small helper used before calling toggleFavorite().
function buildFavoriteItem(
  id: number,
  type: MediaType,
  title: string,
  poster_path: string | null,
  vote_average: number,
  release_date: string
): FavoriteItem {
  return { id, type, title, poster_path, vote_average, release_date };
}

// Creates and returns a card element for a movie.
// The card shows the poster, rating, title, and a favorite button.
// Clicking the heart button adds or removes the movie from favorites.
export function createMovieCard(movie: Movie): HTMLElement {
  const card = document.createElement("article");
  card.className = "media-card";

  const favorited = isFavorite(movie.id, "movie");
  const detailUrl = buildDetailUrl(movie.id, "movie");

  card.innerHTML = `
    <a href="${detailUrl}" class="media-card__link">
      <div class="media-card__poster">
        <img src="${getPosterUrl(movie.poster_path)}" alt="${movie.title}" loading="lazy" />
        <span class="media-card__rating">${movie.vote_average.toFixed(1)}</span>
      </div>
      <div class="media-card__info">
        <h3 class="media-card__title">${movie.title}</h3>
        <p class="media-card__date">${formatDate(movie.release_date)}</p>
      </div>
    </a>
    <button
      class="media-card__fav ${favorited ? "favorited" : ""}"
      data-id="${movie.id}"
      data-type="movie"
      aria-label="${favorited ? "Retirer des favoris" : "Ajouter aux favoris"}"
    >
      ${favorited ? "♥" : "♡"}
    </button>
  `;

  const favBtn = card.querySelector<HTMLButtonElement>(".media-card__fav")!;
  favBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const item = buildFavoriteItem(
      movie.id,
      "movie",
      movie.title,
      movie.poster_path,
      movie.vote_average,
      movie.release_date
    );
    const added = toggleFavorite(item);
    favBtn.textContent = added ? "♥" : "♡";
    favBtn.classList.toggle("favorited", added);
    favBtn.setAttribute("aria-label", added ? "Retirer des favoris" : "Ajouter aux favoris");
  });

  return card;
}

// Creates and returns a card element for a TV series.
// Works the same way as createMovieCard, but uses series data.
export function createSerieCard(serie: Serie): HTMLElement {
  const card = document.createElement("article");
  card.className = "media-card";

  const favorited = isFavorite(serie.id, "tv");
  const detailUrl = buildDetailUrl(serie.id, "tv");

  card.innerHTML = `
    <a href="${detailUrl}" class="media-card__link">
      <div class="media-card__poster">
        <img src="${getPosterUrl(serie.poster_path)}" alt="${serie.name}" loading="lazy" />
        <span class="media-card__rating">${serie.vote_average.toFixed(1)}</span>
      </div>
      <div class="media-card__info">
        <h3 class="media-card__title">${serie.name}</h3>
        <p class="media-card__date">${formatDate(serie.first_air_date)}</p>
      </div>
    </a>
    <button
      class="media-card__fav ${favorited ? "favorited" : ""}"
      data-id="${serie.id}"
      data-type="tv"
      aria-label="${favorited ? "Retirer des favoris" : "Ajouter aux favoris"}"
    >
      ${favorited ? "♥" : "♡"}
    </button>
  `;

  const favBtn = card.querySelector<HTMLButtonElement>(".media-card__fav")!;
  favBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const item = buildFavoriteItem(
      serie.id,
      "tv",
      serie.name,
      serie.poster_path,
      serie.vote_average,
      serie.first_air_date
    );
    const added = toggleFavorite(item);
    favBtn.textContent = added ? "♥" : "♡";
    favBtn.classList.toggle("favorited", added);
    favBtn.setAttribute("aria-label", added ? "Retirer des favoris" : "Ajouter aux favoris");
  });

  return card;
}

// Creates and returns a card for the favorites page.
// Clicking the heart button removes the item from favorites and calls onRemove()
// so the page can update (e.g. show the empty state if the list is now empty).
export function createFavoriteCard(item: FavoriteItem, onRemove: () => void): HTMLElement {
  const card = document.createElement("article");
  card.className = "media-card";

  const detailUrl = buildDetailUrl(item.id, item.type);

  card.innerHTML = `
    <a href="${detailUrl}" class="media-card__link">
      <div class="media-card__poster">
        <img src="${getPosterUrl(item.poster_path)}" alt="${item.title}" loading="lazy" />
        <span class="media-card__rating">${item.vote_average.toFixed(1)}</span>
      </div>
      <div class="media-card__info">
        <h3 class="media-card__title">${item.title}</h3>
        <p class="media-card__date">${item.type === "movie" ? "Film" : "Série"}</p>
      </div>
    </a>
    <button class="media-card__fav favorited" aria-label="Retirer des favoris">♥</button>
  `;

  const favBtn = card.querySelector<HTMLButtonElement>(".media-card__fav")!;
  favBtn.addEventListener("click", (e) => {
    e.preventDefault();
    toggleFavorite(item);
    card.remove();
    onRemove();
  });

  return card;
}
