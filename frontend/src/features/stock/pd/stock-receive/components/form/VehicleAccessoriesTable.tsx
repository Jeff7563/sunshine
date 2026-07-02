import { TbPlus, TbTrash } from 'react-icons/tb';
import { Button } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import type { ReceiveAccessoryItem } from '@/regionAPI/st/st_stock_receive/types';

type Props = {
  accessories: ReceiveAccessoryItem[];
  onChange: (items: ReceiveAccessoryItem[]) => void;
  isReadOnly?: boolean;
};

const emptyRow = (): ReceiveAccessoryItem => ({
  id: Date.now(),
  code: '',
  name: '',
  price: 0,
  quantity: 1,
  includeName: true,
});

const VehicleAccessoriesTable = ({ accessories, onChange, isReadOnly = false }: Props) => {
  const updateRow = (id: number, patch: Partial<ReceiveAccessoryItem>) => {
    onChange(accessories.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const removeRow = (id: number) => {
    onChange(accessories.filter((row) => row.id !== id));
  };

  const addRow = () => {
    onChange([...accessories, emptyRow()]);
  };

  return (
    <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div>
          <BodyText as="h4" className="text-sm font-bold text-slate-800">อะไหล่ตกแต่ง</BodyText>
          <BodyText as="p" className="text-[11px] text-slate-500 mt-0.5">บันทึกอะไหล่ตกแต่งที่มากับรถคันนี้</BodyText>
        </div>
        {!isReadOnly && (
          <Button variant="outline" size="sm" icon={TbPlus} onClick={addRow} className="h-8 text-xs">
            เพิ่มรายการ
          </Button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-slate-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left font-semibold w-28">รหัส</th>
              <th className="px-3 py-2 text-left font-semibold min-w-[180px]">ชื่อ</th>
              <th className="px-3 py-2 text-right font-semibold w-28">ราคา</th>
              <th className="px-3 py-2 text-right font-semibold w-24">จำนวน</th>
              {!isReadOnly && <th className="px-3 py-2 w-12" />}
            </tr>
          </thead>
          <tbody>
            {accessories.length === 0 ? (
              <tr>
                <td colSpan={isReadOnly ? 4 : 5} className="px-4 py-6 text-center text-slate-400 text-xs">
                  ยังไม่มีอะไหล่ตกแต่ง — กดเพิ่มรายการเพื่อบันทึก
                </td>
              </tr>
            ) : (
              accessories.map((row) => (
                <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                  <td className="px-2 py-1.5">
                    <input
                      type="text"
                      value={row.code}
                      onChange={(e) => updateRow(row.id, { code: e.target.value })}
                      readOnly={isReadOnly}
                      placeholder="รหัส"
                      className="w-full px-2 py-1.5 rounded border border-slate-200 text-xs outline-none focus:border-primary-400 disabled:bg-slate-50"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center gap-2">
                      {!isReadOnly && (
                        <label className="flex items-center gap-1 shrink-0 cursor-pointer" title="ใส่ชื่อ">
                          <input
                            type="checkbox"
                            checked={row.includeName !== false}
                            onChange={(e) => updateRow(row.id, { includeName: e.target.checked })}
                            className="w-3.5 h-3.5 rounded border-slate-300 text-primary-500"
                          />
                          <span className="text-[10px] text-slate-500">ชื่อ</span>
                        </label>
                      )}
                      <input
                        type="text"
                        value={row.includeName === false ? '' : row.name}
                        onChange={(e) => updateRow(row.id, { name: e.target.value })}
                        readOnly={isReadOnly || row.includeName === false}
                        placeholder={row.includeName === false ? '(ไม่ใส่ชื่อ)' : 'ชื่ออะไหล่'}
                        className="flex-1 px-2 py-1.5 rounded border border-slate-200 text-xs outline-none focus:border-primary-400 disabled:bg-slate-50 disabled:text-slate-400"
                      />
                    </div>
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.price || ''}
                      onChange={(e) => updateRow(row.id, { price: parseFloat(e.target.value) || 0 })}
                      readOnly={isReadOnly}
                      className="w-full px-2 py-1.5 rounded border border-slate-200 text-xs text-right outline-none focus:border-primary-400 disabled:bg-slate-50"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      type="number"
                      min={1}
                      value={row.quantity || ''}
                      onChange={(e) => updateRow(row.id, { quantity: parseInt(e.target.value, 10) || 1 })}
                      readOnly={isReadOnly}
                      className="w-full px-2 py-1.5 rounded border border-slate-200 text-xs text-right outline-none focus:border-primary-400 disabled:bg-slate-50"
                    />
                  </td>
                  {!isReadOnly && (
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                      >
                        <TbTrash size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VehicleAccessoriesTable;
