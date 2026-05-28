/**
 * คอมโพเนนต์ฟอร์มโปรโมชัน (Promotion Form)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับสร้างหรือแก้ไขแคมเปญโปรโมชัน
 */
import React from 'react';
import { TbPlus, TbCheck, TbDiscount, TbAdjustments, TbPackage, TbReceipt, TbX } from 'react-icons/tb';
import { StickyFormHeader, LookupField } from '../../components';
import { PromotionConfig } from '../types';
import { PRODUCT_OPTIONS, MOCK_BRANCHES, MOCK_CUSTOMER_GROUPS } from '@/mocks';
import { PromotionBranchModal, CustomerGroupModal } from './PromotionSelectionModals';
import { BodyText } from '@/features/premiums/components';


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
    <div className="bg-[#f8fafc] min-h-screen flex flex-col font-sans">
  <div className="border border-white rounded-[2rem] bg-white p-4">
    <StickyFormHeader 
        title={selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
        icon={TbDiscount}
        onBack={onBack}
        onSave={onSubmit}
        onInquiry={onInquiry}
        onNew={() => setForm({ name: '', products: [], type: 'discount', startDate: '', endDate: '', minPurchase: 0, discountPercent: 0, branches: [], branchCondition: 'all', customerGroups: [], groupCondition: 'all', vehicleBrands: [], motorcycleTypes: [], paymentTypes: [] })} 
        recorderName="SP137 (แอดมิน)"
        recordDate={new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
        docNo={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'}
        docLabel="รหัสโปรโมชัน"
        topOffset="top-[64px]"
    />
  </div>

            <main className="w-full p-6 space-y-6">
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
    <div className="flex flex-col gap-6">
        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">ชื่อแคมเปญ</label>
        <input 
            value={form.name} 
            onChange={(e) => setForm({...form, name: e.target.value})} 
            placeholder="เช่น Summer Sale ลดท้าลมร้อน..." 
            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-orange-500/5 focus:border-orange-500 transition-all shadow-inner placeholder:text-slate-300"
        />
        <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center px-1">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">สาขาที่ร่วม</label>
                <select 
                    className="text-[10px] font-black text-slate-500 bg-transparent outline-none cursor-pointer"
                    value={form.branchCondition || 'all'}
                    onChange={(e) => setForm({...form, branchCondition: e.target.value, branches: []})}
                >
                    <option value="all">ทุกสาขา (All)</option>
                    <option value="include">เฉพาะสาขาที่เลือก (Include)</option>
                    <option value="exclude">ยกเว้นสาขาที่เลือก (Exclude)</option>
                </select>
            </div>
            <div className={`transition-all flex flex-col gap-2 ${(!form.branchCondition || form.branchCondition === 'all') ? 'opacity-50 pointer-events-none' : ''}`}>
                <LookupField 
                    label="" 
                    value={(!form.branchCondition || form.branchCondition === 'all') ? 'ทุกสาขา' : 'คลิกเพื่อเพิ่มสาขา...'} 
                    onClick={() => form.branchCondition !== 'all' && setShowBranchModal(true)} 
                />
                {form.branches?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                        {form.branches.map((b: string) => (
                            <span key={b} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold rounded-full shadow-sm">
                                {b}
                                <button onClick={() => setForm({...form, branches: form.branches.filter((x: string) => x !== b)})} className="hover:text-red-500 transition-colors p-0.5 rounded-full hover:bg-orange-100">
                                    <TbX size={12} />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
        <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center px-1">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">กลุ่มลูกค้า</label>
                <select 
                    className="text-[10px] font-black text-slate-500 bg-transparent outline-none cursor-pointer"
                    value={form.groupCondition || 'all'}
                    onChange={(e) => setForm({...form, groupCondition: e.target.value, customerGroups: []})}
                >
                    <option value="all">ทุกกลุ่ม (All)</option>
                    <option value="include">เฉพาะกลุ่มที่เลือก (Include)</option>
                    <option value="exclude">ยกเว้นกลุ่มที่เลือก (Exclude)</option>
                </select>
            </div>
            <div className={`transition-all flex flex-col gap-2 ${(!form.groupCondition || form.groupCondition === 'all') ? 'opacity-50 pointer-events-none' : ''}`}>
                <LookupField 
                    label="" 
                    value={(!form.groupCondition || form.groupCondition === 'all') ? 'ทุกกลุ่มลูกค้า' : 'คลิกเพื่อเพิ่มกลุ่ม...'} 
                    onClick={() => form.groupCondition !== 'all' && setShowGroupModal(true)} 
                />
                {form.customerGroups?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                        {form.customerGroups.map((b: string) => (
                            <span key={b} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold rounded-full shadow-sm">
                                {b}
                                <button onClick={() => setForm({...form, customerGroups: form.customerGroups.filter((x: string) => x !== b)})} className="hover:text-red-500 transition-colors p-0.5 rounded-full hover:bg-orange-100">
                                    <TbX size={12} />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
        {/* Vehicle Categories */}
        <div className="flex flex-col gap-3 col-span-1 md:col-span-2 mt-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">เงื่อนไขรถที่ร่วมรายการ</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-slate-500 mb-1">ยี่ห้อรถ (Brands)</label>
                    {['Honda', 'Yamaha', 'Vespa', 'GPX'].map(brand => (
                        <label key={brand} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.vehicleBrands?.includes(brand) || false} onChange={(e) => {
                                const newBrands = e.target.checked ? [...(form.vehicleBrands||[]), brand] : (form.vehicleBrands||[]).filter((b:string) => b !== brand);
                                setForm({...form, vehicleBrands: newBrands});
                            }} className="w-4 h-4 text-orange-500 rounded" />
                            <span className="text-sm font-semibold text-slate-700">{brand}</span>
                        </label>
                    ))}
                </div>
                <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-slate-500 mb-1">ประเภทรถ (Motorcycle Types)</label>
                    {['รถออโต้', 'รถเกียร์', 'รถไฟฟ้า'].map(type => (
                        <label key={type} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.motorcycleTypes?.includes(type) || false} onChange={(e) => {
                                const newTypes = e.target.checked ? [...(form.motorcycleTypes||[]), type] : (form.motorcycleTypes||[]).filter((t:string) => t !== type);
                                setForm({...form, motorcycleTypes: newTypes});
                            }} className="w-4 h-4 text-orange-500 rounded" />
                            <span className="text-sm font-semibold text-slate-700">{type}</span>
                        </label>
                    ))}
                </div>
                <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-slate-500 mb-1">เงื่อนไขการชำระเงิน (Payment)</label>
                    {['เงินสด', 'เงินผ่อน'].map(type => (
                        <label key={type} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.paymentTypes?.includes(type) || false} onChange={(e) => {
                                const newTypes = e.target.checked ? [...(form.paymentTypes||[]), type] : (form.paymentTypes||[]).filter((t:string) => t !== type);
                                setForm({...form, paymentTypes: newTypes});
                            }} className="w-4 h-4 text-orange-500 rounded" />
                            <span className="text-sm font-semibold text-slate-700">{type}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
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
) : (
                    <div className="p-12 animate-in slide-in-from-bottom-4 duration-500">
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
                    const currentBranches = form.branches || [];
                    if (!currentBranches.includes(val)) {
                        setForm({...form, branches: [...currentBranches, val]});
                    }
                }}
            />

            <CustomerGroupModal
                isOpen={showGroupModal}
                onClose={() => setShowGroupModal(false)}
                items={MOCK_CUSTOMER_GROUPS}
                onSelect={(val) => {
                    const currentGroups = form.customerGroups || [];
                    if (!currentGroups.includes(val)) {
                        setForm({...form, customerGroups: [...currentGroups, val]});
                    }
                }}
            />
        </div>
    );
};

export default PromotionForm;
