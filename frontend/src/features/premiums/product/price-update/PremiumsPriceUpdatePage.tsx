/**
 * หน้า "ปรับปรุงราคาขายสินค้า" (Premiums Price Update Page) - V4 Standard (Split View)
 * ทำหน้าที่จัดการและอัปเดตราคาขายของสินค้าพรีเมียมและอะไหล่แบบหลายระดับ
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';

const PRICE_UPDATE_HISTORY = [
    { docNo: 'PRC-26040004', date: '2026-04-25', staff: 'SP137', count: 1, status: 'U' as const },
    { docNo: 'PRC-26040005', date: '2026-04-26', staff: 'SP102', count: 3, status: 'P' as const },
];

// Import Modular Components
import { PriceUpdateSummary } from './components/PriceUpdateSummary';
import { PriceUpdateEntry } from './components/PriceUpdateEntry';

const PremiumsPriceUpdatePage: React.FC = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    const handleNew = () => {
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: any) => {
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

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

    return (
        <>
            {view === 'list' ? (
                <PriceUpdateSummary 
                    records={PRICE_UPDATE_HISTORY}
                    search={search}
                    setSearch={setSearch}
                    onNew={handleNew}
                    onEdit={handleEdit}
                />
            ) : (
                <PriceUpdateEntry 
                    onBack={() => setView('list')}
                    onSave={submitPriceUpdate}
                />
            )}
        </>
    );
};

export default PremiumsPriceUpdatePage;
