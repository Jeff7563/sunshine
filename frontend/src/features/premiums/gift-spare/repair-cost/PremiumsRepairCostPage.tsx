/**
 * หน้า "บันทึกต้นทุนค่าซ่อม / ปรับปรุงสภาพ" (Premiums Repair Cost Page)
 * ทำหน้าที่จัดการและบันทึกต้นทุนที่เกี่ยวข้องกับการซ่อมแซมหรือปรับปรุงสภาพสินค้าพรีเมียมและรถ
 * คุณสมบัติหลัก:
 * 1. บันทึกรายละเอียดค่าซ่อมแซม (Repair Costs) แยกตามเลขตัวถังหรือรหัสสินค้า
 * 2. ติดตามสถานะการซ่อมและมูลค่าที่เพิ่มขึ้นของสินทรัพย์
 * 3. ระบบเชื่อมโยงข้อมูลกับประวัติสินค้า (Service History)
 * 4. ฟังก์ชันสรุปค่าใช้จ่ายแยกตามประเภทงานซ่อม
 * 5. (หมายเหตุ: ปัจจุบันระบบอยู่ระหว่างการพัฒนา UI/UX เพิ่มเติม)
 */
import React from 'react';
import { TbArrowLeft, TbTools } from 'react-icons/tb';

interface PremiumsRepairCostPageProps {
    onBack?: () => void;
}

const PremiumsRepairCostPage: React.FC<PremiumsRepairCostPageProps> = ({ onBack }) => {
    return (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between bg-white p-6 border border-gray-200 rounded-3xl shadow-sm">
                <div className="flex items-center gap-5">
                    <button
                    type="button"
                        onClick={() => onBack ? onBack() : window.history.back()}
                        className="p-3 hover:bg-orange-50 rounded-2xl text-gray-400 hover:text-orange-500 transition-all border border-transparent hover:border-orange-100"
                    >
                        <TbArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 tracking-tight">ต้นทุนการซ่อมแซม</h2>
                        <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">Premium Repair Cost Management</p>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-dashed border-gray-300 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-full bg-orange-50 flex items-center justify-center text-orange-200 mb-6 shadow-sm border border-orange-100">
                    <TbTools size={48} />
                </div>
                <h4 className="text-xl font-bold text-gray-400">อยู่ระหว่างการพัฒนา</h4>
                <p className="text-sm font-semibold text-gray-400 mt-2 max-w-xs">หน้านี้กำลังอยู่ระหว่างการปรับปรุงระบบต้นทุนการซ่อมแซมสินค้าพรีเมียม</p>
            </div>
        </div>
    );
};

export default PremiumsRepairCostPage;
