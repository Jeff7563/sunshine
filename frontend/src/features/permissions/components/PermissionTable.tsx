import { permissionColumns } from '../constants';
import type { MenuTreeItem, PermissionFlags } from '../types';

interface PermissionTableProps {
  menuTree: MenuTreeItem[]; // เมนูแบบ tree (Parent + Children)
  permissions: Record<number, PermissionFlags>; // สิทธิ์ของผู้ใช้ (key = menu_id)
  onUpdatePermission: (menuId: number, key: keyof PermissionFlags, checked: boolean) => void; // ฟังก์ชันอัปเดตสิทธิ์เดียว
  onToggleAllForMenu: (menuId: number, checked: boolean) => void; // ฟังก์ชันเลือก/ยกเลิกสิทธิ์ทั้งหมดของเมนูหนึ่ง
}

/**
 * Component แสดงตารางสิทธิ์แบบกลุ่ม (Card-based groups)
 * แต่ละกลุ่ม = เมนูหลัก (Parent) + เมนูย่อย (Children)
 */
const PermissionTable = ({
  menuTree,
  permissions,
  onUpdatePermission,
  onToggleAllForMenu,
}: PermissionTableProps) => {
  return (
    <div className="space-y-4">
      {menuTree.map((parent) => {
        const childrenWithPermissions = parent.children.filter((menu) => {
          const current = permissions[menu.id];
          return current && permissionColumns.some((col) => current[col.key]);
        });

        const totalMenus = parent.children.length;
        const menusWithPermissions = childrenWithPermissions.length;

        return (
          <div key={parent.id} className="border border-gray-200 bg-white shadow-sm">
            {/* Header - Parent Menu */}
            <div className="border-b border-gray-200 bg-gray-200 px-5 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{parent.name}</h3>
                  <p className="mt-1 text-xs text-gray-600">{parent.code}</p>
                </div>
                <div className="text-sm font-medium text-gray-700">
                  {menusWithPermissions}/{totalMenus}
                </div>
              </div>
            </div>

            {/* Children Menu List */}
            <div className="divide-y divide-gray-200">
              {parent.children.map((menu) => {
                const current = permissions[menu.id] || {
                  can_view: false,
                  can_create: false,
                  can_update: false,
                  can_delete: false,
                  can_export: false,
                  can_print: false,
                  can_approve: false,
                };
                const allEnabled = permissionColumns.every((column) => current[column.key]);

                return (
                  <div key={menu.id} className="px-5 py-4 hover:bg-gray-50">
                    {/* Menu Name */}
                    <div className="mb-3">
                      <div className="font-medium text-gray-900">{menu.name}</div>
                      <div className="text-xs text-gray-500">{menu.code}</div>
                    </div>

                    {/* Permission Controls */}
                    <div className="flex flex-wrap items-center gap-4">
                      {/* Select All */}
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={allEnabled}
                          onChange={(event) => onToggleAllForMenu(menu.id, event.target.checked)}
                          className="h-4 w-4 border-gray-300 text-orange-500 focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">ทั้งหมด</span>
                      </label>

                      {/* Individual Permissions */}
                      <div className="flex flex-wrap gap-4">
                        {permissionColumns.map((column) => (
                          <label key={column.key} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={current[column.key]}
                              onChange={(event) =>
                                onUpdatePermission(menu.id, column.key, event.target.checked)
                              }
                              className="h-4 w-4 border-gray-300 text-orange-500 focus:ring-orange-500"
                            />
                            <span className="text-sm text-gray-700">{column.short || column.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PermissionTable;
