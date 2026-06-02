import React from 'react';
import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';

export const AccessoriesTab = ({ formState, mocks }: any) => {
  const { formData, setField } = formState;
  
  // Ensure accessories array exists
  const accessories = formData.accessories || [];

  const addAccessory = () => {
    setField('accessories', [...accessories, { id: Date.now(), code: '', name: '', qty: 1, price: 0, total: 0 }]);
  };

  const removeAccessory = (id: number) => {
    setField('accessories', accessories.filter((a: any) => a.id !== id));
  };

  const updateAccessory = (id: number, field: string, value: any) => {
    setField('accessories', accessories.map((a: any) => {
      if (a.id === id) {
        const newAcc = { ...a, [field]: value };
        if (field === 'qty' || field === 'price') {
          newAcc.total = newAcc.qty * newAcc.price;
        }
        return newAcc;
      }
      return a;
    }));
  };

  const inputCls = "w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500";
  const thCls = "bg-orange-50 px-4 py-3 text-left text-[13px] font-bold text-orange-800 border-b-2 border-orange-200";

  return (
    <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-bold text-gray-800">รายการของแถม</h3>
          <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg shadow-sm">{accessories.length} รายการ</span>
        </div>
        <Button variant="primary" size="sm" icon={FaPlus} onClick={addAccessory}>
          เพิ่มของแถม
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className={thCls} style={{ width: '60px' }}>ลำดับ</th>
              <th className={thCls} style={{ width: '150px' }}>รหัสสินค้า</th>
              <th className={thCls}>ชื่อสินค้า / รายละเอียด</th>
              <th className={thCls} style={{ width: '100px' }}>จำนวน</th>
              <th className={thCls} style={{ width: '120px' }}>ราคาต่อหน่วย</th>
              <th className={thCls} style={{ width: '120px' }}>ราคารวม</th>
              <th className={thCls} style={{ width: '60px' }}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {accessories.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm italic text-gray-400">
                  ไม่มีข้อมูลรายการของแถม
                </td>
              </tr>
            ) : (
              accessories.map((acc: any, index: number) => (
                <tr key={acc.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium text-gray-500 text-center">{index + 1}</td>
                  <td className="px-4 py-3">
                    <input className={inputCls} value={acc.code} onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)} placeholder="รหัส" />
                  </td>
                  <td className="px-4 py-3">
                    <input className={inputCls} value={acc.name} onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)} placeholder="รายละเอียดของแถม" />
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" className={inputCls} value={acc.qty} onChange={(e) => updateAccessory(acc.id, 'qty', Number(e.target.value))} />
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" className={inputCls} value={acc.price} onChange={(e) => updateAccessory(acc.id, 'price', Number(e.target.value))} />
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" className={`${inputCls} bg-gray-50 font-bold text-gray-600`} value={acc.total} readOnly />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button 
                      onClick={() => removeAccessory(acc.id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
