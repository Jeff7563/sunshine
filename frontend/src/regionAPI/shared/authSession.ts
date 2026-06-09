export const getStoredToken = (): string | null => {
  // Token persistence has been removed for security.
  // Always return null so refresh/F5 cannot restore auth from localStorage.
  return null;
};

export const clearAuthSession = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.removeItem('uiukh_auth_token');
  window.sessionStorage.removeItem('currentAccount');
  window.sessionStorage.removeItem('userMenus');
  window.localStorage.removeItem('uiukh_auth_token');
  window.localStorage.removeItem('currentAccount');
  window.localStorage.removeItem('userMenus');
  window.dispatchEvent(new Event('auth:clear'));
};
