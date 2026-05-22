import React from 'react';
import { TbPlus, TbLayoutGrid } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


const ReturnItemsView: React.FC = () => {
    return (
        <div className="bg-white rounded-[3rem] border border-slate-100 p-24 text-center shadow-sm space-y-8 animate-in fade-in duration-700">
            <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mx-auto border border-slate-100 shadow-inner">
                <TbLayoutGrid size={48} />
            </div>
            <div className="space-y-3">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">รายการสินค้าคืน / สินค้าเปลี่ยน</h3>
                <BodyText className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic leading-relaxed">ระบบจัดการรายการสินค้าอะไหล่และของแถมที่รับคืนหรือขอเปลี่ยนจากลูกค้า</BodyText>
            </div>
            <div className="pt-4">
                <button className="flex items-center gap-3 px-10 py-4 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 mx-auto">
                    <TbPlus size={22} /> เพิ่มรายการสินค้า
                </button>
            </div>
        </div>
    );
};

export default ReturnItemsView;
