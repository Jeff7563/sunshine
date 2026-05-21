import api, { USE_UI_DATA, uiDelay, type ApiResponse } from '../../services/stockApiBase';
import type { StockCostFormData, CostVehicleFormData, StockCostItem } from '../types';

const UI_COST_ITEMS: StockCostItem[] = [];
const UI_BRANCHES: Array<{ branch_id: number; branch_name: string }> = [];

/**
 * Mapping Layer: ????????????? Backend ???????????????? Frontend ???????
 */
const mapFromBackend = (item: any): StockCostItem => ({
  id: item.id || item.CostId,
  cost_code: item.cost_code || item.CostCode,
  receive_ref_no: item.receive_ref_no || item.ReceiveRefNo,
  cost_type: item.cost_type,
  record_date: item.record_date || item.RecordDate,
  branch_id: item.branch_id || item.BranchId,
  branch_name: item.branch_name || item.BranchName,
  supplier_id: item.supplier_id || item.SupplierId,
  creditor_name: item.creditor_name || item.CreditorName,
  receiver_id: item.receiver_id || item.ReceiverId,
  delivery_no: item.delivery_no,
  delivery_date: item.delivery_date,
  payment_type: item.payment_type || 1,
  credit_days: item.credit_days || 0,
  due_date: item.due_date,
  tax_invoice_no: item.tax_invoice_no,
  tax_invoice_date: item.tax_invoice_date,
  tax_received_date: item.tax_received_date,
  amount_before_tax: item.amount_before_tax || 0,
  vat_rate: item.vat_rate || 7,
  vat_amount: item.vat_amount || 0,
  total_amount_inc_tax: item.total_amount_inc_tax || 0,
  status: item.status || 'pending',
  note: item.note || '',
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

const STORAGE_KEY = 'STOCK_COST_V4';

// Helper to get items from local storage with ui data as fallback
const getStoredItems = (): StockCostItem[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return UI_COST_ITEMS as unknown as StockCostItem[];
    }
  }
  return UI_COST_ITEMS as unknown as StockCostItem[];
};

// Helper to save items to local storage
const saveItems = (items: StockCostItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const stockCostApi = {
<<<<<<< HEAD
  getAll: async () => {
    const res = await fetch(`${API_URL}/stock/costs`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch cost items');
    return res.json();
=======
  /**
   * ??????????????????????
   */
  getAll: async (): Promise<StockCostItem[]> => {
    if (USE_UI_DATA) {
      await uiDelay();
      return getStoredItems();
    }

    const res = await api.get<ApiResponse<any[]>>('/stock/costs');
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
>>>>>>> 17290431f394845f9f24a020e89262576de91300
  },

  /**
   * ?????????????????????
   */
  create: async (data: StockCostFormData & { vehicles: CostVehicleFormData[] }): Promise<StockCostItem> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const items = getStoredItems();

      // ??? Look up branch name from Parameters uis
      const branch = UI_BRANCHES.find(b => b.branch_id === data.branch_id);

      const newItem = {
        ...data,
        id: Date.now(),
        branch_name: branch?.branch_name || '???????',
        vehicles: data.vehicles.map((v, idx) => ({ ...v, id: idx + 1 }))
      } as StockCostItem;
      saveItems([newItem, ...items]);
      return newItem;
    }

    const res = await api.post<ApiResponse<any>>('/stock/costs', data);
    const row = res.data?.data;
    if (!row) throw new Error('?????????????????????????????');
    return mapFromBackend(row);
  },
<<<<<<< HEAD
  update: async (id: number, data: StockCostFormData & { vehicles: CostVehicleFormData[] }) => {
    const res = await fetch(`${API_URL}/stock/costs/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Failed to update cost item');
    return res.json();
  },
  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/stock/costs/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to delete cost item');
    return res.json();
=======

  /**
   * ??????????????????
   */
  update: async (id: number, data: StockCostFormData & { vehicles: CostVehicleFormData[] }): Promise<StockCostItem> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const items = getStoredItems();
      const index = items.findIndex(i => i.id === id);
      if (index === -1) throw new Error('??????????????????????????');

      const updatedItem = { 
        ...items[index],
        ...data, 
        id, 
        vehicles: data.vehicles.map((v, idx) => ({ ...v, id: (v as any).id || idx + 1 })) 
      } as StockCostItem;
      
      const newItems = [...items];
      newItems[index] = updatedItem;
      saveItems(newItems);
      return updatedItem;
    }

    const res = await api.put<ApiResponse<any>>(`/stock/costs/${id}`, data);
    const row = res.data?.data;
    if (!row) throw new Error('????????????????????????');
    return mapFromBackend(row);
  },

  /**
   * ??????????????
   */
  delete: async (id: number): Promise<void> => {
    if (USE_UI_DATA) {
      await uiDelay();
      const items = getStoredItems();
      const newItems = items.filter(i => i.id !== id);
      saveItems(newItems);
      return;
    }

    await api.delete(`/stock/costs/${id}`);
>>>>>>> 17290431f394845f9f24a020e89262576de91300
  },
};
