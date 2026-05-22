/**
 * หน้า "Setup แฟ้มสินค้าเฉพาะสาขา" (Branch-Specific Product Setup Page)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดสินค้าที่แยกตามรายสาขา (Multi-branch configuration)
 */
import { useState } from 'react';
import {
    TbBuildingWarehouse,
    TbInfoCircle,
    TbHistory
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, ScrollToTop, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

// Import ui Data & Components
import type { BranchProduct } from './types';
const BRANCH_PRODUCTS_UI_ONLY: BranchProduct[] = [];
const INITIAL_BRANCH_PRODUCT_FORM = {
    id: '',
    branchId: '',
    branchName: '',
    itemId: '',
    nameTh: '',
    grade: '',
    group: '',
    brand: '',
    model: '',
    unitTh: '',
    unitEn: '',
    substituteId: '',
    shelf1: '',
    shelf2: '',
    stock: 0,
    buyPrice: 0,
    sellPrice: 0
};
import BranchProductHistory from './components/BranchProductHistory';
import BranchProductForm from './components/BranchProductForm';
import BranchProductFinancial from './components/BranchProductFinancial';

const ProductBranchSetupPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
    const [search, setSearch] = useState('');

    // Data State
    const [branchProducts] = useState<BranchProduct[]>(BRANCH_PRODUCTS_UI_ONLY);
    const [form, setForm] = useState<BranchProduct>(INITIAL_BRANCH_PRODUCT_FORM as any);

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'ข้อมูลจะถูกอัปเดตเฉพาะสาขาที่ระบุเท่านั้น',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูลสาขา',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c',
            customClass: {
                popup: 'rounded-[2.5rem]',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลสินค้าเฉพาะสาขาเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <BranchProductHistory
                    products={branchProducts}
                    search={search}
                    setSearch={setSearch}
                    onNew={() => {
                        setForm(INITIAL_BRANCH_PRODUCT_FORM as any);
                        setView('entry');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onEdit={(item) => {
                        setForm(item);
                        setView('entry');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                />
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader
                title="แฟ้มสินค้าเฉพาะสาขา"
                icon={TbBuildingWarehouse}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'เฉพาะสาขา', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => setForm(INITIAL_BRANCH_PRODUCT_FORM as any)}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            {/* Tab Control */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                <button
                    onClick={() => setActiveTab('info')}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === 'info' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbInfoCircle size={20} /> รายละเอียดสินค้า
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === 'history' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbHistory size={20} /> ประวัติและ Option
                </button>
            </div>

            <main className="max-w-[1600px] mx-auto p-12">
                {activeTab === 'info' ? (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                        <BranchProductForm form={form} setForm={setForm} />
                        <BranchProductFinancial form={form} setForm={setForm} />
                    </div>
                ) : (
                    <div className="bg-white rounded-[48px] border border-slate-200 p-32 text-center shadow-sm flex flex-col items-center justify-center animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-8 border border-slate-100 shadow-inner">
                            <TbHistory size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">ประวัติและ Option</h3>
                        <BodyText className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic">ส่วนข้อมูลประวัติการทำรายการและตั้งค่าตัวเลือกเสริมของสินค้าในสาขานี้</BodyText>
                    </div>
                )}
            </main>
            <ScrollToTop />
        </div>
    );
};

export default ProductBranchSetupPage;
