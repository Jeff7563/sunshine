/**
 * หน้า "รายการสินค้าระหว่างทาง"
 * ทำหน้าที่แสดงรายการของแถมที่อยู่ระหว่างกระบวนการโอนย้าย และยังไม่ถูกรับเข้าคลังปลายทาง
 */
import InTransitItems from './InTransitItems';
/**
 * หน้า "รายการสินค้าระหว่างทาง" (In-Transit Items)
 * ทำหน้าที่:
 * 1. ตรวจสอบรายการสินค้าที่อยู่ระหว่างการขนส่ง (In-Transit) จากการรับหรือโอน
 * 2. ยืนยันการรับสินค้าเข้าสต๊อกปลายทางเมื่อสินค้ามาถึง
 * 3. ติดตามสถานะการส่งมอบจากต้นทางไปยังปลายทาง
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const InTransitItemsPage = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    
    // Mock data
    const rows = [
        {
            transfer_code: 'TR-2604001',
            transfer_date: '2026-04-20',
            transfer_type: 'คลัง -> คลัง',
            from_name: 'คลังหลัก',
            to_name: 'สาขาย่อย A',
            approver: 'Admin',
            qty: 5
        }
    ];

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 min-h-[400px]">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div>
                    <h2 className="text-2xl font-black text-gray-800">รายการสินค้าระหว่างทาง</h2>
                    <p className="text-sm text-gray-500">ตรวจสอบรายการของแถมที่อยู่ระหว่างการโอนย้าย</p>
                </div>
            </div>
            
            <InTransitItems 
                open={true} 
                search={search} 
                rows={rows} 
                onSearchChange={setSearch} 
                onExport={() => {}} 
                onClose={() => navigate('/premiums')}
            />
        </div>
    );
};

export default InTransitItemsPage;
