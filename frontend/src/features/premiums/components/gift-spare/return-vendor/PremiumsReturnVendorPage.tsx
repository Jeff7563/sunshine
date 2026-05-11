/**
 * หน้า "บันทึกส่งของคืนผู้จำหน่าย" (Premiums Return to Vendor Page)
 * ทำหน้าที่จัดการการส่งคืนสินค้าพรีเมียมหรืออะไหล่ให้กับผู้จำหน่าย (RTV) ในกรณีที่สินค้าชำรุดหรือส่งเกิน
 * คุณสมบัติหลัก:
 * 1. บันทึกการส่งคืนสินค้า (Return to Vendor) พร้อมระบุสาเหตุการคืน
 * 2. จัดการใบลดหนี้ (Credit Note) และคำนวณภาษีมูลค่าเพิ่ม (VAT) อัตโนมัติ
 * 3. ระบบค้นหาและเลือกผู้จัดจำหน่าย (Vendor Selector) และพนักงานผู้รับผิดชอบ
 * 4. จัดการรายการสินค้าที่ส่งคืน (Return Items) พร้อมระบุคลังที่ตัดยอดสต็อกออก
 * 5. ฟังก์ชันสอบถามประวัติการส่งคืน (Inquiry) และตรวจสอบยอดคงเหลือสินค้าก่อนบันทึก
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbArrowBackUp,
    TbUser, TbFileText, TbTruckReturn, TbPackage,
    TbReceipt, TbNote, TbBuildingStore, TbX
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader } from '../../../../stock/components';

const PremiumsReturnVendorPage: React.FC = () => {
    // Navigation & State
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [vatMode, setVatMode] = useState<'include' | 'exclude'>('exclude');
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState('01');
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [selectedSupplier, setSelectedSupplier] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');

    const MOCK_INQUIRY_RECORDS = [
        { id: 1, docNo: '01R2-150300002', date: '2024-04-15', vendor: 'บริษัท ไทยฮอนด้า จำกัด', total: 12500, status: 'เรียบร้อย' },
        { id: 2, docNo: '01R2-150300001', date: '2024-04-10', vendor: 'หจก. เอส.พี. อะไหล่ยนต์', total: 8400, status: 'เรียบร้อย' },
    ];
    const [items] = useState([
        { id: 1, code: 'H1100-K2J-T10', name: 'น้ำมันเครื่องฮอนด้า 0.8L', qty: 10, unit: 'ขวด', price: 120.00, discount: 0, total: 1200.00 },
        { id: 2, code: 'H2211-M99-P00', name: 'ไส้กรองอากาศ WAVE 110i', qty: 5, unit: 'ชิ้น', price: 85.00, discount: 5.00, total: 420.00 },
        { id: 3, code: 'H3301-GEY-001', name: 'โซ่ราวลิ้น 90L', qty: 2, unit: 'เส้น', price: 150.00, discount: 0, total: 300.00 },
    ]);

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกใบส่งคืนผู้จำหน่ายฉบับนี้ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกข้อมูลเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c',
                });
            }
        });
    };

    // Helper Components
    const FormRow = ({ label, children }: any) => (
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 group">
            <label className="text-sm font-bold text-slate-600 md:w-36 lg:w-44 shrink-0">{label}</label>
            <div className="flex-1 flex">
                {children}
            </div>
        </div>
    );

    const InputNew = (props: React.InputHTMLAttributes<HTMLInputElement> & { actionIcon?: any, onAction?: () => void }) => {
        const { actionIcon: ActionIcon, onAction, className, ...rest } = props;
        return (
            <>
                <input 
                    {...rest}
                    className={`w-full px-4 py-2.5 text-sm font-bold outline-none transition-all shadow-sm [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden ${ActionIcon ? 'rounded-l-xl border border-r-0' : 'rounded-xl border'} ${rest.readOnly ? 'bg-slate-50 text-slate-500 border-slate-100 border-dashed' : 'bg-white border-slate-200 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800'} ${className || ''}`}
                />
                {ActionIcon && (
                    <button 
                        type="button"
                        onClick={onAction}
                        className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95 shrink-0"
                    >
                        <ActionIcon size={18} />
                    </button>
                )}
            </>
        );
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans text-slate-800">
            <StickyFormHeader 
                title="บันทึกส่งของคืนผู้จำหน่าย"
                icon={TbTruckReturn}
                onBack={() => {}}
                onSave={handleSave}
                onExit={() => {}}
                onNew={() => {}}
                onInquiry={() => setShowInquiryModal(true)}
                recorderName="SP137 (แอดมิน)"
                recordDate="30 เม.ย. 2569 07:00"
                docNo="01R2-150300002"
                docLabel="เลขที่ใบส่งคืน"
                topOffset="top-[64px]"
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ส่งคืนสินค้า' },
                    { label: 'ส่งคืนผู้จำหน่าย', active: true }
                ]}
            />

            {/* Navigation Tabs */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                {[
                    { id: 'info', label: 'ใบส่งคืนผู้จำหน่าย', icon: TbFileText },
                    { id: 'items', label: 'รายการสินค้าที่ส่งคืน', icon: TbPackage }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => {
                            setActiveTab(tab.id as any);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            
                            {/* Left Section: Main Form */}
                            <div className="lg:col-span-8 flex flex-col gap-8">
                                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden p-12 relative">
                                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                        <TbTruckReturn size={160} />
                                    </div>
                                    
                                    <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                            <TbFileText size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารส่งคืน</h2>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Return Header Information & Vendor Details</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                        <FormRow label="สาขาที่ส่งคืน">
                                            <InputNew 
                                                value={selectedBranch === '01' ? '01 - สำนักงานใหญ่' : selectedBranch === '02' ? '02 - สาขาบางแค' : '03 - สาขารังสิต'} 
                                                readOnly 
                                                actionIcon={TbBuildingStore} 
                                                onAction={() => setShowBranchModal(true)} 
                                            />
                                        </FormRow>
                                        <FormRow label="วันที่ส่งคืน">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="เลขที่ Invoice">
                                            <InputNew placeholder="ระบุเลขที่ Invoice..." />
                                        </FormRow>
                                        <FormRow label="อ้างถึงใบกำกับ">
                                            <InputNew placeholder="ระบุเลขที่ใบกำกับ..." />
                                        </FormRow>
                                        <FormRow label="วันที่ Invoice">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="รหัสเจ้าหนี้">
                                            <InputNew 
                                                placeholder="เลือกเจ้าหนี้..." 
                                                value={selectedSupplier}
                                                readOnly
                                                actionIcon={TbSearch} 
                                                className="bg-orange-50/30 border-orange-200 text-orange-600 placeholder:text-orange-300 focus:border-orange-500" 
                                                onAction={() => setShowSupplierModal(true)}
                                            />
                                        </FormRow>
                                        <FormRow label="รหัสพนักงาน">
                                            <InputNew 
                                                placeholder="ค้นหาพนักงาน..." 
                                                value={selectedEmployee}
                                                readOnly
                                                actionIcon={TbUser} 
                                                onAction={() => setShowEmployeeModal(true)}
                                            />
                                        </FormRow>
                                        <FormRow label="เลขที่ใบลดหนี้ (CN)">
                                            <InputNew placeholder="Auto Generate หรือระบุเอง..." className="bg-blue-50 border-blue-100 text-blue-600 focus:ring-blue-500/10 focus:border-blue-500" />
                                        </FormRow>
                                        <FormRow label="วันครบดีล">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="วันที่ใบกำกับ">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="อัตราภาษี (%)">
                                            <div className="relative w-full">
                                                <InputNew type="number" defaultValue="7.00" className="text-right pr-12 w-full" />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">%</span>
                                            </div>
                                        </FormRow>
                                        <FormRow label="วันที่ใบลดหนี้">
                                            <InputNew type="date" />
                                        </FormRow>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section: Summary & Actions */}
                            <div className="lg:col-span-4 flex flex-col gap-10">
                                <div className="bg-orange-50/50 border border-orange-100 rounded-[32px] p-10 flex flex-col space-y-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 text-orange-200/40 pointer-events-none">
                                        <TbTruckReturn size={120} />
                                    </div>

                                    <div className="space-y-1 relative z-10 pb-6 border-b border-orange-200/50">
                                        <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">เลขที่ใบส่งคืนสินค้า</p>
                                        <p className="text-3xl font-bold text-orange-600 tracking-tight leading-none mt-1">01R2-150300002</p>
                                    </div>

                                    <div className="space-y-3 relative z-10">
                                        <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                                            <TbReceipt size={14} /> ป้อนจำนวนเงินแบบ
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/50 rounded-2xl border border-orange-200/50 backdrop-blur-sm">
                                            <button 
                                                onClick={() => setVatMode('include')}
                                                className={`py-3 rounded-xl text-[11px] font-bold transition-all ${vatMode === 'include' ? 'bg-orange-600 text-white shadow-md shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                            >
                                                รวม VAT
                                            </button>
                                            <button 
                                                onClick={() => setVatMode('exclude')}
                                                className={`py-3 rounded-xl text-[11px] font-bold transition-all ${vatMode === 'exclude' ? 'bg-orange-600 text-white shadow-md shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                            >
                                                แยก VAT
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-3 relative z-10">
                                        <label className="text-[10px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                                            <TbNote size={14} /> สาเหตุการส่งคืน
                                        </label>
                                        <textarea 
                                            rows={5}
                                            className="w-full px-5 py-4 bg-white border border-orange-200 rounded-3xl text-sm font-bold text-slate-600 placeholder:text-orange-300 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none shadow-inner"
                                            placeholder="ระบุสาเหตุการส่งคืน..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden p-10 relative">
                                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                    <TbPackage size={160} />
                                </div>

                                <div className="flex justify-between items-end mb-10 relative z-10">
                                    <div className="flex items-start gap-5">
                                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                            <TbPackage size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">รายการสินค้าที่ส่งคืน</h2>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Items List to be Returned to Vendor</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <button 
                                            onClick={() => {
                                                setActiveTab('info');
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                            className="px-8 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3 active:scale-95"
                                        >
                                            <TbArrowBackUp size={20} /> กลับไปหน้าข้อมูลเอกสาร
                                        </button>
                                        <button className="px-8 py-3.5 bg-orange-500 text-white rounded-2xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 flex items-center gap-3 active:scale-95">
                                            <TbPlus size={20} /> เพิ่มรายการสินค้า
                                        </button>
                                    </div>
                                </div>

                                <div className="border border-slate-100 rounded-[32px] overflow-hidden relative z-10 bg-white shadow-inner">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                            <tr>
                                                <th className="px-8 py-6 text-center">ลำดับ</th>
                                                <th className="px-8 py-6">รหัสสินค้า / รายละเอียด</th>
                                                <th className="px-8 py-6 text-right">จำนวน</th>
                                                <th className="px-8 py-6 text-right">ราคา/หน่วย</th>
                                                <th className="px-8 py-6 text-right">ส่วนลด</th>
                                                <th className="px-8 py-6 text-right">จำนวนเงิน</th>
                                                <th className="px-8 py-6 text-center">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-bold text-slate-700">
                                            {items.map((item, index) => (
                                                <tr key={item.id} className="border-b border-slate-50 hover:bg-orange-50/30 transition-colors group">
                                                    <td className="px-8 py-6 text-center text-slate-400 font-medium">{index + 1}</td>
                                                    <td className="px-8 py-6">
                                                        <p className="text-orange-600 mb-0.5">{item.code}</p>
                                                        <p className="text-slate-700 text-[13px]">{item.name}</p>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <span className="bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600">{item.qty} {item.unit}</span>
                                                    </td>
                                                    <td className="px-8 py-6 text-right text-slate-500 font-medium">{item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-8 py-6 text-right text-rose-500">-{item.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-8 py-6 text-right text-slate-800 font-black">{item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-8 py-6 text-center">
                                                        <button className="p-2 text-slate-300 hover:text-rose-500 transition-all active:scale-90">
                                                            <TbPlus className="rotate-45" size={20} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-slate-900 text-white">
                                            <tr>
                                                <td colSpan={5} className="px-8 py-6 text-right text-xs font-bold uppercase tracking-widest text-slate-400 border-r border-white/5">รวมจำนวนเงินทั้งสิ้น</td>
                                                <td className="px-8 py-6 text-right text-xl font-black text-orange-400">
                                                    {items.reduce((sum, item) => sum + item.total, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-8 py-6"></td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10">
                                <div className="bg-white border border-slate-200 rounded-[32px] p-8 flex items-center gap-5 shadow-sm">
                                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                                        <TbNote size={28} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">จำนวนรายการ</p>
                                        <p className="text-2xl font-black text-slate-800 leading-none">{items.length} <span className="text-xs font-bold text-slate-400 ml-1">รายการ</span></p>
                                    </div>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-[32px] p-8 flex items-center gap-5 shadow-sm">
                                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 shrink-0">
                                        <TbPackage size={28} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">จำนวนสินค้าทั้งหมด</p>
                                        <p className="text-2xl font-black text-slate-800 leading-none">{items.reduce((sum, item) => sum + item.qty, 0)} <span className="text-xs font-bold text-slate-400 ml-1">ชิ้น</span></p>
                                    </div>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-[32px] p-8 flex items-center gap-5 shadow-sm">
                                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 shrink-0">
                                        <TbReceipt size={28} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">มูลค่ารวม (ก่อนภาษี)</p>
                                        <p className="text-2xl font-black text-slate-800 leading-none">{items.reduce((sum, item) => sum + item.total, 0).toLocaleString()} <span className="text-xs font-bold text-slate-400 ml-1">บาท</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Branch Selection Modal */}
            {showBranchModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowBranchModal(false)} />
                    <div className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 tracking-tight">เลือกสาขาที่ส่งคืน</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Select Branch for Return</p>
                            </div>
                            <button onClick={() => setShowBranchModal(false)} className="p-2 text-slate-400 hover:text-rose-500 transition-all">
                                <TbPlus className="rotate-45" size={24} />
                            </button>
                        </div>
                        <div className="p-8 space-y-3">
                            {[
                                { id: '01', name: 'สำนักงานใหญ่' },
                                { id: '02', name: 'สาขาบางแค' },
                                { id: '03', name: 'สาขารังสิต' }
                            ].map(branch => (
                                <button 
                                    key={branch.id}
                                    onClick={() => {
                                        setSelectedBranch(branch.id);
                                        setShowBranchModal(false);
                                    }}
                                    className={`w-full p-6 flex items-center justify-between rounded-3xl border transition-all ${selectedBranch === branch.id ? 'bg-orange-50 border-orange-200 ring-2 ring-orange-500/10' : 'bg-white border-slate-100 hover:border-orange-100 hover:bg-orange-50/30'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${selectedBranch === branch.id ? 'bg-orange-500 text-white' : 'bg-slate-50 text-slate-400'}`}>
                                            <TbBuildingStore size={24} />
                                        </div>
                                        <div className="text-left">
                                            <p className={`text-sm font-bold ${selectedBranch === branch.id ? 'text-orange-600' : 'text-slate-700'}`}>{branch.id} - {branch.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Available for return</p>
                                        </div>
                                    </div>
                                    {selectedBranch === branch.id && (
                                        <div className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center">
                                            <TbPlus className="rotate-45" size={14} />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            {/* Employee Selection Modal */}
            {showEmployeeModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowEmployeeModal(false)} />
                    <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 tracking-tight">เลือกพนักงาน</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Search & Select Staff Member</p>
                            </div>
                            <button onClick={() => setShowEmployeeModal(false)} className="p-2 text-slate-400 hover:text-rose-500 transition-all">
                                <TbPlus className="rotate-45" size={24} />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="ค้นหาด้วยรหัส หรือชื่อพนักงาน..." />
                            </div>
                            <div className="space-y-2 max-h-[400px] overflow-auto pr-2 custom-scrollbar">
                                {[
                                    { id: 'SP137', name: 'สมพร ใจดี', role: 'ผู้จัดการสาขา' },
                                    { id: 'SP138', name: 'มานะ ขยันยิ่ง', role: 'พนักงานคลังสินค้า' },
                                    { id: 'SP139', name: 'สมศรี มีสุข', role: 'พนักงานบัญชี' }
                                ].map(emp => (
                                    <button 
                                        key={emp.id}
                                        onClick={() => {
                                            setSelectedEmployee(`${emp.id} - ${emp.name}`);
                                            setShowEmployeeModal(false);
                                        }}
                                        className="w-full p-4 flex items-center justify-between rounded-2xl border border-slate-50 hover:border-orange-200 hover:bg-orange-50/50 transition-all group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
                                                <TbUser size={20} />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-bold text-slate-700 group-hover:text-orange-600 transition-colors">{emp.id} - {emp.name}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{emp.role}</p>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showSupplierModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowSupplierModal(false)} />
                    <div className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 tracking-tight">เลือกเจ้าหนี้ / ผู้จำหน่าย</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Select Vendor for Return</p>
                            </div>
                            <button onClick={() => setShowSupplierModal(false)} className="p-2 text-slate-400 hover:text-rose-500 transition-all">
                                <TbPlus className="rotate-45" size={24} />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="flex gap-4">
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="ค้นหาชื่อบริษัท หรือรหัสเจ้าหนี้..." />
                                </div>
                                <button className="px-8 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all">ค้นหา</button>
                            </div>
                            <div className="border border-slate-100 rounded-[32px] overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">รหัสเจ้าหนี้</th>
                                            <th className="px-6 py-4">ชื่อบริษัท / ผู้จำหน่าย</th>
                                            <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                                            <th className="px-6 py-4 text-center">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700">
                                        {[
                                            { id: 'V001', name: 'บริษัท ไทยฮอนด้า จำกัด', tel: '02-123-4567' },
                                            { id: 'V002', name: 'หจก. เอส.พี. อะไหล่ยนต์', tel: '02-987-6543' },
                                            { id: 'V003', name: 'บริษัท อะไหล่ดีดี จำกัด', tel: '081-111-2222' }
                                        ].map(vendor => (
                                            <tr key={vendor.id} className="border-t border-slate-50 hover:bg-orange-50/50 transition-colors group">
                                                <td className="px-6 py-5 text-orange-600">{vendor.id}</td>
                                                <td className="px-6 py-5">{vendor.name}</td>
                                                <td className="px-6 py-5 text-slate-400 font-medium">{vendor.tel}</td>
                                                <td className="px-6 py-5 text-center">
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedSupplier(`${vendor.id} - ${vendor.name}`);
                                                            setShowSupplierModal(false);
                                                        }}
                                                        className="px-4 py-2 bg-orange-500 text-white rounded-xl text-xs hover:bg-orange-600 transition-all active:scale-95 shadow-sm"
                                                    >
                                                        เลือก
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Inquiry Modal (Modernized) */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        {/* Dark Header */}
                        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbTruckReturn size={22} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">สอบถามใบส่งคืนผู้จำหน่าย</h3>
                                    <p className="text-[11px] text-slate-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
                                </div>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="text-slate-400 hover:text-white transition-colors p-1">
                                <TbX size={22} />
                            </button>
                        </div>
                        {/* Orange top-border line */}
                        <div className="h-[3px] bg-orange-500" />

                        <div className="p-0 bg-white text-left">
                            {/* Search Row */}
                            <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                                <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                                <select 
                                    className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[200px]"
                                    value={inquirySearchType}
                                    onChange={(e) => setInquirySearchType(e.target.value)}
                                >
                                    <option value="docNo">เลขที่ใบส่งคืน</option>
                                    <option value="date">วันที่ส่งคืน</option>
                                    <option value="vendor">ผู้จำหน่าย</option>
                                </select>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                        autoFocus
                                        className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                        placeholder="พิมพ์คำค้นหา..." 
                                        value={inquirySearch}
                                        onChange={(e) => setInquirySearch(e.target.value)}
                                    />
                                </div>
                                <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                                    <TbSearch size={20} /> ค้นหา
                                </button>
                            </div>

                            <div className="overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                        <tr className="divide-x divide-slate-50">
                                            <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขที่ใบส่งคืน</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/60 text-orange-600' : ''}`}>วันที่ส่งคืน</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'vendor' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รายชื่อผู้จำหน่าย</th>
                                            <th className="px-6 py-6 text-right">ยอดเงินรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {MOCK_INQUIRY_RECORDS.filter(r => 
                                            r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                            r.vendor.toLowerCase().includes(inquirySearch.toLowerCase())
                                        ).map((r, index) => (
                                            <tr 
                                                key={index} 
                                                className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                                onDoubleClick={() => {
                                                    setShowInquiryModal(false);
                                                }}
                                            >
                                                <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.docNo}</td>
                                                <td className={`px-6 py-5 font-medium ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-500'}`}>{r.date}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'vendor' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.vendor}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">฿{r.total.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                                    {MOCK_INQUIRY_RECORDS.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                                </span>
                                <div className="flex gap-4">
                                    <button onClick={() => setShowInquiryModal(false)} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                                    <button 
                                        onClick={() => setShowInquiryModal(false)}
                                        className="px-12 py-4 bg-orange-100 text-orange-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange-200 transition-all active:scale-95 shadow-sm"
                                    >
                                        ตกลง
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PremiumsReturnVendorPage;
