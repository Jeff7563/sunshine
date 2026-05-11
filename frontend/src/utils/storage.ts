const PRIMARY_TOKEN_KEY = 'uiukhtoken';
const LEGACY_TOKEN_KEY = 'token';

const normalizeToken = (raw: string | null | undefined): string | null => {
  if (!raw) {
    return null;
  }

  let value = String(raw).trim();

  if (value.toLowerCase().startsWith('bearer ')) {
    value = value.slice(7).trim();
  }

  // Handle accidentally wrapped quotes from copy/paste or double encoding.
  while (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1).trim();
  }

  return value.length > 0 ? value : null;
};

export const getStoredValue = <T>(key: string): T | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const item = window.localStorage.getItem(key);
  if (!item) {
    return null;
  }

  try {
    return JSON.parse(item) as T;
  } catch {
    return item as T;
  }
};

export const getStoredToken = (): string | null => {
  const primary = getStoredValue<string>(PRIMARY_TOKEN_KEY);
  const normalizedPrimary = normalizeToken(primary);
  if (normalizedPrimary) {
    return normalizedPrimary;
  }

  const legacy = getStoredValue<string>(LEGACY_TOKEN_KEY);
  return normalizeToken(legacy);
};

export const setStoredToken = (token: string | null): void => {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized = normalizeToken(token);
  if (!normalized) {
    window.localStorage.removeItem(PRIMARY_TOKEN_KEY);
    window.localStorage.removeItem(LEGACY_TOKEN_KEY);
    return;
  }

  // Store as raw compact JWT string so external JWT tools can use directly.
  window.localStorage.setItem(PRIMARY_TOKEN_KEY, normalized);
  window.localStorage.setItem(LEGACY_TOKEN_KEY, normalized);
};

export const clearStoredAuth = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(PRIMARY_TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_TOKEN_KEY);
  window.localStorage.removeItem('currentAccount');
  window.localStorage.removeItem('currentUser');
  window.localStorage.removeItem('userMenus');
};