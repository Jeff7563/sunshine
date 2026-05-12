import api from '../../../services/api';

/**
 * Standard API Response structure (Aligned with main branch pattern)
 */
export interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

/**
 * Check if we should use mock data based on Environment Variables
 */
export const USE_MOCK_DATA = (import.meta as any).env.VITE_USE_MOCK_DATA === 'true';

/**
 * Helper to simulate network latency
 */
export const mockDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Helper to wrap raw data into the standard ApiResponse format
 */
export const wrapInApiResponse = <T>(data: T): ApiResponse<T> => ({
  status: 'success',
  data,
  message: null
});

export default api;
