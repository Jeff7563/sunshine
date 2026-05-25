export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem('token');
};

export const clearAuthSession = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem('uiukh_auth_token');
  window.localStorage.removeItem('currentAccount');
  window.localStorage.removeItem('userMenus');
  window.dispatchEvent(new Event('auth:clear'));
};
