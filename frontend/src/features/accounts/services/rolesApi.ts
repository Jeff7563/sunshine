import api from '../../../services/api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendRole {
  ac_role_id: number;
  ac_role_code?: string | null;
  ac_role_name?: string | null;
  ac_is_active?: boolean | null;
}

const mapBackendRole = (role: BackendRole): Role => ({
  id: role.ac_role_id,
  code: role.ac_role_code || '',
  name: role.ac_role_name || role.ac_role_code || '',
  description: role.ac_role_name || role.ac_role_code || '',
  is_active: Boolean(role.ac_is_active),
});

const unsupportedWriteEndpoint = (): never => {
  throw new Error('Backend ยังไม่มี endpoint สำหรับแก้ไข role ในชุด access control');
};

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
    const response = await api.get<ApiResponse<BackendRole[]>>('/ac/roles');
    return Array.isArray(response.data.data)
      ? response.data.data.map(mapBackendRole)
      : [];
  },

  /**
   * ดึงข้อมูลรายละเอียดของหนึ่ง role ตาม ID
   */
  getRoleById: async (id: number): Promise<Role> => {
    const roles = await rolesApi.getAllRoles();
    const role = roles.find((item) => item.id === id);

    if (!role) {
      throw new Error('Role not found');
    }

    return role;
  },

  /**
   * สร้างบทบาท (Role) ใหม่ในระบบ
   */
  createRole: async (_role: Partial<Role>): Promise<Role> => {
    return unsupportedWriteEndpoint();
  },

  /**
   * อัปเดตข้อมูลของบทบาทที่มีอยู่แล้ว
   */
  updateRole: async (_id: number, _role: Partial<Role>): Promise<Role> => {
    return unsupportedWriteEndpoint();
  },

  /**
   * ลบบทบาทออกจากระบบ (Soft Delete)
   */
  deleteRole: async (_id: number): Promise<void> => {
    unsupportedWriteEndpoint();
  },
};
