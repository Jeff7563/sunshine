import api from '../../../services/api';
import type { Account, CreateAccountRequest, UpdateAccountRequest } from '../types';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendAccount {
  ac_account_id: number;
  ac_username?: string | null;
  ac_account_status?: string | null;
  created_at?: string | null;
}

const mapAccountStatus = (status?: string | null): number => {
  return String(status || '').toLowerCase() === 'active' ? 1 : 0;
};

const mapBackendAccount = (account: BackendAccount): Account => ({
  id: account.ac_account_id,
  acc_user: account.ac_username || '',
  name_user: account.ac_username || '',
  acc_tel: '',
  email: '',
  acc_line: '',
  acc_facebook: '',
  nick_name_acc: '',
  acc_address: '',
  acc_address_now: '',
  acc_status: mapAccountStatus(account.ac_account_status),
  created_at: account.created_at || undefined,
});

const unsupportedWriteEndpoint = (): never => {
  throw new Error('Backend ยังไม่มี endpoint สำหรับแก้ไขข้อมูล account ในชุด access control');
};

/**
 * API Service สำหรับจัดการข้อมูล Account
 */
export const accountsApi = {
  /**
   * ดึงรายการ accounts ทั้งหมด
   */
  getAllAccounts: async (): Promise<Account[]> => {
    const response = await api.get<ApiResponse<BackendAccount[]>>('/ac/accounts');
    return Array.isArray(response.data.data)
      ? response.data.data.map(mapBackendAccount)
      : [];
  },

  /**
   * ดึงข้อมูล account ตาม ID
   */
  getAccountById: async (id: number): Promise<Account> => {
    const accounts = await accountsApi.getAllAccounts();
    const account = accounts.find((item) => item.id === id);

    if (!account) {
      throw new Error('Account not found');
    }

    return account;
  },

  /**
   * สร้าง account ใหม่
   */
  createAccount: async (_data: CreateAccountRequest): Promise<Account> => {
    return unsupportedWriteEndpoint();
  },

  /**
   * อัปเดตข้อมูล account
   */
  updateAccount: async (_id: number, _data: UpdateAccountRequest): Promise<void> => {
    return unsupportedWriteEndpoint();
  },

  /**
   * ลบ account
   */
  deleteAccount: async (_id: number): Promise<void> => {
    return unsupportedWriteEndpoint();
  },

  /**
   * เปลี่ยนสถานะ account (เปิด/ปิดใช้งาน)
   */
  toggleAccountStatus: async (_id: number, _status: number): Promise<void> => {
    return unsupportedWriteEndpoint();
  },

  /**
   * รีเซ็ตรหัสผ่าน account
   */
  resetPassword: async (_id: number, _newPassword: string): Promise<void> => {
    return unsupportedWriteEndpoint();
  },
  /**
   * เปลี่ยน role ของ account
   */
  updateAccountRole: async (_id: number, _roleId: number): Promise<void> => {
    return unsupportedWriteEndpoint();
  },
};
