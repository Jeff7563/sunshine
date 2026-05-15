/**
 * หน้า "Setup ยี่ห้อสินค้า" (Brand Setup Page)
 * ทำหน้าที่จัดการข้อมูลยี่ห้อ (Brand) ของสินค้าพรีเมียมและอะไหล่ในระบบ
 */
import { useState } from 'react';
import { 
    TbBookmark
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, ScrollToTop } from '@/components';

// Import Mock Data & Components
import { MOCK_PREMIUM_BRANDS, INITIAL_PREMIUM_BRAND_FORM } from '@/mocks';
// Use local types for now if needed, or import from central types if we move them
import type { Brand } from './mockBrandData';
import BrandHistory from './components/BrandHistory';
import BrandForm from './components/BrandForm';

const BrandSetupPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    // Data State
    const [brands] = useState<Brand[]>(MOCK_PREMIUM_BRANDS as any);
    const [form, setForm] = useState<Brand>(INITIAL_PREMIUM_BRAND_FORM as any);

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลยี่ห้อสินค้านี้ใช่หรือไม่',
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
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลยี่ห้อสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
                <BrandHistory 
                    brands={brands}
                    search={search}
                    setSearch={setSearch}
                    onNew={() => {
                        setForm(INITIAL_PREMIUM_BRAND_FORM as any);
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
                title="Setup ยี่ห้อสินค้า"
                icon={TbBookmark}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'ยี่ห้อสินค้า', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => setForm(INITIAL_PREMIUM_BRAND_FORM as any)}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            <main className="max-w-[1400px] mx-auto p-12">
                <BrandForm form={form} setForm={setForm} />
            </main>
            <ScrollToTop />
        </div>
    );
};

export default BrandSetupPage;
