export const clearAuthSession = (): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem('uiukh_auth_token');
  window.localStorage.removeItem('currentAccount');
  window.localStorage.removeItem('userMenus');
  window.dispatchEvent(new Event('auth:clear'));
};
