/**
 * หน้า "จัดการภาษีย้อนหลัง" (Premium Retroactive Tax Page)
 * ทำหน้าที่จัดการและตรวจสอบข้อมูลภาษีมูลค่าเพิ่มย้อนหลังที่เกี่ยวข้องกับสินค้าพรีเมียมและของแถม
 * คุณสมบัติหลัก:
 * 1. ตรวจสอบรายการภาษีซื้อ/ภาษีขายที่ต้องปรับปรุงย้อนหลัง (Retroactive Tax Adjustment)
 * 2. ระบบเชื่อมโยงข้อมูลกับใบกำกับภาษีและเอกสารการเบิกจ่ายสินค้า
 * 3. ฟังก์ชันสรุปยอดภาษีที่ต้องชำระเพิ่มเติมหรือขอคืนตามระเบียบกรมสรรพากร
 * 4. (หมายเหตุ: ปัจจุบันระบบอยู่ระหว่างการพัฒนาโครงสร้างข้อมูลและ UI/UX)
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { RetroactiveTaxSummary } from './components/RetroactiveTaxSummary';
import { RetroactiveTaxEntry } from './components/RetroactiveTaxEntry';
import { MOCK_TAX_RECORDS } from '@/features/premiums/mockData';

const PremiumsRetroactiveTaxPage: React.FC = () => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [selectedRecord, setSelectedRecord] = useState<any>(null);

    const handleNew = () => {
        setSelectedRecord(null);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: any) => {
        setSelectedRecord(record);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกปรับปรุง?',
            text: 'คุณต้องการบันทึกข้อมูลการปรับปรุงภาษีย้อนหลังใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-[2rem]',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลปรับปรุงภาษีเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    return (
        <>
            {view === 'list' ? (
                <RetroactiveTaxSummary 
                    onNew={handleNew}
                    onEdit={handleEdit}
                    records={MOCK_TAX_RECORDS}
                    search={search}
                    setSearch={setSearch}
                />
            ) : (
                <RetroactiveTaxEntry 
                    onBack={() => setView('list')}
                    onSave={handleSave}
                    onNew={handleNew}
                    onInquiry={() => setView('list')}
                    record={selectedRecord}
                />
            )}
        </>
    );
};

export default PremiumsRetroactiveTaxPage;
