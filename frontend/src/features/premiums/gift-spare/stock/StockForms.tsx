/**
 * Component "ฟอร์มจัดการสต๊อก" (Stock Forms)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับการทำรายการเกี่ยวกับสต๊อกสินค้า ได้แก่:
 * 1. ฟอร์มตัดจ่ายของแถมค้างรับ (Cut Pending)
 * 2. ฟอร์มบันทึกค่าเสื่อมสภาพสินค้า (Depreciation)
 */
import React from 'react';
import {
    TbBox, TbPlus, TbFileText, TbHistory, TbTrendingDown, TbArrowLeft, TbCheck, TbInfoCircle
} from 'react-icons/tb';
import { StickyFormHeader, SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';

interface StockFormsProps {
    view: 'cut-pending' | 'depreciation';
    onBack: () => void;
    onSave: (title: string, callback: () => void) => void;
    cutForm: any;
    setCutForm: (form: any) => void;
    depreciationForm: any;
    setDepreciationForm: (form: any) => void;
    onUpdateStock: (code: string, qty: number) => void;
}

const StockForms: React.FC<StockFormsProps> = ({
    view, onBack, onSave, cutForm, setCutForm, depreciationForm, setDepreciationForm, onUpdateStock
}) => {
    const isCut = view === 'cut-pending';
    const currentForm = isCut ? cutForm : depreciationForm;
    const title = isCut ? 'ตัดจ่ายของแถมค้าง' : 'บันทึกค่าเสื่อมสภาพสินค้า';

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
            <StickyFormHeader
                title={title}
                icon={isCut ? TbBox : TbTrendingDown}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'จัดการสต็อก', onClick: onBack },
                    { label: title, active: true }
                ]}
                onBack={onBack}
                onSave={() => onSave(title, () => onUpdateStock(currentForm.itemCode, currentForm.qty))}
                onExit={onBack}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={isCut ? (cutForm.contractNo || 'PENDING') : 'DEPR-NEW'}
                docLabel={isCut ? "เลขที่สัญญา" : "รหัสอ้างอิง"}
                topOffset="top-[64px]"
            />

            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-5xl mx-auto space-y-8">
                    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                            {isCut ? <TbBox size={160} /> : <TbTrendingDown size={160} />}
                        </div>

                        <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                            <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                {isCut ? <TbBox size={32} /> : <TbTrendingDown size={32} />}
                            </div>
                            <div>
                                <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">{title}</SectionTitle>
                                <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                                    Premium Inventory Transaction • {isCut ? 'Backlog Distribution' : 'Value Adjustment'}
                                </BodyText>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 relative z-10">
                            {isCut ? (
                                <>
                                    <FormRow label="รหัสสินค้า" required>
                                        <InputNew 
                                            value={cutForm.itemCode} 
                                            onChange={(e) => setCutForm({ ...cutForm, itemCode: e.target.value })} 
                                            placeholder="ระบุรหัสสินค้าที่ต้องการตัดจ่าย..." 
                                        />
                                    </FormRow>
                                    <FormRow label="จำนวน" required>
                                        <InputNew 
                                            type="number" 
                                            value={cutForm.qty} 
                                            onChange={(e) => setCutForm({ ...cutForm, qty: Number(e.target.value) || 0 })} 
                                        />
                                    </FormRow>
                                    <FormRow label="เลขที่สัญญา">
                                        <InputNew 
                                            value={cutForm.contractNo} 
                                            onChange={(e) => setCutForm({ ...cutForm, contractNo: e.target.value })} 
                                            placeholder="อ้างอิงใบสัญญาขาย..." 
                                        />
                                    </FormRow>
                                    <FormRow label="PORT การจัดส่ง">
                                        <InputNew 
                                            value={cutForm.port} 
                                            onChange={(e) => setCutForm({ ...cutForm, port: e.target.value })} 
                                            placeholder="ระบุ PORT..." 
                                        />
                                    </FormRow>
                                </>
                            ) : (
                                <>
                                    <FormRow label="รหัสสินค้า" required>
                                        <InputNew 
                                            value={depreciationForm.itemCode} 
                                            onChange={(e) => setDepreciationForm({ ...depreciationForm, itemCode: e.target.value })} 
                                            placeholder="ระบุรหัสสินค้า..."
                                        />
                                    </FormRow>
                                    <FormRow label="จำนวนสินค้า" required>
                                        <InputNew 
                                            type="number" 
                                            value={depreciationForm.qty} 
                                            onChange={(e) => setDepreciationForm({ ...depreciationForm, qty: Number(e.target.value) || 0 })} 
                                        />
                                    </FormRow>
                                    <FormRow label="อัตราค่าเสื่อม (%)" required>
                                        <InputNew 
                                            type="number" 
                                            value={depreciationForm.rate} 
                                            onChange={(e) => setDepreciationForm({ ...depreciationForm, rate: Number(e.target.value) || 0 })} 
                                            className="text-rose-600"
                                        />
                                    </FormRow>
                                    <div className="md:col-span-2 mt-4">
                                        <FormRow label="เหตุผลการปรับปรุง">
                                            <textarea 
                                                className="w-full h-32 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner" 
                                                placeholder="ระบุเหตุผล เช่น สินค้าชำรุดจากการขนส่ง, เก่าเก็บ ฯลฯ" 
                                            />
                                        </FormRow>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="mt-12 pt-8 border-t border-slate-50 flex items-start gap-4">
                            <TbInfoCircle className="text-primary-500 shrink-0 mt-1" size={20} />
                            <BodyText className="text-xs font-bold text-slate-400 leading-relaxed italic">
                                * รายการที่บันทึกจะถูกประมวลผลและตัดสต็อกทันที กรุณาตรวจสอบความถูกต้องของรหัสสินค้าและจำนวนก่อนกดบันทึกข้อมูล
                            </BodyText>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default StockForms;
