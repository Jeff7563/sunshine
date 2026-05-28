// หน้า: SalesOrderForm.tsx
// คำอธิบาย: ฟอร์มรายละเอียดการบันทึกการขายสด
// - แสดงฟิลด์ข้อมูลลูกค้า ข้อมูลรถ และอุปกรณ์เสริม
// - ให้การเพิ่ม/ลบอุปกรณ์ และปุ่มบันทึก/ย้อนกลับ

import { FaPencil, FaTrash } from 'react-icons/fa6';
import { PageTitle, SectionTitle } from '@/components/data-display/Typography';
import InputField from '@/components/forms/InputField';
import { Button } from '@/components/forms';

type Props = any;

const SalesOrderForm = ({
    formData,
    onChangeField,
    accessories,
    newAccessory,
    setNewAccessory,
    addAccessory,
    removeAccessory,
    onBack,
    handleSave,
}: Props) => {
    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-3">
                <PageTitle>บันทึกการขายสด - ฟอร์ม</PageTitle>
            </div>

            <SectionTitle>ข้อมูลลูกค้า</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField label="ชื่อลูกค้า" value={formData.customerName} onChange={(e: any) => onChangeField('customerName', e.target.value)} />
                <InputField label="โทรศัพท์" value={formData.customerPhone} onChange={(e: any) => onChangeField('customerPhone', e.target.value)} />
                <InputField label="เลขบัตรประชาชน" value={formData.customerId} onChange={(e: any) => onChangeField('customerId', e.target.value)} />
            </div>

            <SectionTitle>รายละเอียดรถ</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <InputField label="รุ่น" value={formData.vehicleModel} onChange={(e: any) => onChangeField('vehicleModel', e.target.value)} />
                <InputField label="สี" value={formData.color} onChange={(e: any) => onChangeField('color', e.target.value)} />
                <InputField label="หมายเลขตัวถัง" value={formData.vin} onChange={(e: any) => onChangeField('vin', e.target.value)} />
            </div>

            <SectionTitle>อุปกรณ์เสริม</SectionTitle>
            <div className="space-y-3">
                <div className="flex gap-2">
                    <InputField label="เพิ่มอุปกรณ์" value={newAccessory.name} onChange={(e: any) => setNewAccessory({ ...newAccessory, name: e.target.value })} />
                    <Button onClick={() => addAccessory('internal')}>เพิ่ม</Button>
                </div>
                <div className="grid gap-2">
                    {accessories.map((a: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between bg-white p-3 rounded shadow-sm">
                            <div>
                                <div className="font-semibold">{a.name}</div>
                                <div className="text-xs text-gray-500">ราคา: ฿{(a.price ?? 0).toLocaleString()}</div>
                            </div>
                            <div className="flex gap-2">
                                <button className="btn" onClick={() => { }}><FaPencil /></button>
                                <button className="btn" onClick={() => removeAccessory(idx)}><FaTrash /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex gap-2 justify-end">
                <Button variant="secondary" onClick={onBack}>ย้อนกลับ</Button>
                <Button onClick={handleSave}>บันทึก</Button>
            </div>
        </div>
    );
};

export default SalesOrderForm;
