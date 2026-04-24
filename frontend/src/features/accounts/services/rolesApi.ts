import api from '../../../services/api';

export interface Role {
  id: number;
  name: string;
  code: string;
  description: string;
  is_active: boolean;
}

/**
 * API Service สำหรับจัดการข้อมูล Role
 */
export const rolesApi = {
  /**
   * ดึงรายการ roles ทั้งหมดที่ใช้งานได้
   */
  getAllRoles: async (): Promise<Role[]> => {
    const response = await api.get<Role[]>('/roles');
    return response.data;
  },

  /**
   * ดึงข้อมูลรายละเอียดของหนึ่ง role ตาม ID
   */
  getRoleById: async (id: number): Promise<Role> => {
    const response = await api.get<Role>(`/roles/${id}`);
    return response.data;
  },

  /**
   * สร้างบทบาท (Role) ใหม่ในระบบ
   */
  createRole: async (role: Partial<Role>): Promise<Role> => {
    const response = await api.post<Role>('/roles', role);
    return response.data;
  },

  /**
   * อัปเดตข้อมูลของบทบาทที่มีอยู่แล้ว
   */
  updateRole: async (id: number, role: Partial<Role>): Promise<Role> => {
    const response = await api.put<Role>(`/roles/${id}`, role);
    return response.data;
  },

  /**
   * ลบบทบาทออกจากระบบ (Soft Delete)
   */
  deleteRole: async (id: number): Promise<void> => {
    await api.delete(`/roles/${id}`);
  },
};
