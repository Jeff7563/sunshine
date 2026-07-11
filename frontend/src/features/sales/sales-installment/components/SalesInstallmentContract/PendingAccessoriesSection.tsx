import { TbTrash } from 'react-icons/tb';
import { SectionTitle } from '@/components';
import { findFreebieByCode } from '@/regionAPI/sl/sl_sales_shared/utils/accessoryHelpers';
import { Alert } from '@/utils/alerts/sweetalert';

export const PendingAccessoriesSection = ({
  accessories,
  setField,
  removeAccessory,
  freebieCatalog = [],
}: {
  accessories: any[];
  setField: (field: string, value: any) => void;
  removeAccessory: (id: number) => void;
  freebieCatalog?: any[];
}) => {
  const pendingItems = accessories.filter((a) => a.status === 'pending');
  const normalItems = accessories.filter((a) => a.status !== 'pending');

  const updateAcc = (id: number, field: string, value: any) => {
    setField(
      'accessories',
      accessories.map((a) => (a.id === id ? { ...a, [field]: value } : a)),
    );
  };

  const validateCode = async (acc: any) => {
    if (!acc.code?.trim()) {
      await Alert.warning('รหัสไม่ถูกต้อง', 'กรุณาระบุรหัสอุปกรณ์/ของแถม');
      return;
    }
    if (freebieCatalog.length > 0 && !findFreebieByCode(freebieCatalog, acc.code)) {
      await Alert.warning('รหัสไม่ถูกต้อง', 'ไม่พบรหัสอุปกรณ์/ของแถมในระบบ');
    }
  };

  const renderTable = (items: any[]) => (
    <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {['#', 'ประเภทของแถม', 'รหัส', 'ชื่ออุปกรณ์', 'จำนวน', 'ราคา/หน่วย', 'สต๊อกคงเหลือ', 'สถานะ', ''].map((h) => (
              <th key={h} className="px-4 py-3 text-left whitespace-nowrap text-[13px] font-bold text-gray-600">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.length === 0 ? (
            <tr>
              <td colSpan={9} className="py-8 text-center text-gray-400 text-sm">ไม่มีรายการ</td>
            </tr>
          ) : (
            items.map((acc, index) => (
              <tr key={acc.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-2 text-center text-gray-500 w-12">{index + 1}</td>
                <td className="px-4 py-2 w-32">
                  <select
                    value={acc.type || acc.source || 'internal'}
                    onChange={(e) => updateAcc(acc.id, 'type', e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-primary-500"
                  >
                    <option value="internal">ภายใน</option>
                    <option value="external">ภายนอก</option>
                  </select>
                </td>
                <td className="px-4 py-2 w-28">
                  <input
                    type="text"
                    value={acc.code || ''}
                    onBlur={() => validateCode(acc)}
                    onChange={(e) => updateAcc(acc.id, 'code', e.target.value)}
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-primary-500"
                  />
                </td>
                <td className="px-4 py-2 min-w-[160px]">
                  <input
                    type="text"
                    value={acc.name || ''}
                    onChange={(e) => updateAcc(acc.id, 'name', e.target.value)}
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-primary-500"
                  />
                </td>
                <td className="px-4 py-2 w-20">
                  <input
                    type="number"
                    min={1}
                    value={acc.quantity || 1}
                    onChange={(e) => updateAcc(acc.id, 'quantity', Number(e.target.value))}
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm text-center outline-none focus:border-primary-500"
                  />
                </td>
                <td className="px-4 py-2 w-28">
                  <input
                    type="number"
                    value={acc.unit_price === 0 ? '' : acc.unit_price}
                    placeholder="0.00"
                    onChange={(e) => updateAcc(acc.id, 'unit_price', Number(e.target.value))}
                    disabled={acc.is_gift === 'Y'}
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm text-right outline-none focus:border-primary-500"
                  />
                </td>
                <td className="px-4 py-2 w-24 text-right text-gray-600 tabular-nums">{acc.stock_remain ?? '-'}</td>
                <td className="px-4 py-2 w-32">
                  <select
                    value={acc.status || 'normal'}
                    onChange={(e) => updateAcc(acc.id, 'status', e.target.value)}
                    className={`w-full rounded-md px-2 py-1.5 text-sm outline-none border ${acc.status === 'pending' ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-green-50 border-green-200 text-green-700'}`}
                  >
                    <option value="normal">ปกติ</option>
                    <option value="pending">ค้างของแถม</option>
                  </select>
                </td>
                <td className="px-4 py-2 text-center w-12">
                  <button
                    type="button"
                    onClick={() => removeAccessory(acc.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <TbTrash className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  if (pendingItems.length === 0 && normalItems.filter((a) => a.is_gift === 'Y').length === 0) {
    return null;
  }

  return (
    <div className="space-y-6 pt-6 border-t border-gray-100">
      <SectionTitle as="h3" className="text-base font-bold text-gray-800">
        รายการค้างของแถม
      </SectionTitle>
      {renderTable(pendingItems)}
      {pendingItems.length === 0 && (
        <p className="text-sm text-gray-500 px-1">เมื่อสต๊อกของแถมไม่เพียงพอ ระบบจะบันทึกเป็นรายการค้างของแถม — สามารถเปลี่ยนสถานะได้ในตารางด้านบน (แท็บของแถม)</p>
      )}
    </div>
  );
};
