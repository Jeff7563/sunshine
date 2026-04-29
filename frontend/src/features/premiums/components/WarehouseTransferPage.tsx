/**
 * หน้า "บันทึกใบโอนย้ายคลังสินค้า" (Warehouse Transfer)
 * ทำหน้าที่:
 * 1. บันทึกการโอนย้ายสินค้าพรีเมียม/อะไหล่ ระหว่างคลังสินค้าภายในบริษัท
 * 2. ระบุคลังต้นทางและคลังปลายทาง พร้อมจำนวนที่ต้องการโอน
 * 3. ออกเอกสารใบโอนย้ายเพื่อการตรวจสอบและยืนยันการรับเข้า
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbArrowsLeftRight } from 'react-icons/tb';
import WarehouseTransferModal from './WarehouseTransfer';
import Swal from 'sweetalert2';
import type { StockTransferFormData } from '../../stock/stock-transfer/types';

const WarehouseTransferPage = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState<StockTransferFormData>({
        transfer_no: 'TR-' + Date.now(),
        transfer_date: new Date().toISOString().split('T')[0] ?? '',
        recall_no: '',
        from_branch_id: 0,
        from_warehouse_id: 0,
        to_branch_id: 0,
        to_warehouse_id: 0,
        transfer_staff_id: '',
        approver_id: '',
        approved_date: '',
        carrier_id1: '',
        carrier_id2: '',
        remark: '',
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
            void Swal.fire({ title: 'ข้อมูลไม่ครบ', text: 'กรุณาเลือกรายการที่ต้องการโอนย้าย', icon: 'warning', confirmButtonColor: '#ea580c' });
            return;
        }
        void Swal.fire({ title: 'สำเร็จ', text: 'บันทึกรายการโอนย้ายเรียบร้อย', icon: 'success', confirmButtonColor: '#ea580c' });
        setSelectedVehicles([]);
    };

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 min-h-[600px] animate-in slide-in-from-bottom-8 duration-700">
             <div className="flex items-center gap-5 mb-10 border-b border-gray-50 pb-8">
                <div className="p-4 bg-orange-50 rounded-2xl text-orange-600 shadow-inner">
                    <TbArrowsLeftRight size={32} />
                </div>
                <div>
                    <h2 className="text-3xl font-black text-gray-800 tracking-tight leading-none">โอนย้ายของแถม (คลัง)</h2>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-2">Internal Warehouse Transfer Management</p>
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
