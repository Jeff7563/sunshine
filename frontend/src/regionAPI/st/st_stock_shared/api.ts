import api from '@/middleware/http';

export interface StStockApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

export const wrapInApiResponse = <T>(data: T): StStockApiResponse<T> => ({
  status: 'success',
  data,
  message: null,
});

export default api;
