/**
 * หน้า "บันทึกต้นทุนค่าซ่อม / ปรับปรุงสภาพ" (Premiums Repair Cost Page)
 * ทำหน้าที่จัดการและบันทึกต้นทุนที่เกี่ยวข้องกับการซ่อมแซมหรือปรับปรุงสภาพสินค้าพรีเมียมและรถ
 * คุณสมบัติหลัก:
 * 1. บันทึกรายละเอียดค่าซ่อมแซม (Repair Costs) แยกตามเลขตัวถังหรือรหัสสินค้า
 * 2. ติดตามสถานะการซ่อมและมูลค่าที่เพิ่มขึ้นของสินทรัพย์
 * 3. ระบบเชื่อมโยงข้อมูลกับประวัติสินค้า (Service History)
 * 4. ฟังก์ชันสรุปค่าใช้จ่ายแยกตามประเภทงานซ่อม
 * 5. (หมายเหตุ: ปัจจุบันระบบอยู่ระหว่างการพัฒนา UI/UX เพิ่มเติม)
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { RepairCostSummary } from './components/RepairCostSummary';
import { RepairCostEntry } from './components/RepairCostEntry';
import { MOCK_REPAIR_RECORDS } from './mockData';

const PremiumsRepairCostPage: React.FC = () => {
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
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลต้นทุนค่าซ่อมใช่หรือไม่?',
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
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลต้นทุนเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    return (
        <>
            {view === 'list' ? (
                <RepairCostSummary 
                    onNew={handleNew}
                    onEdit={handleEdit}
                    records={MOCK_REPAIR_RECORDS}
                    search={search}
                    setSearch={setSearch}
                />
            ) : (
                <RepairCostEntry 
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

export default PremiumsRepairCostPage;
