/**
 * คอมโพเนนต์ฟอร์มโปรโมชัน (Promotion Form)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับสร้างหรือแก้ไขแคมเปญโปรโมชัน
 */
import React from 'react';
import { TbDiscount, TbBuildingWarehouse, TbFileDescription, TbX, TbPlus, TbCheck } from 'react-icons/tb';
import { StickyFormHeader, LookupField } from '../../../components';
import { PromotionConfig } from '../../types';
import { PRODUCT_OPTIONS, MOCK_BRANCHES, MOCK_CUSTOMER_GROUPS } from '@/mocks';
import { PromotionBranchModal, CustomerGroupModal } from "./PromotionSelectionModals";
import { BodyText, SectionTitle } from '@/components/data-display';
import { LineTabs } from '@/components/navigation';
import InputField from '@/components/forms/InputField';

interface PromotionFormProps {
    form: any;
    setForm: (val: any) => void;
    entryTab: 'info' | 'products' | 'setup';
    setEntryTab: (val: 'info' | 'products' | 'setup') => void;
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
        <div className="w-full">
            <div className="border-b border-gray-100 p-4 sm:p-5">
                <StickyFormHeader
                    title={selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
                    icon={TbDiscount}
                    onBack={onBack}
                    onSave={onSubmit}
                    onInquiry={onInquiry}
                    onNew={() => setForm({ name: '', products: [], type: 'discount', startDate: '', endDate: '', minPurchase: 0, discountPercent: 0, salesCommissionPercent: 0, branches: [], branchCondition: 'all', customerGroups: [], groupCondition: 'all', vehicleBrands: [], motorcycleTypes: [], paymentTypes: [], vehiclePricings: [] })}
                    recorderName="SP137 (แอดมิน)"
                    recordDate={new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                    docNo={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'}
                    docLabel="รหัสโปรโมชัน"
                    topOffset="top-[64px]"
                />
            </div>

            <main className="w-full p-8 lg:p-10 space-y-6 text-gray-700">
                {/* Navigation Tabs */}
                <div className="rounded-[2rem] p-3">
                    <LineTabs
                        tabs={[
                            { id: 'info', label: 'ข้อมูลโปรโมชั่น', icon: TbBuildingWarehouse },
                            { id: 'products', label: 'สินค้าเข้าร่วม', icon: TbFileDescription, badge: form.products?.length || 0 },
                            { id: 'setup', label: 'ตั้งค่าราคา', icon: TbDiscount, badge: form.vehiclePricings?.length || 0 },
                        ]}
                        activeTab={entryTab}
                        onChange={(tabId) => setEntryTab(tabId as 'info' | 'products' | 'setup')}
                    />
                </div>

                {entryTab === 'setup' ? (
                    <div className="p-8 animate-in slide-in-from-bottom-4 duration-500 rounded-[2rem]">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10 pb-6 border-b border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="w-1.5 h-8 bg-primary-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)]" />
                                <div className="flex flex-col">
                                    <SectionTitle>ตั้งค่าราคารถ</SectionTitle>
                                    <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-0.5">Vehicle Pricing Setup</BodyText>
                                </div>
                            </div>
                            <span className="px-6 py-2 bg-primary-50 text-primary-600 rounded-full text-xs font-black uppercase tracking-widest border border-primary-100 shadow-sm">{form.vehiclePricings?.length || 0} คัน</span>
                        </div>

                        {/* Form to add vehicle pricing */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 p-6 rounded-2xl">
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">ยี่ห้อรถ</label>
                                <input
                                    id="vehicleBrand"
                                    placeholder="เช่น Honda, Yamaha"
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all shadow-sm hover:border-gray-300"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">รุ่นรถ</label>
                                <input
                                    id="vehicleModel"
                                    placeholder="เช่น CB150, Mio"
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all shadow-sm hover:border-gray-300"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">ราคาเงินต้น (฿)</label>
                                <input
                                    id="originalPrice"
                                    type="number"
                                    placeholder="เช่น 99999"
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">ราคาโปร (฿)</label>
                                <input
                                    id="promoPrice"
                                    type="number"
                                    placeholder="เช่น 79999"
                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                                />
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                const brand = (document.getElementById('vehicleBrand') as HTMLInputElement)?.value;
                                const model = (document.getElementById('vehicleModel') as HTMLInputElement)?.value;
                                const originalPrice = Number((document.getElementById('originalPrice') as HTMLInputElement)?.value);
                                const promoPrice = Number((document.getElementById('promoPrice') as HTMLInputElement)?.value);

                                if (brand && model && originalPrice && promoPrice) {
                                    const newPricing = {
                                        id: Date.now(),
                                        brand,
                                        model,
                                        originalPrice,
                                        promoPrice,
                                        discount: Math.round(((originalPrice - promoPrice) / originalPrice) * 100)
                                    };
                                    setForm({
                                        ...form,
                                        vehiclePricings: [...(form.vehiclePricings || []), newPricing]
                                    });
                                    (document.getElementById('vehicleBrand') as HTMLInputElement).value = '';
                                    (document.getElementById('vehicleModel') as HTMLInputElement).value = '';
                                    (document.getElementById('originalPrice') as HTMLInputElement).value = '';
                                    (document.getElementById('promoPrice') as HTMLInputElement).value = '';
                                } else {
                                    alert('กรุณากรอกข้อมูลให้ครบ');
                                }
                            }}
                            className="flex items-center justify-center gap-3 w-full md:w-auto px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg"
                        >
                            <TbPlus size={20} />
                            เพิ่มรถ
                        </button>

                        {/* Table of added vehicles */}
                        {form.vehiclePricings && form.vehiclePricings.length > 0 && (
                            <div className="mt-8 overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 border-b-2 border-gray-200">
                                            <th className="px-4 py-3 text-left text-xs font-black text-gray-700 uppercase tracking-widest">ยี่ห้อ</th>
                                            <th className="px-4 py-3 text-left text-xs font-black text-gray-700 uppercase tracking-widest">รุ่น</th>
                                            <th className="px-4 py-3 text-right text-xs font-black text-gray-700 uppercase tracking-widest">ราคาเงินต้น</th>
                                            <th className="px-4 py-3 text-right text-xs font-black text-gray-700 uppercase tracking-widest">ราคาโปร</th>
                                            <th className="px-4 py-3 text-center text-xs font-black text-gray-700 uppercase tracking-widest">ส่วนลด</th>
                                            <th className="px-4 py-3 text-center text-xs font-black text-gray-700 uppercase tracking-widest">การจัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {form.vehiclePricings.map((item: any, idx: number) => (
                                            <tr key={item.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${idx % 2 ? 'bg-white' : 'bg-gray-50/50'}`}>
                                                <td className="px-4 py-4 text-sm font-semibold text-gray-800">{item.brand}</td>
                                                <td className="px-4 py-4 text-sm font-semibold text-gray-800">{item.model}</td>
                                                <td className="px-4 py-4 text-right text-sm font-bold text-gray-700">{item.originalPrice.toLocaleString('th-TH')} ฿</td>
                                                <td className="px-4 py-4 text-right text-sm font-bold text-primary-600">{item.promoPrice.toLocaleString('th-TH')} ฿</td>
                                                <td className="px-4 py-4 text-center text-sm font-bold text-primary-600 bg-primary-50 rounded">{item.discount}%</td>
                                                <td className="px-4 py-4 text-center">
                                                    <button
                                                        onClick={() => setForm({
                                                            ...form,
                                                            vehiclePricings: form.vehiclePricings.filter((v: any) => v.id !== item.id)
                                                        })}
                                                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <TbX size={16} />
                                                        ลบ
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {(!form.vehiclePricings || form.vehiclePricings.length === 0) && (
                            <div className="text-center py-12">
                                <div className="text-gray-400 font-semibold mb-2">ยังไม่มีรถที่เพิ่ม</div>
                                <div className="text-sm text-gray-300">เพิ่มรถโดยกรอกข้อมูลและคลิกปุ่ม "เพิ่มรถ"</div>
                            </div>
                        )}
                    </div>
                ) : entryTab === 'info' ? (
                    <div className="grid grid-cols-1 gap-6 p-8 rounded-[2rem]">
                        <div className="md:col-span-2">
                            <InputField
                                label="ชื่อแคมเปญ"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="เช่น Summer Sale ลดท้าลมร้อน..."
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div className="flex flex-col gap-3">
                                <div className="flex justify-between items-center px-1 pb-3 border-b border-gray-100">
                                    <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">สาขาที่ร่วม</label>
                                    <select
                                        className="text-[10px] font-normal text-gray-500 bg-transparent outline-none cursor-pointer"
                                        value={form.branchCondition || 'all'}
                                        onChange={(e) => setForm({ ...form, branchCondition: e.target.value, branches: [] })}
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
                                                <span key={b} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold rounded-full shadow-sm">
                                                    {b}
                                                    <button onClick={() => setForm({ ...form, branches: form.branches.filter((x: string) => x !== b) })} className="hover:text-red-500 transition-colors p-0.5 rounded-full hover:bg-primary-100">
                                                        <TbX size={12} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col gap-3">
                                <div className="flex justify-between items-center px-1 pb-3 border-b border-gray-100">
                                    <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">กลุ่มลูกค้า</label>
                                    <select
                                        className="text-[10px] font-normal text-gray-500 bg-transparent outline-none cursor-pointer"
                                        value={form.groupCondition || 'all'}
                                        onChange={(e) => setForm({ ...form, groupCondition: e.target.value, customerGroups: [] })}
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
                                                <span key={b} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold rounded-full shadow-sm">
                                                    {b}
                                                    <button onClick={() => setForm({ ...form, customerGroups: form.customerGroups.filter((x: string) => x !== b) })} className="hover:text-red-500 transition-colors p-0.5 rounded-full hover:bg-primary-100">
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
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">เงื่อนไขรถที่ร่วมรายการ</label>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[10px] font-medium text-gray-500 mb-1">ยี่ห้อรถ (Brands)</label>
                                        {['Honda', 'Yamaha', 'Vespa', 'GPX'].map(brand => (
                                            <label key={brand} className="flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" checked={form.vehicleBrands?.includes(brand) || false} onChange={(e) => {
                                                    const newBrands = e.target.checked ? [...(form.vehicleBrands || []), brand] : (form.vehicleBrands || []).filter((b: string) => b !== brand);
                                                    setForm({ ...form, vehicleBrands: newBrands });
                                                }} className="w-4 h-4 text-primary-500 rounded" />
                                                <span className="text-sm font-semibold text-gray-700">{brand}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[10px] font-medium text-gray-500 mb-1">ประเภทรถ (Motorcycle Types)</label>
                                        {['รถออโต้', 'รถเกียร์', 'รถไฟฟ้า'].map(type => (
                                            <label key={type} className="flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" checked={form.motorcycleTypes?.includes(type) || false} onChange={(e) => {
                                                    const newTypes = e.target.checked ? [...(form.motorcycleTypes || []), type] : (form.motorcycleTypes || []).filter((t: string) => t !== type);
                                                    setForm({ ...form, motorcycleTypes: newTypes });
                                                }} className="w-4 h-4 text-primary-500 rounded" />
                                                <span className="text-sm font-semibold text-gray-700">{type}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[10px] font-medium text-gray-500 mb-1">เงื่อนไขการชำระเงิน (Payment)</label>
                                        {['เงินสด', 'เงินผ่อน'].map(type => (
                                            <label key={type} className="flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" checked={form.paymentTypes?.includes(type) || false} onChange={(e) => {
                                                    const newTypes = e.target.checked ? [...(form.paymentTypes || []), type] : (form.paymentTypes || []).filter((t: string) => t !== type);
                                                    setForm({ ...form, paymentTypes: newTypes });
                                                }} className="w-4 h-4 text-primary-500 rounded" />
                                                <span className="text-sm font-semibold text-gray-700">{type}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="วันที่เริ่ม (Start Date)"
                                type="date"
                                value={form.startDate}
                                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                            />
                            <InputField
                                label="วันที่สิ้นสุด (End Date)"
                                type="date"
                                value={form.endDate}
                                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                            />
                            <InputField
                                label="ซื้อขั้นต่ำ (Min Purchase - ฿)"
                                type="number"
                                value={form.minPurchase}
                                onChange={(e) => setForm({ ...form, minPurchase: Number(e.target.value) })}
                            />
                            <InputField
                                label="ส่วนลด (Discount - %)"
                                type="number"
                                value={form.discountPercent}
                                onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
                            />
                            <div className="md:col-span-2">
                                <InputField
                                    label="ค่าคอมมิชชั่นพนักงานขาย (%)"
                                    type="number"
                                    value={form.salesCommissionPercent || 0}
                                    onChange={(e) => setForm({ ...form, salesCommissionPercent: Number(e.target.value) })}
                                />
                                <p className="text-xs text-gray-400 mt-2">พนักงานขายจะได้รับค่าคอมมิชชั่นเมื่อขายโปรโมชันนี้</p>
                            </div>
                        </div>
                    </div>
                ) : entryTab === 'products' ? (
                    <div className="p-8 animate-in slide-in-from-bottom-4 duration-500 rounded-[2rem]">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10 pb-6 border-b border-gray-100">
                            <div className="flex items-center gap-4">
                                <div className="w-1.5 h-8 bg-primary-500 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.4)]" />
                                <div className="flex flex-col">
                                    <SectionTitle>เลือกสินค้าที่ร่วมรายการแคมเปญนี้</SectionTitle>
                                    <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-0.5">Participating Products</BodyText>
                                </div>
                            </div>
                            <span className="px-6 py-2 bg-primary-50 text-primary-600 rounded-full text-xs font-black uppercase tracking-widest border border-primary-100 shadow-sm">{form.products.length} รายการที่เลือก</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {PRODUCT_OPTIONS.map(p => {
                                const isSelected = form.products.includes(p);
                                return (
                                    <button
                                        key={p}
                                        onClick={() => setForm({ ...form, products: isSelected ? form.products.filter((x: any) => x !== p) : [...form.products, p] })}
                                        className={`p-8 border-2 rounded-[2rem] transition-all flex flex-col items-center gap-5 group ${isSelected ? 'bg-primary-50 border-primary-500 shadow-lg shadow-primary-100' : 'bg-gray-50 border-transparent hover:border-gray-200 hover:bg-white'}`}
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isSelected ? 'bg-primary-500 text-white shadow-md shadow-primary-200' : 'bg-white text-gray-300 shadow-sm group-hover:text-gray-400'}`}>
                                            {isSelected ? <TbCheck size={24} /> : <TbPlus size={24} />}
                                        </div>
                                        <span className={`font-black text-sm text-center ${isSelected ? 'text-primary-600' : 'text-gray-500'}`}>{p}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : null}
            </main>

            <PromotionBranchModal
                isOpen={showBranchModal}
                onClose={() => setShowBranchModal(false)}
                items={MOCK_BRANCHES}
                onSelect={(val) => {
                    const currentBranches = form.branches || [];
                    if (!currentBranches.includes(val)) {
                        setForm({ ...form, branches: [...currentBranches, val] });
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
                        setForm({ ...form, customerGroups: [...currentGroups, val] });
                    }
                }}
            />
        </div>
    );
};

export default PromotionForm;
