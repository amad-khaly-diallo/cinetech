// This is the entry point for the detail page (detail.html).
// It reads the "id" and "type" parameters from the URL, then fetches and renders
// the full information for one movie or one TV series.
// Example URL: detail.html?id=550&type=movie

import { initHeader } from "../components/header";
import { createMovieCard, createSerieCard } from "../components/mediaCard";
import { renderComments } from "../components/comments";
import {
  getMovieDetails,
  getMovieCredits,
  getMovieReviews,
  getSimilarMovies,
  getSerieDetails,
  getSerieCredits,
  getSerieReviews,
  getSimilarSeries,
  getPosterUrl,
  getBackdropUrl,
} from "../services/api";
import type {
  MovieDetail,
  SerieDetail,
  Credits,
  Review,
  FavoriteItem,
} from "../types/tmdb";
import { isFavorite, toggleFavorite } from "../utils/storage";
import { getMediaIdFromUrl, getMediaTypeFromUrl } from "../utils/router";

// Converts a runtime in minutes to a readable string like "2h 15min".
function formatRuntime(minutes: number | null): string {
  if (!minutes) return "N/A";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

// Renders the full detail layout for a movie.
// Shows the poster, title, rating, genres, director, synopsis, cast, and comments.
function renderMovieDetail(
  movie: MovieDetail,
  credits: Credits,
  reviews: Review[]
): void {
  const detail = document.getElementById("detail-content");
  if (!detail) return;

  // Find the director from the crew list.
  const director = credits.crew.find((c) => c.job === "Director");
  // Show only the top 8 actors.
  const cast = credits.cast.slice(0, 8);
  const favorited = isFavorite(movie.id, "movie");

  document.title = `${movie.title} — Cinetech`;

  // Set the full-width backdrop image behind the content.
  const backdrop = document.getElementById("detail-backdrop") as HTMLElement | null;
  if (backdrop) {
    backdrop.style.backgroundImage = `url('${getBackdropUrl(movie.backdrop_path)}')`;
  }

  detail.innerHTML = `
    <div class="detail-layout">
      <aside class="detail-poster">
        <img src="${getPosterUrl(movie.poster_path, "w500")}" alt="${movie.title}" />
        <button
          class="btn-fav ${favorited ? "favorited" : ""}"
          id="fav-btn"
          aria-label="${favorited ? "Retirer des favoris" : "Ajouter aux favoris"}"
        >
          ${favorited ? "♥ Dans mes favoris" : "♡ Ajouter aux favoris"}
        </button>
      </aside>

      <div class="detail-info">
        <h1 class="detail-title">${movie.title}</h1>
        ${movie.tagline ? `<p class="detail-tagline">${movie.tagline}</p>` : ""}

        <div class="detail-meta">
          <span class="detail-rating">★ ${movie.vote_average.toFixed(1)}/10</span>
          <span>${movie.release_date.slice(0, 4)}</span>
          <span>${formatRuntime(movie.runtime)}</span>
          <span>${movie.genres.map((g) => g.name).join(", ")}</span>
        </div>

        ${movie.production_countries.length > 0
          ? `<p class="detail-country">Pays : ${movie.production_countries.map((c) => c.name).join(", ")}</p>`
          : ""}

        ${director
          ? `<p class="detail-director">Réalisateur : <strong>${director.name}</strong></p>`
          : ""}

        <h2 class="detail-section-title">Synopsis</h2>
        <p class="detail-overview">${movie.overview || "Aucun synopsis disponible."}</p>

        ${cast.length > 0
          ? `
          <h2 class="detail-section-title">Acteurs</h2>
          <div class="cast-grid">
            ${cast
              .map(
                (actor) => `
              <div class="cast-card">
                <img src="${getPosterUrl(actor.profile_path, "w185")}" alt="${actor.name}" loading="lazy" />
                <p class="cast-name">${actor.name}</p>
                <p class="cast-role">${actor.character}</p>
              </div>
            `
              )
              .join("")}
          </div>`
          : ""}
      </div>
    </div>
  `;

  // Attach the favorite toggle button.
  const favBtn = document.getElementById("fav-btn") as HTMLButtonElement | null;
  if (favBtn) {
    favBtn.addEventListener("click", () => {
      const item: FavoriteItem = {
        id: movie.id,
        type: "movie",
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
      };
      const added = toggleFavorite(item);
      favBtn.textContent = added ? "♥ Dans mes favoris" : "♡ Ajouter aux favoris";
      favBtn.classList.toggle("favorited", added);
    });
  }

  // Render the comments section below the movie info.
  const commentsContainer = document.getElementById("comments-container");
  if (commentsContainer) {
    renderComments(commentsContainer, movie.id, "movie", reviews);
  }
}

// Renders the full detail layout for a TV series.
// Works the same way as renderMovieDetail, but uses series-specific fields
// (number of seasons instead of runtime, creator instead of director, etc.).
function renderSerieDetail(
  serie: SerieDetail,
  credits: Credits,
  reviews: Review[]
): void {
  const detail = document.getElementById("detail-content");
  if (!detail) return;

  // Use the first creator if there is one.
  const creator = serie.created_by[0];
  const cast = credits.cast.slice(0, 8);
  const favorited = isFavorite(serie.id, "tv");

  document.title = `${serie.name} — Cinetech`;

  const backdrop = document.getElementById("detail-backdrop") as HTMLElement | null;
  if (backdrop) {
    backdrop.style.backgroundImage = `url('${getBackdropUrl(serie.backdrop_path)}')`;
  }

  detail.innerHTML = `
    <div class="detail-layout">
      <aside class="detail-poster">
        <img src="${getPosterUrl(serie.poster_path, "w500")}" alt="${serie.name}" />
        <button
          class="btn-fav ${favorited ? "favorited" : ""}"
          id="fav-btn"
          aria-label="${favorited ? "Retirer des favoris" : "Ajouter aux favoris"}"
        >
          ${favorited ? "♥ Dans mes favoris" : "♡ Ajouter aux favoris"}
        </button>
      </aside>

      <div class="detail-info">
        <h1 class="detail-title">${serie.name}</h1>
        ${serie.tagline ? `<p class="detail-tagline">${serie.tagline}</p>` : ""}

        <div class="detail-meta">
          <span class="detail-rating">★ ${serie.vote_average.toFixed(1)}/10</span>
          <span>${serie.first_air_date.slice(0, 4)}</span>
          <span>${serie.number_of_seasons} saison${serie.number_of_seasons > 1 ? "s" : ""}</span>
          <span>${serie.genres.map((g) => g.name).join(", ")}</span>
        </div>

        ${serie.origin_country.length > 0
          ? `<p class="detail-country">Pays : ${serie.origin_country.join(", ")}</p>`
          : ""}

        ${creator
          ? `<p class="detail-director">Créateur : <strong>${creator.name}</strong></p>`
          : ""}

        <h2 class="detail-section-title">Synopsis</h2>
        <p class="detail-overview">${serie.overview || "Aucun synopsis disponible."}</p>

        ${cast.length > 0
          ? `
          <h2 class="detail-section-title">Acteurs</h2>
          <div class="cast-grid">
            ${cast
              .map(
                (actor) => `
              <div class="cast-card">
                <img src="${getPosterUrl(actor.profile_path, "w185")}" alt="${actor.name}" loading="lazy" />
                <p class="cast-name">${actor.name}</p>
                <p class="cast-role">${actor.character}</p>
              </div>
            `
              )
              .join("")}
          </div>`
          : ""}
      </div>
    </div>
  `;

  const favBtn = document.getElementById("fav-btn") as HTMLButtonElement | null;
  if (favBtn) {
    favBtn.addEventListener("click", () => {
      const item: FavoriteItem = {
        id: serie.id,
        type: "tv",
        title: serie.name,
        poster_path: serie.poster_path,
        vote_average: serie.vote_average,
        release_date: serie.first_air_date,
      };
      const added = toggleFavorite(item);
      favBtn.textContent = added ? "♥ Dans mes favoris" : "♡ Ajouter aux favoris";
      favBtn.classList.toggle("favorited", added);
    });
  }

  const commentsContainer = document.getElementById("comments-container");
  if (commentsContainer) {
    renderComments(commentsContainer, serie.id, "tv", reviews);
  }
}

// Fills the "similar movies" grid with up to 6 movie cards.
function renderSimilarMovies(container: HTMLElement, movies: import("../types/tmdb").Movie[]): void {
  container.innerHTML = "";
  movies.slice(0, 6).forEach((m) => container.appendChild(createMovieCard(m)));
}

// Fills the "similar series" grid with up to 6 series cards.
function renderSimilarSeries(container: HTMLElement, series: import("../types/tmdb").Serie[]): void {
  container.innerHTML = "";
  series.slice(0, 6).forEach((s) => container.appendChild(createSerieCard(s)));
}

// Main function: reads the URL, fetches all data in parallel, and renders the page.
// All four requests (details, credits, reviews, similar) are sent at the same time.
async function init(): Promise<void> {
  initHeader();

  const id = getMediaIdFromUrl();
  const type = getMediaTypeFromUrl();

  const detail = document.getElementById("detail-content");

  if (!id || !type) {
    if (detail) detail.innerHTML = `<p class="error-msg">Paramètres manquants.</p>`;
    return;
  }

  if (detail) detail.innerHTML = `<p class="loading">Chargement…</p>`;

  try {
    if (type === "movie") {
      const [movieData, credits, reviews, similar] = await Promise.all([
        getMovieDetails(id),
        getMovieCredits(id),
        getMovieReviews(id),
        getSimilarMovies(id),
      ]);
      renderMovieDetail(movieData, credits, reviews.results);

      const similarContainer = document.getElementById("similar-grid");
      if (similarContainer) renderSimilarMovies(similarContainer, similar.results);
    } else {
      const [serieData, credits, reviews, similar] = await Promise.all([
        getSerieDetails(id),
        getSerieCredits(id),
        getSerieReviews(id),
        getSimilarSeries(id),
      ]);
      renderSerieDetail(serieData, credits, reviews.results);

      const similarContainer = document.getElementById("similar-grid");
      if (similarContainer) renderSimilarSeries(similarContainer, similar.results);
    }
  } catch (err) {
    console.error("Erreur chargement détail:", err);
    if (detail) detail.innerHTML = `<p class="error-msg">Impossible de charger les détails.</p>`;
  }
}

init();
