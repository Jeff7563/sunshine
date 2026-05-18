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
  const token = getStoredValue<string>('token');
  return typeof token === 'string' && token.trim() !== '' ? token : null;
};

export const clearStoredAuth = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem('token');
  window.localStorage.removeItem('currentAccount');
  window.localStorage.removeItem('userMenus');
};