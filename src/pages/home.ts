// This is the entry point for the homepage (index.html).
// It loads the top-rated movies and series, then renders the hero section and the two grids.

import { initHeader } from "../components/header";
import { createMovieCard, createSerieCard } from "../components/mediaCard";
import { getTopRatedMovies, getTopRatedSeries, getBackdropUrl } from "../services/api";
import type { Movie, Serie } from "../types/tmdb";
import { buildDetailUrl } from "../utils/router";

// Renders the large hero section at the top of the page.
// It picks a random movie from the first 5 results and shows its backdrop image.
async function renderHero(movies: Movie[]): Promise<void> {
  const hero = document.getElementById("hero");
  if (!hero || movies.length === 0) return;

  const featured = movies[Math.floor(Math.random() * Math.min(5, movies.length))];

  hero.style.backgroundImage = `url('${getBackdropUrl(featured.backdrop_path)}')`;
  hero.innerHTML = `
    <div class="hero__overlay">
      <div class="hero__content">
        <h1 class="hero__title">${featured.title}</h1>
        <p class="hero__overview">${featured.overview.slice(0, 200)}…</p>
        <a href="${buildDetailUrl(featured.id, "movie")}" class="btn-primary">Voir le film</a>
      </div>
    </div>
  `;
}

// Fills a grid container with up to 10 movie or series cards.
// Uses a generic type so it works for both movies and series.
function renderSection<T extends Movie | Serie>(
  containerId: string,
  items: T[],
  createCard: (item: T) => HTMLElement
): void {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";
  items.slice(0, 10).forEach((item) => {
    container.appendChild(createCard(item));
  });
}

// Main function: starts the header, fetches data in parallel, and renders the page.
// Both the movies and series requests are sent at the same time to load faster.
async function init(): Promise<void> {
  initHeader();

  try {
    const [moviesData, seriesData] = await Promise.all([
      getTopRatedMovies(1),
      getTopRatedSeries(1),
    ]);

    await renderHero(moviesData.results);
    renderSection("movies-grid", moviesData.results, createMovieCard);
    renderSection("series-grid", seriesData.results, createSerieCard);
  } catch (err) {
    console.error("Erreur chargement accueil:", err);
    const main = document.querySelector("main");
    if (main) {
      main.innerHTML = `<p class="error-msg">Impossible de charger les données. Vérifiez votre clé API.</p>`;
    }
  }
}

init();
