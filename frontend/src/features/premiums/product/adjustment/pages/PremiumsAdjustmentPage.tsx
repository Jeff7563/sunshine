/**
 * หน้า "บันทึกปรับปรุงยอดสินค้า" (Premiums Stock Adjustment Page) - V4 Standard (Split View)
 * ไฟล์นี้เป็นไฟล์หลักที่ควบคุมการเปลี่ยนหน้าจอระหว่าง รายการสรุป (Summary) และ ฟอร์มบันทึก (Entry)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';

const ADJUSTMENT_RECORDS = [
    { docNo: 'AJ-26040001', date: '2026-04-24', staff: 'SP137', reason: 'ปรับยอดจากการตรวจนับ', totalValue: 542.03, status: 'สำเร็จ' },
    { docNo: 'AJ-26040002', date: '2026-04-25', staff: 'SP102', reason: 'รับคืนสินค้าเสียหาย', totalValue: 220, status: 'รอดำเนินการ' }
];

const ADJUSTMENT_ITEMS = [
    { id: 1, code: 'PR-001', name: 'หมวกกันน็อก Premium', qty: 1, unit: 'ชิ้น', cost: 300, total: 300 },
    { id: 2, code: 'PR-002', name: 'ถุงมือขี่รถ', qty: 2, unit: 'ชิ้น', cost: 121.015, total: 242.03 }
];

// นำเข้าคอมโพเนนต์ย่อยที่แยกโฟลเดอร์ออกมา
import { AdjustmentSummary  } from '../components/AdjustmentSummary';
import { AdjustmentEntry  } from '../components/AdjustmentEntry';
import { InquiryModal  } from '../components/InquiryModal';

const PremiumsAdjustmentPage = () => {
    // --- 1. การนำทางและสถานะหลัก (Navigation State) ---
    // view: 'list' (หน้าประวัติ) หรือ 'entry' (หน้าฟอร์ม)
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);

    // ข้อมูลสินค้าที่แสดงในตาราง (State)
    const [items] = useState(ADJUSTMENT_ITEMS);

    // --- 2. ฟังก์ชันการทำงาน (Logic Handlers) ---
    
    // ฟังก์ชันสร้างใบปรับปรุงใหม่
    const handleNew = () => {
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ฟังก์ชันเลือกรายการมาแก้ไข
    const handleEdit = (record: any) => {
        // ในระบบจริงจะมีการ Fetch ข้อมูลจาก record.id มาใส่ใน State
        console.log('Editing record:', record);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ฟังก์ชันบันทึกรายการ พร้อมแจ้งเตือนยืนยัน
    const submitAdjustment = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกรายการ?',
            text: 'คุณต้องการบันทึกการปรับปรุงยอดสินค้าใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-[2.5rem]',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ',
                    text: 'บันทึกการปรับปรุงสต๊อกเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                    customClass: {
                        popup: 'rounded-[2.5rem]',
                        confirmButton: 'rounded-xl px-8 py-3 font-bold'
                    }
                });
                setView('list'); // บันทึกสำเร็จแล้วกลับไปหน้าประวัติ
            }
        });
    };

    return (
        <>
            {/* สลับการแสดงผลระหว่าง หน้าสรุปรายการ และ หน้าแบบฟอร์มบันทึก */}
            {view === 'list' ? (
                <AdjustmentSummary 
                    onNew={handleNew}
                    onEdit={handleEdit}
                    records={ADJUSTMENT_RECORDS}
                    search={search}
                    setSearch={setSearch}
                />
            ) : (
                <AdjustmentEntry 
                    onBack={() => setView('list')}
                    onSave={submitAdjustment}
                    items={items}
                />
            )}

            {/* ส่วนของหน้าต่าง Popup (Modals) */}
            {showInquiryModal && (
                <InquiryModal onClose={() => setShowInquiryModal(false)} />
            )}
        </>
    );
};

export default PremiumsAdjustmentPage;
