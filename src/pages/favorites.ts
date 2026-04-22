// This is the entry point for the favorites page (favorites.html).
// It reads the user's saved favorites from localStorage and displays them
// in two separate sections: one for movies and one for TV series.

import { initHeader } from "../components/header";
import { createFavoriteCard } from "../components/mediaCard";
import { getFavorites } from "../utils/storage";

// Reads all favorites and renders them into the page.
// This function is also called again after the user removes a favorite,
// so the page always shows the current state.
function renderFavorites(): void {
  const grid = document.getElementById("favorites-grid");
  const emptyMsg = document.getElementById("favorites-empty");
  if (!grid) return;

  const favorites = getFavorites();
  grid.innerHTML = "";

  // If the list is empty, show the empty state message and stop.
  if (favorites.length === 0) {
    if (emptyMsg) emptyMsg.style.display = "block";
    return;
  }

  if (emptyMsg) emptyMsg.style.display = "none";

  const movies = favorites.filter((f) => f.type === "movie");
  const series = favorites.filter((f) => f.type === "tv");

  // Render the movies section if there are any saved movies.
  if (movies.length > 0) {
    const section = document.createElement("section");
    section.innerHTML = `<h2 class="section-title">Films favoris <span class="count">${movies.length}</span></h2>`;
    const movieGrid = document.createElement("div");
    movieGrid.className = "media-grid";
    movies.forEach((item) => {
      // Pass renderFavorites as a callback so the page re-renders after removal.
      movieGrid.appendChild(createFavoriteCard(item, renderFavorites));
    });
    section.appendChild(movieGrid);
    grid.appendChild(section);
  }

  // Render the series section if there are any saved series.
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
