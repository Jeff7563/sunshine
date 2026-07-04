import type { AxiosInstance } from 'axios';
import { logger } from '@/utils/audit/logger';
import { clearAuthSession } from '@/regionAPI/shared/authSession';
import { getHeaders } from '@/regionAPI/shared/config';
// import { redirectToOffline, redirectToStatusPage } from '@/regionAPI/shared/statusRedirect';

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return url.startsWith('/api/auth') || url.includes('/api/auth/');
};

export function attachHttpInterceptors(http: AxiosInstance): void {
  http.interceptors.request.use(
    (config) => {
      if (config.headers) {
        Object.assign(config.headers, getHeaders());
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  http.interceptors.response.use(
    (response) => response,
    (error) => {
      // [ปิด middleware ชั่วคราว] ไม่เด้งหน้า /status/:code หรือ /status/503
      // if (!error.response) {
      //   redirectToOffline(error.config?.url);
      // }

      if (error.response?.status === 401 && isAuthEndpoint(error.config?.url)) {
        clearAuthSession();
      }

      // redirectToStatusPage(error.response?.status, error.config?.url);

      const responseData = error.response?.data;
      const message =
        responseData?.error
        || responseData?.message
        || error.message
        || 'Something went wrong';

      const normalizedError = new Error(message) as Error & {
        status?: number;
        response?: unknown;
      };
      normalizedError.status = error.response?.status;
      normalizedError.response = error.response;

      logger.log(normalizedError);

      return Promise.reject(normalizedError);
    },
  );
}
