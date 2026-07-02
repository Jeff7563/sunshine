import { requestJson } from '../../shared';
import { unwrapRow, type ApiResponse } from '../../og/shared';
import type { SlBookingRefundParametersStore } from './types';

const ENDPOINT = '/parameters/booking-refund-parameters';

const emptyStore = (): SlBookingRefundParametersStore => ({ statuses: [], remarks: [] });

const normalizeStore = (data: SlBookingRefundParametersStore | undefined): SlBookingRefundParametersStore => {
  if (!data || !Array.isArray(data.statuses) || !Array.isArray(data.remarks)) {
    return emptyStore();
  }
  return data;
};

export const slBookingRefundParametersAPI = {
  getAll: async (): Promise<SlBookingRefundParametersStore> => {
    const res = await requestJson<ApiResponse<SlBookingRefundParametersStore> | SlBookingRefundParametersStore>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch booking refund parameters',
    );
    return normalizeStore(unwrapRow(res));
  },

  resetDefaults: async (): Promise<SlBookingRefundParametersStore> => {
    const res = await requestJson<ApiResponse<SlBookingRefundParametersStore> | SlBookingRefundParametersStore>(
      `${ENDPOINT}/reset-defaults`,
      { method: 'POST' },
      'Failed to reset booking refund parameters',
    );
    return normalizeStore(unwrapRow(res));
  },
};

export { slBookingRefundParametersAPI as bookingRefundParametersApi };
