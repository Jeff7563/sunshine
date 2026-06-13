/**
 * หน้า "ปรับปรุงราคาขายสินค้า" (Premiums Price Update Page) - V4 Standard (Combined View)
 * ทำหน้าที่จัดการและอัปเดตราคาขายของสินค้าพรีเมียมและอะไหล่แบบหลายระดับ
 */
import React, { useState } from 'react';
import { 
    TbCurrencyDollar,
    TbInfoCircle
} from 'react-icons/tb';
import Swal from 'sweetalert2';

// Standard Components
import { ScrollToTop, StickyFormHeader  } from '@/components';

const PRICE_UPDATE_HISTORY = [
    { docNo: 'PRC-26040004', date: '2026-04-25', staff: 'SP137', count: 1, status: 'U' as const },
    { docNo: 'PRC-26040005', date: '2026-04-26', staff: 'SP102', count: 3, status: 'P' as const },
];

// Import Modular Components
import PriceUpdateHistory from './components/PriceUpdateHistory';
import PriceUpdateForm from './components/PriceUpdateForm';
import PriceUpdateTable from './components/PriceUpdateTable';

const PremiumsPriceUpdatePage: React.FC = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    const submitPriceUpdate = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกการเปลี่ยนแปลงราคาสินค้าใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกการปรับปรุงราคาเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                    customClass: {
                        popup: 'rounded-3xl',
                        confirmButton: 'rounded-xl px-8 py-3 font-bold'
                    }
                });
                setView('list');
            }
        });
    };

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans space-y-8">
                <PriceUpdateHistory 
                    records={PRICE_UPDATE_HISTORY}
                    search={search}
                    setSearch={setSearch}
                    onNewEntry={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onRowClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
                <ScrollToTop />
            </div>
        );
    }

    // --- VIEW: ENTRY (COMBINED FORM) ---
    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader 
                title="บันทึกราคาขายใหม่ (Pricing Record)"
                icon={TbCurrencyDollar}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ปรับปรุงราคาขาย', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitPriceUpdate}
                onExit={() => setView('list')}
                onNew={() => {}}
                recorderName="SP137 (แอดมิน)"
                recordDate="25 เม.ย. 2569"
                docNo="PRC-26040004"
                docLabel="เลขที่เอกสารราคา"
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-10 space-y-10">
                {/* 📍 Upper Section: Info & Stats Combined */}
                <PriceUpdateForm />

                {/* 📍 Lower Section: Items Table */}
                <PriceUpdateTable />

                <div className="flex items-center justify-center gap-4 opacity-30 py-4">
                    <TbInfoCircle className="text-slate-400" size={20} />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Premium Multi-Level Pricing Module • Sunshine System V4</p>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};

export default PremiumsPriceUpdatePage;
