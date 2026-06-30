import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import { UnitInput } from '../../../../components/SalesUI';
import { DashboardMainTable } from '@/components/data-display';
import { TbGift, TbShieldCheck, TbReceipt } from 'react-icons/tb';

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

  // Insurance Table
  const insurances = formData.insurances || [];
  const addInsurance = () => setField('insurances', [...insurances, { id: Date.now(), type: '', provider: '', price: 0 }]);
  const removeInsurance = (id: number) => setField('insurances', insurances.filter((a: any) => a.id !== id));
  const updateInsurance = (id: number, field: string, value: any) => {
    setField('insurances', insurances.map((a: any) => a.id === id ? { ...a, [field]: value } : a));
  };

  // Other Expenses Table
  const otherExpenses = formData.otherExpenses || [];
  const addOtherExpense = () => setField('otherExpenses', [...otherExpenses, { id: Date.now(), type: '', price: 0 }]);
  const removeOtherExpense = (id: number) => setField('otherExpenses', otherExpenses.filter((a: any) => a.id !== id));
  const updateOtherExpense = (id: number, field: string, value: any) => {
    setField('otherExpenses', otherExpenses.map((a: any) => a.id === id ? { ...a, [field]: value } : a));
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
        <UnitInput type="text" value={acc.price} onChange={(e) => updateAccessory(acc.id, 'price', e.target.value)} unit="บาท" className="!h-[36px]" />
      )
    },
    { 
      key: 'total', 
      header: 'ราคารวม', 
      width: '140px',
      render: (acc: any) => (
        <UnitInput type="text" className="!bg-gray-50 font-bold text-gray-600 !h-[36px]" value={acc.total} readOnly unit="บาท" />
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

  const insuranceColumns: any[] = [
    { key: 'seq', header: 'ลำดับ', width: '60px', align: 'center', render: (_: any, index: number) => <span className="font-medium text-gray-500">{index + 1}</span> },
    { 
      key: 'type', header: 'ประเภทประกันภัย', 
      render: (acc: any) => (
        <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[36px]" value={acc.type || ''} onChange={(e) => updateInsurance(acc.id, 'type', e.target.value)}>
          <option value="">เลือกประเภทประกัน...</option>
          <option value="lost">ประกันรถหาย</option>
          <option value="pa">ประกันอุบัติเหตุ (PA)</option>
          <option value="type1">ประกันชั้น 1</option>
          <option value="type2">ประกันชั้น 2</option>
          <option value="type3">ประกันชั้น 3</option>
          <option value="act">พ.ร.บ.</option>
        </select>
      )
    },
    { 
      key: 'provider', header: 'บริษัทประกัน / รายละเอียด',
      render: (acc: any) => (
        <InputField hideLabel value={acc.provider} onChange={(e) => updateInsurance(acc.id, 'provider', e.target.value)} placeholder="รายละเอียด / จำนวนปี" className="!h-[36px]" />
      )
    },
    { 
      key: 'price', header: 'ราคา', width: '180px',
      render: (acc: any) => (
        <UnitInput type="text" value={acc.price} onChange={(e) => updateInsurance(acc.id, 'price', e.target.value)} unit="บาท" className="!h-[36px]" />
      )
    },
    ...(readOnly ? [] : [{ 
      key: 'actions', header: '', width: '60px', align: 'center',
      render: (acc: any) => (
        <button onClick={() => removeInsurance(acc.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          <FaTrash />
        </button>
      )
    }]) as any[]
  ];

  const expenseColumns: any[] = [
    { key: 'seq', header: 'ลำดับ', width: '60px', align: 'center', render: (_: any, index: number) => <span className="font-medium text-gray-500">{index + 1}</span> },
    { 
      key: 'type', header: 'ประเภทค่าใช้จ่าย', 
      render: (acc: any) => (
        <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[36px]" value={acc.type || ''} onChange={(e) => updateOtherExpense(acc.id, 'type', e.target.value)}>
          <option value="">เลือกประเภทค่าใช้จ่าย...</option>
          <option value="registration">ค่าจดทะเบียน</option>
          <option value="transfer">ค่าโอน</option>
          <option value="referral">ค่านำพา</option>
          <option value="tea_money">ค่าน้ำชา</option>
          <option value="misc">เบ็ดเตล็ด</option>
          <option value="other">อื่นๆ</option>
        </select>
      )
    },
    { 
      key: 'payTo', header: 'หมวดการจ่าย', 
      width: '150px',
      render: (acc: any) => (
        <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[36px]" value={acc.payTo || ''} onChange={(e) => updateOtherExpense(acc.id, 'payTo', e.target.value)} disabled={readOnly}>
          <option value="">เลือกหมวด...</option>
          <option value="customer">จ่ายให้ลูกค้า</option>
          <option value="company">จ่ายให้เรา</option>
        </select>
      )
    },
    { 
      key: 'price', header: 'ราคา', width: '180px',
      render: (acc: any) => (
        <UnitInput type="text" value={acc.price} onChange={(e) => updateOtherExpense(acc.id, 'price', e.target.value)} unit="บาท" className="!h-[36px]" />
      )
    },
    ...(readOnly ? [] : [{ 
      key: 'actions', header: '', width: '60px', align: 'center',
      render: (acc: any) => (
        <button onClick={() => removeOtherExpense(acc.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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

      <div className="pt-4 mt-8 border-t border-gray-100"></div>

      <DashboardMainTable
        title="รายการประกันภัย / พ.ร.บ."
        subtitle={`${insurances.length} รายการ`}
        icon={TbShieldCheck}
        headerActions={
          !readOnly && (
            <Button variant="primary" size="sm" icon={FaPlus} onClick={addInsurance}>
              เพิ่มประกัน
            </Button>
          )
        }
        columns={insuranceColumns as any}
        data={insurances}
        emptyMessage="ไม่มีข้อมูลรายการประกันภัย"
        isWhiteHeader={true}
      />

      <div className="pt-4 mt-8 border-t border-gray-100"></div>

      <DashboardMainTable
        title="ค่าใช้จ่ายอื่นๆ / ค่าบริการ"
        subtitle={`${otherExpenses.length} รายการ`}
        icon={TbReceipt}
        headerActions={
          !readOnly && (
            <Button variant="primary" size="sm" icon={FaPlus} onClick={addOtherExpense}>
              เพิ่มค่าใช้จ่าย
            </Button>
          )
        }
        columns={expenseColumns as any}
        data={otherExpenses}
        emptyMessage="ไม่มีข้อมูลค่าใช้จ่ายอื่นๆ"
        isWhiteHeader={true}
      />

    </fieldset>
  );
};
