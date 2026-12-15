import { useSyncExternalStore } from 'react';

import { useAuthStore } from '@/store/authStore';

const STORAGE_PREFIX = 'favoritePostIds:';
const EMPTY: number[] = [];

const cache = new Map<string, number[]>();

const listeners = new Set<() => void>();

const storageKey = (userId: string) => `${STORAGE_PREFIX}${userId}`;

const readFavorites = (userId: string): number[] => {
  try {
    const stored = localStorage.getItem(storageKey(userId));

    if (!stored) return EMPTY;

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return EMPTY;

    return parsed.filter((id): id is number => typeof id === 'number' && Number.isInteger(id));
  } catch {
    return EMPTY;
  }
};

const getFavorites = (userId: string): number[] => {
  if (!userId) return EMPTY;

  let favorites = cache.get(userId);

  if (!favorites) {
    favorites = readFavorites(userId);
    cache.set(userId, favorites);
  }

  return favorites;
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (!event.key?.startsWith(STORAGE_PREFIX)) return;

    cache.delete(event.key.slice(STORAGE_PREFIX.length));
    listeners.forEach((listener) => listener());
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const toggleFavorite = (userId: string, postId: number) => {
  if (!userId) return;

  const current = getFavorites(userId);
  const next = current.includes(postId)
    ? current.filter((id) => id !== postId)
    : [...current, postId];

  cache.set(userId, next);

  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(next));
  } catch (error) {
    console.error('찜 목록 저장 실패:', error);
  }

  listeners.forEach((listener) => listener());
};

export function useFavorites() {
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const favorites = useSyncExternalStore(
    subscribe,
    () => getFavorites(userId),
    () => EMPTY,
  );

  return {
    favorites,
    isFavorite: (postId: number) => favorites.includes(postId),
    toggleFavorite: (postId: number) => toggleFavorite(userId, postId),
  };
}
