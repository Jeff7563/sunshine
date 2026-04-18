import { useState } from 'react';
import { TbCheck, TbX, TbCopy, TbChevronDown, TbEye, TbInfoCircle, TbPlus, TbEdit, TbTrash, TbFileExport, TbPrinter, TbCircleCheck, TbSearch } from 'react-icons/tb';
import { permissionsApi } from '../services/permissionsApi';
import type { AccountPermission, PermissionAccount, PermissionMenu } from '../types';

interface PermissionQuickActionsProps {
  accounts: PermissionAccount[]; // รายชื่อผู้ใช้ทั้งหมด
  selectedAccUser: string; // Username ของผู้ใช้ที่เลือก
  menus: PermissionMenu[]; // รายการเมนูทั้งหมด
  onSelectAll: () => void; // ฟังก์ชันเลือกสิทธิ์ทั้งหมด
  onClearAll: () => void; // ฟังก์ชันยกเลิกสิทธิ์ทั้งหมด
  onCopyFrom: (sourceAccUser: string) => void; // ฟังก์ชันคัดลอกสิทธิ์จากผู้ใช้อื่น
}

/**
 * Component สำหรับ Quick Actions
 * - เลือกสิทธิ์ทั้งหมด
 * - ยกเลิกสิทธิ์ทั้งหมด
 * - คัดลอกสิทธิ์จากผู้ใช้อื่น (พร้อมตัวอย่างสิทธิ์)
 */
const PermissionQuickActions = ({
  accounts,
  selectedAccUser,
  menus,
  onSelectAll,
  onClearAll,
  onCopyFrom,
}: PermissionQuickActionsProps) => {
  // States สำหรับจัดการ Dropdown และ Preview
  const [showCopyList, setShowCopyList] = useState(false); // แสดง/ซ่อน dropdown
  const [previewUser, setPreviewUser] = useState<string | null>(null); // Username ที่กำลัง preview
  const [previewPermissions, setPreviewPermissions] = useState<AccountPermission[]>([]); // สิทธิ์ที่ preview
  const [loadingPreview, setLoadingPreview] = useState(false); // สถานะกำลังโหลด preview
  const [searchCopy, setSearchCopy] = useState(''); // คำค้นหาใน dropdown
  
  // กรองรายชื่อ: เอาเฉพาะผู้ใช้อื่นที่ไม่ใช่คนที่เลือกอยู่
  const otherAccounts = accounts.filter((acc) => acc.acc_user !== selectedAccUser);
  
  // กรองตามคำค้นหา (ชื่อ, นามสกุล, username, ตำแหน่ง)
  const filteredOtherAccounts = otherAccounts.filter((acc) => {
    if (!searchCopy) return true;
    const searchLower = searchCopy.toLowerCase();
    return (
      acc.acc_fname.toLowerCase().includes(searchLower) ||
      acc.acc_lname.toLowerCase().includes(searchLower) ||
      acc.acc_user.toLowerCase().includes(searchLower) ||
      (acc.acc_duty && acc.acc_duty.toLowerCase().includes(searchLower))
    );
  });

  // ฟังก์ชันคัดลอกสิทธิ์
  const handleCopyFrom = (sourceAccUser: string) => {
    onCopyFrom(sourceAccUser);
    setShowCopyList(false);
    setPreviewUser(null);
  };

  // ฟังก์ชันโหลด Preview สิทธิ์ของผู้ใช้อื่น
  const handlePreview = async (accUser: string) => {
    // ถ้ากด preview คนเดิมอีกรอบ = ปิด preview
    if (previewUser === accUser) {
      setPreviewUser(null);
      return;
    }

    setLoadingPreview(true);
    setPreviewUser(accUser);
    try {
      const permissions = await permissionsApi.getAccountPermissions(accUser);
      setPreviewPermissions(Array.isArray(permissions) ? permissions : []);
    } catch (error) {
      console.error('Failed to load permissions:', error);
      setPreviewPermissions([]);
    } finally {
      setLoadingPreview(false);
    }
  };

  const getMenuWithPermissions = () => {
    if (!previewUser || previewPermissions.length === 0) return [];

    const parentMenus = menus.filter((m) => m.parent_id === null);
    return parentMenus.map((parent) => {
      const children = menus.filter((m) => m.parent_id === parent.id);
      const childrenWithPerms = children
        .map((child) => {
          const perm = previewPermissions.find((p) => p.menu_id === child.id);
          return { menu: child, permissions: perm };
        })
        .filter((item) => item.permissions && (
          item.permissions.can_view ||
          item.permissions.can_create ||
          item.permissions.can_update ||
          item.permissions.can_delete ||
          item.permissions.can_export ||
          item.permissions.can_print ||
          item.permissions.can_approve
        ));

      return {
        parent,
        children: childrenWithPerms,
      };
    }).filter((group) => group.children.length > 0);
  };

  const menuWithPermissions = getMenuWithPermissions();
  const totalMenus = menus.filter((m) => m.parent_id !== null).length;
  const grantedMenus = previewPermissions.filter((p) => 
    p.can_view || p.can_create || p.can_update || p.can_delete || 
    p.can_export || p.can_print || p.can_approve
  ).length;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">การจัดการแบบรวดเร็ว</h3>
        <p className="mt-1 text-sm text-gray-600">เลือก/ยกเลิกทั้งหมด หรือคัดลอกสิทธิ์จากผู้ใช้อื่น</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onSelectAll}
          className="inline-flex items-center gap-2 border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <TbCheck size={18} />
          เลือกทั้งหมด
        </button>

        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-2 border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <TbX size={18} />
          ยกเลิกทั้งหมด
        </button>

        {otherAccounts.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowCopyList(!showCopyList);
                setPreviewUser(null);
                setSearchCopy('');
              }}
              className="inline-flex items-center gap-2 border border-orange-500 bg-orange-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-orange-600"
            >
              <TbCopy size={18} />
              คัดลอกจากผู้อื่น
              <TbChevronDown size={16} />
            </button>

            {showCopyList && (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => {
                    setShowCopyList(false);
                    setSearchCopy('');
                    setPreviewUser(null);
                  }}
                />

                {/* Dropdown */}
                <div className="absolute left-0 top-full z-20 mt-2 flex gap-4">
                  {/* User List */}
                  <div className="w-80 border border-gray-300 bg-white shadow-lg">
                    <div className="border-b border-gray-300 bg-gray-50 px-3 py-2">
                      <div className="mb-2 text-xs font-semibold text-gray-900">
                        เลือกผู้ใช้ที่ต้องการคัดลอกสิทธิ์
                      </div>
                      <div className="flex items-center gap-2 border border-gray-200 bg-white px-2 py-1.5">
                        <TbSearch size={14} className="text-gray-400" />
                        <input
                          type="text"
                          value={searchCopy}
                          onChange={(e) => setSearchCopy(e.target.value)}
                          placeholder="ค้นหาชื่อหรือ username"
                          className="w-full bg-transparent text-xs text-gray-900 outline-none placeholder:text-gray-400"
                        />
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {filteredOtherAccounts.length === 0 ? (
                        <div className="px-3 py-6 text-center text-xs text-gray-500">
                          ไม่พบผู้ใช้ที่ค้นหา
                        </div>
                      ) : (
                        filteredOtherAccounts.map((account) => (
                          <div
                            key={account.acc_user}
                            className={`border-b border-gray-200 ${
                              previewUser === account.acc_user ? 'bg-gray-200' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 px-3 py-2">
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm font-medium text-gray-900">
                                  {account.acc_fname} {account.acc_lname}
                                </div>
                                <div className="truncate text-xs text-gray-500">
                                  @{account.acc_user}
                                  {account.acc_duty && ` • ${account.acc_duty}`}
                                </div>
                              </div>
                              <div className="flex flex-shrink-0 gap-1">
                                <button
                                  type="button"
                                  onClick={() => handlePreview(account.acc_user)}
                                  className="border border-gray-300 bg-white p-1.5 text-gray-600 hover:bg-gray-100"
                                  title="ดูสิทธิ์"
                                >
                                  <TbEye size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyFrom(account.acc_user)}
                                  className="border border-orange-500 bg-orange-500 p-1.5 text-white hover:bg-orange-600"
                                  title="คัดลอก"
                                >
                                  <TbCopy size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Preview Panel */}
                  {previewUser && (
                    <div className="w-96 border border-gray-300 bg-white shadow-lg">
                      <div className="border-b border-gray-300 bg-orange-500 px-3 py-2 text-white">
                        <div className="flex items-center gap-2">
                          <TbInfoCircle size={16} />
                          <span className="truncate text-xs font-semibold">
                            ตัวอย่างสิทธิ์:{' '}
                            {accounts.find((a) => a.acc_user === previewUser)?.acc_fname}
                          </span>
                        </div>
                      </div>

                      {loadingPreview ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="h-6 w-6 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
                        </div>
                      ) : (
                        <div className="max-h-96 overflow-y-auto">
                          <div className="sticky top-0 border-b border-gray-200 bg-gray-50 px-3 py-2">
                            <div className="text-xs text-gray-600">
                              มีสิทธิ์เข้าถึง{' '}
                              <span className="font-bold text-gray-900">
                                {grantedMenus}/{totalMenus}
                              </span>{' '}
                              เมนู
                            </div>
                          </div>

                          {menuWithPermissions && menuWithPermissions.length > 0 ? (
                            <div>
                              {menuWithPermissions.map((group, idx) => (
                                <div key={idx}>
                                  {/* Parent Menu Header */}
                                  <div className="border-b border-gray-200 bg-gray-100 px-3 py-2">
                                    <div className="flex items-center justify-between">
                                      <div className="text-xs font-bold text-gray-900">
                                        {group.parent.name}
                                      </div>
                                      <div className="text-xs font-medium text-gray-600">
                                        {group.children.length} เมนู
                                      </div>
                                    </div>
                                  </div>

                                  {/* Children Menus with Permissions */}
                                  {group.children.map((item, childIdx) => {
                                    const perms = item.permissions!;
                                    const permissionItems = [];
                                    if (perms.can_view) permissionItems.push({ label: 'ดู', icon: TbEye });
                                    if (perms.can_create) permissionItems.push({ label: 'เพิ่ม', icon: TbPlus });
                                    if (perms.can_update) permissionItems.push({ label: 'แก้ไข', icon: TbEdit });
                                    if (perms.can_delete) permissionItems.push({ label: 'ลบ', icon: TbTrash });
                                    if (perms.can_export) permissionItems.push({ label: 'ส่งออก', icon: TbFileExport });
                                    if (perms.can_print) permissionItems.push({ label: 'พิมพ์', icon: TbPrinter });
                                    if (perms.can_approve) permissionItems.push({ label: 'อนุมัติ', icon: TbCircleCheck });

                                    return (
                                      <div
                                        key={childIdx}
                                        className="border-b border-gray-200 px-3 py-2.5 hover:bg-gray-50"
                                      >
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="flex-1">
                                            <div className="text-xs font-medium text-gray-900">
                                              {item.menu.name}
                                            </div>
                                            <div className="mt-1.5 flex flex-wrap gap-1">
                                              {permissionItems.map((perm, i) => {
                                                const Icon = perm.icon;
                                                return (
                                                  <span
                                                    key={i}
                                                    className="inline-flex items-center gap-1 bg-gray-200 px-1.5 py-0.5 text-xs font-medium text-gray-800"
                                                  >
                                                    <Icon size={12} />
                                                    {perm.label}
                                                  </span>
                                                );
                                              })}
                                            </div>
                                          </div>
                                          <div className="flex-shrink-0 text-xs font-bold text-gray-900">
                                            {permissionItems.length}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="px-3 py-6 text-center text-xs text-gray-500">
                              ไม่มีสิทธิ์ในเมนูใด ๆ
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionQuickActions;
