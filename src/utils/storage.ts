import type { FavoriteItem, LocalComment, MediaType } from "../types/tmdb";

const FAVORITES_KEY = "cinetech_favorites";
const COMMENTS_KEY = "cinetech_comments";

// --- FAVORITES ---

export function getFavorites(): FavoriteItem[] {
  const raw = localStorage.getItem(FAVORITES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as FavoriteItem[];
  } catch {
    return [];
  }
}

export function isFavorite(id: number, type: MediaType): boolean {
  return getFavorites().some((f) => f.id === id && f.type === type);
}

export function addFavorite(item: FavoriteItem): void {
  const favorites = getFavorites();
  if (!isFavorite(item.id, item.type)) {
    favorites.push(item);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }
}

export function removeFavorite(id: number, type: MediaType): void {
  const favorites = getFavorites().filter((f) => !(f.id === id && f.type === type));
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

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

export function getAllComments(): LocalComment[] {
  const raw = localStorage.getItem(COMMENTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as LocalComment[];
  } catch {
    return [];
  }
}

export function getCommentsForMedia(mediaId: number, mediaType: MediaType): LocalComment[] {
  return getAllComments().filter(
    (c) => c.mediaId === mediaId && c.mediaType === mediaType
  );
}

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

export function deleteComment(id: string): void {
  const all = getAllComments().filter((c) => c.id !== id && c.parentId !== id);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(all));
}
