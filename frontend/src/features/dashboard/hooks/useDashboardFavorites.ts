import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { AccessibleMenuEntry } from './useDashboardAccess';

const MAX_FAVORITES = 8;

function storageKey(companyOsId?: number | null, userId?: number | null) {
  return `dashboard_favorites_${companyOsId ?? 0}_${userId ?? 0}`;
}

function loadFavorites(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : [];
  } catch {
    return [];
  }
}

function saveFavorites(key: string, paths: string[]) {
  localStorage.setItem(key, JSON.stringify(paths));
}

export function useDashboardFavorites(accessibleEntries: AccessibleMenuEntry[]) {
  const { account } = useAuth();
  const key = storageKey(account?.company_os_id, account?.acc_id);

  const [favoritePaths, setFavoritePaths] = useState<string[]>(() => loadFavorites(key));

  useEffect(() => {
    setFavoritePaths(loadFavorites(key));
  }, [key]);

  useEffect(() => {
    const valid = new Set(accessibleEntries.map((e) => e.path));
    setFavoritePaths((prev) => {
      const next = prev.filter((p) => valid.has(p));
      if (next.length !== prev.length) {
        saveFavorites(key, next);
      }
      return next;
    });
  }, [accessibleEntries, key]);

  const favoriteEntries = useMemo(() => {
    const byPath = new Map(accessibleEntries.map((e) => [e.path, e]));
    return favoritePaths
      .map((path) => byPath.get(path))
      .filter((e): e is AccessibleMenuEntry => Boolean(e));
  }, [favoritePaths, accessibleEntries]);

  const setFavorites = useCallback(
    (paths: string[]) => {
      const valid = new Set(accessibleEntries.map((e) => e.path));
      const next = paths.filter((p) => valid.has(p)).slice(0, MAX_FAVORITES);
      setFavoritePaths(next);
      saveFavorites(key, next);
    },
    [accessibleEntries, key],
  );

  return {
    favoriteEntries,
    favoritePaths,
    setFavorites,
    maxFavorites: MAX_FAVORITES,
  };
}
