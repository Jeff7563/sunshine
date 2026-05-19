import api, { USE_MOCK_DATA, mockDelay, type ApiResponse } from '../../services/stockApiBase';

/**
 * 🛠️ STOCK REPAIR API SERVICE (Foundation)
 * ระบบจัดการงานซ่อมและบำรุงรักษา
 */
export const stockRepairApi = {
  /**
   * ดึงรายการแจ้งซ่อมทั้งหมด
   */
  getAll: async () => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const stored = localStorage.getItem('sunshine_stock_repairs');
      return stored ? JSON.parse(stored) : [];
    }
    const res = await api.get<ApiResponse<any[]>>('/stock/repairs');
    return res.data?.data || [];
  },

  /**
   * สร้างใบแจ้งซ่อมใหม่
   * 🔗 เชื่อมโยงกับ Master Vehicle ผ่าน chassis_no
   */
  create: async (data: any) => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const stored = localStorage.getItem('sunshine_stock_repairs');
      const repairs = stored ? JSON.parse(stored) : [];
      
      const newRepair = {
        ...data,
        id: Date.now(),
        repair_no: `REP-${new Date().getFullYear()}-${String(repairs.length + 1).padStart(4, '0')}`,
        status: 'pending',
        created_at: new Date().toISOString()
      };
      
      localStorage.setItem('sunshine_stock_repairs', JSON.stringify([newRepair, ...repairs]));
      return newRepair;
    }
    const res = await api.post<ApiResponse<any>>('/stock/repairs', data);
    return res.data?.data;
  }
};

export default stockRepairApi;
