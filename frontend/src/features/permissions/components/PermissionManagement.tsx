import { TbStack, TbDeviceFloppy, TbRefresh, TbAlertCircle, TbFileExport } from 'react-icons/tb';
import PermissionUsersPanel from './PermissionUsersPanel';
import PermissionQuickActions from './PermissionQuickActions';
import PermissionTable from './PermissionTable';
import { usePermissionManagement } from '../hooks/usePermissionManagement';
import { exportPermissionsToExcel } from '../utils/excelExport';

/**
 * Component หลักสำหรับจัดการสิทธิ์ผู้ใช้
 * 
 * Layout:
 * - ซ้าย: รายชื่อผู้ใช้ทั้งหมด (PermissionUsersPanel)
 * - ขวา: ข้อมูลผู้ใช้ที่เลือก + Quick Actions + ตารางสิทธิ์
 */
const PermissionManagement = () => {
  // ดึงข้อมูลและ functions จาก custom hook
  const {
    accounts, // รายชื่อผู้ใช้ทั้งหมด
    selectedAccUser, // Username ของผู้ใช้ที่เลือก
    permissions, // สิทธิ์ของผู้ใช้ที่เลือก (แบบ Object)
    loading, // สถานะกำลังโหลดข้อมูล
    saving, // สถานะกำลังบันทึกข้อมูล
    search, // คำค้นหา (สำหรับกรองรายชื่อผู้ใช้)
    error, // ข้อความ Error (ถ้ามี)
    notice, // ข้อความแจ้งเตือน/สำเร็จ (ถ้ามี)
    filteredAccounts, // รายชื่อผู้ใช้หลังกรอง (ตาม search)
    menuTree, // เมนูแบบ tree structure (Parent + Children)
    selectedAccount, // ข้อมูลผู้ใช้ที่เลือก (Object)
    setSelectedAccUser, // ฟังก์ชันเลือกผู้ใช้
    setSearch, // ฟังก์ชันเปลี่ยนคำค้นหา
    updatePermission, // ฟังก์ชันอัปเดตสิทธิ์เดียว
    toggleAllForMenu, // ฟังก์ชันเลือก/ยกเลิกสิทธิ์ทั้งหมดของเมนูหนึ่งๆ
    handleSave, // ฟังก์ชันบันทึกข้อมูล
    reloadPermissions, // ฟังก์ชัน Reload ข้อมูลสิทธิ์ใหม่
    selectAllPermissions, // ฟังก์ชันเลือกสิทธิ์ทั้งหมด
    clearAllPermissions, // ฟังก์ชันยกเลิกสิทธิ์ทั้งหมด
    copyPermissionsFrom, // ฟังก์ชันคัดลอกสิทธิ์จากผู้ใช้อื่น
  } = usePermissionManagement();

  // ฟังก์ชัน Export ข้อมูลสิทธิ์ออกเป็น Excel
  const handleExportExcel = () => {
    if (!selectedAccount) return;
    exportPermissionsToExcel(menuTree, permissions, selectedAccount);
  };

  // แสดง Loading Spinner ขณะโหลดข้อมูล
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 p-6">
      {/* Header */}
      <div className="bg-orange-500 p-8 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-3 backdrop-blur-sm">
            <TbStack size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">จัดการสิทธิ์ผู้ใช้งาน</h1>
            <p className="mt-1 text-orange-100">เลือกผู้ใช้ → ใช้ Quick Actions หรือตั้งค่าเอง → บันทึก</p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 border border-red-300 bg-red-50 px-5 py-4">
          <TbAlertCircle size={20} className="mt-0.5 flex-shrink-0 text-red-600" />
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-3 border border-green-300 bg-green-50 px-5 py-4">
          <TbAlertCircle size={20} className="mt-0.5 flex-shrink-0 text-green-600" />
          <div className="text-sm text-green-700">{notice}</div>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid gap-6 lg:grid-cols-[640px_1fr]">
        {/* Left Panel - User Selection */}
        <div className="space-y-6">
          <PermissionUsersPanel
            accounts={filteredAccounts}
            selectedAccUser={selectedAccUser}
            search={search}
            onSearchChange={setSearch}
            onSelectAccount={setSelectedAccUser}
          />
        </div>

        {/* Right Panel - Permission Management */}
        <div className="space-y-6">
          {!selectedAccUser ? (
            <div className="flex min-h-[400px] items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50">
              <div className="text-center">
                <TbStack size={64} className="mx-auto text-gray-400" />
                <p className="mt-4 text-lg font-medium text-gray-600">กรุณาเลือกผู้ใช้งานก่อน</p>
                <p className="mt-1 text-sm text-gray-500">เลือกจากรายชื่อด้านซ้าย</p>
              </div>
            </div>
          ) : (
            <>
              {/* Current User Info + Actions */}
              {selectedAccount && (
                <div className="bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600">กำลังแก้ไขสิทธิ์ของ</div>
                      <div className="mt-1 text-lg font-bold text-gray-900">
                        {selectedAccount.acc_fname} {selectedAccount.acc_lname}
                      </div>
                      <div className="text-sm text-gray-500">@{selectedAccount.acc_user}</div>
                    </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleExportExcel}
                      className="border border-green-600 bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
                    >
                      <TbFileExport size={18} className="inline" /> Excel
                    </button>
                    <button
                      type="button"
                      onClick={reloadPermissions}
                      className="border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <TbRefresh size={18} className="inline" /> รีเฟรช
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:bg-gray-300"
                    >
                      {saving ? (
                        'กำลังบันทึก...'
                      ) : (
                        <span className="flex items-center gap-2">
                          <TbDeviceFloppy size={18} />
                          บันทึก
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-5">
                  <PermissionQuickActions
                    accounts={accounts}
                    selectedAccUser={selectedAccUser}
                    menus={menuTree.flatMap((parent) => [parent, ...parent.children])}
                    onSelectAll={selectAllPermissions}
                    onClearAll={clearAllPermissions}
                    onCopyFrom={copyPermissionsFrom}
                  />
                </div>
              </div>
              )}

              {/* Permission Table */}
              <div className="bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">รายละเอียดสิทธิ์แต่ละเมนู</h3>
                  <span className="text-sm text-gray-600">{menuTree.length} กลุ่มเมนู</span>
                </div>

                <PermissionTable
                  menuTree={menuTree}
                  permissions={permissions}
                  onUpdatePermission={updatePermission}
                  onToggleAllForMenu={toggleAllForMenu}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PermissionManagement;