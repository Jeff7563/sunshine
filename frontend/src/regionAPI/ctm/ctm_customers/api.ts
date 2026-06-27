// RegionAPI: API layer
// File: ctm\ctm_customers\api.ts
// Purpose: Call backend endpoints, map request/response payloads, and return typed data.

import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  CtmCustomerPhotoUploadPayload,
  CtmCustomerPhotoUploadResult,
  CtmCustomerRecord,
  CtmCustomerUpsertPayload,
} from './types';

const ENDPOINT = '/api/ctm/customers';
const ADDRESS_ENDPOINT = (customerId: number) => `${ENDPOINT}/${customerId}/addresses`;

export const ctmCustomersAPI = {
  listCustomers: async (customerCode?: string): Promise<CtmCustomerRecord[]> => {
    const query = customerCode?.trim()
      ? `?customerCode=${encodeURIComponent(customerCode.trim())}`
      : '';

    const res = await requestJson<ApiResponse<CtmCustomerRecord[]> | CtmCustomerRecord[]>(
      `${ENDPOINT}${query}`,
      { method: 'GET' },
      'Failed to fetch customers'
    );

    return unwrapRows(res);
  },

  getCustomerById: async (id: number): Promise<CtmCustomerRecord | null> => {
    const res = await requestJson<ApiResponse<CtmCustomerRecord> | CtmCustomerRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'GET' },
      'Failed to fetch customer'
    );

    return unwrapRow(res) ?? null;
  },

  createCustomer: async (payload: CtmCustomerUpsertPayload): Promise<CtmCustomerRecord> => {
    const res = await requestJson<ApiResponse<CtmCustomerRecord> | CtmCustomerRecord>(
      ENDPOINT,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to create customer'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create customer');
    return row;
  },

  updateCustomer: async (id: number, payload: CtmCustomerUpsertPayload): Promise<CtmCustomerRecord> => {
    const res = await requestJson<ApiResponse<CtmCustomerRecord> | CtmCustomerRecord>(
      `${ENDPOINT}/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      'Failed to update customer'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update customer');
    return row;
  },

  deleteCustomer: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete customer'
    );
  },

  listAddresses: async (customerId: number): Promise<Record<string, unknown>[]> => {
    const res = await requestJson<ApiResponse<Record<string, unknown>[]> | Record<string, unknown>[]>(
      ADDRESS_ENDPOINT(customerId),
      { method: 'GET' },
      'Failed to fetch addresses'
    );
    return (Array.isArray(res) ? res : (res as ApiResponse<Record<string, unknown>[]>).data) ?? [];
  },

  createAddress: async (customerId: number, payload: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const res = await requestJson<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
      ADDRESS_ENDPOINT(customerId),
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create address'
    );
    return unwrapRow(res) ?? {};
  },

  updateAddress: async (customerId: number, addressId: number, payload: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const res = await requestJson<ApiResponse<Record<string, unknown>> | Record<string, unknown>>(
      `${ADDRESS_ENDPOINT(customerId)}/${addressId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update address'
    );
    return unwrapRow(res) ?? {};
  },

  deleteAddress: async (customerId: number, addressId: number): Promise<void> => {
    await requestJson<unknown>(
      `${ADDRESS_ENDPOINT(customerId)}/${addressId}`,
      { method: 'DELETE' },
      'Failed to delete address'
    );
  },

  uploadCustomerPhoto: async (
    id: number,
    payload: CtmCustomerPhotoUploadPayload
  ): Promise<CtmCustomerPhotoUploadResult> => {
    const res = await requestJson<
      ApiResponse<CtmCustomerPhotoUploadResult> | CtmCustomerPhotoUploadResult
    >(
      `${ENDPOINT}/${id}/photo`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Failed to upload customer photo'
    );

    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to upload customer photo');
    return row;
  },
};
