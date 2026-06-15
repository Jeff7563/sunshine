/**
 * แถบด้านขวา — โครงอิง ReceiveForm sidebar
 */
import React from 'react';
import { BodyText } from '@/features/premiums/components';

interface ReturnSidebarProps {
    form: {
        docNo: string;
        time: string;
        status: string;
        reason: string;
    };
    setForm: (patch: Partial<ReturnSidebarProps['form']>) => void;
    readOnly?: boolean;
}

const ReturnSidebar: React.FC<ReturnSidebarProps> = ({ form, setForm, readOnly = false }) => {
    return (
        <div className="flex flex-col space-y-8 text-left">
            <div className="space-y-2 pb-6 border-b border-slate-200/80">
                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">เลขที่เอกสารคืน</BodyText>
                <BodyText className="text-3xl font-medium text-primary-600 tracking-tight leading-none">{form.docNo || '--'}</BodyText>
                <BodyText className="text-xs font-medium text-slate-500 mt-1">เวลา {form.time}</BodyText>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">สถานะปัจจุบัน</BodyText>
                    <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${
                            form.status === 'สำเร็จ' || form.status === 'อนุมัติแล้ว'
                                ? 'bg-primary-50 text-primary-600 border-primary-100'
                                : form.status === 'ไม่อนุมัติ'
                                ? 'bg-red-50 text-red-600 border-red-100'
                                : 'bg-amber-50 text-amber-600 border-amber-100'
                        }`}
                    >
                        {form.status}
                    </span>
                </div>

                <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                        เหตุผลการคืน / เปลี่ยน
                    </label>
                    <textarea
                        value={form.reason}
                        readOnly={readOnly}
                        onChange={e => setForm({ ...form, reason: e.target.value })}
                        className={`w-full h-36 px-4 py-3 border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none resize-none shadow-sm ${readOnly ? 'bg-slate-50 cursor-not-allowed' : 'bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400'}`}
                        placeholder="ระบุรายละเอียดหรือเหตุผลในการขอเปลี่ยน/คืนสินค้า..."
                    />
                </div>
            </div>

            <div className="border border-blue-100 bg-blue-50/50 rounded-2xl p-6">
                <BodyText className="text-[10px] font-medium text-blue-600 uppercase tracking-wider mb-2">หมายเหตุระบบ</BodyText>
                <BodyText className="text-xs text-blue-800/80 font-medium leading-relaxed">
                    กรุณาตรวจสอบสภาพสินค้าที่รับคืนให้ละเอียด หากชำรุดจากการใช้งานจริงให้ระบุประเภทการคืนเป็น &quot;ชำรุด&quot;
                    เพื่อแยกสต็อกออกจากรายการขายปกติ
                </BodyText>
            </div>
        </div>
    );
};

export default ReturnSidebar;
