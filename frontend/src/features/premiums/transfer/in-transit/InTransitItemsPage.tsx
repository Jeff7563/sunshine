/**
 * หน้า "รายการสินค้าระหว่างทาง" (In-Transit Items Page)
 * ทำหน้าที่จัดการและติดตามสถานะสินค้าพรีเมียมหรืออะไหล่ที่อยู่ระหว่างการโอนย้าย/จัดส่ง
 * คุณสมบัติหลัก:
 * 1. ตรวจสอบรายการสินค้าที่ส่งออกจากต้นทางแล้วแต่ยังไม่ถึงปลายทาง (In-Transit)
 * 2. ระบบยืนยันการรับสินค้าเข้าสต๊อก (Receive Confirmation) ผ่าน Modal
 * 3. ค้นหาและกรองรายการตามเลขที่ใบโอน หรือข้อมูลตัวถัง/สินค้า
 * 4. แสดงภาพรวมสถิติจำนวนรายการที่ค้างรับ
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbTruckDelivery, TbSearch } from 'react-icons/tb';
import InTransitItemsModal from './InTransitItemsModal';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


const InTransitItemsPage = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    
    // ui data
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
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 min-h-[500px] animate-in fade-in duration-700">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-gray-50 pb-8">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-primary-50 rounded-2xl text-primary-600 shadow-inner">
                        <TbTruckDelivery size={32} />
                    </div>
                    <div>
                        <SectionTitle className="text-3xl font-semibold text-gray-800 tracking-tight leading-none">รายการสินค้าระหว่างทาง</SectionTitle>
                        <BodyText className="text-sm text-gray-400 font-medium uppercase tracking-widest mt-2">In-Transit Inventory Management</BodyText>
                    </div>
                </div>
                
                <div className="relative w-full md:w-80 group">
                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ค้นหาเลขที่โอน..."
                        className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-50 outline-none transition-all font-normal text-sm"
                    />
                </div>
            </div>
            
            <InTransitItemsModal 
                open={true} 
                search={search} 
                rows={rows} 
                onSearchChange={setSearch} 
                onExport={() => {}} 
                onClose={() => navigate('/premiums')}
            />

            {/* Dark Footer Summary */}
            <div className="bg-[#0f172a] rounded-3xl px-10 py-6 flex items-center justify-between text-white border-t border-slate-800 shadow-xl mt-8">
                <div className="flex items-center gap-12">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em]">จำนวนใบโอนระหว่างทาง</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-semibold tracking-tighter text-primary-400">1</span>
                            <span className="text-[10px] font-medium text-slate-600 uppercase tracking-widest ml-0.5">ใบ</span>
                        </div>
                    </div>
                    <div className="w-px h-10 bg-slate-800" />
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em]">จำนวนสินค้าทั้งหมด</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-semibold tracking-tighter text-blue-400">5</span>
                            <span className="text-[10px] font-medium text-slate-600 uppercase tracking-widest ml-0.5">รายการ</span>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em]">สถานะการขนส่ง</span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold text-primary-400 tracking-tighter uppercase">In-Transit Status: Active</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InTransitItemsPage;
