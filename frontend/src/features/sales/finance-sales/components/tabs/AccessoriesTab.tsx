import React from 'react';
import { Button, SectionTitle } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import DataGrid, { DataGridColumn } from '@/components/data-display/DataGrid';

export const AccessoriesTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;
  
  const accessories = formData.accessories || [];

  const addAccessory = () => {
    setField('accessories', [...accessories, { id: Date.now(), code: '', name: '', qty: 1, priceLevel1: 0, total: 0 }]);
  };

  const removeAccessory = (id: number) => {
    setField('accessories', accessories.filter((a: any) => a.id !== id));
  };

  const updateAccessory = (id: number, field: string, value: any) => {
    setField('accessories', accessories.map((a: any) => {
      if (a.id === id) {
        const newAcc = { ...a, [field]: value };
        if (field === 'qty' || field === 'priceLevel1') {
          newAcc.total = (Number(newAcc.qty) || 0) * (Number(newAcc.priceLevel1) || 0);
        }
        return newAcc;
      }
      return a;
    }));
  };

  const thCls = "bg-primary-50 text-primary-800 text-[13px] font-bold border-b-2 border-primary-200";

  const columns: DataGridColumn<any>[] = [
    { 
      key: 'seq', header: 'ลำดับ', width: '60px', align: 'center', headerClassName: thCls,
      render: (_, index) => <span className="font-medium text-gray-500">{index + 1}</span> 
    },
    { 
      key: 'code', header: 'รหัสสินค้า', width: '150px', headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel value={acc.code} onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)} placeholder="รหัส" className="!h-[36px]" />
      )
    },
    { 
      key: 'name', header: 'ชื่อของแถม', headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel value={acc.name} onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)} placeholder="รายละเอียดของแถม" className="!h-[36px]" />
      )
    },
    { 
      key: 'qty', header: 'จำนวน', width: '120px', headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel type="text" value={acc.qty} onChange={(e) => updateAccessory(acc.id, 'qty', e.target.value)} className="!h-[36px]" />
      )
    },
    { 
      key: 'priceLevel1', header: 'ราคาขายระดับ 1', width: '150px', headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel type="text" value={acc.priceLevel1} onChange={(e) => updateAccessory(acc.id, 'priceLevel1', e.target.value)} className="!h-[36px]" />
      )
    },
    { 
      key: 'total', header: 'ราคารวม', width: '150px', headerClassName: thCls,
      render: (acc) => (
        <InputField hideLabel type="text" className="!bg-gray-50 font-normal text-gray-600 !h-[36px]" value={acc.total} readOnly />
      )
    },
    ...(readOnly ? [] : [{ 
      key: 'actions', header: '', width: '60px', align: 'center', headerClassName: thCls,
      render: (acc: any) => (
        <button onClick={() => removeAccessory(acc.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          <FaTrash />
        </button>
      )
    }]) as DataGridColumn<any>[]
  ];

  return (
    <fieldset disabled={readOnly} className={`space-y-4 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800">รายการของแถม</SectionTitle>
          <span className="text-xs font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-lg shadow-sm">{accessories.length} รายการ</span>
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
