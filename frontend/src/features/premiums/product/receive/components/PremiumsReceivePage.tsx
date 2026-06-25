/**
 * หน้า "บันทึกรับสินค้าพรีเมียม / อะไหล่" (Premiums Receive Page)
 * ทำหน้าที่จัดการการรับสินค้าเข้าสต๊อกพรีเมียมและอะไหล่จากผู้จัดจำหน่ายหรือสำนักงานใหญ่
 * คุณสมบัติหลัก:
 * 1. ระบบบันทึกรายการรับเข้า (Goods Receiving) พร้อมระบุเลขที่ใบรับและใบส่งของ
 * 2. รองรับการนำเข้าข้อมูลรายการสินค้าผ่านไฟล์ Excel (Import Excel)
 * 3. ระบบค้นหาและเลือกผู้จัดจำหน่าย (Vendor Selector) และคลังสินค้าปลายทาง
 * 4. จัดการรายการสินค้าย่อย (Receive Items) พร้อมคำนวณยอดรวมจำนวนและมูลค่าอัตโนมัติ
 * 5. ฟังก์ชันสอบถามประวัติการรับเข้า (Inquiry) และการพิมพ์ใบสำคัญรับสินค้า
 */
import React, { useState, useCallback, useEffect } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbFileSpreadsheet, TbFileExcel, TbX, TbFileDescription, TbTruckDelivery, TbPlus, TbSearch, TbPrinter, TbEdit } from 'react-icons/tb';
import { PageTitle, StepFormLayout, InquiryButton, Button, LookupModal } from '@/components';
import { StickyFormHeader } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';
import { usePresence } from '@/regionAPI/presence/hook';
import ActiveUserPresence from '@/features/premiums/ActiveUserPresence';

// Sub-components
import ReceiveList from './ReceiveList';
import ReceiveForm from './ReceiveForm';
import ProductMasterList from '@/features/parameters/setup-gift/product-master-list';
import VendorPage from '@/features/parameters/setup-company/vendor-companies/pages/VendorPage';

import {
    ReceiveInquiryModal,
    SupplierModal,
    WarehouseModal,
    ItemModal,
    BranchModal,
    EmployeeModal,
    POModal,
    ReceiveReviewModal
} from './ReceiveModals';

// Constants & uis
import {
    PRODUCTS_UI_ONLY,
    INITIAL_FORM
} from './constants';

// Region API Hooks
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useVendorCompany } from '@/regionAPI';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse';
import { useNumberSetup } from '@/features/parameters/setup-document/setup-number';

import { useVatConfig } from '@/regionAPI/vat';

const PremiumsReceivePage = () => {
    // Presence System — real-time active user tracking
    const currentUser = (localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน');
    const { users: presenceUsers, setMyStatus, myId } = usePresence(currentUser, 'premiums-receive');

    // API Data
    const { items: apiBranches } = useSetupBranch();
    const { data: apiEmployees, fetchUsers: fetchSystemUsers } = useSystemUsers();
    useEffect(() => { void fetchSystemUsers(); }, [fetchSystemUsers]);
    const { data: apiVendors } = useVendorCompany();
    const { items: apiWarehouses } = useSetupWarehouse();
    const { activeDocumentCodes: taxPrefixes } = useNumberSetup(); // Defaults to 'tax' tab

    const { data: vatConfigs } = useVatConfig();

    // Navigation & View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');

    // Modal States
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showWarehouseModal, setShowWarehouseModal] = useState(false);


    const [showProductManagementModal, setShowProductManagementModal] = useState(false);
    const [showVendorSetupModal, setShowVendorSetupModal] = useState(false);
    const [showPOModal, setShowPOModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);

    // Search States
    const [search, setSearch] = useState('');
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [supplierSearch, setSupplierSearch] = useState('');
    const [warehouseSearch, setWarehouseSearch] = useState('');
    const [branchSearch, setBranchSearch] = useState('');
    const [employeeSearch, setEmployeeSearch] = useState('');
    const [poSearch, setPOSearch] = useState('');

    // Data States
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: '99IP-260400042', receiveDate: '2026-04-11', supplier: 'บริษัท ไทยฮอนด้า จำกัด', productCode: '61100-K2J-TH0ZB', qty: 20, warehouse: 'RT', status: 'เรียบร้อย', recordedBy: 'SP137 (แอดมิน)', recordedAt: '11/04/2026 09:30' },
        { id: 2, docNo: '99IP-260400041', receiveDate: '2026-04-10', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', productCode: '64330-K58-TC0ZD', qty: 30, warehouse: 'WH1', status: 'เรียบร้อย', recordedBy: 'SP044 (เจ้าหน้าที่)', recordedAt: '10/04/2026 14:15' },
    ]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [items, setItems] = useState<any[]>([]);
    const [editingItem, setEditingItem] = useState<any>(null);

    const filteredSuppliers = (apiVendors || []).filter((s: any) =>
        String(s.vendor_id || '').toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.vendor_name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        (s.tax_id || '').includes(supplierSearch)
    );

    const filteredWarehouses = (apiWarehouses || []).filter((w: any) =>
        w.warehouse_code.toLowerCase().includes(warehouseSearch.toLowerCase()) ||
        w.warehouse_name.toLowerCase().includes(warehouseSearch.toLowerCase()) ||
        (w.branch_name || '').toLowerCase().includes(warehouseSearch.toLowerCase())
    );

    const filteredPrefixes = (taxPrefixes || []).filter((p: any) =>
        p.code.toLowerCase().includes(poSearch.toLowerCase()) ||
        p.label.toLowerCase().includes(poSearch.toLowerCase())
    ).map(p => ({
        no: p.code,
        supplier: p.label,
        date: '-',
        amount: 0,
        status: 'รหัสเอกสาร'
    }));

    const filteredBranches = (apiBranches || []).filter((b: any) =>
        (b.branch_code || '').toLowerCase().includes(branchSearch.toLowerCase()) ||
        (b.branch_name || '').toLowerCase().includes(branchSearch.toLowerCase()) ||
        (b.province_name || '').toLowerCase().includes(branchSearch.toLowerCase())
    );

    const filteredEmployees = (apiEmployees || []).filter((u: any) =>
        (u.username || '').toLowerCase().includes(employeeSearch.toLowerCase()) ||
        (u.first_name || '').toLowerCase().includes(employeeSearch.toLowerCase()) ||
        (u.last_name || '').toLowerCase().includes(employeeSearch.toLowerCase()) ||
        (u.branch_name || '').toLowerCase().includes(employeeSearch.toLowerCase())
    );



    // --- Business Logic & Handlers ---
    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบรับ': r.docNo,
            'วันที่รับ': r.receiveDate,
            'ผู้จำหน่าย': r.supplier,
            'รหัสสินค้า': r.productCode,
            'จำนวน': r.qty,
            'คลัง': r.warehouse
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `receive-history.xlsx`);
    };

    const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target?.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                if (!wsname) return;
                const ws = wb.Sheets[wsname];
                const data: any[] = XLSX.utils.sheet_to_json(ws!);

                if (data.length === 0) {
                    void Swal.fire('ผิดพลาด', 'ไม่พบข้อมูลในไฟล์ Excel', 'error');
                    return;
                }

                const newItems = data.map((row, idx) => ({
                    id: Date.now() + idx,
                    productCode: row['รหัสสินค้า'] || row['Product Code'] || 'N/A',
                    productName: row['ชื่อสินค้า'] || row['Product Name'] || 'สินค้าจากการนำเข้า',
                    qty: Number(row['จำนวน'] || row['Qty'] || 0),
                    unitPrice: Number(row['ราคาต่อหน่วย'] || row['Price'] || 0),
                    totalPrice: Number(row['จำนวน'] || 0) * Number(row['ราคาต่อหน่วย'] || 0),
                    warehouse: row['คลัง'] || row['Warehouse'] || 'RT'
                }));

                setItems([...items, ...newItems]);
                void Swal.fire('สำเร็จ', `นำเข้าข้อมูลสำเร็จ ${newItems.length} รายการ`, 'success');
            } catch (err) {
                void Swal.fire('ผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้ กรุณาตรวจสอบรูปแบบไฟล์', 'error');
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleNewTransaction = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            receiveNo: `RCV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        });
        setItems([]);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitReceive = () => {
        setMyStatus('saving');
        const requiredFields = [
            { key: 'branch', label: 'สาขาที่รับสินค้า' },
            { key: 'poNo', label: 'เลขที่ P/O' },
            { key: 'employee', label: 'พนักงานรับ' },
            { key: 'warehouseCode', label: 'รหัสคลัง' },
            { key: 'deliveryNote', label: 'เลขที่ใบส่งของ' },
            { key: 'receiveDate', label: 'วันที่รับสินค้า' },
            { key: 'supplierCode', label: 'รหัสเจ้าหนี้' },
        ];

        const missingFields = requiredFields
            .filter((field) => !String(form[field.key as keyof typeof form] ?? '').trim())
            .map((field) => field.label);

        if (missingFields.length > 0) {
            setMyStatus('editing');
            setReceiveTab('receive');
            void Swal.fire({
                title: 'กรอกข้อมูลไม่ครบ',
                html: `กรุณากรอกข้อมูลที่จำเป็นให้ครบก่อนบันทึก<br/><span class="text-slate-500 text-sm">${missingFields.join(', ')}</span>`,
                icon: 'warning',
                confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                confirmButtonText: 'รับทราบ'
            });
            return;
        }

        if (items.length === 0) {
            setMyStatus('editing');
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        setShowReviewModal(true);
    };

    const handleConfirmSubmit = () => {
        setShowReviewModal(false);
        setMyStatus('approving');
        // Business logic to save the data...
        if (editingId) {
            setRecords(records.map(r => r.id === editingId ? {
                ...r,
                docNo: form.receiveNo,
                receiveDate: form.receiveDate,
                supplier: form.supplierName,
                productCode: items[0]?.productCode || '-',
                qty: items.reduce((sum, it) => sum + it.qty, 0),
                warehouse: form.branch,
                updatedBy: 'SP137 (แอดมิน)',
                updatedAt: new Date().toLocaleString('th-TH')
            } : r));
            void Swal.fire('สำเร็จ', 'แก้ไขรายการเรียบร้อยแล้ว', 'success').then(() => setMyStatus('viewing'));
        } else {
            const newRecord = {
                id: Date.now(),
                docNo: form.receiveNo,
                receiveDate: form.receiveDate,
                supplier: form.supplierName,
                productCode: items[0]?.productCode || '-',
                qty: items.reduce((sum, it) => sum + it.qty, 0),
                warehouse: form.branch,
                status: 'เรียบร้อย',
                recordedBy: 'SP137 (แอดมิน)',
                recordedAt: new Date().toLocaleString('th-TH')
            };
            setRecords([newRecord, ...records]);
            void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success').then(() => setMyStatus('viewing'));
        }
        setView('list');
        setEditingId(null);
    };

    const handleDeleteRecord = (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        void Swal.fire({
            title: 'ยืนยันการลบข้อมูล',
            text: 'คุณต้องการลบข้อมูลการรับสินค้านี้ใช่หรือไม่? (การกระทำนี้ไม่สามารถย้อนกลับได้)',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบข้อมูล',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                setRecords(records.filter(r => r.id !== id));
                void Swal.fire('ลบแล้ว', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const loadRecordIntoForm = (record: any) => {
        setEditingId(record.id);
        setForm({
            ...form,
            receiveNo: record.docNo || record.receiveNo,
            receiveDate: record.receiveDate,
            supplierName: record.supplier || record.supplierName,
            branch: record.warehouse
        });
        setItems([
            { id: Date.now(), productCode: record.productCode || 'PRD-001', productName: 'สินค้าพรีเมียมตัวอย่าง', qty: record.qty || 10, unitPrice: 150, totalPrice: (record.qty || 10) * 150, warehouse: record.warehouse || 'RT' }
        ]);
        setView('entry');
        setShowInquiryModal(false);
    };

    const downloadSampleExcel = () => {
        const sampleData = [
            { 'รหัสสินค้า': 'GIFT-001', 'ชื่อสินค้า': 'หมวกกันน็อค Sunshine V.1', 'จำนวน': 10, 'ราคาต่อหน่วย': 250, 'คลัง': 'RT' },
            { 'รหัสสินค้า': 'GIFT-002', 'ชื่อสินค้า': 'เสื้อแจ็คเก็ต Sunshine Racing', 'จำนวน': 5, 'ราคาต่อหน่วย': 850, 'คลัง': 'RT' },
        ];
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(sampleData);
        XLSX.utils.book_append_sheet(wb, ws, 'Template');
        XLSX.writeFile(wb, 'sample-receive-items.xlsx');
    };

    const loadDemoItems = () => {
        const demoItems = [
            { id: Date.now() + 1, productCode: 'GIFT-001', productName: 'หมวกกันน็อค Sunshine V.1', qty: 10, unitPrice: 250, totalPrice: 2500, warehouse: 'RT' },
            { id: Date.now() + 2, productCode: 'GIFT-002', productName: 'เสื้อแจ็คเก็ต Sunshine Racing', qty: 5, unitPrice: 850, totalPrice: 4250, warehouse: 'RT' }
        ];
        setItems([...items, ...demoItems]);
        void Swal.fire({ title: 'โหลดข้อมูลตัวอย่างสำเร็จ', icon: 'success', timer: 2000, showConfirmButton: false });
    };

    // --- Render Component ---
    const stepItems = [
        { id: 'receive', title: 'บันทึกรับสินค้าเข้าสต็อกปกติ', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: receiveTab === 'receive', onClick: () => setReceiveTab('receive') },
        { id: 'items', title: 'รายการสินค้า', subtitle: `${items.length} รายการ`, isActive: receiveTab === 'items', onClick: () => setReceiveTab('items') }
    ];

    const tools = (
        <>
            <input
                type="file"
                id="prem-excel-import-input"
                className="hidden"
                accept=".xlsx,.xls"
                onChange={handleImportExcel}
                onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
            />

            <button
                type="button"
                onClick={() => document.getElementById('prem-excel-import-input')?.click()}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-primary-text transition-colors">
                        <TbFileExcel size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">นำเข้าจาก Excel</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">อัปโหลดไฟล์ (.xlsx)</BodyText>
                    </div>
                </div>
            </button>

            <button onClick={downloadSampleExcel} className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-zinc-300 mt-2">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white text-zinc-600 flex items-center justify-center">
                        <TbFileSpreadsheet size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700">ดาวน์โหลดตัวอย่าง Excel</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">ตัวอย่างเทมเพลตสำหรับนำเข้า</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setReceiveTab('items');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-3"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์ตารางสินค้า</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์เฉพาะรายการตารางสินค้าในใบรับ</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setReceiveTab('receive');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-2"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์ใบรับสินค้า</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์เอกสารใบสำคัญรับสินค้าเข้าคลัง</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setReceiveTab(receiveTab === 'receive' ? 'items' : 'receive');
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-2"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbEdit size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">ปรับฟอร์ม</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">สลับโหมดฟอร์มข้อมูล / รายการสินค้า</BodyText>
                    </div>
                </div>
            </button>
        </>
    );

    const inquiryColumns = [
        { key: 'docNo', label: 'เลขที่เอกสาร', width: '25%' },
        { key: 'receiveDate', label: 'วันที่ทำรายการ', width: '20%' },
        { key: 'supplier', label: 'ผู้จำหน่าย', width: '35%' },
        { key: 'productCode', label: 'รหัสสินค้า (ตัวอย่าง)', width: '20%' },
    ];

    const poColumns = [
        { key: 'no', label: 'รหัสเอกสาร / เลขที่ P/O', width: '30%' },
        { key: 'supplier', label: 'รายละเอียด / ผู้จำหน่าย', width: '50%' },
        { key: 'status', label: 'สถานะ', width: '20%' },
    ];

    return (
        <>
            {view === 'list' ? (
                <ReceiveList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    setView={setView}
                    onExport={exportToExcel}
                    onEdit={loadRecordIntoForm}
                    onDelete={handleDeleteRecord}
                    onBack={() => window.history.back()}
                    onNew={handleNewTransaction}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="บันทึกรับสินค้าเข้าสต็อกปกติ"
                            icon={TbTruckDelivery}
                            onBack={() => setView('list')}
                            onSave={submitReceive}
                            onNew={handleNewTransaction}
                            recorderName={form.recordedBy || '-'}
                            recordDate={form.recordedAt || '-'}
                            docNo={form.receiveNo || '--'}
                            docLabel="Receive No"
                            saveLabel="บันทึกข้อมูล"
                            leftActions={
                                <div className="flex items-center gap-2">
                                    <InquiryButton
                                        title="สอบถามใบรับสินค้าเข้าสต็อก"
                                        columns={inquiryColumns}
                                        data={records}
                                        onSelect={loadRecordIntoForm}
                                        lazy={false}
                                        customTrigger={(onClick) => (
                                            <Button variant="outline" onClick={onClick} icon={TbSearch}>สอบถาม</Button>
                                        )}
                                    />
                                    <InquiryButton
                                        title="เลือกเลขที่ใบสั่งซื้อ / รหัสเอกสาร"
                                        columns={poColumns}
                                        data={(taxPrefixes || []).map((p: any) => ({
                                            no: p.code,
                                            supplier: p.label,
                                            status: 'รหัสเอกสาร'
                                        }))}
                                        onSelect={(po) => {
                                            setForm(prev => ({ ...prev, poNo: po.no, supplierName: po.supplier }));
                                        }}
                                        lazy={false}
                                        customTrigger={(onClick) => (
                                            <Button variant="outline" onClick={onClick} icon={TbSearch}>ค้นหาใบ P/O</Button>
                                        )}
                                    />
                                </div>
                            }
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            <ReceiveForm
                                form={form}
                                setForm={(f) => { setForm(f); setMyStatus('editing'); }}
                                receiveTab={receiveTab}
                                setReceiveTab={setReceiveTab}
                                items={items}
                                vatConfigs={vatConfigs}
                                onSave={submitReceive}
                                onBack={() => setView('list')}
                                onNew={handleNewTransaction}
                                onInquiry={() => setShowInquiryModal(true)}
                                onLookupSupplier={() => { setSupplierSearch(''); setShowSupplierModal(true); }}
                                onSetupVendor={() => setShowVendorSetupModal(true)}
                                onLookupWarehouse={() => { setWarehouseSearch(''); setShowWarehouseModal(true); }}
                                onLookupBranch={() => { setBranchSearch(''); setShowBranchModal(true); }}
                                onLookupEmployee={() => { setEmployeeSearch(''); setShowEmployeeModal(true); }}
                                onLookupPO={() => { setPOSearch(''); setShowPOModal(true); }}
                                onImportExcel={handleImportExcel}
                                onEditItem={(item) => {
                                    setEditingItem(item);
                                    setShowItemModal(true);
                                }}
                                onDeleteItem={(id) => setItems(items.filter(it => it.id !== id))}
                                onAddNewItem={() => {
                                    setEditingItem(null);
                                    setShowProductManagementModal(true);
                                }}
                                onLoadDemo={loadDemoItems}
                                onDownloadSample={downloadSampleExcel}
                                editingId={editingId}
                                records={records}
                            />
                        </div>
                    </div>
                </StepFormLayout>
            )}

            {/* Modals Container */}
            <ReceiveReviewModal
                show={showReviewModal}
                onClose={() => setShowReviewModal(false)}
                onConfirm={handleConfirmSubmit}
                form={form}
                items={items}
            />

            <LookupModal
                open={showInquiryModal}
                title="สอบถามใบรับสินค้าเข้าสต็อก"
                columns={[
                    { key: 'code', label: 'รหัส / เลขที่เอกสาร', width: '25%' },
                    { key: 'name', label: 'ผู้จัดจำหน่าย', width: '45%' },
                    { key: 'location', label: 'วันที่ทำรายการ / รหัสสินค้า', width: '30%' }
                ]}
                data={records.map(r => ({
                    code: r.docNo || '-',
                    name: r.supplier || '-',
                    location: `${r.receiveDate || '-'} | ${r.productCode || '-'}`,
                    _original: r
                }))}
                onSelect={(row) => {
                    loadRecordIntoForm(row._original);
                }}
                onClose={() => setShowInquiryModal(false)}
            />

            <LookupModal
                open={showSupplierModal}
                title="เลือกผู้จัดจำหน่าย (Supplier)"
                columns={[
                    { key: 'code', label: 'รหัสเจ้าหนี้', width: '25%' },
                    { key: 'name', label: 'ชื่อบริษัท', width: '45%' },
                    { key: 'location', label: 'เลขผู้เสียภาษี', width: '30%' }
                ]}
                data={(apiVendors || []).map(s => ({
                    code: s.vendor_id || '-',
                    name: s.vendor_name || '-',
                    location: s.tax_id || '-',
                    _original: s
                }))}
                onSelect={(s) => {
                    setForm({ ...form, supplierCode: s.code, supplierName: s.name, credit: s._original?.credit_term_days });
                }}
                onClose={() => setShowSupplierModal(false)}
            />

            <LookupModal
                open={showWarehouseModal}
                title="เลือกคลังสินค้า (Warehouse)"
                columns={[
                    { key: 'code', label: 'รหัสคลัง', width: '25%' },
                    { key: 'name', label: 'ชื่อคลังสินค้า', width: '45%' },
                    { key: 'location', label: 'สาขาที่สังกัด', width: '30%' }
                ]}
                data={(apiWarehouses || []).map(w => ({
                    code: w.warehouse_code || '-',
                    name: w.warehouse_name || '-',
                    location: w.branch_name || '-',
                    _original: w
                }))}
                onSelect={(w) => {
                    setForm((f: any) => ({ ...f, warehouseCode: w.code, warehouseName: w.name }));
                    setEditingItem((it: any) => (it ? { ...it, warehouse: w.code } : it));
                }}
                onClose={() => setShowWarehouseModal(false)}
            />

            <ItemModal
                show={showItemModal}
                onClose={() => {
                    setShowItemModal(false);
                }}
                editingItem={editingItem}
                form={form}
                onSave={(item: any) => {
                    if (editingItem) {
                        setItems(items.map(it => it.id === item.id ? item : it));
                    } else {
                        setItems([...items, { ...item, id: Date.now() }]);
                    }
                    setShowItemModal(false);
                    setEditingItem(null);
                }}
                onLookupWarehouse={() => { setWarehouseSearch(''); setShowWarehouseModal(true); }}
            />

            <LookupModal
                open={showBranchModal}
                title="เลือกสาขา (Branch)"
                columns={[
                    { key: 'code', label: 'รหัสสาขา', width: '25%' },
                    { key: 'name', label: 'ชื่อสาขา', width: '45%' },
                    { key: 'location', label: 'จังหวัด / ข้อมูลเพิ่มเติม', width: '30%' }
                ]}
                data={(apiBranches || []).map(b => ({
                    code: b.branch_code || '-',
                    name: b.branch_name || '-',
                    location: b.province_name || '-',
                    _original: b
                }))}
                onSelect={(b) => {
                    setForm({ ...form, branch: b.name });
                }}
                onClose={() => setShowBranchModal(false)}
            />

            <LookupModal
                open={showEmployeeModal}
                title="เลือกพนักงาน (Employee)"
                columns={[
                    { key: 'code', label: 'รหัสพนักงาน', width: '25%' },
                    { key: 'name', label: 'ชื่อ-นามสกุล', width: '45%' },
                    { key: 'location', label: 'สาขา', width: '30%' }
                ]}
                data={(apiEmployees || []).map(u => ({
                    code: u.username || '-',
                    name: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username,
                    location: u.branch_name || '-',
                    _original: u
                }))}
                onSelect={(emp) => {
                    setForm({ ...form, employee: emp.name });
                }}
                onClose={() => setShowEmployeeModal(false)}
            />

            <LookupModal
                open={showPOModal}
                title="เลือกเลขที่ใบสั่งซื้อ (P/O)"
                columns={[
                    { key: 'code', label: 'รหัสเอกสาร / เลขที่ P/O', width: '30%' },
                    { key: 'name', label: 'รายละเอียด / ผู้จำหน่าย', width: '50%' },
                    { key: 'location', label: 'สถานะ', width: '20%' }
                ]}
                data={(taxPrefixes || []).map(p => ({
                    code: p.code || '-',
                    name: p.label || '-',
                    location: 'รหัสเอกสาร',
                    _original: p
                }))}
                onSelect={(po) => {
                    setForm({ ...form, poNo: po.code });
                    void Swal.fire({
                        title: 'ดึงข้อมูลสำเร็จ',
                        text: `เลขที่ ${po.code} (${po.name})`,
                        icon: 'success',
                        timer: 1500,
                        showConfirmButton: false
                    });
                }}
                onClose={() => setShowPOModal(false)}
            />



            {showVendorSetupModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowVendorSetupModal(false)} />
                    <div className="relative w-full max-w-7xl h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col">
                        <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-zinc-200 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
                                    <TbPlus size={20} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">จัดการข้อมูลเจ้าหนี้</h3>
                            </div>
                            <button onClick={() => setShowVendorSetupModal(false)} className="w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors">
                                <TbX size={20} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto bg-slate-50 relative p-6">
                            <VendorPage />
                        </div>
                    </div>
                </div>
            )}

            {showProductManagementModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowProductManagementModal(false)} />
                    <div className="relative w-full max-w-7xl h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col">
                        <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-zinc-200 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
                                    <TbPlus size={20} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">เพิ่มรายการสินค้าด้วยตนเอง</h3>
                            </div>
                            <button onClick={() => setShowProductManagementModal(false)} className="w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors">
                                <TbX size={20} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto bg-slate-50 relative p-6">
                            <ProductMasterList hideTable={true} onBack={() => setShowProductManagementModal(false)} />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default PremiumsReceivePage;
