import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';

/**
 * 📊 STOCK REPORT API SERVICE
 * จัดการข้อมูลรายงานสรุปยอดและสถิติต่างๆ ในระบบสต็อก
 */
export const stockReportApi = {
  /**
   * ดึงข้อมูลรายงานสินค้าคงเหลือ (Inventory Report)
   */
  getInventory: async (filters?: any): Promise<any[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay(1000);
      // ในอนาคตอาจแยก Mock Data รายงานออกมาต่างหาก
      return []; 
    }
    const res = await api.get<ApiResponse<any[]>>('/stock/reports/inventory', { params: filters });
    return res.data?.data || [];
  },

  /**
   * ดึงข้อมูลรายงานการรับรถ (Receive Report)
   */
  getReceiveSummary: async (filters?: any): Promise<any[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay(1000);
      return [];
    }
    const res = await api.get<ApiResponse<any[]>>('/stock/reports/receive', { params: filters });
    return res.data?.data || [];
  },

  /**
   * ดึงข้อมูลรายงานการโอนย้าย (Transfer Report)
   */
  getTransferSummary: async (filters?: any): Promise<any[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay(1000);
      return [];
    }
    const res = await api.get<ApiResponse<any[]>>('/stock/reports/transfer', { params: filters });
    return res.data?.data || [];
  },

  /**
   * ดึงข้อมูลรายงานรถค้างส่ง (In-Transit Report)
   */
  getInTransit: async (filters?: any): Promise<any[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay(1000);
      return [];
    }
    const res = await api.get<ApiResponse<any[]>>('/stock/reports/in-transit', { params: filters });
    return res.data?.data || [];
  }
};

export default stockReportApi;
