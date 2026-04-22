// This is the entry point for the series page (series.html).
// It works the same way as movies.ts, but for TV series.
// The page URL controls which mode is active:
//   - series.html?page=2       → top-rated mode, page 2
//   - series.html?search=breaking bad → search mode

import { initHeader } from "../components/header";
import { createSerieCard } from "../components/mediaCard";
import { renderPagination } from "../components/pagination";
import { getTopRatedSeries, searchMulti } from "../services/api";
import { getQueryParam, getCurrentPage, buildSeriesUrl } from "../utils/router";

async function init(): Promise<void> {
  initHeader();

  const page = getCurrentPage();
  const searchQuery = getQueryParam("search");

  const titleEl = document.getElementById("page-title");
  const grid = document.getElementById("series-grid");
  const paginationTop = document.getElementById("pagination-top");
  const paginationBottom = document.getElementById("pagination-bottom");

  if (!grid) return;

  // Update the page title to show the search query if there is one.
  if (titleEl) {
    titleEl.textContent = searchQuery
      ? `Résultats pour "${searchQuery}"`
      : "Séries";
  }

  try {
    grid.innerHTML = `<p class="loading">Chargement…</p>`;

    let totalPages: number;

    if (searchQuery) {
      // Search mode: use the multi-search endpoint and keep only TV results.
      const data = await searchMulti(searchQuery, page);
      const series = data.results.filter((r) => r.media_type === "tv");
      // TMDB limits pagination to 500 pages maximum.
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      if (series.length === 0) {
        grid.innerHTML = `<p class="empty-msg">Aucune série trouvée pour "${searchQuery}".</p>`;
        return;
      }

      // The search endpoint returns SearchResult objects, not Serie objects.
      // We convert them here so createSerieCard() can accept them.
      series.forEach((r) => {
        const serie = {
          id: r.id,
          name: r.name ?? "Sans titre",
          original_name: r.name ?? "",
          overview: r.overview ?? "",
          poster_path: r.poster_path,
          backdrop_path: null,
          first_air_date: r.first_air_date ?? "",
          vote_average: r.vote_average ?? 0,
          vote_count: 0,
          genre_ids: [],
          original_language: "",
          popularity: 0,
          origin_country: [],
        };
        grid.appendChild(createSerieCard(serie));
      });
    } else {
      // Top-rated mode: fetch the standard top-rated list.
      const data = await getTopRatedSeries(page);
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      data.results.forEach((serie) => {
        grid.appendChild(createSerieCard(serie));
      });
    }

    // Render the same pagination options at the top and bottom of the grid.
    const paginationOptions = {
      currentPage: page,
      totalPages,
      onPageChange: (newPage: number) => {
        const url = searchQuery
          ? `series.html?search=${encodeURIComponent(searchQuery)}&page=${newPage}`
          : buildSeriesUrl(newPage);
        window.location.href = url;
      },
    };

    if (paginationTop) renderPagination(paginationTop, paginationOptions);
    if (paginationBottom) renderPagination(paginationBottom, paginationOptions);
  } catch (err) {
    console.error("Erreur chargement séries:", err);
    grid.innerHTML = `<p class="error-msg">Impossible de charger les séries.</p>`;
  }
}

init();
