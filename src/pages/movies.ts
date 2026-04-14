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

  if (titleEl) {
    titleEl.textContent = searchQuery
      ? `Résultats pour "${searchQuery}"`
      : "Films";
  }

  try {
    grid.innerHTML = `<p class="loading">Chargement…</p>`;

    let totalPages = 1;

    if (searchQuery) {
      const data = await searchMulti(searchQuery, page);
      const movies = data.results.filter((r) => r.media_type === "movie");
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      if (movies.length === 0) {
        grid.innerHTML = `<p class="empty-msg">Aucun film trouvé pour "${searchQuery}".</p>`;
        return;
      }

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
      const data = await getTopRatedMovies(page);
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      data.results.forEach((movie) => {
        grid.appendChild(createMovieCard(movie));
      });
    }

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
