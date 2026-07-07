import type { AxiosInstance } from 'axios';
import { logger } from '@/utils/audit/logger';
import { clearAuthSession } from '@/regionAPI/shared/authSession';
import { getHeaders, getResolvedRoleCodes } from '@/regionAPI/shared/config';
import { redirectToOffline, redirectToStatusPage } from '@/regionAPI/shared/statusRedirect';
import { isAuthBypassEnabled } from '@/features/auth/authBypass';
import { hasDevRole } from '@/regionAPI/auth/roleCodes';

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return url.startsWith('/api/auth') || url.includes('/api/auth/');
};

// เฉพาะสิทธิ์ dev/devops (หรือ auth bypass ตอน dev) เท่านั้นที่เห็น error log ใน console —
// user ทั่วไปยังโดน redirect ไปหน้า /status/:code เหมือนเดิม แค่ไม่เห็น log ทางเทคนิคนี้
const shouldLogToConsole = (): boolean => {
  if (isAuthBypassEnabled()) return true;
  return hasDevRole(getResolvedRoleCodes());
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
      if (!error.response) {
        redirectToOffline(error.config?.url);
      }

      if (error.response?.status === 401 && isAuthEndpoint(error.config?.url)) {
        clearAuthSession();
      }

      redirectToStatusPage(error.response?.status, error.config?.url);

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

      // ช่วย dev/devops หาสาเหตุ error ได้ทันทีจาก console โดยไม่ต้องเปิดหน้า /system-status/audit-logs
      if (shouldLogToConsole()) {
        console.error('[HTTP]', {
          url: error.config?.url,
          method: error.config?.method,
          status: error.response?.status,
          message,
          requestData: error.config?.data,
          responseData,
        });
      }

      logger.log(normalizedError);

      return Promise.reject(normalizedError);
    },
  );
}
