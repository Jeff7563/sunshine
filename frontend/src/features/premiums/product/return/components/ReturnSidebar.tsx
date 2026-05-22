import React from 'react';
import { TbArrowBackUp, TbNote } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ReturnSidebarProps {
    form: any;
    setForm: (val: any) => void;
}

const ReturnSidebar: React.FC<ReturnSidebarProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="space-y-8">
            <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-200 relative overflow-hidden group">
                <TbArrowBackUp className="absolute -right-4 -bottom-4 text-white/5 group-hover:scale-110 transition-transform duration-700" size={200} />
                <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-3">
                        <TbNote className="text-orange-500" size={24} />
                        <h4 className="text-lg font-black tracking-tight uppercase">เหตุผลการคืน</h4>
                    </div>
                    <textarea 
                        value={form.reason}
                        onChange={(e) => setForm({...form, reason: e.target.value})}
                        className="w-full h-40 px-6 py-5 bg-white/10 border border-white/10 rounded-3xl text-sm font-bold text-white placeholder:text-orange-200/50 outline-none focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500/40 transition-all resize-none shadow-inner"
                        placeholder="ระบุรายละเอียดหรือเหตุผลในการขอเปลี่ยน/คืนสินค้า..."
                    />
                    <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5">
                        <span className="text-[10px] font-black text-orange-200 uppercase tracking-widest leading-none">สถานะปัจจุบัน</span>
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${form.status === 'สำเร็จ' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400 animate-pulse'}`}>
                            {form.status}
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-[2.5rem] p-8 relative overflow-hidden">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-white rounded-xl text-blue-500 shadow-sm border border-blue-100">
                        <TbNote size={24} />
                    </div>
                    <h4 className="text-sm font-black text-blue-600 uppercase tracking-widest">หมายเหตุระบบ</h4>
                </div>
                <BodyText className="text-xs text-blue-700/80 font-bold leading-relaxed relative z-10">
                    กรุณาตรวจสอบสภาพสินค้าที่รับคืนให้ละเอียด <br/>
                    หากชำรุดจากการใช้งานจริงให้ระบุประเภทการคืนเป็น "ชำรุด" เพื่อแยกสต็อกออกจากรายการขายปกติ
                </BodyText>
            </div>
        </div>
    );
};

export default ReturnSidebar;
