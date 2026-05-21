import api from '@/regionAPI/http';
/**
 * Standard API Response structure (Aligned with main branch pattern)
 */
export interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

/**
 * Check if we should use ui data based on Environment Variables
 */
export const USE_UI_DATA = (import.meta as any).env.VITE_USE_UI_DATA === 'true';

/**
 * Helper to simulate network latency
 */
export const uiDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Helper to wrap raw data into the standard ApiResponse format
 */
export const wrapInApiResponse = <T>(data: T): ApiResponse<T> => ({
  status: 'success',
  data,
  message: null
});

export default api;

