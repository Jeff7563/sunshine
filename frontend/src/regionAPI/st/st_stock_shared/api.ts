import api from '@/regionAPI/http';

export interface StStockApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

export const USE_UI_DATA = (import.meta as any).env.VITE_USE_UI_DATA === 'true';

export const uiDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const wrapInApiResponse = <T>(data: T): StStockApiResponse<T> => ({
  status: 'success',
  data,
  message: null,
});

export default api;
