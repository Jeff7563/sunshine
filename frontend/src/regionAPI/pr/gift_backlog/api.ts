import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  BacklogRecord,
  InquiryRecord,
  BacklogItem,
  BacklogFormData,
} from './types';

interface BackendBacklogRecord {
  OgGiftBacklogId?: number;
  OgGiftBacklogDocNo?: string;
  OgGiftBacklogDate?: string;
  OgCustomerName?: string;
  OgChassisNo?: string;
  OgItemsCount?: number;
  OgStatus?: string;
}

const mapToBacklogRecord = (item: BackendBacklogRecord): BacklogRecord => ({
  id: item.OgGiftBacklogId ?? 0,
  docNo: item.OgGiftBacklogDocNo ?? '',
  date: item.OgGiftBacklogDate ?? '',
  customer: item.OgCustomerName ?? '',
  chassis: item.OgChassisNo ?? '',
  itemsCount: item.OgItemsCount ?? 0,
  status: item.OgStatus ?? '',
});

const mapToBackendPayload = (data: BacklogFormData, items: BacklogItem[]) => ({
  og_gift_backlog_doc_no: data.docNo,
  og_gift_backlog_date: data.date,
  og_chassis_no: data.chassis,
  og_contract_no: data.contractNo,
  og_branch_name: data.branch,
  og_recorder_name: data.recorder,
  og_remarks: data.remarks,
  og_items: items.map((item) => ({
    og_item_code: item.code,
    og_item_name: item.name,
    og_is_gift: item.isGift,
    og_quantity: item.qty,
    og_unit_price: item.price,
  })),
});

const BACKLOG_ENDPOINT = '/premiums/gift-spare/backlog';

export const prGiftBacklogAPI = {
  getAll: async (): Promise<BacklogRecord[]> => {
    const res = await requestJson<ApiResponse<BackendBacklogRecord[]> | BackendBacklogRecord[]>(
      BACKLOG_ENDPOINT,
      { method: 'GET' },
      'Failed to fetch gift backlog records',
    );
    return unwrapRows(res).map(mapToBacklogRecord);
  },

  getInquiryRecords: async (): Promise<InquiryRecord[]> => {
    const res = await requestJson<ApiResponse<InquiryRecord[]> | InquiryRecord[]>(
      `${BACKLOG_ENDPOINT}/inquiry`,
      { method: 'GET' },
      'Failed to fetch gift backlog inquiry records',
    );
    return unwrapRows(res);
  },

  getEmployees: async (): Promise<string[]> => {
    const res = await requestJson<ApiResponse<string[]> | string[]>(
      '/master/employees',
      { method: 'GET' },
      'Failed to fetch employees',
    );
    return unwrapRows(res);
  },

  getBacklogItems: async (): Promise<BacklogItem[]> => {
    const res = await requestJson<ApiResponse<BacklogItem[]> | BacklogItem[]>(
      `${BACKLOG_ENDPOINT}/items`,
      { method: 'GET' },
      'Failed to fetch gift backlog items',
    );
    return unwrapRows(res);
  },

  create: async (data: BacklogFormData, items: BacklogItem[]): Promise<BacklogRecord> => {
    const res = await requestJson<ApiResponse<BackendBacklogRecord> | BackendBacklogRecord>(
      BACKLOG_ENDPOINT,
      { method: 'POST', body: JSON.stringify(mapToBackendPayload(data, items)) },
      'Failed to create backlog record',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create backlog record');
    return mapToBacklogRecord(row);
  },
};

export default prGiftBacklogAPI;
