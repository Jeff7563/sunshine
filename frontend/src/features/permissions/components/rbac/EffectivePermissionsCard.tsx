import type { UserEffectivePermission } from '../../types/permission.types';
import { PermissionCard } from './PermissionCard';

type EffectivePermissionsCardProps = {
  loading: boolean;
  permissions: UserEffectivePermission[];
};

export const EffectivePermissionsCard = ({ loading, permissions }: EffectivePermissionsCardProps) => {
  return (
    <PermissionCard title="Effective Permissions" description="ผลลัพธ์สิทธิ์ที่เกิดขึ้นจริงหลังรวมทั้งหมด">
      {loading ? (
        <div className="flex h-24 items-center justify-center">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      ) : (
        <div className="max-h-[20rem] overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-600">
                <th className="px-2 py-2">เมนู</th>
                <th className="px-2 py-2 text-center">ดู</th>
                <th className="px-2 py-2 text-center">เพิ่ม</th>
                <th className="px-2 py-2 text-center">แก้ไข</th>
                <th className="px-2 py-2 text-center">ยกเลิก</th>
                <th className="px-2 py-2 text-center">Export</th>
                <th className="px-2 py-2 text-center">พิมพ์</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permissions.map((row) => (
                <tr key={row.menu_code}>
                  <td className="px-2 py-2">
                    <p className="font-medium text-slate-900">{row.menu_name}</p>
                    <p className="text-xs text-slate-500">{row.menu_code}</p>
                  </td>
                  <td className="px-2 py-2 text-center">{row.can_view ? 'Y' : '-'}</td>
                  <td className="px-2 py-2 text-center">{row.can_create ? 'Y' : '-'}</td>
                  <td className="px-2 py-2 text-center">{row.can_update ? 'Y' : '-'}</td>
                  <td className="px-2 py-2 text-center">{row.can_cancel ? 'Y' : '-'}</td>
                  <td className="px-2 py-2 text-center">{row.can_export ? 'Y' : '-'}</td>
                  <td className="px-2 py-2 text-center">{row.can_print ? 'Y' : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PermissionCard>
  );
};
