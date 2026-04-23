import api from '../../../services/api';
import type { Account, CreateAccountRequest, UpdateAccountRequest } from '../types';

/**
 * API Service สำหรับจัดการข้อมูล Account
 */
export const accountsApi = {
  /**
   * ดึงรายการ accounts ทั้งหมด
   */
  getAllAccounts: async (): Promise<Account[]> => {
    const response = await api.get<{ accounts: Account[]; total: number }>('/accounts');
    return response.data.accounts;
  },

  /**
   * ดึงข้อมูล account ตาม ID
   */
  getAccountById: async (id: number): Promise<Account> => {
    const response = await api.get<Account>(`/accounts/${id}`);
    return response.data;
  },

  /**
   * สร้าง account ใหม่
   */
  createAccount: async (data: CreateAccountRequest): Promise<Account> => {
    const response = await api.post<Account>('/accounts', data);
    return response.data;
  },

  /**
   * อัปเดตข้อมูล account
   */
  updateAccount: async (id: number, data: UpdateAccountRequest): Promise<void> => {
    await api.put(`/accounts/${id}`, data);
  },

  /**
   * ลบ account
   */
  deleteAccount: async (id: number): Promise<void> => {
    await api.delete(`/accounts/${id}`);
  },

  /**
   * เปลี่ยนสถานะ account (เปิด/ปิดใช้งาน)
   */
  toggleAccountStatus: async (id: number, status: number): Promise<void> => {
    await api.put(`/accounts/${id}/status`, { acc_status: status });
  },

  /**
   * รีเซ็ตรหัสผ่าน account
   */
  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    await api.put(`/accounts/${id}/reset-password`, { acc_password: newPassword });
  },
  /**
   * เปลี่ยน role ของ account
   */
  updateAccountRole: async (id: number, roleId: number): Promise<void> => {
    await api.put(`/accounts/${id}/role`, { role_id: roleId });
  },
};
