/**
 * คอมโพเนนต์ฟอร์มโปรโมชัน (Promotion Form)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับสร้างหรือแก้ไขแคมเปญโปรโมชัน
 */
import React from 'react';
import { TbPlus, TbCheck, TbDiscount, TbAdjustments, TbPackage, TbReceipt } from 'react-icons/tb';
import { StickyFormHeader, LookupField } from '../../components';
import { PromotionConfig, PromotionType } from '../types';
import { PRODUCT_OPTIONS, MOCK_BRANCHES, MOCK_CUSTOMER_GROUPS } from '@/mocks';
import { PromotionBranchModal, CustomerGroupModal } from './PromotionSelectionModals';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface PromotionFormProps {
    form: any;
    setForm: (val: any) => void;
    entryTab: 'info' | 'products';
    setEntryTab: (val: 'info' | 'products') => void;
    selectedPromo: PromotionConfig | null;
    onBack: () => void;
    onInquiry: () => void;
    onSubmit: () => void;
}

const PromotionForm: React.FC<PromotionFormProps> = ({
    form,
    setForm,
    entryTab,
    setEntryTab,
    selectedPromo,
    onBack,
    onInquiry,
    onSubmit
}) => {
    const [showBranchModal, setShowBranchModal] = React.useState(false);
    const [showGroupModal, setShowGroupModal] = React.useState(false);

    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans -m-6">
            <StickyFormHeader 
                title={selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
                icon={TbDiscount}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'โปรโมชันการขาย', onClick: onBack },
                    { label: selectedPromo ? 'แก้ไขแคมเปญ' : 'สร้างแคมเปญ', active: true }
                ]}
                onBack={onBack}
                onSave={onSubmit}
                onInquiry={onInquiry}
                onExit={onBack}
                onNew={() => setForm({ name: '', products: [], type: 'discount', startDate: '', endDate: '', minPurchase: 0, discountPercent: 0, branch: '', customerGroup: '' })} 
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                docNo={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'}
                docLabel="รหัสโปรโมชัน"
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-10 pt-6 space-y-10">
                {/* Navigation Tabs */}
                <div className="flex gap-10 px-16 bg-white border-b border-slate-100 rounded-t-[3rem] shadow-sm">
                    <button 
                        onClick={() => setEntryTab('info')}
                        className={`flex items-center gap-3 py-6 text-[11px] font-black uppercase tracking-widest border-b-4 transition-all ${entryTab === 'info' ? 'text-orange-600 border-orange-500' : 'text-slate-400 border-transparent hover:text-slate-500'}`}
                    >
                        <TbAdjustments size={20} /> ข้อกำหนดแคมเปญ
                    </button>
                    <button 
                        onClick={() => setEntryTab('products')}
                        className={`flex items-center gap-3 py-6 text-[11px] font-black uppercase tracking-widest border-b-4 transition-all ${entryTab === 'products' ? 'text-orange-600 border-orange-500' : 'text-slate-400 border-transparent hover:text-slate-500'}`}
                    >
                        <TbPackage size={20} /> สินค้าที่ร่วมรายการ
                    </button>
                </div>

                {entryTab === 'info' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-8">
                            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-12 relative overflow-hidden h-full">
                                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50 relative z-10">
                                    <div className="w-1.5 h-8 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)]" />
                                    <div className="flex flex-col">
                                        <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">ข้อมูลพื้นฐานโปรโมชัน</h3>
                                        <BodyText className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Campaign Details & Conditions</BodyText>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 relative z-10">
                                    <div className="flex flex-col gap-2 col-span-1 md:col-span-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">ชื่อแคมเปญ</label>
                                        <input 
                                            value={form.name} 
                                            onChange={(e) => setForm({...form, name: e.target.value})} 
                                            placeholder="เช่น Summer Sale ลดท้าลมร้อน..." 
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all shadow-inner placeholder:text-slate-300"
                                        />
                                    </div>

                                    <LookupField 
                                        label="สาขาที่ร่วม (Branch)" 
                                        value={form.branch || 'ทุกสาขา'} 
                                        onClick={() => setShowBranchModal(true)} 
                                    />
                                    <LookupField 
                                        label="กลุ่มลูกค้า (Customer Group)" 
                                        value={form.customerGroup || 'ลูกค้าทั่วไป'} 
                                        onClick={() => setShowGroupModal(true)} 
                                    />

                                    <div className="flex flex-col gap-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">วันที่เริ่ม (Start Date)</label>
                                        <input 
                                            type="date" 
                                            value={form.startDate} 
                                            onChange={(e) => setForm({...form, startDate: e.target.value})} 
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all shadow-inner"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">วันที่สิ้นสุด (End Date)</label>
                                        <input 
                                            type="date" 
                                            value={form.endDate} 
                                            onChange={(e) => setForm({...form, endDate: e.target.value})} 
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all shadow-inner"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">ซื้อขั้นต่ำ (Min Purchase - ฿)</label>
                                        <input 
                                            type="number" 
                                            value={form.minPurchase} 
                                            onChange={(e) => setForm({...form, minPurchase: Number(e.target.value)})} 
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all shadow-inner"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">ส่วนลด (Discount - %)</label>
                                        <input 
                                            type="number" 
                                            value={form.discountPercent} 
                                            onChange={(e) => setForm({...form, discountPercent: Number(e.target.value)})} 
                                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all shadow-inner"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4">
                            <div className="bg-[#fffbf2] rounded-[3rem] p-10 border border-orange-100 shadow-xl shadow-orange-100/30 relative overflow-hidden h-full group flex flex-col justify-between">
                                <div className="absolute top-0 right-0 p-10 text-orange-100 group-hover:scale-125 transition-transform duration-1000 opacity-40 pointer-events-none">
                                    <TbDiscount size={160} />
                                </div>
                                
                                <div className="relative z-10 space-y-10">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-orange-500 shadow-lg shadow-orange-100 border border-orange-50">
                                            <TbReceipt size={24} />
                                        </div>
                                        <h4 className="text-lg font-black tracking-tight uppercase text-orange-800">สรุปเงื่อนไข</h4>
                                    </div>

                                    <div className="space-y-4">
                                        <BodyText className="text-[10px] font-black text-orange-400 uppercase tracking-widest px-1">ประเภทโปรโมชัน</BodyText>
                                        <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-[2rem] border border-orange-100 shadow-inner">
                                            {(['discount', 'buy-gift'] as PromotionType[]).map(t => (
                                                <button 
                                                    key={t}
                                                    onClick={() => setForm({...form, type: t})}
                                                    className={`flex items-center justify-center py-4 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-all ${form.type === t ? 'bg-orange-500 text-white shadow-lg shadow-orange-200 scale-105 z-10' : 'text-orange-300 hover:text-orange-400'}`}
                                                >
                                                    {t === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-6 pt-6 border-t border-orange-100">
                                        <div className="flex justify-between items-end">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">สถานะแคมเปญ</span>
                                                <span className="px-4 py-1.5 bg-white text-orange-500 border border-orange-100 rounded-full text-xs font-black uppercase tracking-widest shadow-sm inline-block w-max">รอดำเนินการ</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="pt-2">
                                        <BodyText className="text-[10px] font-black text-orange-400 uppercase tracking-widest px-1 mb-2">เงื่อนไขเพิ่มเติม</BodyText>
                                        <textarea 
                                            className="w-full h-32 px-6 py-4 bg-white/80 border border-orange-100 rounded-[2rem] text-sm font-bold text-orange-900 placeholder:text-orange-200 outline-none focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all resize-none shadow-inner" 
                                            placeholder="ระบุรายละเอียด เช่น เฉพาะเงินสดเท่านั้น..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-12 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-center mb-10 pb-6 border-b border-slate-50">
                            <div className="flex items-center gap-4">
                                <div className="w-1.5 h-8 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)]" />
                                <div className="flex flex-col">
                                    <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">เลือกสินค้าที่ร่วมรายการแคมเปญนี้</h3>
                                    <BodyText className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Participating Products</BodyText>
                                </div>
                            </div>
                            <span className="px-6 py-2 bg-orange-50 text-orange-600 rounded-full text-xs font-black uppercase tracking-widest border border-orange-100 shadow-sm">{form.products.length} รายการที่เลือก</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {PRODUCT_OPTIONS.map(p => {
                                const isSelected = form.products.includes(p);
                                return (
                                    <button 
                                        key={p}
                                        onClick={() => setForm({...form, products: isSelected ? form.products.filter((x:any) => x !== p) : [...form.products, p]})}
                                        className={`p-8 border-2 rounded-[2rem] transition-all flex flex-col items-center gap-5 group ${isSelected ? 'bg-orange-50 border-orange-500 shadow-lg shadow-orange-100' : 'bg-slate-50 border-transparent hover:border-slate-200 hover:bg-white'}`}
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isSelected ? 'bg-orange-500 text-white shadow-md shadow-orange-200' : 'bg-white text-slate-300 shadow-sm group-hover:text-slate-400'}`}>
                                            {isSelected ? <TbCheck size={24} /> : <TbPlus size={24} />}
                                        </div>
                                        <span className={`font-black text-sm text-center ${isSelected ? 'text-orange-600' : 'text-slate-500'}`}>{p}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </main>

            <PromotionBranchModal 
                isOpen={showBranchModal}
                onClose={() => setShowBranchModal(false)}
                items={MOCK_BRANCHES}
                onSelect={(val) => {
                    setForm({...form, branch: val});
                    setShowBranchModal(false);
                }}
            />

            <CustomerGroupModal
                isOpen={showGroupModal}
                onClose={() => setShowGroupModal(false)}
                items={MOCK_CUSTOMER_GROUPS}
                onSelect={(val) => {
                    setForm({...form, customerGroup: val});
                    setShowGroupModal(false);
                }}
            />
        </div>
    );
};

export default PromotionForm;
