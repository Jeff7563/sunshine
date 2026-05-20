import api from '@/services/api';
import type { BacklogRecord, InquiryRecord, BacklogItem, BacklogFormData } from '../types';

const USE_MOCK_DATA = true; // Temporary hardcode for dev, or use env
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300));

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
  og_items: items.map(item => ({
    og_item_code: item.code,
    og_item_name: item.name,
    og_is_gift: item.isGift,
    og_quantity: item.qty,
    og_unit_price: item.price,
  })),
});

export const backlogApi = {
  getAll: async (): Promise<BacklogRecord[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return [
        { id: 1, docNo: 'BL-26040001', date: '22/04/2026', customer: 'สมชาย ใจดี', chassis: 'TH-1234567890', itemsCount: 2, status: 'จ่ายแล้ว' },
        { id: 2, docNo: 'BL-26040002', date: '22/04/2026', customer: 'สมหญิง รักดี', chassis: 'TH-0987654321', itemsCount: 3, status: 'จ่ายแล้ว' },
        { id: 3, docNo: 'BL-26040003', date: '22/04/2026', customer: 'วิชัย กล้าหาญ', chassis: 'TH-1122334455', itemsCount: 2, status: 'จ่ายแล้ว' },
      ];
    }
    const res = await api.get<ApiResponse<BackendBacklogRecord[]>>('/premiums/gift-spare/backlog');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToBacklogRecord);
  },

  getInquiryRecords: async (): Promise<InquiryRecord[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return [
        { id: 1, docNo: 'BL-26040001', date: '2024-04-22', customer: 'สมชาย ใจดี', chassis: 'TH-1234567890', total: 0 },
        { id: 2, docNo: 'BL-26040002', date: '2024-04-22', customer: 'สมหญิง รักดี', chassis: 'TH-0987654321', total: 0 },
      ];
    }
    const res = await api.get<ApiResponse<InquiryRecord[]>>('/premiums/gift-spare/backlog/inquiry');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  getEmployees: async (): Promise<string[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return [
        'SP137 - สมพร ใจดี', 
        'SP138 - มานะ มั่นคง', 
        'SP139 - วิไล สวยงาม'
      ];
    }
    const res = await api.get<ApiResponse<string[]>>('/master/employees');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  getBacklogItems: async (): Promise<BacklogItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return [
        { id: 1, code: 'ACC-001', name: 'พรมปูพื้นรถยนต์ (Premium Mat)', isGift: 'Y', qty: 1.0, price: 550.00 }
      ];
    }
    const res = await api.get<ApiResponse<BacklogItem[]>>('/premiums/gift-spare/backlog/items');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  create: async (data: BacklogFormData, items: BacklogItem[]): Promise<BacklogRecord> => {
    const payload = mapToBackendPayload(data, items);
    const res = await api.post<ApiResponse<BackendBacklogRecord>>('/premiums/gift-spare/backlog', payload);
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create backlog record');
    return mapToBacklogRecord(row);
  },
};
