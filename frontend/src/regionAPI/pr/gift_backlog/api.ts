import http from '@/middleware/http';
import type {
  BacklogRecord,
  InquiryRecord,
  BacklogItem,
  BacklogFormData,
} from './types';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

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

export const prGiftBacklogAPI = {
  getAll: async (): Promise<BacklogRecord[]> => {
    const res = await http.get<ApiResponse<BackendBacklogRecord[]>>('/premiums/gift-spare/backlog');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToBacklogRecord);
  },

  getInquiryRecords: async (): Promise<InquiryRecord[]> => {
    const res = await http.get<ApiResponse<InquiryRecord[]>>('/premiums/gift-spare/backlog/inquiry');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  getEmployees: async (): Promise<string[]> => {
    const res = await http.get<ApiResponse<string[]>>('/master/employees');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  getBacklogItems: async (): Promise<BacklogItem[]> => {
    const res = await http.get<ApiResponse<BacklogItem[]>>('/premiums/gift-spare/backlog/items');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  create: async (data: BacklogFormData, items: BacklogItem[]): Promise<BacklogRecord> => {
    const payload = mapToBackendPayload(data, items);
    const res = await http.post<ApiResponse<BackendBacklogRecord>>('/premiums/gift-spare/backlog', payload);
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create backlog record');
    return mapToBacklogRecord(row);
  },
};

export default prGiftBacklogAPI;
