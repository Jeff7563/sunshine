import { useEffect, useMemo, useState } from 'react';
import { permissionColumns, emptyPermissionFlags } from '../constants';
import { permissionsApi } from '../services/permissionsApi';
import type { AccountPermission, MenuTreeItem, PermissionAccount, PermissionFlags, PermissionMenu } from '../types';

/**
 * Custom Hook สำหรับจัดการ State และ Logic ของหน้า Permission Management
 * 
 * หน้าที่หลัก:
 * - โหลดข้อมูลเมนู, รายชื่อผู้ใช้, สิทธิ์ของผู้ใช้
 * - จัดการ State การเลือกผู้ใช้, การแก้ไขสิทธิ์
 * - บันทึกสิทธิ์, คัดลอกสิทธิ์, เลือก/ยกเลิกทั้งหมด
 * - ตรวจสอบสิทธิ์ในการเข้าถึงหน้านี้
 */
export const usePermissionManagement = () => {
  // States หลัก
  const [menus, setMenus] = useState<PermissionMenu[]>([]); // รายการเมนูทั้งหมด
  const [accounts, setAccounts] = useState<PermissionAccount[]>([]); // รายชื่อผู้ใช้ทั้งหมด
  const [selectedAccUser, setSelectedAccUser] = useState(''); // Username ที่เลือก
  const [permissions, setPermissions] = useState<Record<number, PermissionFlags>>({}); // สิทธิ์ของผู้ใช้ที่เลือก
  
  // States สำหรับ UI
  const [loading, setLoading] = useState(true); // กำลังโหลดข้อมูลหรือไม่
  const [saving, setSaving] = useState(false); // กำลังบันทึกหรือไม่
  const [search, setSearch] = useState(''); // คำค้นหา (กรองรายชื่อผู้ใช้)
  const [error, setError] = useState<string | null>(null); // ข้อความ Error
  const [notice, setNotice] = useState<string | null>(null); // ข้อความแจ้งเตือน/สำเร็จ
  
  // States อื่นๆ
  const [canManagePermissions, setCanManagePermissions] = useState(true); // มีสิทธิ์เข้าถึงหน้านี้หรือไม่
  const [reloadVersion, setReloadVersion] = useState(0); // ใช้สำหรับ trigger reload

  // Effect: โหลดข้อมูลเริ่มต้น (เมนู + รายชื่อผู้ใช้)
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setError(null);

      try {
        // ตรวจสอบสิทธิ์ก่อน
        const allowed = await permissionsApi.canManagePermissions();
        setCanManagePermissions(allowed);

        if (!allowed) {
          setMenus([]);
          setAccounts([]);
          setSelectedAccUser('');
          setPermissions({});
          setError('คุณไม่มีสิทธิ์จัดการหน้าสิทธิ์การใช้งาน');
          return;
        }

        const [allMenus, accounts] = await Promise.all([
          permissionsApi.getMenus(),
          permissionsApi.getAccounts(),
        ]);

        setMenus(allMenus);
        setAccounts(accounts);

        const firstAccount = accounts[0];
        if (firstAccount) {
          setSelectedAccUser((current) => current || firstAccount.acc_user);
        }
      } catch (requestError: any) {
        setError(requestError.message || 'โหลดข้อมูลสิทธิ์ไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Effect: โหลดสิทธิ์ของผู้ใช้ที่เลือก
  // Trigger เมื่อ: เปลี่ยนผู้ใช้, หรือกด reload
  useEffect(() => {
    if (!canManagePermissions || !selectedAccUser) {
      setPermissions({});
      return;
    }

    const loadAccountPermissions = async () => {
      setError(null);
      setNotice(null);

      try {
        // ดึงสิทธิ์ของผู้ใช้จาก API
        const accountPermissions = await permissionsApi.getAccountPermissions(selectedAccUser);
        const safePermissions = Array.isArray(accountPermissions) ? accountPermissions : [];
        
        // แปลง Array เป็น Object { menu_id: PermissionFlags }
        const nextPermissions = safePermissions.reduce<Record<number, PermissionFlags>>((acc, item: AccountPermission) => {
          acc[item.menu_id] = {
            can_view: item.can_view,
            can_create: item.can_create,
            can_update: item.can_update,
            can_cancel: (item as any).can_cancel || (item as any).can_delete, // Fallback สำหรับช่วงเปลี่ยนถ่าย
            can_export: item.can_export,
            can_print: item.can_print,
          };
          return acc;
        }, {});

        setPermissions(nextPermissions);
      } catch (requestError: any) {
        setError(requestError.message || 'โหลดสิทธิ์ของผู้ใช้ไม่สำเร็จ');
      }
    };

    loadAccountPermissions();
  }, [canManagePermissions, selectedAccUser, reloadVersion]);

  // Computed: รายชื่อผู้ใช้หลังกรองตามคำค้นหา
  const filteredAccounts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return accounts;
    }

    return accounts.filter((account) => {
      const fullName = `${account.acc_fname} ${account.acc_lname}`.toLowerCase();
      return fullName.includes(keyword) || account.acc_user.toLowerCase().includes(keyword);
    });
  }, [search, accounts]);

  // Computed: โครงสร้างเมนูแบบ Tree (Parent + Children)
  const menuTree = useMemo<MenuTreeItem[]>(() => {
    if (!menus || menus.length === 0) return [];

    // กรองเอาเฉพาะ Parent Menus (parent_id เป็น null, 0 หรือ undefined)
    const parents = menus
      .filter((menu) => !menu.parent_id)
      .sort((left, right) => left.order_num - right.order_num);

    // สร้าง Tree โดยเพิ่ม children ให้แต่ละ parent
    return parents.map((parent) => {
      const children = menus
        .filter((menu) => menu.parent_id === parent.id)
        .sort((left, right) => left.order_num - right.order_num);

      // ถ้าไม่มี children ให้ใส่ตัวเองเป็น child (เพื่อให้แสดงใน table)
      return {
        ...parent,
        children: children.length > 0 ? children : [parent],
      };
    });
  }, [menus]);

  // ข้อมูลผู้ใช้ที่เลือก (Object เต็ม)
  const selectedAccount = accounts.find((account) => account.acc_user === selectedAccUser) ?? null;

  /**
   * ฟังก์ชันอัปเดตสิทธิ์เดียว (checkbox เดียว)
   * @param menuId - รหัสเมนู
   * @param key - ประเภทสิทธิ์ (can_view, can_create, ฯลฯ)
   * @param checked - เลือกหรือไม่ (true/false)
   */
  const updatePermission = (menuId: number, key: keyof PermissionFlags, checked: boolean) => {
    setPermissions((current) => ({
      ...current,
      [menuId]: {
        ...(current[menuId] || emptyPermissionFlags()),
        [key]: checked,
      },
    }));
    setNotice(null);
  };

  /**
   * ฟังก์ชันเลือก/ยกเลิกสิทธิ์ทั้งหมดของเมนูหนึ่ง
   * @param menuId - รหัสเมนู
   * @param checked - เลือกหรือไม่ (true = เลือกทั้งหมด, false = ยกเลิกทั้งหมด)
   */
  const toggleAllForMenu = (menuId: number, checked: boolean) => {
    setPermissions((current) => ({
      ...current,
      [menuId]: permissionColumns.reduce<PermissionFlags>((acc, item) => {
        acc[item.key] = checked;
        return acc;
      }, emptyPermissionFlags()),
    }));
    setNotice(null);
  };

  /**
   * ฟังก์ชันบันทึกสิทธิ์ไปยัง Backend
   */
  const handleSave = async () => {
    if (!selectedAccUser) {
      return;
    }

    if (!canManagePermissions) {
      setError('คุณไม่มีสิทธิ์จัดการหน้าสิทธิ์การใช้งาน');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // ส่งข้อมูลสิทธิ์ทั้งหมด (ทุกเมนู)
      await permissionsApi.saveAccountPermissions({
        acc_user: selectedAccUser,
        permissions: menus.map((menu) => ({
          menu_id: menu.id,
          ...(permissions[menu.id] || emptyPermissionFlags()),
        })),
      });
      setNotice('บันทึกสิทธิ์เรียบร้อยแล้ว');
    } catch (requestError: any) {
      setError(requestError.message || 'บันทึกสิทธิ์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  /**
   * ฟังก์ชัน Reload ข้อมูลสิทธิ์ใหม่
   * (เพิ่ม reloadVersion เพื่อ trigger useEffect)
   */
  const reloadPermissions = () => {
    setReloadVersion((current) => current + 1);
  };

  /**
   * ฟังก์ชันเลือกสิทธิ์ทั้งหมด (ทุกเมนู, ทุกประเภทสิทธิ์)
   */
  const selectAllPermissions = () => {
    const nextPermissions: Record<number, PermissionFlags> = {};
    // วนเฉพาะเมนูย่อย (parent_id !== null)
    menus.forEach((menu) => {
      if (menu.parent_id !== null) {
        nextPermissions[menu.id] = {
          can_view: true,
          can_create: true,
          can_update: true,
          can_cancel: true,
          can_export: true,
          can_print: true,
        };
      }
    });
    setPermissions(nextPermissions);
    setNotice('เลือกสิทธิ์ทั้งหมดแล้ว');
  };

  /**
   * ฟังก์ชันยกเลิกสิทธิ์ทั้งหมด
   */
  const clearAllPermissions = () => {
    setPermissions({});
    setNotice('ยกเลิกสิทธิ์ทั้งหมดแล้ว');
  };

  /**
   * ฟังก์ชันคัดลอกสิทธิ์จากผู้ใช้อื่น
   * @param sourceAccUser - Username ของผู้ใช้ต้นทาง (ที่จะคัดลอกมา)
   */
  const copyPermissionsFrom = async (sourceAccUser: string) => {
    if (!sourceAccUser) return;

    try {
      setError(null);
      // ดึงสิทธิ์ของผู้ใช้ต้นทาง
      const sourcePermissions = await permissionsApi.getAccountPermissions(sourceAccUser);
      const safePermissions = Array.isArray(sourcePermissions) ? sourcePermissions : [];
      
      // แปลงเป็น Object format เดียวกับ state
      const nextPermissions = safePermissions.reduce<Record<number, PermissionFlags>>((acc, item: AccountPermission) => {
        acc[item.menu_id] = {
          can_view: item.can_view,
          can_create: item.can_create,
          can_update: item.can_update,
          can_cancel: item.can_cancel,
          can_export: item.can_export,
          can_print: item.can_print,
        };
        return acc;
      }, {});

      // อัปเดต state
      setPermissions(nextPermissions);
      
      // แสดงชื่อผู้ใช้ต้นทางใน notice
      const sourceAccount = accounts.find((acc) => acc.acc_user === sourceAccUser);
      const sourceName = sourceAccount ? `${sourceAccount.acc_fname} ${sourceAccount.acc_lname}` : sourceAccUser;
      setNotice(`คัดลอกสิทธิ์จาก ${sourceName} เรียบร้อยแล้ว`);
    } catch (requestError: any) {
      setError(requestError.message || 'คัดลอกสิทธิ์ไม่สำเร็จ');
    }
  };

  return {
    menus,
    accounts,
    selectedAccUser,
    permissions,
    loading,
    saving,
    search,
    error,
    notice,
    filteredAccounts,
    menuTree,
    selectedAccount,
    setSelectedAccUser,
    setSearch,
    updatePermission,
    toggleAllForMenu,
    handleSave,
    reloadPermissions,
    selectAllPermissions,
    clearAllPermissions,
    copyPermissionsFrom,
  };
};

export default usePermissionManagement;