import type { AxiosInstance } from 'axios';
import { logger } from '@/utils/audit/logger';
import { clearAuthSession } from '@/regionAPI/shared/authSession';
import { getHeaders, getResolvedRoleCodes } from '@/regionAPI/shared/config';
import { redirectToOffline, redirectToStatusPage } from '@/regionAPI/shared/statusRedirect';
import { captureApiError } from '@/regionAPI/shared/apiErrorCapture';
import { hasDevRole } from '@/regionAPI/auth/roleCodes';

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return url.startsWith('/api/auth') || url.includes('/api/auth/');
};

// เฉพาะสิทธิ์ dev/devops เท่านั้นที่เห็น error log ใน console —
// user ทั่วไปยังโดน redirect ไปหน้า /status/:code เหมือนเดิม แค่ไม่เห็น log ทางเทคนิคนี้
const shouldLogToConsole = (): boolean => hasDevRole(getResolvedRoleCodes());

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
      const url = error.config?.url;
      const responseData = error.response?.data;
      const message =
        responseData?.error
        || responseData?.message
        || error.message
        || 'Something went wrong';

      // ไม่เก็บ request body ของ auth endpoint เพราะอาจมี password ปนอยู่
      const rawRequestData = error.config?.data;
      const requestBody =
        !isAuthEndpoint(url) && rawRequestData
          ? (typeof rawRequestData === 'string' ? rawRequestData : JSON.stringify(rawRequestData)).slice(0, 2000)
          : undefined;

      const bodyText =
        typeof responseData === 'string' ? responseData : JSON.stringify(responseData ?? '');

      // ผูก errId กับ error ครั้งนี้เพื่อให้หน้า /status/:code แสดง log จริงของ request ที่พาไปหน้านั้น
      const errorId = captureApiError({
        endpoint: url || '',
        method: (error.config?.method || 'GET').toUpperCase(),
        status: error.response?.status || 0,
        message,
        body: bodyText.slice(0, 2000),
        requestBody,
        timestamp: Date.now(),
      });

      if (!error.response) {
        redirectToOffline(url, errorId);
      }

      if (error.response?.status === 401 && isAuthEndpoint(url)) {
        clearAuthSession();
      }

      redirectToStatusPage(error.response?.status, url, errorId);

      const normalizedError = new Error(message) as Error & {
        status?: number;
        response?: unknown;
      };
      normalizedError.status = error.response?.status;
      normalizedError.response = error.response;

      // ช่วย dev/devops หาสาเหตุ error ได้ทันทีจาก console โดยไม่ต้องเปิดหน้า /system-status/audit-logs
      if (shouldLogToConsole()) {
        console.error('[HTTP]', {
          url,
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
