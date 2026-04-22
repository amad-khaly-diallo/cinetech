// This file manages everything stored in the browser's localStorage.
// It handles two separate lists: favorites and local comments.

import type { FavoriteItem, LocalComment, MediaType } from "../types/tmdb";

// Keys used to store data in localStorage.
const FAVORITES_KEY = "cinetech_favorites";
const COMMENTS_KEY = "cinetech_comments";

// --- FAVORITES ---

// Returns all saved favorites from localStorage.
// If the data is missing or broken, returns an empty array.
export function getFavorites(): FavoriteItem[] {
  const raw = localStorage.getItem(FAVORITES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as FavoriteItem[];
  } catch {
    return [];
  }
}

// Returns true if a movie or series is already in the favorites list.
export function isFavorite(id: number, type: MediaType): boolean {
  return getFavorites().some((f) => f.id === id && f.type === type);
}

// Adds a movie or series to the favorites list.
// Does nothing if the item is already saved.
export function addFavorite(item: FavoriteItem): void {
  const favorites = getFavorites();
  if (!isFavorite(item.id, item.type)) {
    favorites.push(item);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }
}

// Removes a movie or series from the favorites list.
export function removeFavorite(id: number, type: MediaType): void {
  const favorites = getFavorites().filter((f) => !(f.id === id && f.type === type));
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

// Adds the item if it is not a favorite, or removes it if it already is.
// Returns true if the item was added, false if it was removed.
export function toggleFavorite(item: FavoriteItem): boolean {
  if (isFavorite(item.id, item.type)) {
    removeFavorite(item.id, item.type);
    return false;
  } else {
    addFavorite(item);
    return true;
  }
}

// --- COMMENTS ---

// Returns all local comments from localStorage.
// If the data is missing or broken, returns an empty array.
export function getAllComments(): LocalComment[] {
  const raw = localStorage.getItem(COMMENTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as LocalComment[];
  } catch {
    return [];
  }
}

// Returns only the comments that belong to a specific movie or series.
export function getCommentsForMedia(mediaId: number, mediaType: MediaType): LocalComment[] {
  return getAllComments().filter(
    (c) => c.mediaId === mediaId && c.mediaType === mediaType
  );
}

// Creates a new comment and saves it to localStorage.
// The id and created_at fields are generated automatically.
export function addComment(comment: Omit<LocalComment, "id" | "created_at">): LocalComment {
  const all = getAllComments();
  const newComment: LocalComment = {
    ...comment,
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    created_at: new Date().toISOString(),
  };
  all.push(newComment);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(all));
  return newComment;
}

// Deletes a comment and all of its replies from localStorage.
export function deleteComment(id: string): void {
  const all = getAllComments().filter((c) => c.id !== id && c.parentId !== id);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(all));
}
