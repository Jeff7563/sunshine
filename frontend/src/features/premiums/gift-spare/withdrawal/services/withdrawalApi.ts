import api from '@/services/api';
import type { WithdrawalRecord, InquiryRecord, WithdrawalFormData, WithdrawalItem } from '../types';
import { MOCK_WITHDRAWAL_RECORDS, MOCK_INQUIRY_RECORDS } from '@/mocks';

const USE_MOCK_DATA = true; // Temporary hardcode for dev, or use env
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300));

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendWithdrawalRecord {
  OgWithdrawalId?: number;
  OgWithdrawalDocNo?: string;
  OgWithdrawalDate?: string;
  OgCustomerName?: string;
  OgTotalAmount?: number;
  OgStatus?: string;
}

const mapToWithdrawalRecord = (item: BackendWithdrawalRecord): WithdrawalRecord => ({
  id: item.OgWithdrawalId ?? 0,
  docNo: item.OgWithdrawalDocNo ?? '',
  date: item.OgWithdrawalDate ?? '',
  customer: item.OgCustomerName ?? '',
  total: item.OgTotalAmount ?? 0,
  status: item.OgStatus ?? '',
});

const mapToBackendPayload = (data: WithdrawalFormData, items: WithdrawalItem[]) => ({
  og_sale_type: data.saleType,
  og_sale_type_code: data.saleTypeCode,
  og_doc_no: data.docNo,
  og_date: data.date,
  og_branch: data.branch,
  og_sale_person: data.salePerson,
  og_customer_code: data.customerCode,
  og_customer_name: data.customerName,
  og_campaign_code: data.campaignCode,
  og_tank_no: data.tankNo,
  og_from_history: data.fromHistory,
  og_discount_rule: data.discountRule,
  og_shipping_location: data.shippingLocation,
  og_vat_type: data.vatType,
  og_discount_item_baht: data.discountItemBaht,
  og_remark: data.remark,
  og_invoice_ref: data.invoiceRef,
  og_vat_rate: data.vatRate,
  og_discount_rate: data.discountRate,
  og_sale_level: data.saleLevel,
  og_auto_invoice: data.autoInvoice,
  og_contract_no: data.contractNo,
  og_items: items.map(item => ({
    og_item_code: item.code,
    og_item_name: item.name,
    og_order_qty: item.orderQty,
    og_receive_qty: item.receiveQty,
    og_net: item.net,
    og_bo: item.bo,
    og_free: item.free,
    og_unit_price: item.unitPrice,
    og_total: item.total,
    og_stock: item.stock,
  })),
});

export const withdrawalApi = {
  getAll: async (): Promise<WithdrawalRecord[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      // Map mock array from mocks package
      return MOCK_WITHDRAWAL_RECORDS.map((r: any, idx: number) => ({
        id: idx + 1,
        docNo: r.docNo,
        date: r.date,
        customer: r.customer,
        total: r.total,
        status: r.status,
      }));
    }
    const res = await api.get<ApiResponse<BackendWithdrawalRecord[]>>('/premiums/withdrawals');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToWithdrawalRecord);
  },

  getInquiryRecords: async (): Promise<InquiryRecord[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      return MOCK_INQUIRY_RECORDS.map((r: any) => ({
        docNo: r.docNo,
        date: r.date,
        customer: r.customer,
        amount: r.amount,
      }));
    }
    const res = await api.get<ApiResponse<InquiryRecord[]>>('/premiums/withdrawals/inquiry');
    return Array.isArray(res.data?.data) ? res.data.data : [];
  },

  create: async (data: WithdrawalFormData, items: WithdrawalItem[]): Promise<WithdrawalRecord> => {
    const payload = mapToBackendPayload(data, items);
    const res = await api.post<ApiResponse<BackendWithdrawalRecord>>('/premiums/withdrawals', payload);
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create withdrawal record');
    return mapToWithdrawalRecord(row);
  },
};
