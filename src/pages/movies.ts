// This is the entry point for the movies page (movies.html).
// It shows either the top-rated movies or the results of a search query.
// The page URL controls which mode is active:
//   - movies.html?page=2       → top-rated mode, page 2
//   - movies.html?search=inception → search mode

import { initHeader } from "../components/header";
import { createMovieCard } from "../components/mediaCard";
import { renderPagination } from "../components/pagination";
import { getTopRatedMovies, searchMulti } from "../services/api";
import { getQueryParam, getCurrentPage, buildMoviesUrl } from "../utils/router";

async function init(): Promise<void> {
  initHeader();

  const page = getCurrentPage();
  const searchQuery = getQueryParam("search");

  const titleEl = document.getElementById("page-title");
  const grid = document.getElementById("movies-grid");
  const paginationTop = document.getElementById("pagination-top");
  const paginationBottom = document.getElementById("pagination-bottom");

  if (!grid) return;

  // Update the page title to show the search query if there is one.
  if (titleEl) {
    titleEl.textContent = searchQuery
      ? `Résultats pour "${searchQuery}"`
      : "Films";
  }

  try {
    grid.innerHTML = `<p class="loading">Chargement…</p>`;

    let totalPages = 1;

    if (searchQuery) {
      // Search mode: use the multi-search endpoint and keep only movie results.
      const data = await searchMulti(searchQuery, page);
      const movies = data.results.filter((r) => r.media_type === "movie");
      // TMDB limits pagination to 500 pages maximum.
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      if (movies.length === 0) {
        grid.innerHTML = `<p class="empty-msg">Aucun film trouvé pour "${searchQuery}".</p>`;
        return;
      }

      // The search endpoint returns SearchResult objects, not Movie objects.
      // We convert them here so createMovieCard() can accept them.
      movies.forEach((r) => {
        const movie = {
          id: r.id,
          title: r.title ?? "Sans titre",
          original_title: r.title ?? "",
          overview: r.overview ?? "",
          poster_path: r.poster_path,
          backdrop_path: null,
          release_date: r.release_date ?? "",
          vote_average: r.vote_average ?? 0,
          vote_count: 0,
          genre_ids: [],
          original_language: "",
          popularity: 0,
          adult: false,
          video: false,
        };
        grid.appendChild(createMovieCard(movie));
      });
    } else {
      // Top-rated mode: fetch the standard top-rated list.
      const data = await getTopRatedMovies(page);
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      data.results.forEach((movie) => {
        grid.appendChild(createMovieCard(movie));
      });
    }

    // Render the same pagination options at the top and bottom of the grid.
    const paginationOptions = {
      currentPage: page,
      totalPages,
      onPageChange: (newPage: number) => {
        const url = searchQuery
          ? `movies.html?search=${encodeURIComponent(searchQuery)}&page=${newPage}`
          : buildMoviesUrl(newPage);
        window.location.href = url;
      },
    };

    if (paginationTop) renderPagination(paginationTop, paginationOptions);
    if (paginationBottom) renderPagination(paginationBottom, paginationOptions);
  } catch (err) {
    console.error("Erreur chargement films:", err);
    grid.innerHTML = `<p class="error-msg">Impossible de charger les films.</p>`;
  }
}

init();
