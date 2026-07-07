import { useCallback, useEffect, useState } from 'react';

export type RememberPreferenceState = {
  enabled: boolean;
  setEnabled: (next: boolean) => void;
};

type UseLocalStorageStateOptions = {
  enabled?: boolean;
};

const cloneValue = <T,>(value: T): T => {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }

  return JSON.parse(JSON.stringify(value)) as T;
};

/**
 * Small localStorage-backed state helper for stock pages.
 * Keeps user filter/column preferences across reloads.
 */
export function useRememberPreference(preferenceKey: string, defaultEnabled = true): RememberPreferenceState {
  const [enabled, setEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return defaultEnabled;
    }

    try {
      const raw = window.localStorage.getItem(preferenceKey);
      if (raw === null) {
        return defaultEnabled;
      }

      return JSON.parse(raw) as boolean;
    } catch {
      return defaultEnabled;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(preferenceKey, JSON.stringify(enabled));
    } catch {
      // Ignore storage errors and keep the current in-memory setting.
    }
  }, [enabled, preferenceKey]);

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
  }, []);

  return { enabled, setEnabled };
}

export function useLocalStorageState<T>(
  storageKey: string,
  initialState: T,
  { enabled = true }: UseLocalStorageStateOptions = {},
) {
  const getInitialValue = useCallback(() => cloneValue(initialState), [initialState]);

  const [state, setState] = useState<T>(() => {
    const fallback = getInitialValue();

    if (!enabled || typeof window === 'undefined') {
      return fallback;
    }

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        return fallback;
      }

      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (!enabled) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors when persistence is disabled.
      }
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota/private mode errors and continue with in-memory state.
    }
  }, [enabled, storageKey, state]);

  const resetState = useCallback(() => {
    const next = getInitialValue();
    setState(next);

    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors on reset.
    }
  }, [getInitialValue, storageKey]);

  return [state, setState, resetState] as const;
}
