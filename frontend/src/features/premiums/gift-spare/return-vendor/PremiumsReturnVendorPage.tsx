/**
 * หน้า "บันทึกส่งของคืนผู้จำหน่าย" (Premiums Return to Vendor Page) - V4 Standard (Split View)
 * ไฟล์นี้เป็นไฟล์หลักที่ควบคุมสถานะ (State) และการสลับหน้าจอระหว่าง รายการสรุป และ หน้าบันทึกข้อมูล
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';

// นำเข้าคอมโพเนนต์ย่อยที่แยกโฟลเดอร์ออกมา เพื่อให้โค้ดสะอาดและจัดการง่าย
import { ReturnVendorSummary } from './components/ReturnVendorSummary';
import { ReturnVendorEntry } from './components/ReturnVendorEntry';
import { InquiryModal } from './components/InquiryModal';
import { SupplierLookupModal, SimpleLookupModal } from './components/LookupModals';
import { MOCK_INQUIRY_RECORDS, MOCK_RETURN_ITEMS } from './mockData';

const PremiumsReturnVendorPage: React.FC = () => {
    // --- 1. การนำทางและสถานะหลัก (Navigation & Main State) ---
    // view: ควบคุมการแสดงผลระหว่าง 'list' (หน้าตารางรวม) และ 'entry' (หน้าฟอร์มบันทึก)
    const [view, setView] = useState<'list' | 'entry'>('list');
    // activeTab: ควบคุม Tab ภายในหน้าบันทึก (ข้อมูลทั่วไป / รายการสินค้า)
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    // vatMode: รูปแบบภาษี (รวมใน / แยกนอก)
    const [vatMode, setVatMode] = useState<'include' | 'exclude'>('exclude');
    
    // --- 2. การควบคุมหน้าต่าง Popup (Modals Visibility) ---
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    
    // --- 3. ข้อมูลในฟอร์ม (Form Data State) ---
    const [selectedBranch, setSelectedBranch] = useState('01');
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [selectedSupplier, setSelectedSupplier] = useState('');
    
    // --- 4. การค้นหาและสอบถามข้อมูล (Search & Inquiry) ---
    const [search, setSearch] = useState(''); // ค้นหาในหน้า List
    const [inquirySearch, setInquirySearch] = useState(''); // ค้นหาในหน้า Inquiry Popup
    const [inquirySearchType, setInquirySearchType] = useState('docNo');

    const [items] = useState(MOCK_RETURN_ITEMS);

    // ฟังก์ชันสร้างรายการใหม่: ล้างข้อมูลและสลับไปหน้าฟอร์ม
    const handleNew = () => {
        setSelectedBranch('01');
        setSelectedEmployee('');
        setSelectedSupplier('');
        setActiveTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ฟังก์ชันแก้ไขรายการ: นำข้อมูลจาก Record มาใส่ในฟอร์มและสลับหน้า
    const handleEditRecord = (record: any) => {
        setSelectedBranch(record.branch);
        setSelectedEmployee(record.employee);
        setSelectedSupplier(record.supplier);
        setActiveTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ฟังก์ชันบันทึกข้อมูล พร้อมแสดงผลยืนยัน
    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกใบส่งคืนผู้จำหน่ายใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list'); // บันทึกเสร็จกลับไปหน้า List
            }
        });
    };

    return (
        <>
            {/* สลับการแสดงผลระหว่าง หน้าสรุปรายการ และ หน้าบันทึกข้อมูล */}
            {view === 'list' ? (
                <ReturnVendorSummary 
                    onNew={handleNew}
                    onEdit={handleEditRecord}
                    records={MOCK_INQUIRY_RECORDS}
                    search={search}
                    setSearch={setSearch}
                />
            ) : (
                <ReturnVendorEntry 
                    onBack={() => setView('list')}
                    onSave={handleSave}
                    onNew={handleNew}
                    onInquiry={() => setShowInquiryModal(true)}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    selectedBranch={selectedBranch}
                    setShowBranchModal={setShowBranchModal}
                    selectedEmployee={selectedEmployee}
                    setSelectedEmployee={setSelectedEmployee}
                    setShowEmployeeModal={setShowEmployeeModal}
                    selectedSupplier={selectedSupplier}
                    setSelectedSupplier={setSelectedSupplier}
                    setShowSupplierModal={setShowSupplierModal}
                    vatMode={vatMode}
                    setVatMode={setVatMode}
                    items={items}
                />
            )}

            {/* --- ส่วนของ Popup (Modals) ต่างๆ --- */}
            {showBranchModal && (
                <SimpleLookupModal 
                    title="เลือกสาขาที่ส่งคืน" 
                    onClose={() => setShowBranchModal(false)} 
                    onSelect={(val) => { setSelectedBranch(val); setShowBranchModal(false); }} 
                />
            )}
            {showEmployeeModal && (
                <SimpleLookupModal 
                    title="เลือกพนักงานผู้ส่งคืน" 
                    onClose={() => setShowEmployeeModal(false)} 
                    onSelect={(val) => { setSelectedEmployee(val); setShowEmployeeModal(false); }} 
                />
            )}
            {showSupplierModal && (
                <SupplierLookupModal 
                    onClose={() => setShowSupplierModal(false)} 
                    onSelect={(val) => { setSelectedSupplier(val); setShowSupplierModal(false); }} 
                />
            )}
            
            {showInquiryModal && (
                <InquiryModal 
                    onClose={() => setShowInquiryModal(false)}
                    inquirySearchType={inquirySearchType}
                    setInquirySearchType={setInquirySearchType}
                    inquirySearch={inquirySearch}
                    setInquirySearch={setInquirySearch}
                    onEdit={handleEditRecord}
                    onNew={handleNew}
                    records={MOCK_INQUIRY_RECORDS}
                />
            )}
        </>
    );
};

export default PremiumsReturnVendorPage;
