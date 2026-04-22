// This file contains helper functions for reading URL parameters and building links.
// It avoids repeating URL logic across the different page files.

import type { MediaType } from "../types/tmdb";

// Reads a single query parameter from the current URL.
// For example, if the URL is "movies.html?page=3", getQueryParam("page") returns "3".
export function getQueryParam(key: string): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
}

// Reads the "id" parameter from the URL and converts it to a number.
// Returns null if the parameter is missing or not a valid number.
export function getMediaIdFromUrl(): number | null {
  const raw = getQueryParam("id");
  if (!raw) return null;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) ? null : parsed;
}

// Reads the "type" parameter from the URL.
// Returns "movie" or "tv", or null if the value is not one of these two.
export function getMediaTypeFromUrl(): MediaType | null {
  const raw = getQueryParam("type");
  if (raw === "movie" || raw === "tv") return raw;
  return null;
}

// Builds the URL for the detail page of a movie or series.
// Example: buildDetailUrl(550, "movie") => "detail.html?id=550&type=movie"
export function buildDetailUrl(id: number, type: MediaType): string {
  return `detail.html?id=${id}&type=${type}`;
}

// Builds the URL for a specific page of the movies list.
// Example: buildMoviesUrl(2) => "movies.html?page=2"
export function buildMoviesUrl(page = 1): string {
  return `movies.html?page=${page}`;
}

// Builds the URL for a specific page of the series list.
export function buildSeriesUrl(page = 1): string {
  return `series.html?page=${page}`;
}

// Reads the "page" parameter from the URL and returns it as a number.
// Returns 1 if the parameter is missing or not valid.
export function getCurrentPage(): number {
  const raw = getQueryParam("page");
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

// Sends the user to a new page.
export function navigateTo(url: string): void {
  window.location.href = url;
}
