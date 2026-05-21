/**
 * หน้า "จัดการภาษีย้อนหลัง" (Premium Retroactive Tax Page)
 * ทำหน้าที่จัดการและตรวจสอบข้อมูลภาษีมูลค่าเพิ่มย้อนหลังที่เกี่ยวข้องกับสินค้าพรีเมียมและของแถม
 * คุณสมบัติหลัก:
 * 1. ตรวจสอบรายการภาษีซื้อ/ภาษีขายที่ต้องปรับปรุงย้อนหลัง (Retroactive Tax Adjustment)
 * 2. ระบบเชื่อมโยงข้อมูลกับใบกำกับภาษีและเอกสารการเบิกจ่ายสินค้า
 * 3. ฟังก์ชันสรุปยอดภาษีที่ต้องชำระเพิ่มเติมหรือขอคืนตามระเบียบกรมสรรพากร
 * 4. (หมายเหตุ: ปัจจุบันระบบอยู่ระหว่างการพัฒนาโครงสร้างข้อมูลและ UI/UX)
 */
import React from 'react';
import { TbArrowLeft, TbFileInvoice } from 'react-icons/tb';

interface PremiumsRetroactiveTaxPageProps {
    onBack?: () => void;
}

const PremiumsRetroactiveTaxPage: React.FC<PremiumsRetroactiveTaxPageProps> = ({ onBack }) => {
    return (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between bg-white p-6 border border-gray-200 rounded-3xl shadow-sm">
                <div className="flex items-center gap-5">
                    <button 
                        onClick={() => onBack ? onBack() : window.history.back()} 
                        className="p-3 hover:bg-orange-50 rounded-2xl text-gray-400 hover:text-orange-600 transition-all border border-transparent hover:border-orange-100"
                    >
                        <TbArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">ภาษีย้อนหลัง</h2>
                        <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">Premium Retroactive Tax Management</p>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-dashed border-gray-300 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-full bg-orange-50 flex items-center justify-center text-orange-200 mb-6 shadow-sm border border-orange-100">
                    <TbFileInvoice size={48} />
                </div>
                <h4 className="text-xl font-bold text-gray-400">อยู่ระหว่างการพัฒนา</h4>
                <p className="text-sm font-semibold text-gray-400 mt-2 max-w-xs">หน้านี้กำลังอยู่ระหว่างการปรับปรุงระบบจัดการภาษีย้อนหลังสินค้าพรีเมียม</p>
            </div>
        </div>
    );
};

export default PremiumsRetroactiveTaxPage;
