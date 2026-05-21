/**
 * หน้า "บันทึกจ่ายค้างของแถม" (Backlog Gift Distribution Page) - V4 Standard (Split View)
 * ไฟล์นี้เป็นไฟล์หลักที่ควบคุมการเปลี่ยนหน้าจอระหว่างรายการ รายการประวัติ (Summary) และ ฟอร์มบันทึก (Entry)
 */
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

// นำเข้า Hooks และ Types
import { usePremiumsBacklog } from '../hooks/usePremiumsBacklog';
import type { BacklogFormData, BacklogRecord } from '../types';

// นำเข้าคอมโพเนนต์ย่อย
import { BacklogSummary } from '../components/BacklogSummary';
import { BacklogEntry } from '../components/BacklogEntry';
import { InquiryModal } from '../components/InquiryModal';
import { EmployeeSelectModal } from '../components/EmployeeSelectModal';
import { GenericLookupModal } from '../../../../gift-spare/shared/components/GenericLookupModal';

const PremiumsBacklogPage: React.FC = () => {
    // --- 1. โหลดข้อมูลผ่าน Custom Hook (API & Mock Integration) ---
    const {
        records,
        inquiryRecords,
        employees,
        items,
        error,
        addBacklog
    } = usePremiumsBacklog();

    // --- 2. การนำทางและสถานะหลัก (Navigation State) ---
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

    // --- 3. สถานะการควบคุมหน้าต่าง Popup (Modals State) ---
    const [showEmployeeSelect, setShowEmployeeSelect] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');

    // สถานะสำหรับ Chassis Lookup
    const [showChassisModal, setShowChassisModal] = useState(false);
    const [chassisSearch, setChassisSearch] = useState('');

<<<<<<< HEAD:frontend/src/features/premiums/gift-spare/backlog/PremiumsBacklogPage.tsx
    // --- 3. ข้อมูลในฟอร์ม (Form State) ---
    const [selectedEmployee, setSelectedEmployee] = useState<string>(
        MOCK_EMPLOYEES[0] ? `${MOCK_EMPLOYEES[0].code} - ${MOCK_EMPLOYEES[0].name}` : ''
    );
    const [items] = useState(MOCK_BACKLOG_ITEMS);
    const [form, setForm] = useState({
=======
    // --- 4. ข้อมูลในฟอร์ม (Form State) ---
    const [selectedEmployee, setSelectedEmployee] = useState<string>('');
    const [form, setForm] = useState<BacklogFormData>({
>>>>>>> 17290431f394845f9f24a020e89262576de91300:frontend/src/features/premiums/product/backlog/pages/PremiumsBacklogPage.tsx
        docNo: 'BL-26040042',
        date: new Date().toISOString().slice(0, 10),
        chassis: '',
        contractNo: '---',
        branch: '01 - สำนักงานใหญ่',
        recorder: 'Z6',
        remarks: ''
    });

    // เซ็ตพนักงานเริ่มต้นเมื่อโหลดข้อมูลเสร็จ
    useEffect(() => {
        if (employees.length > 0 && !selectedEmployee) {
            setSelectedEmployee(employees[0] ?? '');
        }
    }, [employees, selectedEmployee]);

    // --- 5. ฟังก์ชันการทำงาน (Logic Handlers) ---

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
    const handleEdit = (record: BacklogRecord) => {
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
        }).then(async (result) => {
            if (result.isConfirmed) {
                const updatedForm = { ...form, recorder: selectedEmployee };
                const success = await addBacklog(updatedForm, items);

                if (success) {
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
                } else {
                    void Swal.fire({
                        title: 'เกิดข้อผิดพลาด!',
                        text: error || 'ไม่สามารถบันทึกข้อมูลได้',
                        icon: 'error',
                        confirmButtonColor: '#ea580c',
                    });
                }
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
                    records={records}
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
                    records={inquiryRecords}
                />
            )}

            {showEmployeeSelect && (
                <EmployeeSelectModal
                    onClose={() => setShowEmployeeSelect(false)}
                    selectedEmployee={selectedEmployee}
                    setSelectedEmployee={setSelectedEmployee}
                    employees={employees}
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
                onSelect={(item: any) => {
                    setForm({ ...form, chassis: item.tankNo });
                    setShowChassisModal(false);
                }}
            />
        </>
    );
};

export default PremiumsBacklogPage;
