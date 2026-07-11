import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import { UnitInput } from '../../../../components/SalesUI';
import { DashboardMainTable } from '@/components/data-display';
import { TbGift } from 'react-icons/tb';

export const AccessoriesTab = ({ formState, readOnly }: any) => {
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

  const columns: any[] = [
    { 
      key: 'seq', 
      header: 'ลำดับ', 
      width: '60px', 
      align: 'center',
      render: (_: any, index: number) => <span className="font-medium text-gray-500">{index + 1}</span> 
    },
    { 
      key: 'code', 
      header: 'รหัสสินค้า', 
      width: '150px',
      render: (acc: any) => (
        <InputField hideLabel value={acc.code} onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)} placeholder="รหัส" className="!h-[36px]" />
      )
    },
    { 
      key: 'name', 
      header: 'ชื่อสินค้า / รายละเอียด',
      render: (acc: any) => (
        <InputField hideLabel value={acc.name} onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)} placeholder="รายละเอียดของแถม" className="!h-[36px]" />
      )
    },
    { 
      key: 'qty', 
      header: 'จำนวน', 
      width: '120px',
      render: (acc: any) => (
        <UnitInput type="text" value={acc.qty} onChange={(e) => updateAccessory(acc.id, 'qty', e.target.value)} unit="ชิ้น" className="!h-[36px]" />
      )
    },
    { 
      key: 'price', 
      header: 'ราคาต่อหน่วย', 
      width: '140px',
      render: (acc: any) => (
        <UnitInput type="text" value={acc.price === 0 || acc.price === '0' ? '' : acc.price} placeholder="0.00" onChange={(e) => updateAccessory(acc.id, 'price', e.target.value)} unit="บาท" className="!h-[36px]" />
      )
    },
    { 
      key: 'total', 
      header: 'ราคารวม', 
      width: '140px',
      render: (acc: any) => (
        <UnitInput type="text" className="!bg-gray-50 font-bold text-gray-600 !h-[36px]" value={acc.total === 0 || acc.total === '0' ? '' : acc.total} readOnly unit="บาท" />
      )
    },
    ...(readOnly ? [] : [{ 
      key: 'actions', 
      header: '', 
      width: '60px', 
      align: 'center',
      render: (acc: any) => (
        <button 
          onClick={() => removeAccessory(acc.id)}
          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <FaTrash />
        </button>
      )
    }]) as any[]
  ];

  return (
    <fieldset disabled={readOnly} className={`space-y-4 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <DashboardMainTable
        title="รายการของแถม"
        subtitle={`${accessories.length} รายการ`}
        icon={TbGift}
        headerActions={
          !readOnly && (
            <Button variant="primary" size="sm" icon={FaPlus} onClick={addAccessory}>
              เพิ่มของแถม
            </Button>
          )
        }
        columns={columns as any}
        data={accessories}
        emptyMessage="ไม่มีข้อมูลรายการของแถม"
        isWhiteHeader={true}
      />

    </fieldset>
  );
};
