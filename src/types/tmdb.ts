// This file defines all the TypeScript types used across the project.
// Each interface matches the data shape returned by the TMDB API.

// A generic response for any list of results from the API.
// T can be Movie, Serie, Review, etc.
export interface ApiResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

// A movie or series genre (e.g. Action, Comedy, Drama).
export interface Genre {
  id: number;
  name: string;
}

// A country where a movie or series was produced.
export interface ProductionCountry {
  iso_3166_1: string; // Country code, e.g. "US" or "FR"
  name: string;
}

// A company that produced the movie or series.
export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

// A movie as it appears in a list (search results, top rated, etc.).
export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
  popularity: number;
  adult: boolean;
  video: boolean;
}

// Full movie data, returned when you open the detail page.
// Has more fields than Movie (genres, runtime, budget, etc.).
export interface MovieDetail {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genres: Genre[];
  production_countries: ProductionCountry[];
  production_companies: ProductionCompany[];
  runtime: number | null; // Duration in minutes
  status: string;
  tagline: string;
  budget: number;
  revenue: number;
  original_language: string;
  popularity: number;
  homepage: string | null;
  imdb_id: string | null;
}

// A TV series as it appears in a list.
export interface Serie {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
  popularity: number;
  origin_country: string[];
}

// Full series data, returned on the detail page.
export interface SerieDetail {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string;
  vote_average: number;
  vote_count: number;
  genres: Genre[];
  origin_country: string[];
  production_countries: ProductionCountry[];
  number_of_seasons: number;
  number_of_episodes: number;
  status: string;
  tagline: string;
  networks: { id: number; name: string; logo_path: string | null }[];
  original_language: string;
  popularity: number;
  homepage: string | null;
  created_by: { id: number; name: string; profile_path: string | null }[];
}

// An actor who appears in the cast of a movie or series.
export interface CastMember {
  id: number;
  name: string;
  character: string; // The role the actor plays
  profile_path: string | null;
  order: number; // Position in the credits (0 = top billing)
  known_for_department: string;
}

// A person who worked behind the scenes (director, writer, etc.).
export interface CrewMember {
  id: number;
  name: string;
  job: string; // e.g. "Director", "Producer"
  department: string;
  profile_path: string | null;
}

// The full cast and crew of a movie or series.
export interface Credits {
  id: number;
  cast: CastMember[];
  crew: CrewMember[];
}

// Extra details about a review author (their rating, avatar, etc.).
export interface ReviewAuthorDetails {
  name: string;
  username: string;
  avatar_path: string | null;
  rating: number | null;
}

// A review written by a TMDB user (read-only, from the API).
export interface Review {
  id: string;
  author: string;
  author_details: ReviewAuthorDetails;
  content: string;
  created_at: string;
  updated_at: string;
  url: string;
}

// A single result from the multi-search endpoint.
// It can be a movie, a TV series, or a person.
export interface SearchResult {
  id: number;
  media_type: "movie" | "tv" | "person";
  title?: string;       // Used for movies
  name?: string;        // Used for series and people
  poster_path: string | null;
  profile_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  overview?: string;
}

// The two possible types of media in the app.
export type MediaType = "movie" | "tv";

// A movie or series saved by the user in their favorites list.
// Stored in localStorage under the key "cinetech_favorites".
export interface FavoriteItem {
  id: number;
  type: MediaType;
  title: string;
  poster_path: string | null;
  vote_average: number;
  release_date: string;
}

// A comment written by a user on a movie or series detail page.
// Stored in localStorage under the key "cinetech_comments".
// parentId is null for top-level comments, or the parent comment's id for replies.
export interface LocalComment {
  id: string;
  mediaId: number;
  mediaType: MediaType;
  author: string;
  content: string;
  created_at: string;
  parentId: string | null;
}
