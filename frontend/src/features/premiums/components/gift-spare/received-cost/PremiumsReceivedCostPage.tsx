/**
 * หน้า "บันทึกต้นทุนสินค้ารับเข้า" (Premiums Received Cost Page)
 * ทำหน้าที่จัดการข้อมูลต้นทุนของสินค้าพรีเมียมและอะไหล่ที่รับเข้าสต็อกเพื่อใช้ในการวิเคราะห์มูลค่าคลังสินค้า
 * คุณสมบัติหลัก:
 * 1. บันทึกและปรับปรุงข้อมูลต้นทุน (Costing) แยกตามรายการรับเข้า (Receiving Records)
 * 2. คำนวณมูลค่ารวมและสถิติต้นทุนเพื่อนำไปใช้ในการกำหนดราคาขายหรือวิเคราะห์กำไร
 * 3. ระบบเชื่อมโยงข้อมูลกับใบรับสินค้า (GR) เพื่อความถูกต้องของข้อมูลบัญชี
 * 4. ฟังก์ชันสรุปต้นทุนเฉลี่ย (Moving Average Cost) เบื้องต้นของสินค้าแต่ละรายการ
 * 5. (หมายเหตุ: ปัจจุบันระบบอยู่ระหว่างการพัฒนา UI/UX เพิ่มเติม)
 */
import React from 'react';
import { TbArrowLeft, TbCurrencyDollar } from 'react-icons/tb';

interface PremiumsReceivedCostPageProps {
    onBack?: () => void;
}

const PremiumsReceivedCostPage: React.FC<PremiumsReceivedCostPageProps> = ({ onBack }) => {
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
                        <h2 className="text-2xl font-bold text-gray-800">ต้นทุนสินค้าที่รับเข้า</h2>
                        <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">Premium Received Cost Management</p>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-dashed border-gray-300 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-full bg-orange-50 flex items-center justify-center text-orange-200 mb-6 shadow-sm border border-orange-100">
                    <TbCurrencyDollar size={48} />
                </div>
                <h4 className="text-xl font-bold text-gray-400">อยู่ระหว่างการพัฒนา</h4>
                <p className="text-sm font-semibold text-gray-400 mt-2 max-w-xs">หน้านี้กำลังอยู่ระหว่างการปรับปรุงระบบต้นทุนสินค้าพรีเมียม</p>
            </div>
        </div>
    );
};

export default PremiumsReceivedCostPage;
