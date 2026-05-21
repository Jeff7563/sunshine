import api, { type ApiResponse } from '../../../services/stockApiBase';

/**
 * 🛠️ STOCK REPAIR API SERVICE
 * ระบบจัดการงานซ่อมและบำรุงรักษา
 */
export const stockRepairApi = {
  /**
   * ดึงรายการแจ้งซ่อมทั้งหมด
   */
  getAll: async () => {
    const res = await api.get<ApiResponse<any[]>>('/stock/repairs');
    return res.data?.data || [];
  },

  /**
   * สร้างใบแจ้งซ่อมใหม่
   * 🔗 เชื่อมโยงกับ Master Vehicle ผ่าน chassis_no
   */
  create: async (data: any) => {
    const res = await api.post<ApiResponse<any>>('/stock/repairs', data);
    return res.data?.data;
  }
};

export default stockRepairApi;
