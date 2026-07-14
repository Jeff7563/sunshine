import { useState } from 'react';
import { Button, SectionTitle } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbTool, TbGift, TbBox } from 'react-icons/tb';
import { LineTabs } from '@/components/navigation/LineTabs';
import { Alert } from '@/utils/alerts/sweetalert';
import { findFreebieByCode } from '@/regionAPI/sl/sl_sales_shared/utils/accessoryHelpers';

interface SharedAccessoriesFormProps {
  accessories: any[];
  setField: (field: string, value: any) => void;
  removeAccessory: (id: number) => void;
  accessoryTotal: number;
  giftTotal: number;
  giftVat: number;
  nonGiftTotal: number;
  paidOnBehalf: number;
  totalWithGift: number;
  vehiclePrice: number;
  isFinance?: boolean;
  vehiclePriceWithAccessories?: number;
  onOpenAccessoryLookup?: (ctx: { isGift: boolean; type: 'internal' | 'external' }) => void;
  onOpenFreebieSet?: () => void;
  freebieCatalog?: Array<{ freebie_code: string; freebie_name: string; amount?: number }>;
  showGiftStatus?: boolean;
}

const ACCESSORY_TABS = [
  { id: 'equipment', label: 'อุปกรณ์', icon: TbTool },
  { id: 'freebie', label: 'ของแถม', icon: TbGift },
] as const;

type AccTab = (typeof ACCESSORY_TABS)[number]['id'];

export const SharedAccessoriesForm: React.FC<SharedAccessoriesFormProps> = ({
  accessories,
  setField,
  removeAccessory,
  accessoryTotal,
  giftTotal,
  nonGiftTotal,
  paidOnBehalf,
  totalWithGift,
  vehiclePrice,
  isFinance = false,
  vehiclePriceWithAccessories,
  onOpenAccessoryLookup,
  onOpenFreebieSet,
  freebieCatalog = [],
  showGiftStatus = false,
}) => {
  const [activeTab, setActiveTab] = useState<AccTab>('equipment');

  const equipmentItems = accessories.filter((a) => a.is_gift !== 'Y' && a.status !== 'pending');
  const freebieItems = accessories.filter((a) => a.is_gift === 'Y' && a.status !== 'pending');
  const displayItems = activeTab === 'equipment' ? equipmentItems : freebieItems;

  const addItem = () => {
    const ctx = { isGift: activeTab === 'freebie', type: 'internal' as const };
    if (onOpenAccessoryLookup) {
      onOpenAccessoryLookup(ctx);
      return;
    }
    const newId = Date.now();
    setField('accessories', [
      ...accessories,
      {
        id: newId,
        code: '',
        name: '',
        is_gift: activeTab === 'freebie' ? 'Y' : 'N',
        quantity: 1,
        unit_price: 0,
        discount: 0,
        type: 'internal',
        stock_remain: 0,
        status: 'normal',
      },
    ]);
  };

  const updateAcc = (id: number, field: string, value: any) => {
    setField(
      'accessories',
      accessories.map((a) => (a.id === id ? { ...a, [field]: value } : a)),
    );
  };

  const validateCode = async (acc: any) => {
    if (!acc.code?.trim()) {
      await Alert.warning('รหัสไม่ถูกต้อง', 'กรุณาระบุรหัสอุปกรณ์/ของแถม');
      return false;
    }
    if (freebieCatalog.length > 0) {
      const found = findFreebieByCode(freebieCatalog, acc.code);
      if (!found) {
        await Alert.warning('รหัสไม่ถูกต้อง', 'ไม่พบรหัสอุปกรณ์/ของแถมในระบบ');
        return false;
      }
      updateAcc(acc.id, 'name', found.freebie_name);
      updateAcc(acc.id, 'unit_price', Number(found.amount ?? acc.unit_price ?? 0));
      const stock = Number(acc.stock_remain ?? 0);
      if (acc.is_gift === 'Y' && stock <= 0) {
        const result = await Alert.confirm('สต๊อกของแถมไม่เพียงพอ', 'ต้องการบันทึกเป็นค้างของแถมหรือไม่?');
        if (result.isConfirmed) {
          updateAcc(acc.id, 'status', 'pending');
        }
      }
    }
    return true;
  };

  const tableHeaders = ['#', 'ประเภทของแถม', 'รหัส', 'ชื่ออุปกรณ์', 'จำนวน', 'ราคา/หน่วย', 'สต๊อกคงเหลือ'];
  if (showGiftStatus && activeTab === 'freebie') tableHeaders.push('สถานะ');
  tableHeaders.push('');

  const renderTable = (items: any[]) => (
    <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {tableHeaders.map((h) => (
              <th key={h || 'actions'} className="px-4 py-3 text-left whitespace-nowrap first:rounded-tl-xl">
                <span className="text-[13px] font-bold text-gray-600">{h}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.length === 0 ? (
            <tr>
              <td colSpan={tableHeaders.length} className="py-12 text-center text-gray-400">
                <TbTool className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <span className="text-sm font-medium">ยังไม่มีรายการ</span>
              </td>
            </tr>
          ) : (
            items.map((acc, index) => (
              <tr key={acc.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-2 text-center text-gray-500 w-12">{index + 1}</td>
                <td className="px-4 py-2 w-32">
                  <select
                    value={acc.type || 'internal'}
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
                    placeholder="รหัส"
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-primary-500 font-normal"
                  />
                </td>
                <td className="px-4 py-2 min-w-[160px]">
                  <input
                    type="text"
                    value={acc.name || ''}
                    onChange={(e) => updateAcc(acc.id, 'name', e.target.value)}
                    placeholder="ชื่ออุปกรณ์"
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-primary-500 font-normal"
                  />
                </td>
                <td className="px-4 py-2 w-20">
                  <input
                    type="number"
                    value={acc.quantity || 1}
                    min={1}
                    onChange={(e) => updateAcc(acc.id, 'quantity', Number(e.target.value))}
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm text-center outline-none focus:border-primary-500"
                  />
                </td>
                <td className="px-4 py-2 w-28">
                  <input
                    type="number"
                    placeholder="0.00"
                    value={acc.unit_price === 0 ? '' : acc.unit_price}
                    onChange={(e) => updateAcc(acc.id, 'unit_price', Number(e.target.value) || 0)}
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm text-right outline-none focus:border-primary-500 placeholder:text-gray-300"
                  />
                </td>
                <td className="px-4 py-2 w-24 text-right text-gray-600 tabular-nums">
                  {acc.stock_remain ?? '-'}
                </td>
                {showGiftStatus && activeTab === 'freebie' && (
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
                )}
                <td className="px-4 py-2 text-center w-12">
                  <button
                    type="button"
                    onClick={() => removeAccessory(acc.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <FaTrash className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800">
          อุปกรณ์ & ของแถม
        </SectionTitle>
        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <div className="px-4 py-2.5 text-sm font-bold text-gray-700">รวมมูลค่า</div>
          <div className="px-6 py-2.5 text-base font-black text-gray-900 bg-[#a5f3fc] min-w-[140px] text-right tabular-nums">
            {totalWithGift.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <LineTabs
          tabs={ACCESSORY_TABS.map((t) => ({ id: t.id, label: t.label }))}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as AccTab)}
          className="!static !border-none !px-0"
        />
        <div className="flex flex-wrap items-center gap-2">
          {onOpenFreebieSet && (
            <Button variant="outline" size="sm" icon={TbBox} onClick={onOpenFreebieSet}>
              เลือก Set ของแถม
            </Button>
          )}
          <Button variant="primary" size="sm" icon={FaPlus} onClick={addItem}>
            เพิ่มรายการ (ภายใน/ภายนอก)
          </Button>
        </div>
      </div>

      {renderTable(displayItems)}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-gray-800 pb-2 border-b border-gray-100">สรุปของแถม</h4>
          <div className="flex justify-between">
            <span className="text-gray-600">มูลค่าของแถม</span>
            <span className="font-semibold tabular-nums">{giftTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-gray-800 pb-2 border-b border-gray-100">สรุปราคา</h4>
          {isFinance && (
            <div className="flex justify-between items-center">
              <span className="text-gray-600">ยอดจ่ายแทนลูกค้า</span>
              <input
                type="text"
                value={paidOnBehalf || ''}
                onChange={(e) => setField('paidOnBehalf', Number(e.target.value.replace(/[^0-9.]/g, '')))}
                className="w-32 bg-gray-50 border border-gray-200 rounded px-2 py-1 text-right outline-none focus:border-primary-500 font-semibold"
                placeholder="0.00"
              />
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">ราคาอุปกรณ์</span>
            <span className="font-semibold tabular-nums">{nonGiftTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-gray-100">
            <span className="font-bold text-gray-800">ราคาขายรถรวมอุปกรณ์</span>
            <span className="font-black text-amber-700 tabular-nums">
              {(vehiclePriceWithAccessories ?? (vehiclePrice || 0) + accessoryTotal).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
