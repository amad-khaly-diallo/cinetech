import type { MediaType } from "../types/tmdb";

export function getQueryParam(key: string): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
}

export function getMediaIdFromUrl(): number | null {
  const raw = getQueryParam("id");
  if (!raw) return null;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) ? null : parsed;
}

export function getMediaTypeFromUrl(): MediaType | null {
  const raw = getQueryParam("type");
  if (raw === "movie" || raw === "tv") return raw;
  return null;
}

export function buildDetailUrl(id: number, type: MediaType): string {
  return `detail.html?id=${id}&type=${type}`;
}

export function buildMoviesUrl(page = 1): string {
  return `movies.html?page=${page}`;
}

export function buildSeriesUrl(page = 1): string {
  return `series.html?page=${page}`;
}

export function getCurrentPage(): number {
  const raw = getQueryParam("page");
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

export function navigateTo(url: string): void {
  window.location.href = url;
}
