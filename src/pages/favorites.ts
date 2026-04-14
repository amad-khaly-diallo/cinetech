import { initHeader } from "../components/header";
import { createFavoriteCard } from "../components/mediaCard";
import { getFavorites } from "../utils/storage";

function renderFavorites(): void {
  const grid = document.getElementById("favorites-grid");
  const emptyMsg = document.getElementById("favorites-empty");
  if (!grid) return;

  const favorites = getFavorites();
  grid.innerHTML = "";

  if (favorites.length === 0) {
    if (emptyMsg) emptyMsg.style.display = "block";
    return;
  }

  if (emptyMsg) emptyMsg.style.display = "none";

  const movies = favorites.filter((f) => f.type === "movie");
  const series = favorites.filter((f) => f.type === "tv");

  if (movies.length > 0) {
    const section = document.createElement("section");
    section.innerHTML = `<h2 class="section-title">Films favoris <span class="count">${movies.length}</span></h2>`;
    const movieGrid = document.createElement("div");
    movieGrid.className = "media-grid";
    movies.forEach((item) => {
      movieGrid.appendChild(createFavoriteCard(item, renderFavorites));
    });
    section.appendChild(movieGrid);
    grid.appendChild(section);
  }

  if (series.length > 0) {
    const section = document.createElement("section");
    section.innerHTML = `<h2 class="section-title">Séries favorites <span class="count">${series.length}</span></h2>`;
    const serieGrid = document.createElement("div");
    serieGrid.className = "media-grid";
    series.forEach((item) => {
      serieGrid.appendChild(createFavoriteCard(item, renderFavorites));
    });
    section.appendChild(serieGrid);
    grid.appendChild(section);
  }
}

function init(): void {
  initHeader();
  renderFavorites();
}

init();
