// RegionAPI: API layer
// File: health\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../shared';
import { unwrapRow, type ApiResponse } from '../og/shared';
import type {
  DbHealthStatus,
  ReaderServiceStatus,
  ThaiIdCardInfo,
  ThaiIdScannerWebhookPayload,
} from './types';

interface ReaderServiceStatusResponse {
  url: string;
  reachable: boolean;
  http_status?: number | null;
  message: string;
}

interface ThaiIdCardInfoResponse {
  idCard?: string;
  id_card?: string;
  prefix?: string;
  firstName?: string;
  first_name?: string;
  lastName?: string;
  last_name?: string;
  fullName?: string;
  full_name?: string;
  birthDate?: string;
  birth_date?: string;
  gender?: string;
  address?: string;
  issueDate?: string;
  issue_date?: string;
  expiryDate?: string;
  expiry_date?: string;
}

const toThaiIdCardInfo = (item: ThaiIdCardInfoResponse): ThaiIdCardInfo => ({
  idCard: item.idCard ?? item.id_card ?? '',
  prefix: item.prefix ?? '',
  firstName: item.firstName ?? item.first_name ?? '',
  lastName: item.lastName ?? item.last_name ?? '',
  fullName: item.fullName ?? item.full_name ?? '',
  birthDate: item.birthDate ?? item.birth_date ?? '',
  gender: item.gender ?? '',
  address: item.address ?? '',
  issueDate: item.issueDate ?? item.issue_date ?? '',
  expiryDate: item.expiryDate ?? item.expiry_date ?? '',
});

const toReaderServiceStatus = (item: ReaderServiceStatusResponse): ReaderServiceStatus => ({
  url: item.url,
  reachable: item.reachable,
  httpStatus: item.http_status ?? null,
  message: item.message,
});

export const healthAPI = {
  getRootHealth: async (): Promise<DbHealthStatus | undefined> => {
    const res = await requestJson<ApiResponse<DbHealthStatus> | DbHealthStatus>('/health', { method: 'GET' }, 'Failed to fetch health status');
    return unwrapRow(res);
  },

  getDbHealth: async (): Promise<DbHealthStatus | undefined> => {
    const res = await requestJson<ApiResponse<DbHealthStatus> | DbHealthStatus>(
      '/api/health/db',
      { method: 'GET' },
      'Failed to fetch database health',
      { redirectOnError: false },
    );
    return unwrapRow(res);
  },

  getThaiReaderHealth: async (): Promise<ReaderServiceStatus | undefined> => {
    const res = await requestJson<ApiResponse<ReaderServiceStatusResponse> | ReaderServiceStatusResponse>(
      '/api/thai-id/health',
      { method: 'GET' },
      'Failed to fetch Thai reader health'
    );
    const row = unwrapRow(res);
    return row ? toReaderServiceStatus(row) : undefined;
  },

  readThaiIdCard: async (): Promise<ThaiIdCardInfo | undefined> => {
    const res = await requestJson<ApiResponse<ThaiIdCardInfoResponse> | ThaiIdCardInfoResponse>(
      '/api/thai-id/read-card',
      { method: 'GET' },
      'Failed to read Thai ID card'
    );
    const row = unwrapRow(res);
    return row ? toThaiIdCardInfo(row) : undefined;
  },

  postThaiIdWebhook: async (payload: ThaiIdScannerWebhookPayload): Promise<ThaiIdCardInfo | undefined> => {
    const res = await requestJson<ApiResponse<ThaiIdCardInfoResponse> | ThaiIdCardInfoResponse>(
      '/api/id-card',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to submit Thai ID scanner payload'
    );
    const row = unwrapRow(res);
    return row ? toThaiIdCardInfo(row) : undefined;
  },
};
