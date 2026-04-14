import type {
  ApiResponse,
  Movie,
  MovieDetail,
  Serie,
  SerieDetail,
  Credits,
  Review,
  SearchResult,
} from "../types/tmdb";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string;
const BASE_URL = "https://api.themoviedb.org/3";
export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function getPosterUrl(path: string | null, size = "w500"): string {
  if (!path) return "/placeholder.jpg";
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function getBackdropUrl(path: string | null, size = "w1280"): string {
  if (!path) return "/placeholder-backdrop.jpg";
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

async function fetchTMDB<T>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "fr-FR");

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

// --- MOVIES ---

export async function getTopRatedMovies(page = 1): Promise<ApiResponse<Movie>> {
  return fetchTMDB<ApiResponse<Movie>>("/movie/top_rated", { page });
}

export async function getPopularMovies(page = 1): Promise<ApiResponse<Movie>> {
  return fetchTMDB<ApiResponse<Movie>>("/movie/popular", { page });
}

export async function getMovieDetails(id: number): Promise<MovieDetail> {
  return fetchTMDB<MovieDetail>(`/movie/${id}`);
}

export async function getMovieCredits(id: number): Promise<Credits> {
  return fetchTMDB<Credits>(`/movie/${id}/credits`);
}

export async function getMovieReviews(id: number, page = 1): Promise<ApiResponse<Review>> {
  return fetchTMDB<ApiResponse<Review>>(`/movie/${id}/reviews`, { page, language: "en-US" });
}

export async function getSimilarMovies(id: number, page = 1): Promise<ApiResponse<Movie>> {
  return fetchTMDB<ApiResponse<Movie>>(`/movie/${id}/similar`, { page });
}

// --- SERIES ---

export async function getTopRatedSeries(page = 1): Promise<ApiResponse<Serie>> {
  return fetchTMDB<ApiResponse<Serie>>("/tv/top_rated", { page });
}

export async function getPopularSeries(page = 1): Promise<ApiResponse<Serie>> {
  return fetchTMDB<ApiResponse<Serie>>("/tv/popular", { page });
}

export async function getSerieDetails(id: number): Promise<SerieDetail> {
  return fetchTMDB<SerieDetail>(`/tv/${id}`);
}

export async function getSerieCredits(id: number): Promise<Credits> {
  return fetchTMDB<Credits>(`/tv/${id}/credits`);
}

export async function getSerieReviews(id: number, page = 1): Promise<ApiResponse<Review>> {
  return fetchTMDB<ApiResponse<Review>>(`/tv/${id}/reviews`, { page, language: "en-US" });
}

export async function getSimilarSeries(id: number, page = 1): Promise<ApiResponse<Serie>> {
  return fetchTMDB<ApiResponse<Serie>>(`/tv/${id}/similar`, { page });
}

// --- SEARCH ---

export async function searchMulti(
  query: string,
  page = 1
): Promise<ApiResponse<SearchResult>> {
  return fetchTMDB<ApiResponse<SearchResult>>("/search/multi", { query, page });
}
