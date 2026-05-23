/**
 * หน้า "Setup แฟ้มสินค้าหลัก" (Product Master Setup Page)
 * ทำหน้าที่จัดการข้อมูลหลัก (Master Data) ของสินค้าพรีเมียมและอะไหล่ทั้งหมดในระบบ Sunshine
 */
import { useState } from 'react';
import {
    TbBox,
    TbBuildingWarehouse,
    TbSettings
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, ScrollToTop, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

// Import ui Data & Components
import type { ProductMaster } from './types';
const PRODUCTS_UI_ONLY: ProductMaster[] = [];
const INITIAL_FORM_STATE = { id: '', nameTh: '', nameEn: '', group: '', brand: '', model: '', unitTh: '', unitEn: '', substituteId: '', buyPrice: 0, urgentBuyPrice: 0, oldPartNo: '', sellPrice1: 0, sellPrice2: 0, sellPrice3: 0, sellPrice4: 0, minStock: 0, maxStock: 0, supplier: '', manufacturer: '', maxDiscount: 0, isConsumable: false, isNetPrice: true, isDiscontinued: false };
import ProductMasterHistory from './components/ProductMasterHistory';
import ProductMasterForm from './components/ProductMasterForm';
import ProductMasterPricing from './components/ProductMasterPricing';
import ProductMasterPolicy from './components/ProductMasterPolicy';

const ProductMasterPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    // Data State
    const [products] = useState<ProductMaster[]>(PRODUCTS_UI_ONLY);
    const [form, setForm] = useState<ProductMaster>(INITIAL_FORM_STATE as any);

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลสินค้าหลักนี้ใช่หรือไม่',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c',
            customClass: {
                popup: 'rounded-[2.5rem]',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลแฟ้มสินค้าหลักเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
                <ProductMasterHistory
                    products={products}
                    search={search}
                    setSearch={setSearch}
                    onNew={() => {
                        setForm(INITIAL_FORM_STATE as any);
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
        <div className="bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <StickyFormHeader
                title="แฟ้มสินค้าหลัก"
                icon={TbBox}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'แฟ้มสินค้าหลัก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => setForm(INITIAL_FORM_STATE as any)}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-12 space-y-10">
                <ProductMasterForm form={form} setForm={setForm} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <ProductMasterPricing form={form} setForm={setForm} />
                    <ProductMasterPolicy form={form} setForm={setForm} />
                </div>

                {/* Footer Message */}
                <div className="bg-amber-50 border border-amber-100 rounded-3xl p-8 flex items-center justify-center gap-4">
                    <TbBuildingWarehouse className="text-amber-600 animate-bounce" size={24} />
                    <BodyText className="text-sm font-black text-amber-700 italic">** การสร้างรหัสสินค้าในหน้านี้ จะมีการสร้างรหัสใหม่ให้ทุกสาขาโดยอัตโนมัติ **</BodyText>
                </div>

                <div className="flex justify-start gap-4">
                    <button className="flex items-center gap-3 px-8 py-2.5 bg-white border border-gray-200 text-gray-800 rounded-xl font-bold text-sm hover:shadow-lg transition-all active:scale-95 shadow-sm">
                        <TbBuildingWarehouse size={20} className="text-orange-500" /> ดูสต็อกสาขา
                    </button>
                    <button className="flex items-center gap-3 px-8 py-2.5 bg-white border border-gray-200 text-gray-800 rounded-xl font-bold text-sm hover:shadow-lg transition-all active:scale-95 shadow-sm">
                        <TbSettings size={20} className="text-blue-500" /> ตั้งค่ารหัสบัญชีแยกประเภท
                    </button>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};

export default ProductMasterPage;
