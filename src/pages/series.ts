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

  if (titleEl) {
    titleEl.textContent = searchQuery
      ? `Résultats pour "${searchQuery}"`
      : "Séries";
  }

  try {
    grid.innerHTML = `<p class="loading">Chargement…</p>`;

    let totalPages: number;

    if (searchQuery) {
      const data = await searchMulti(searchQuery, page);
      const series = data.results.filter((r) => r.media_type === "tv");
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      if (series.length === 0) {
        grid.innerHTML = `<p class="empty-msg">Aucune série trouvée pour "${searchQuery}".</p>`;
        return;
      }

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
      const data = await getTopRatedSeries(page);
      totalPages = Math.min(data.total_pages, 500);

      grid.innerHTML = "";
      data.results.forEach((serie) => {
        grid.appendChild(createSerieCard(serie));
      });
    }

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
