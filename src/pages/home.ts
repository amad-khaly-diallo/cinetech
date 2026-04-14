import { initHeader } from "../components/header";
import { createMovieCard, createSerieCard } from "../components/mediaCard";
import { getTopRatedMovies, getTopRatedSeries, getBackdropUrl } from "../services/api";
import type { Movie, Serie } from "../types/tmdb";
import { buildDetailUrl } from "../utils/router";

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
