/**
 * หน้า "บันทึกจ่ายค้างของแถม" (Backlog Gift Distribution Page) - V4 Standard (Split View)
 * ไฟล์นี้เป็นไฟล์หลักที่ควบคุมการเปลี่ยนหน้าจอระหว่าง รายการประวัติ (Summary) และ ฟอร์มบันทึก (Entry)
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';

const BACKLOG_RECORDS = [
    { docNo: 'BL-26040042', date: '2026-04-24', customer: 'บริษัท แสงทอง จำกัด', chassis: 'MLH-2024-001', itemsCount: 2, status: 'สำเร็จ' },
    { docNo: 'BL-26040043', date: '2026-04-25', customer: 'นายสมชาย ใจดี', chassis: 'MLH-2024-002', itemsCount: 1, status: 'รอดำเนินการ' }
];

const INQUIRY_RECORDS = [...BACKLOG_RECORDS];

const EMPLOYEES = ['SP137 (แอดมิน)', 'SP102 (พนักงานขาย)', 'SP088 (เจ้าหน้าที่คลัง)'];

const BACKLOG_ITEMS = [
    { id: 1, code: 'GF-001', name: 'หมวกกันน็อก', isGift: 'Y', qty: 1, price: 0 },
    { id: 2, code: 'GF-002', name: 'เสื้อกันฝน', isGift: 'Y', qty: 1, price: 0 }
];

// นำเข้าคอมโพเนนต์ย่อยที่แยกโฟลเดอร์ออกมา
import { BacklogSummary } from './components/BacklogSummary';
import { BacklogEntry } from './components/BacklogEntry';
import { InquiryModal } from './components/InquiryModal';
import { EmployeeSelectModal } from './components/EmployeeSelectModal';
import { GenericLookupModal } from '../shared/components/GenericLookupModal';

const PremiumsBacklogPage: React.FC = () => {
    // --- 1. การนำทางและสถานะหลัก (Navigation State) ---
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    
    // --- 2. สถานะการควบคุมหน้าต่าง Popup (Modals State) ---
    const [showEmployeeSelect, setShowEmployeeSelect] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    
    // สถานะสำหรับ Chassis Lookup
    const [showChassisModal, setShowChassisModal] = useState(false);
    const [chassisSearch, setChassisSearch] = useState('');

    // --- 3. ข้อมูลในฟอร์ม (Form State) ---
    const [selectedEmployee, setSelectedEmployee] = useState<string>(EMPLOYEES[0] || '');
    const [items] = useState(BACKLOG_ITEMS);
    const [form, setForm] = useState({
        docNo: 'BL-26040042',
        date: new Date().toISOString().split('T')[0],
        chassis: '',
        contractNo: '---',
        branch: '01 - สำนักงานใหญ่',
        recorder: 'Z6',
        remarks: ''
    });

    // --- 4. ฟังก์ชันการทำงาน (Logic Handlers) ---

    // ฟังก์ชันสร้างรายการใหม่
    const handleNew = () => {
        setForm({
            ...form,
            docNo: 'BL-2604' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
            chassis: '',
            remarks: ''
        });
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ฟังก์ชันแก้ไขรายการ
    const handleEdit = (record: any) => {
        console.log('Editing record:', record);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ฟังก์ชันบันทึกข้อมูล พร้อมแจ้งเตือนยืนยัน
    const submitBacklog = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกรายการจ่ายค้างของแถมใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-[2rem]',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกรายการจ่ายค้างเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c',
                    customClass: {
                        popup: 'rounded-[2rem]',
                        confirmButton: 'rounded-xl px-8 py-3 font-bold'
                    }
                });
                setView('list'); // บันทึกเสร็จแล้วกลับไปหน้าประวัติ
            }
        });
    };

    return (
        <>
            {/* สลับการแสดงผลระหว่าง หน้าประวัติ (Summary) และ หน้าบันทึกข้อมูล (Entry) */}
            {view === 'list' ? (
                <BacklogSummary 
                    onNew={handleNew}
                    onEdit={handleEdit}
                    records={BACKLOG_RECORDS}
                    search={search}
                    setSearch={setSearch}
                />
            ) : (
                <BacklogEntry 
                    onBack={() => setView('list')}
                    onSave={submitBacklog}
                    onInquiry={() => setShowInquiryModal(true)}
                    onEmployeeSelect={() => setShowEmployeeSelect(true)}
                    onChassisSelect={() => { setChassisSearch(''); setShowChassisModal(true); }}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    form={form}
                    setForm={setForm}
                    selectedEmployee={selectedEmployee}
                    items={items}
                />
            )}

            {/* --- ส่วนของหน้าต่าง Popup (Modals) --- */}
            
            {showInquiryModal && (
                <InquiryModal 
                    onClose={() => setShowInquiryModal(false)}
                    inquirySearchType={inquirySearchType}
                    setInquirySearchType={setInquirySearchType}
                    inquirySearch={inquirySearch}
                    setInquirySearch={setInquirySearch}
                    records={INQUIRY_RECORDS}
                />
            )}

            {showEmployeeSelect && (
                <EmployeeSelectModal 
                    onClose={() => setShowEmployeeSelect(false)}
                    selectedEmployee={selectedEmployee}
                    setSelectedEmployee={setSelectedEmployee}
                    employees={EMPLOYEES}
                />
            )}

            <GenericLookupModal 
                show={showChassisModal}
                onClose={() => setShowChassisModal(false)}
                title="ค้นหาและเลือกเลขตัวถัง"
                search={chassisSearch}
                setSearch={setChassisSearch}
                data={[
                    { tankNo: 'MLH-2024-001', model: 'Honda Wave 110i' },
                    { tankNo: 'MLH-2024-002', model: 'Yamaha Finn' },
                ]}
                columns={[
                    { header: 'เลขตัวถัง', key: 'tankNo' },
                    { header: 'รุ่นรถ', key: 'model' }
                ]}
                onSelect={(item) => {
                    setForm({ ...form, chassis: item.tankNo });
                    setShowChassisModal(false);
                }}
            />
        </>
    );
};

export default PremiumsBacklogPage;
