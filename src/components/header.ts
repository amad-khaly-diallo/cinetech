// This component builds the site header and injects it into the page.
// The header includes the navigation links, the search bar, and the mobile menu.

import { searchMulti, getPosterUrl } from "../services/api";
import type { SearchResult } from "../types/tmdb";
import { buildDetailUrl } from "../utils/router";

// Wraps a function so it only runs after the user stops typing for `delay` milliseconds.
// This avoids sending too many API requests while the user is still typing.
function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Builds the full header HTML and adds it to the element with id="site-header".
// It also starts the search and the burger menu after building the HTML.
export function initHeader(): void {
  const headerEl = document.getElementById("site-header");
  if (!headerEl) return;

  // Get the current page filename to highlight the correct nav link.
  const currentPath = window.location.pathname.split("/").pop() ?? "index.html";

  headerEl.innerHTML = `
    <div class="header-top">
      <div class="header-social">
        <a href="#" aria-label="Facebook">f</a>
        <a href="#" aria-label="Instagram">in</a>
        <a href="#" aria-label="Twitter">X</a>
      </div>
      <div class="header-search-wrapper">
        <input
          type="text"
          id="search-input"
          class="header-search-input"
          placeholder="Rechercher un film ou une série..."
          autocomplete="off"
        />
        <ul id="search-suggestions" class="search-suggestions" role="listbox" aria-label="Suggestions"></ul>
      </div>
      <div class="header-auth">
        <a href="favorites.html" class="btn-outline">Mes favoris</a>
      </div>
    </div>
    <nav class="header-nav">
      <a href="index.html" class="site-logo">Cinetech</a>
      <ul class="nav-links">
        <li><a href="index.html" class="${currentPath === "index.html" ? "active" : ""}">Accueil</a></li>
        <li><a href="movies.html" class="${currentPath === "movies.html" ? "active" : ""}">Films</a></li>
        <li><a href="series.html" class="${currentPath === "series.html" ? "active" : ""}">Séries</a></li>
      </ul>
      <button class="burger-btn" id="burger-btn" aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
    </nav>
    <div class="mobile-menu" id="mobile-menu">
      <ul>
        <li><a href="index.html">Accueil</a></li>
        <li><a href="movies.html">Films</a></li>
        <li><a href="series.html">Séries</a></li>
        <li><a href="favorites.html">Mes favoris</a></li>
      </ul>
    </div>
  `;

  initSearch();
  initBurgerMenu();
}

// Toggles the mobile menu open/closed when the burger button is clicked.
function initBurgerMenu(): void {
  const btn = document.getElementById("burger-btn");
  const menu = document.getElementById("mobile-menu");
  if (!btn || !menu) return;

  btn.addEventListener("click", () => {
    menu.classList.toggle("open");
    btn.classList.toggle("open");
  });
}

// Sets up the search input with live suggestions.
// - Waits 350ms after the user stops typing before sending a request.
// - Pressing Escape clears the suggestions.
// - Pressing Enter goes to the movies search results page.
// - Clicking outside the search box hides the suggestions.
function initSearch(): void {
  const input = document.getElementById("search-input") as HTMLInputElement | null;
  const suggestions = document.getElementById("search-suggestions");
  if (!input || !suggestions) return;

  const handleSearch = debounce(async (query: string) => {
    // Do not search if the user has typed fewer than 2 characters.
    if (query.trim().length < 2) {
      suggestions.innerHTML = "";
      suggestions.classList.remove("visible");
      return;
    }

    try {
      const data = await searchMulti(query);
      // Show only the first 8 results.
      renderSuggestions(data.results.slice(0, 8), suggestions);
    } catch {
      suggestions.innerHTML = "";
      suggestions.classList.remove("visible");
    }
  }, 350);

  input.addEventListener("input", () => handleSearch(input.value));

  input.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      suggestions.innerHTML = "";
      suggestions.classList.remove("visible");
    }
    if (e.key === "Enter" && input.value.trim()) {
      window.location.href = `movies.html?search=${encodeURIComponent(input.value.trim())}`;
    }
  });

  // Hide suggestions when the user clicks anywhere else on the page.
  document.addEventListener("click", (e: MouseEvent) => {
    if (!input.contains(e.target as Node) && !suggestions.contains(e.target as Node)) {
      suggestions.innerHTML = "";
      suggestions.classList.remove("visible");
    }
  });
}

// Builds the list of suggestion items and shows them below the search input.
// Only movies and series are shown (people results are filtered out).
function renderSuggestions(results: SearchResult[], container: HTMLElement): void {
  if (results.length === 0) {
    container.innerHTML = `<li class="suggestion-empty">Aucun résultat</li>`;
    container.classList.add("visible");
    return;
  }

  container.innerHTML = results
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .map((r) => {
      const title = r.media_type === "movie" ? r.title : r.name;
      const date =
        r.media_type === "movie"
          ? r.release_date?.slice(0, 4)
          : r.first_air_date?.slice(0, 4);
      const poster = getPosterUrl(r.poster_path, "w92");
      const url = buildDetailUrl(r.id, r.media_type as "movie" | "tv");
      const label = r.media_type === "movie" ? "Film" : "Série";

      return `
        <li role="option">
          <a href="${url}" class="suggestion-item">
            <img src="${poster}" alt="${title ?? ""}" loading="lazy" />
            <div class="suggestion-info">
              <span class="suggestion-title">${title ?? "Sans titre"}</span>
              <span class="suggestion-meta">${label}${date ? ` · ${date}` : ""}</span>
            </div>
          </a>
        </li>
      `;
    })
    .join("");

  container.classList.add("visible");
}
