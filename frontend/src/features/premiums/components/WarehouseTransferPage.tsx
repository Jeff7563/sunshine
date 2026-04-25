/**
 * หน้า "โอนย้ายของแถม (คลัง)"
 * ทำหน้าที่จัดการการโอนย้ายสินค้าของแถมและอะไหล่ระหว่างคลังสินค้าหรือสาขาต่างๆ
 */
/**
 * หน้า "บันทึกใบโอนย้ายคลังสินค้า" (Warehouse Transfer)
 * ทำหน้าที่:
 * 1. บันทึกการโอนย้ายสินค้าพรีเมียม/อะไหล่ ระหว่างคลังสินค้าภายในบริษัท
 * 2. ระบุคลังต้นทางและคลังปลายทาง พร้อมจำนวนที่ต้องการโอน
 * 3. ออกเอกสารใบโอนย้ายเพื่อการตรวจสอบและยืนยันการรับเข้า
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import WarehouseTransferModal from './transfer/WarehouseTransfer';
import Swal from 'sweetalert2';
import type { StockTransferFormData } from '../../stock/stock-transfer/types';

const WarehouseTransferPage = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState<StockTransferFormData>({
        transfer_code: 'TR-' + Date.now(),
        transfer_date: new Date().toISOString().split('T')[0] ?? '',
        approver: '',
        from_branch_id: 0,
        from_warehouse_id: 0,
        to_branch_id: 0,
        to_warehouse_id: 0,
        status: 'pending',
        note: '',
    });

    const [selectedVehicles, setSelectedVehicles] = useState<any[]>([]);

    const activeBranches = [
        { id: 1, branch_name: 'สำนักงานใหญ่' },
        { id: 2, branch_name: 'สาขาย่อย A' },
    ];

    const fromWarehouses = [
        { id: 1, warehouse_name: 'คลังสินค้าหลัก' },
        { id: 2, warehouse_name: 'คลังของแถม' },
    ];

    const toWarehouses = [
        { id: 3, warehouse_name: 'คลังหน้าร้าน' },
        { id: 4, warehouse_name: 'คลังอะไหล่' },
    ];

    const availableVehicles = [
        { id: 101, chassis_no: 'GF-0001-XXXX', brand: 'HONDA', model: 'หมวกกันน็อก', color: 'ดำ' },
        { id: 102, chassis_no: 'GF-0002-YYYY', brand: 'YAMAHA', model: 'เสื้อกันฝน', color: 'น้ำเงิน' },
    ];

    const handleSelect = (v: any) => {
        if (!selectedVehicles.find(item => item.id === v.id)) {
            setSelectedVehicles([...selectedVehicles, v]);
        }
    };

    const handleRemove = (id: number) => {
        setSelectedVehicles(selectedVehicles.filter(v => v.id !== id));
    };

    const handleSubmit = () => {
        if (selectedVehicles.length === 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเลือกรายการที่ต้องการโอนย้าย', 'warning');
            return;
        }
        void Swal.fire('สำเร็จ', 'บันทึกรายการโอนย้ายเรียบร้อย', 'success');
        setSelectedVehicles([]);
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 min-h-[500px]">
             <div className="flex items-center gap-3 mb-6 border-b border-gray-50 pb-6">
                <div className="p-3 bg-primary-50 rounded-xl text-primary-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                </div>
                <div>
                    <h2 className="text-2xl font-black text-gray-800">โอนย้ายของแถม (คลัง)</h2>
                    <p className="text-sm text-gray-500">บันทึกการโอนย้ายของแถมระหว่างคลังสินค้าหรือสาขา</p>
                </div>
            </div>

            <WarehouseTransferModal 
                open={true}
                form={form}
                activeBranches={activeBranches}
                fromWarehouses={fromWarehouses}
                toWarehouses={toWarehouses}
                availableVehicles={availableVehicles as any}
                selectedVehicles={selectedVehicles}
                onFormChange={(updater) => setForm(updater)}
                onSelectVehicle={handleSelect}
                onRemoveVehicle={handleRemove}
                onClose={() => navigate('/premiums')}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default WarehouseTransferPage;
