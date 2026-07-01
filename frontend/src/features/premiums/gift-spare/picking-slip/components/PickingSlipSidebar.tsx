
import React from 'react';
import { TbBuildingWarehouse, TbReceipt, TbInfoCircle } from 'react-icons/tb';
import { BodyText } from '@/features/premiums/components';
import { PickingSlipFormType } from '@/regionAPI/pr/pageHooks/gift-spare_picking-slip/constants';

interface PickingSlipSidebarProps {
    form: PickingSlipFormType;
    setForm: (val: PickingSlipFormType) => void;
}

const PickingSlipSidebar: React.FC<PickingSlipSidebarProps> = ({ form, setForm }) => {
    const patch = (partial: Partial<PickingSlipFormType>) => setForm({ ...form, ...partial });

    return (
        <div className="flex flex-col space-y-8 relative overflow-hidden text-left bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="space-y-2 pb-6 border-b border-slate-200/80">
                <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">เลขที่ใบจ่ายสินค้า</BodyText>
                <BodyText className="text-3xl font-bold text-primary-600 tracking-tight leading-none">{form.docNo || '--'}</BodyText>
            </div>

            <div className="space-y-6">
                {/* จ่ายเข้าศูนย์ */}
                <div className="space-y-3">
                    <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <TbBuildingWarehouse size={14} /> จ่ายเข้าศูนย์
                    </BodyText>
                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                        <button
                            type="button"
                            onClick={() => patch({ centerType: 'service' })}
                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.centerType === 'service' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                        >
                            ศูนย์บริการ
                        </button>
                        <button
                            type="button"
                            onClick={() => patch({ centerType: 'paint' })}
                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.centerType === 'paint' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                        >
                            ศูนย์สี
                        </button>
                    </div>
                </div>

                {/* ประเภทการชำระ & ป้อนจำนวนเงินแบบ */}
                <div className="space-y-3">
                    <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <TbReceipt size={14} /> ประเภทการชำระ / การป้อนเงิน
                    </BodyText>
                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                        <button
                            type="button"
                            onClick={() => patch({ vatType: 'include' })}
                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                        >
                            รวม VAT
                        </button>
                        <button
                            type="button"
                            onClick={() => patch({ vatType: 'exclude' })}
                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                        >
                            แยก VAT
                        </button>
                    </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-100">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-2">
                        <TbInfoCircle size={14} /> หมายเหตุเพิ่มเติม
                    </label>
                    <textarea
                        value={form.remark}
                        onChange={e => patch({ remark: e.target.value })}
                        className="w-full h-32 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 resize-none"
                        placeholder="ระบุข้อความ..."
                    />
                </div>

                <div className="pt-4 bg-primary-50 rounded-2xl p-6 border border-primary-100">
                    <BodyText className="text-[10px] font-bold text-primary-600 uppercase tracking-wider mb-2">สรุปรายการ</BodyText>
                    <div className="flex justify-between items-end">
                        <BodyText className="text-xs font-bold text-slate-500">จำนวนรายการ:</BodyText>
                        <BodyText className="text-xl font-black text-slate-800">0 รายการ</BodyText>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PickingSlipSidebar;
