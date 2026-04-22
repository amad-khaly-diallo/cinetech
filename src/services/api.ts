// This file handles all communication with the TMDB (The Movie Database) API.
// Every function here sends a request to the API and returns the data.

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

// API key is stored in the .env file as VITE_TMDB_API_KEY.
const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string;
const BASE_URL = "https://api.themoviedb.org/3";

// Base URL for all movie/series images from TMDB.
export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

// Returns the full URL of a poster image.
// If there is no image, it returns a local placeholder.
export function getPosterUrl(path: string | null, size = "w500"): string {
  if (!path) return "/placeholder.jpg";
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

// Returns the full URL of a backdrop (wide background) image.
// If there is no image, it returns a local placeholder.
export function getBackdropUrl(path: string | null, size = "w1280"): string {
  if (!path) return "/placeholder-backdrop.jpg";
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

// A shared helper function that sends GET requests to the TMDB API.
// It always adds the API key and the French language to the request.
// All other functions in this file call this one.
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

// Returns a page of the top-rated movies from TMDB.
export async function getTopRatedMovies(page = 1): Promise<ApiResponse<Movie>> {
  return fetchTMDB<ApiResponse<Movie>>("/movie/top_rated", { page });
}

// Returns a page of the most popular movies from TMDB.
export async function getPopularMovies(page = 1): Promise<ApiResponse<Movie>> {
  return fetchTMDB<ApiResponse<Movie>>("/movie/popular", { page });
}

// Returns all the details for one specific movie (genres, runtime, etc.).
export async function getMovieDetails(id: number): Promise<MovieDetail> {
  return fetchTMDB<MovieDetail>(`/movie/${id}`);
}

// Returns the cast and crew for one specific movie.
export async function getMovieCredits(id: number): Promise<Credits> {
  return fetchTMDB<Credits>(`/movie/${id}/credits`);
}

// Returns the TMDB user reviews for one specific movie.
// Reviews are always fetched in English (en-US) because TMDB has more English reviews.
export async function getMovieReviews(id: number, page = 1): Promise<ApiResponse<Review>> {
  return fetchTMDB<ApiResponse<Review>>(`/movie/${id}/reviews`, { page, language: "en-US" });
}

// Returns a list of movies that are similar to the given movie.
export async function getSimilarMovies(id: number, page = 1): Promise<ApiResponse<Movie>> {
  return fetchTMDB<ApiResponse<Movie>>(`/movie/${id}/similar`, { page });
}

// --- SERIES ---

// Returns a page of the top-rated TV series from TMDB.
export async function getTopRatedSeries(page = 1): Promise<ApiResponse<Serie>> {
  return fetchTMDB<ApiResponse<Serie>>("/tv/top_rated", { page });
}

// Returns a page of the most popular TV series from TMDB.
export async function getPopularSeries(page = 1): Promise<ApiResponse<Serie>> {
  return fetchTMDB<ApiResponse<Serie>>("/tv/popular", { page });
}

// Returns all the details for one specific TV series.
export async function getSerieDetails(id: number): Promise<SerieDetail> {
  return fetchTMDB<SerieDetail>(`/tv/${id}`);
}

// Returns the cast and crew for one specific TV series.
export async function getSerieCredits(id: number): Promise<Credits> {
  return fetchTMDB<Credits>(`/tv/${id}/credits`);
}

// Returns the TMDB user reviews for one specific TV series.
export async function getSerieReviews(id: number, page = 1): Promise<ApiResponse<Review>> {
  return fetchTMDB<ApiResponse<Review>>(`/tv/${id}/reviews`, { page, language: "en-US" });
}

// Returns a list of TV series that are similar to the given series.
export async function getSimilarSeries(id: number, page = 1): Promise<ApiResponse<Serie>> {
  return fetchTMDB<ApiResponse<Serie>>(`/tv/${id}/similar`, { page });
}

// --- SEARCH ---

// Searches for movies, TV series, and people at the same time.
// Used by the search bar in the header.
export async function searchMulti(
  query: string,
  page = 1
): Promise<ApiResponse<SearchResult>> {
  return fetchTMDB<ApiResponse<SearchResult>>("/search/multi", { query, page });
}
