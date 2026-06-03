import React from 'react';
import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import { UnitInput } from '../../../../components/SalesUI';
import DataGrid, { DataGridColumn } from '@/components/data-display/DataGrid';

export const AccessoriesTab = ({ formState, mocks, readOnly }: any) => {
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
          newAcc.total = (Number(newAcc.qty) || 0) * (Number(newAcc.price) || 0);
        }
        return newAcc;
      }
      return a;
    }));
  };

  const thCls = "bg-orange-50 text-orange-800 text-[13px] font-bold border-b-2 border-orange-200";

  const columns: DataGridColumn<any>[] = [
    { 
      key: 'seq', 
      header: 'ลำดับ', 
      width: '60px', 
      align: 'center',
      headerClassName: thCls,
      render: (_, index) => <span className="font-medium text-gray-500">{index + 1}</span> 
    },
    { 
      key: 'code', 
      header: 'รหัสสินค้า', 
      width: '150px',
      headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel value={acc.code} onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)} placeholder="รหัส" className="!h-[36px]" />
      )
    },
    { 
      key: 'name', 
      header: 'ชื่อสินค้า / รายละเอียด',
      headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel value={acc.name} onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)} placeholder="รายละเอียดของแถม" className="!h-[36px]" />
      )
    },
    { 
      key: 'qty', 
      header: 'จำนวน', 
      width: '120px',
      headerClassName: thCls,
      render: (acc) => (
        <UnitInput type="text" value={acc.qty} onChange={(e) => updateAccessory(acc.id, 'qty', e.target.value)} unit="ชิ้น" className="!h-[36px]" />
      )
    },
    { 
      key: 'price', 
      header: 'ราคาต่อหน่วย', 
      width: '140px',
      headerClassName: thCls,
      render: (acc) => (
        <UnitInput type="text" value={acc.price} onChange={(e) => updateAccessory(acc.id, 'price', e.target.value)} unit="บาท" className="!h-[36px]" />
      )
    },
    { 
      key: 'total', 
      header: 'ราคารวม', 
      width: '140px',
      headerClassName: thCls,
      render: (acc) => (
        <UnitInput type="text" className="!bg-gray-50 font-bold text-gray-600 !h-[36px]" value={acc.total} readOnly unit="บาท" />
      )
    },
    ...(readOnly ? [] : [{ 
      key: 'actions', 
      header: '', 
      width: '60px', 
      align: 'center',
      headerClassName: thCls,
      render: (acc: any) => (
        <button 
          onClick={() => removeAccessory(acc.id)}
          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <FaTrash />
        </button>
      )
    }]) as DataGridColumn<any>[]
  ];

  return (
    <fieldset disabled={readOnly} className={`space-y-4 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-bold text-gray-800">รายการของแถม</h3>
          <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg shadow-sm">{accessories.length} รายการ</span>
        </div>
        {!readOnly && (
          <Button variant="primary" size="sm" icon={FaPlus} onClick={addAccessory}>
            เพิ่มของแถม
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <DataGrid
          columns={columns}
          data={accessories}
          emptyMessage={<span className="italic text-gray-400">ไม่มีข้อมูลรายการของแถม</span>}
        />
      </div>

    </fieldset>
  );
};
